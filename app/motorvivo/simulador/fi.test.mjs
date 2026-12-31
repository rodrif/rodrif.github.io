import assert from "node:assert/strict";
import { test } from "node:test";
import { discard, fiFaults, hint, narrow, placesLeft, randomFault, complaintFor, shortPath, stepText, suspectsFor } from "./fi-diagnosis.ts";
import { blinks, codes, fiActuate, fiDelivers, fiEcuData, fiFaultInfo, fiFlow, fiMeasure, fiObserve, fiPeak, fiPressure, fiRepairWire, fiReplace, fiSettle, newFi, setJumper } from "./fi.ts";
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

test("línea de nafta y ralentí", () => {
  assert.equal(fiPressure(on()), 294);
  assert.ok(fiFlow(on()) >= 120);
  assert.equal(fiPressure(newFi(null)), 0);
  /* La manguera solo baja la presión; la bomba, las dos cosas. */
  assert.ok(fiPressure(on("manguera")) < 294 && fiFlow(on("manguera")) >= 120);
  assert.ok(fiPressure(on("bomba-debil")) < 294 && fiFlow(on("bomba-debil")) < 120);
  assert.equal(fiPressure(on("inyector-tapado")), 294);
  assert.equal(fiPressure(on("bomba")), 0);
  assert.deepEqual(newFi("bomba").stored, []);
  const loose = on(null, { unplugged: ["fiRalenti"] });
  between(ohms(loose, "fiRalenti.1A", "fiRalenti.1B"), 110, 150, "bobina azul");
  between(ohms(loose, "fiRalenti.2A", "fiRalenti.2B"), 110, 150, "bobina marrón");
  assert.equal(ohms(on("ralenti", { unplugged: ["fiRalenti"] }), "fiRalenti.1A", "fiRalenti.1B"), null);
  for (const f of ["ralenti", ...["fi-azul-blanco", "fi-azul-negro", "fi-marron-blanco", "fi-marron-negro"].flatMap((w) => [`corte:${w}`, `corto:${w}`])]) assert.deepEqual(codes(on(f)), [29], f);
  assert.equal(start(newFi("ralenti")).running, true);
});

test("cada falla se nota, tiene queja, se arregla y se puede ubicar", () => {
  const all = fiFaults();
  assert.ok(all.length >= 55);
  for (const c of fiCases) assert.ok(all.includes(c.fault), c.id);
  for (const f of all) {
    assert.doesNotMatch(complaintFor(f), /no sé decirte/, f);
    const { fix } = fiFaultInfo(f);
    const { state } = "part" in fix ? fiReplace(on(f), fix.part) : fiRepairWire(on(f), fix.wire);
    assert.equal(fiDelivers({ ...state, stored: [] }).ok, true, f);
    const path = shortPath(f);
    const left = path.length ? path.at(-1).next : suspectsFor(f);
    assert.ok(left.includes(f) && placesLeft(left) === 1, `${f}: quedan ${placesLeft(left)}`);
    for (const step of path) assert.doesNotMatch(stepText(step), /Batería: Negativo.*Ω|Ω.*Batería/, f);
  }
});

test("cada lectura descarta sin perder la falla real", () => {
  const reading = (f, tool, red, black, more = {}) => ({ tool, red, black, bike: { ...on(f), ...more }, repaired: [] });
  for (const f of ["tp", "corto:fi-amarillo", "corte:fi-amarillo", "manguera", "ckp", "ralenti", "corte:fi-verde-blanco"]) {
    let left = suspectsFor(f);
    for (const r of [reading(f, "luz", "", ""), reading(f, "V", pin(5), pin(4)), reading(f, "V", "fiUnidad.THL~", "masa"), reading(f, "Ω", "fiUnidad.THL~", "masa", { key: false, unplugged: ["fiUnidad"] }), reading(f, "presion", "", ""), reading(f, "P", "fiCaptador.P~", "fiCaptador.M~", { start: true })]) {
      const next = narrow(left, f, r);
      assert.ok(next.includes(f) && next.length <= left.length, f);
      left = next;
    }
  }
  /* Sensor muerto y cable a masa dan 0 V: los separa la continuidad. */
  const both = ["tp", "corto:fi-amarillo"];
  assert.deepEqual(narrow(both, "tp", reading("tp", "V", pin(5), pin(4))), both);
  assert.deepEqual(narrow(both, "tp", reading("tp", "Ω", "fiUnidad.THL~", "masa", { key: false, unplugged: ["fiUnidad"] })), ["tp"]);
  assert.deepEqual(discard(both, [{ part: "fiUnidad" }]), ["corto:fi-amarillo"]);
});

