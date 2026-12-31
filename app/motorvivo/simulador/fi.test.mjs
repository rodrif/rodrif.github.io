import assert from "node:assert/strict";
import { test } from "node:test";
import { blinks, codes, fiDelivers, fiFaultInfo, fiMeasure, fiObserve, fiPeak, fiRepairWire, fiReplace, fiSettle, newFi, setJumper } from "./fi.ts";
import { fiCases } from "./fi-cases.ts";
import { fiConnectors, fiParts, fiWires } from "./fi-circuit.ts";

const on = (fault = null, more = {}) => ({ ...newFi(fault), key: true, ...more });
const volts = (s, red, black = "fiCentral.4~") => fiMeasure(s, "V", red, black).value;
const ohms = (s, red, black) => fiMeasure({ ...s, key: false }, "Ω", red, black).value;
const between = (v, min, max, what) => assert.ok(v !== null && v >= min && v <= max, `${what}: ${v} fuera de ${min}–${max}`);
const pin = (n) => `fiCentral.${n}~`;
const start = (s) => fiSettle({ ...s, key: true, start: true });

test("el catálogo cierra: cada cable va a un pin que existe", () => {
  for (const w of fiWires) for (const end of [w.from, w.to]) {
    if (end === "masa") continue;
    const [part, p] = end.split(".");
    assert.ok(fiParts[part].pins[p], end);
    assert.ok(fiConnectors.some((c) => c.part === part && c.pins.includes(p)), end);
  }
});

test("valores del manual con la moto sana", () => {
  const s = on();
  between(volts(s, pin(6)), 4.75, 5.25, "5 V de sensores");
  between(volts(s, "fiUnidad.VCC~", "fiUnidad.SG~"), 4.75, 5.25, "5 V en la unidad");
  between(volts(s, pin(27)), 2.6, 3.2, "presión");
  between(volts(s, pin(14)), 2.7, 3.1, "temperatura del aire");
  between(volts(s, pin(24)), 2.7, 3.1, "temperatura del aceite");
  between(volts(s, pin(5)), 0.29, 0.71, "acelerador cerrado");
  between(volts({ ...s, throttleOpen: true }, pin(5)), 4.13, 4.76, "acelerador a fondo");
  between(volts(s, pin(26)), 3.6, 4.4, "inclinación derecha");
  between(volts({ ...s, tilted: true }, pin(26)), 0.7, 1.3, "inclinación a 55°");
  between(volts(s, "fiInyector.1~", "masa"), 11.5, 12.1, "alimentación del inyector");
  between(volts(s, pin(1), "masa"), 11.5, 12.1, "alimentación de la central");
  assert.deepEqual(codes(s), []);
});

test("con un conector suelto, el lado del cableado da lo que pide el manual", () => {
  const off = (id) => on(null, { unplugged: [id] });
  between(volts(off("fiTemperatura"), "fiTemperatura.1~", "masa"), 4.75, 5.25, "aceite");
  between(volts(off("fiUnidad"), "fiUnidad.TA~", "fiUnidad.SG~"), 4.75, 5.25, "aire");
  between(volts(off("fiUnidad"), "fiUnidad.PB~", "fiUnidad.SG~"), 3.8, 5.25, "presión");
  between(volts(off("fiInclinacion"), "fiInclinacion.1~", "fiInclinacion.3~"), 4.75, 5.25, "inclinación");
});

test("resistencias del manual", () => {
  between(ohms(on(null, { unplugged: ["fiTemperatura"] }), "fiTemperatura.1", "fiTemperatura.2"), 2500, 2800, "aceite a 20 °C");
  between(ohms(on(), pin(14), pin(4)), 1000, 4000, "aire");
  between(ohms(on(null, { unplugged: ["fiInyector"] }), "fiInyector.1", "fiInyector.2"), 9, 12, "inyector");
  between(ohms(on(), pin(2), "masa"), 0, 1, "masa de la central");
  between(ohms(on("corto:fi-gris-azul", { unplugged: ["fiUnidad"] }), "fiUnidad.TA~", "masa"), 0, 1, "corto");
  assert.equal(ohms(on("corte:fi-gris-azul", { unplugged: ["fiUnidad"] }), pin(14), "fiUnidad.TA~"), null);
  assert.equal(fiMeasure(on(), "Ω", pin(6), pin(4)).reason, "tension");
});