test("pistas y sorteo", () => {
  assert.match(hint(0, suspectsFor("tp"), "tp"), /luz de falla/);
  assert.match(hint(2, suspectsFor("manguera"), "manguera"), /200 kPa/);
  assert.match(hint(2, ["tp"], "tp"), /Unidad de sensores/);
  for (let i = 0; i < 10; i++) assert.notEqual(randomFault("tp"), "tp");
});

test("escáner: lo que la central ve y lo que cree", () => {
  const idle = fiEcuData(on());
  between(idle.tp, 0, 2, "acelerador cerrado");
  between(fiEcuData(on(null, { throttleOpen: true })).tp, 97, 100, "acelerador a fondo");
  between(idle.eot, 18, 23, "aceite frío");
  between(idle.iat, 22, 28, "aire");
  between(idle.map, 98, 104, "presión atmosférica");
  const warm = { running: true, hot: true };
  between(fiEcuData(on(null, warm)).eot, 77, 84, "aceite caliente");
  assert.equal(fiEcuData(on(null, warm)).rpm, 1400);
  /* Los voltios del escáner son los de la caja de pines. */
  between(idle.eotV - volts(on(), pin(24)), -0.05, 0.05, "mismo dato");
  /* Con código, muestra el valor de reemplazo del manual. */
  assert.equal(fiEcuData(on("eot")).eot, 151);
  assert.equal(fiEcuData(on("iat")).iat, 35);
  assert.equal(fiEcuData(on("tp", { throttleOpen: true })).tp, 0);
  assert.equal(fiEcuData(on("map")).map, 101.3);
  /* Corridos: sin código, pero el dato es falso. */
  assert.deepEqual(codes(on("eot-corrido", warm)), []);
  assert.ok(fiEcuData(on("eot-corrido", warm)).eot < 50);
  assert.deepEqual(codes(on("tp-corrido")), []);
  assert.ok(fiEcuData(on("tp-corrido")).tp > 5);
  assert.ok(volts(on("tp-corrido"), pin(5)) > 0.71);
  assert.equal(fiEcuData(on("ckp", { start: true })).rpm, 0);
  assert.equal(fiEcuData(on(null, { start: true })).rpm, 400);
});

test("escáner: comunicación y pruebas activas", () => {
  const link = (f, more) => fiObserve(on(f, more)).scanner;
  assert.deepEqual(link(null), { on: true, link: true });
  assert.deepEqual(link("corte:fi-amarillo-escaner"), { on: true, link: false });
  for (const f of ["corte:fi-negro-azul-conector", "corte:fi-verde-negro-conector"]) assert.deepEqual(link(f), { on: false, link: false }, f);
  assert.deepEqual(fiObserve({ ...newFi(null) }).scanner, { on: false, link: false });
  assert.deepEqual(link("corte:fi-negro-azul-central"), { on: true, link: false });
  for (const what of ["bomba", "inyector", "luz"]) assert.equal(fiActuate(on(), what), true, what);
  assert.equal(fiActuate(on("bomba"), "bomba"), false);
  assert.equal(fiActuate(on("inyector"), "inyector"), false);
  assert.equal(fiActuate(on("inyector-tapado"), "inyector"), true);
  assert.equal(fiActuate(on("mil"), "luz"), false);
  /* La lista en vivo descarta sin perder la falla. */
  const left = narrow(suspectsFor("eot-corrido"), "eot-corrido", { tool: "datos", red: "", black: "", bike: on("eot-corrido", { running: true, hot: true }), repaired: [] });
  assert.deepEqual(left, ["eot-corrido"]);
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