test("cada falla de señal da su código, sea sensor, corte o corto", () => {
  const same = { 1: ["map", "corte:fi-verde-claro-amarillo", "corto:fi-verde-claro-amarillo"], 7: ["eot", "corte:fi-amarillo-azul", "corto:fi-amarillo-azul", "corte:fi-verde-blanco-temperatura"], 8: ["tp", "corte:fi-amarillo", "corto:fi-amarillo"], 9: ["iat", "corte:fi-gris-azul", "corto:fi-gris-azul"], 54: ["inclinacion", "corte:fi-rojo-azul", "corto:fi-rojo-azul", "corte:fi-amarillo-rojo-inclinacion"], 12: ["corte:fi-rosa-blanco", "corte:fi-negro-azul-inyector"] };
  for (const [code, faults] of Object.entries(same)) for (const f of faults) assert.deepEqual(codes(on(f)), [Number(code)], f);
  assert.deepEqual(codes(on("corte:fi-verde-blanco")), [1, 8, 9]);
  assert.deepEqual(codes(on("corto:fi-amarillo-rojo")), [1, 8, 54]);
});

test("el de oxígeno aparece caliente y a más de 6.000 rpm, y queda guardado", () => {
  const road = (more) => fiSettle({ ...on("oxigeno"), stored: [], running: true, ...more });
  assert.deepEqual(road({ rpm: 7000, hot: false }).stored, []);
  assert.deepEqual(road({ rpm: 4000, hot: true }).stored, []);
  assert.deepEqual(road({ rpm: 7000, hot: true }).stored, [21]);
  assert.deepEqual(codes(on(null, { running: true, rpm: 7000, hot: true })), []);
});

test("arranca o no según la falla", () => {
  assert.equal(start(newFi(null)).running, true);
  for (const f of ["map", "tp", "iat", "eot", "inclinacion", "oxigeno", "fusible10", "mil"]) assert.equal(start(newFi(f)).running, true, f);
  for (const f of ["ckp", "corte:fi-negro-azul-central", "corte:fi-rosa-blanco", "corte:fi-marron", "corte:fi-azul-amarillo", "corte:fi-rojo"]) assert.equal(start(newFi(f)).running, false, f);
  assert.deepEqual(newFi("ckp").stored, []);
  assert.ok(fiPeak(on(null, { start: true }), pin(12), pin(23)) >= 0.7);
  assert.ok(fiPeak(on("ckp", { start: true }), pin(12), pin(23)) < 0.7);
});

test("la luz: control, parpadeo, fija y memoria", () => {
  assert.equal(fiObserve(on()).light, "apagada");
  assert.equal(fiObserve(on()).bulb, true);
  assert.equal(fiObserve(on("fusible10")).bulb, false);
  const broken = on("eot");
  assert.deepEqual(fiObserve(broken).shown, [7]);
  assert.equal(fiObserve({ ...broken, running: true, rpm: 3000 }).light, "fija");
  const { state } = fiReplace(broken, "fiTemperatura");
  assert.equal(fiObserve(state).light, "apagada");
  assert.deepEqual(fiObserve(setJumper(state, true)).shown, [7]);
  assert.equal(fiObserve(on("corto:fi-azul")).light, "fija");
  assert.deepEqual(blinks([29]).filter((b) => b.on).map((b) => b.ms), [1300, 1300, ...Array(9).fill(500)]);
});

test("borrado de la memoria", () => {
  const repaired = { ...fiReplace(on("eot"), "fiTemperatura").state };
  const removed = setJumper(setJumper(repaired, true), false);
  assert.equal(removed.eraseReady, true);
  assert.deepEqual(setJumper(removed, true).stored, []);
  assert.deepEqual(setJumper({ ...removed, eraseReady: false }, true).stored, [7]);
  /* Con la falla presente vuelve a guardarse. */
  const still = setJumper(setJumper(setJumper(on("eot"), true), false), true);
  assert.deepEqual(still.stored, [7]);
});

test("los casos se resuelven solo con su reparación y con la memoria limpia", () => {
  assert.equal(fiDelivers(newFi(null)).ok, true);
  for (const c of fiCases) {
    assert.equal(fiDelivers(newFi(c.fault)).ok, false, c.id);
    const { fix } = fiFaultInfo(c.fault);
    const wrong = fiReplace(on(c.fault), "fiCentral");
    assert.equal(wrong.needed, false);
    assert.equal(fiDelivers({ ...wrong.state, key: false }).ok, false, `caso ${c.id} con central nueva`);
    const { state, needed } = "part" in fix ? fiReplace(on(c.fault), fix.part) : fiRepairWire(on(c.fault), fix.wire);
    assert.ok(needed);
    if (state.stored.length) assert.match(fiDelivers(state).reason, /guardado/);
    const clean = setJumper({ ...setJumper(setJumper(setJumper(state, true), false), true) }, false);
    assert.equal(fiDelivers(clean).ok, true, `caso ${c.id}: ${fiDelivers(clean).reason}`);
  }
});
