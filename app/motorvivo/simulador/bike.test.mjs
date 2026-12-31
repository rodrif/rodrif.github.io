/* node --test app/motorvivo/simulador/bike.test.mjs */
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyFuses, compressionTest, delivers, engine, sparkTest, waveform, testLamp, measure, newBike, observe, repairWire, replacePart } from "./bike.ts";
import { faultInfo } from "./circuit.ts";
import { feel, mechanics, MECHANICAL } from "./mech.ts";
import { cases } from "./cases.ts";
import { bestStep, hint, lessonFor, narrow, placesLeft, shortPath, suspectsFor } from "./diagnosis.ts";
import { allFaults, complaintFor, randomCase } from "./random.ts";
import { invoice } from "./costs.ts";
import { canClose, canOpen, closeStep, doJob, openStep, pathTo, verdict, gaugeOf, CHECK_IDS, checkOf } from "./teardown.ts";

const on = (fault, extra = {}) => applyFuses({ ...newBike(fault), key: true, ...extra });
const press = (fault, extra = {}) => on(fault, { start: true, ...extra });
const volts = (s, red, black = "masa") => measure(s, "V", red, black).value;
const start = (s) => (({ relay, lamp, motor }) => ({ relay, lamp, motor }))(observe(s));
const near = (value, expected, margin = 0.2) => assert.ok(Math.abs(value - expected) <= margin, `${value} no está cerca de ${expected}`);

test("moto sana", () => {
  near(volts(newBike(null), "bateria.+", "bateria.-"), 13.0);
  assert.equal(on(null).blown.length, 0);
  assert.deepEqual(start(on(null)), { relay: false, lamp: true, motor: "quieto" });
  assert.deepEqual(start(press(null)), { relay: true, lamp: true, motor: "gira" });
  const cranking = volts(press(null), "bateria.+", "bateria.-");
  assert.ok(cranking > 9.6 && cranking < 11.8, `tensión al arrancar: ${cranking}`);
});

test("seguridad: con marcha hace falta el embrague", () => {
  assert.equal(observe(press(null, { neutral: false })).relay, false);
  assert.equal(observe(press(null, { neutral: false, clutch: true })).motor, "gira");
  assert.equal(observe(on(null, { neutral: false, clutch: true })).lamp, false);
});

test("comprobaciones del manual", () => {
  /* Línea de tierra: conector suelto, lado del cableado, Verde/Rojo a masa. */
  const open = { ...newBike(null), unplugged: ["rele-4p"] };
  assert.ok(measure(open, "Ω", "rele.S-~", "masa").value !== null);
  assert.equal(measure({ ...open, neutral: false }, "Ω", "rele.S-~", "masa").reason, "abierto");
  assert.ok(measure({ ...open, neutral: false, clutch: true }, "Ω", "rele.S-~", "masa").value < 1);
  /* Línea de alimentación: Amarillo/Rojo solo tiene tensión al pulsar. */
  near(volts(on(null), "rele.S+"), 0, 0.05);
  assert.ok(volts(press(null), "rele.S+") > 9);
  /* Diodo: conduce en un solo sentido. */
  const loose = { ...newBike(null), unplugged: ["diodo"] };
  assert.ok(measure(loose, "Ω", "diodo.A", "diodo.K").value !== null);
  assert.equal(measure(loose, "Ω", "diodo.K", "diodo.A").reason, "abierto");
});

test("ohmímetro", () => {
  assert.equal(measure(on(null), "Ω", "bateria.+", "bateria.-").reason, "tension");
  near(measure({ ...newBike(null), unplugged: ["rele-4p"] }, "Ω", "rele.S+", "rele.S-").value, 4);
  assert.equal(measure({ ...newBike("fusible"), unplugged: ["fusible15"] }, "Ω", "fusible15.1", "fusible15.2").reason, "abierto");
});

test("síntoma y medición de cada falla", () => {
  assert.equal(observe(press("fusible")).lamp, false);
  near(volts(on("fusible"), "llave.BAT1"), 0, 0.05);
  near(volts(on("fusible"), "fusible15.1"), 13);

  assert.notEqual(observe(press("bateria")).motor, "gira");
  assert.ok(volts(press("bateria"), "bateria.+", "bateria.-") < 9);

  assert.deepEqual(start(press("contacto")), { relay: true, lamp: true, motor: "quieto" });
  assert.ok(volts(press("contacto"), "rele.B", "rele.M") > 11);

  assert.deepEqual(start(press("escobillas")), { relay: true, lamp: true, motor: "quieto" });
  assert.ok(volts(press("escobillas"), "motor.+") > 12);

  assert.equal(observe(press("boton")).relay, false);
  assert.ok(volts(press("boton"), "boton.IG") > 12);
  near(volts(press("boton"), "boton.ST"), 0, 0.05);

  assert.equal(observe(press("verde-rojo")).relay, false);
  assert.equal(observe(press("verde-rojo", { clutch: true })).motor, "gira");

  assert.equal(observe(press("masa")).motor, "lento");
  assert.ok(volts(press("masa"), "masa", "bateria.-") > 4);
  assert.ok(volts(press("masa"), "bateria.+", "bateria.-") > 11.5);

  assert.deepEqual(press("corto").blown, ["fusible10"]);
  assert.equal(observe(press("corto")).lamp, false);
  assert.deepEqual(on("corto").blown, []);
});

test("cada falla se resuelve solo con su reparación", () => {
  assert.ok(delivers(newBike(null)));
  for (const { fault: id } of cases) {
    const { fix } = faultInfo(id);
    const bike = press(id);
    assert.equal(delivers(bike), false, id);
    const wrong = replacePart(bike, "embrague");
    assert.equal(wrong.needed, false);
    assert.equal(delivers(wrong.state), false, id);
    const { state, needed } = "part" in fix ? replacePart(bike, fix.part) : repairWire(bike, fix.wire);
    assert.ok(needed, id);
    const ready = state.blown.length ? replacePart(state, state.blown[0]).state : state;
    assert.ok(delivers(ready), id);
  }
  /* Con el cable en corto, el fusible nuevo se vuelve a quemar. */
  const again = replacePart(press("corto"), "fusible10").state;
  assert.deepEqual(applyFuses({ ...again, start: true }).blown, ["fusible10"]);
});

test("factura: medir y cambiar un fusible", () => {
  assert.deepEqual(invoice([{ kind: "medir" }, { kind: "pieza", part: "fusible15" }]), { minutes: 3, labour: 6, materials: 3, hints: 0, total: 9 });
});

const left = { turn: "izquierda" };
const right = { turn: "derecha" };
const turns = (s) => Object.values(observe(s).turns).join();

test("luces y bocina sanas", () => {
  assert.equal(observe(on(null, { brakeFront: true })).stop, "encendida");
  assert.equal(observe(on(null, { brakeRear: true })).stop, "encendida");
  assert.equal(turns(on(null, left)), "encendida,apagada,encendida,apagada");
  assert.equal(turns(on(null, right)), "apagada,encendida,apagada,encendida");
  assert.equal(turns(on(null, { ...left, flash: false })), "apagada,apagada,apagada,apagada");
  assert.equal(observe(on(null, left)).turnLamp, "encendida");
  assert.equal(observe(on(null, left)).fastBlink, false);
  assert.equal(observe(on(null, { horn: true })).horn, "suena");
  /* Todo junto no quema fusibles. */
  assert.deepEqual(on(null, { ...left, horn: true, brakeFront: true, brakeRear: true, start: true }).blown, []);
});

test("fallas de luces y bocina", () => {
  assert.equal(observe(on("freno-delantero", { brakeFront: true })).stop, "apagada");
  assert.equal(observe(on("freno-delantero", { brakeRear: true })).stop, "encendida");

  near(volts(on("filamento", { brakeRear: true }), "stop.F", "stop.G"), 12.8, 0.3);
  assert.equal(measure({ ...newBike("filamento"), unplugged: ["stop"] }, "Ω", "stop.F", "stop.G").reason, "abierto");
  assert.ok(measure({ ...newBike(null), unplugged: ["stop"] }, "Ω", "stop.F", "stop.G").value < 1.5);

  near(volts(on("fusible-giros"), "fusible5.1"), 13);
  near(volts(on("fusible-giros"), "fusible5.2"), 0, 0.05);

  near(volts(on("destellador", left), "destellador.B", "destellador.E"), 13);
  near(volts(on("destellador", left), "destellador.L"), 0, 0.05);

  assert.equal(observe(on("lampara-giro", right)).fastBlink, true);
  assert.equal(observe(on("lampara-giro", left)).fastBlink, false);
  assert.ok(volts(on("lampara-giro", right), "giroTD.1", "giroTD.2") > 12);
  assert.equal(observe(on("cable-giro", left)).fastBlink, true);
  near(volts(on("cable-giro", left), "giroTI.1"), 0, 0.05);

  assert.equal(observe(on("bocina", { horn: true })).horn, "suena apenas");
  assert.ok(volts(on("bocina", { horn: true }), "botonBocina.BAT3", "botonBocina.HO") > 9);

  const braking = observe(on("masa-trasera", { brakeRear: true }));
  assert.notEqual(braking.stop, "apagada");
  assert.equal(Object.values(braking.turns).includes("débil"), true);
  assert.ok(volts(on("masa-trasera", { brakeRear: true }), "stop.G") > 3);
});

test("fallas generadas: todas se notan, tienen queja y se arreglan", () => {
  const ids = allFaults();
  assert.ok(ids.length > 60, `${ids.length} fallas`);
  for (const id of ids) {
    const bike = newBike(id);
    assert.equal(delivers(bike), false, id);
    const { complaint, system } = complaintFor(id);
    assert.ok(complaint.length > 10 && ["arranque", "luces", "carga", "encendido", "mecanica"].includes(system), id);
    const { fix } = faultInfo(id);
    const { state } = "part" in fix ? replacePart(bike, fix.part) : repairWire(bike, fix.wire);
    assert.ok(delivers(state), id);
  }
});

test("lámpara de prueba", () => {
  assert.equal(testLamp(on(null), "bateria.+", "masa"), "encendida");
  assert.equal(testLamp(newBike(null), "llave.BAT2", "masa"), "apagada");
  /* Contacto sulfatado: el tester ve tensión, la lámpara no prende. */
  const bad = on("sulfato:negro-freno-del");
  assert.ok(volts(bad, "frenoDel.1") > 12.5);
  assert.equal(testLamp(bad, "frenoDel.1", "masa"), "apagada");
  assert.equal(testLamp(on(null), "frenoDel.1", "masa"), "encendida");
});

test("el sorteo respeta el sistema y no repite", () => {
  for (const scope of ["arranque", "luces", "carga", "encendido", "mecanica"]) assert.equal(randomCase(scope, null, () => 0).system, scope);
  const first = randomCase("todo", null, () => 0.5);
  assert.notEqual(randomCase("todo", first.fault, () => 0.5).fault, first.fault);
});

test("el camino corto aísla cada falla", () => {
  for (const id of [...allFaults(), ...cases.map((c) => c.fault)]) {
    const { system } = complaintFor(id);
    const path = shortPath(id, system);
    assert.ok(path.length <= 5, `${id}: ${path.length} pasos`);
    const left = path.length ? path.at(-1).next : suspectsFor(id);
    assert.ok(left.includes(id) && placesLeft(left) === 1, id);
    assert.ok(lessonFor(id).href.startsWith("/motorvivo/"));
  }
});

test("cada medición descarta sin perder la falla real", () => {
  const id = "corte:gris";
  const bike = on(id, { turn: "izquierda" });
  const reading = { tool: "V", red: "destellador.B", black: "masa", bike, repaired: [], started: false };
  const all = suspectsFor(id);
  const left = narrow(all, id, reading);
  assert.ok(left.includes(id) && placesLeft(left) < placesLeft(all));
  /* Medir la batería no aporta nada. */
  assert.equal(narrow(left, id, { ...reading, red: "bateria.+" }).length, left.length);
  /* Seguir los pasos sugeridos con el tester llega a un solo lugar. */
  let suspects = all;
  for (let i = 0; i < 6 && placesLeft(suspects) > 1; i++) {
    const step = bestStep(suspects, id, "luces");
    suspects = step.kind === "fusibles" ? step.next : narrow(suspects, id, { tool: "V", red: step.point, black: "masa", bike: on(id, step.change), repaired: [], started: false });
  }
  assert.equal(placesLeft(suspects), 1);
  assert.match(hint(2, suspects, id, "luces"), /Gris/);
});

test("reparar otra cosa y seguir midiendo no pierde la falla", () => {
  const started = press("corto");
  const { state } = replacePart(started, "fusible10");
  const bike = applyFuses({ ...state, start: false });
  const left = narrow(suspectsFor("corto"), "corto", { tool: "V", red: "boton.IG", black: "masa", bike, repaired: [{ part: "fusible10" }], started: true });
  assert.ok(left.includes("corto"));
});

const road = { running: true, rpm: 5000, headlight: "alta" };
const alternating = (s, red, black = "masa") => measure(s, "V~", red, black).value;

test("motor en marcha: valores del manual", () => {
  const bike = on(null, road);
  const charging = volts(bike, "bateria.+", "bateria.-");
  assert.ok(charging > 13.4 && charging < 15.5, `carga ${charging}`);
  const light = alternating(bike, "faro.H", "faro.G");
  assert.ok(light >= 12 && light <= 13, `luces ${light}`);
  /* La continua no ve la alterna, y al revés. */
  near(volts(bike, "faro.H", "faro.G"), 0, 0.1);
  near(alternating(bike, "bateria.+", "bateria.-"), 0, 0.3);
  const loose = { ...newBike(null), unplugged: ["alternador"] };
  const charge = measure(loose, "Ω", "alternador.W", "masa").value;
  const lamps = measure(loose, "Ω", "alternador.Y", "masa").value;
  assert.ok(charge >= 0.3 && charge <= 1.1 && lamps >= 0.1 && lamps <= 1);
  assert.equal(measure(bike, "Ω", "faro.H", "faro.G").reason, "tension");
});

test("el motor arranca y se para", () => {
  const started = engine(press(null));
  assert.equal(engine(press("icm")).running, false);
  assert.equal(started.running, true);
  assert.equal(started.start, false);
  assert.equal(engine({ ...started, key: false }).running, false);
  assert.equal(engine(press("escobillas")).running, false);
  assert.equal(engine(on(null)).running, false);
});

test("fallas de carga y luces en marcha", () => {
  const seen = (f, extra = {}) => observe(on(f, { ...road, ...extra }));
  assert.equal(seen("regulador-carga").charge, "no carga");
  assert.ok(alternating(on("regulador-carga", road), "regulador.W") > 15);
  assert.equal(seen("estator-carga").charge, "no carga");
  near(alternating(on("estator-carga", road), "regulador.W"), 0, 0.3);
  assert.equal(seen("regulador-alto").charge, "sobrecarga");
  assert.equal(seen("regulador-luz").glare, true);
  assert.ok(volts(on("corte:rojo-blanco", road), "regulador.B") - volts(on("corte:rojo-blanco", road), "bateria.+") > 1.5);
  /* Sin masa el regulador no limita ni carga. */
  assert.equal(seen("corte:verde-regulador").glare, true);
  assert.equal(seen("corte:verde-regulador").charge, "no carga");
  assert.equal(seen("faro-baja").high, "encendida");
  assert.equal(seen("faro-baja", { headlight: "baja" }).lowBeam, "apagada");
});

const peak = (s, red, black = "masa") => waveform(s, red, black).peak;

test("encendido: mínimos del manual", () => {
  const bike = press(null);
  assert.ok(peak(bike, "captador.P") >= 0.7 && peak(bike, "captador.P") < 5);
  assert.ok(peak(bike, "bobinaEnc.P") >= 100);
  assert.equal(sparkTest(bike), "hay chispa");
  assert.equal(sparkTest(on(null)), "sin girar");
  /* Con el conector del módulo suelto se mide el captador desde el cableado, como pide el manual. */
  const loose = { ...bike, unplugged: ["icm"] };
  assert.ok(peak(loose, "icm.P~", "icm.G~") >= 0.7);
  near(volts({ ...on(null), unplugged: ["icm"] }, "icm.B~", "icm.G~"), 13);
  /* La señal se repite en cada vuelta. */
  const w = waveform(bike, "bobinaEnc.P", "masa");
  near(w.at(0.05), w.at(0.05 + w.turn), 0.5);
});

test("fallas de encendido", () => {
  for (const f of ["bujia", "captador", "captador-debil", "icm", "bobina-encendido", "corte:negro-amarillo", "corte:verde-icm", "sulfato:rojo-negro-icm", "sulfato:negro-amarillo", "corte:azul-amarillo"]) {
    const o = observe(press(f));
    assert.equal(o.motor, "gira", f);
    assert.equal(o.spark, false, f);
  }
  assert.equal(sparkTest(press("bujia")), "hay chispa");
  assert.ok(peak(press("bobina-encendido"), "bobinaEnc.P") >= 100);
  near(peak(press("captador"), "captador.P"), 0, 0.05);
  assert.ok(peak(press("captador-debil"), "captador.P") < 0.7);
  assert.ok(peak(press("icm"), "icm.P") >= 0.7);
  near(peak(press("icm"), "icm.C"), 0, 0.1);
  /* Sulfatado: suelto marca batería; enchufado, casi nada. */
  const bad = on("sulfato:rojo-negro-icm");
  near(volts({ ...bad, unplugged: ["icm"] }, "icm.B~"), 13);
  assert.ok(volts(bad, "icm.B") < 3);
  /* Sin masa el módulo tiene tensión en sus dos cables. */
  assert.ok(volts(on("corte:verde-icm"), "icm.G") > 9);
});

test("motor: compresión y holgura del manual", () => {
  const open = { ...newBike(null), throttleOpen: true };
  near(compressionTest(open), 1402, 10);
  /* Con el acelerador cerrado la medida engaña. */
  assert.ok(compressionTest(newBike(null)) < 1000);
  assert.equal(compressionTest({ ...newBike("escobillas"), throttleOpen: true }), null);
  assert.equal(feel(null, "adm", 0.08), "roza apenas");
  assert.equal(feel(null, "esc", 0.12), "roza apenas");
  assert.equal(feel("apretada-esc", "esc", 0.12), "no entra");
  assert.equal(feel("floja-esc", "esc", 0.12), "pasa floja");
});

test("la prueba con aceite separa segmentos de válvulas", () => {
  const rise = (f) => compressionTest({ ...newBike(f), throttleOpen: true, oil: true }) - compressionTest({ ...newBike(f), throttleOpen: true });
  assert.ok(rise("segmentos") > 150 && rise("segmentos-rotos") > 150);
  assert.ok(rise("valvula-esc") < 50 && rise("valvula-adm") < 50);
});

test("fallas mecánicas: arrancan o no según la compresión", () => {
  for (const f of ["valvula-adm", "valvula-esc", "segmentos-rotos", "distribucion"]) {
    const o = observe(press(f));
    assert.ok(o.spark && !o.starts, f);
    assert.equal(engine(press(f)).running, false, f);
  }
  assert.equal(engine(press("retenes")).running, true);
  assert.equal(mechanics("distribucion").leak.path, "ninguna");
  /* A simple vista, sin compresión se confunde con sin chispa. */
  const group = suspectsFor("valvula-esc");
  assert.ok(group.includes("icm") && group.includes("bujia"));
  assert.equal(MECHANICAL.length, 20);
  /* La compresión sola no alcanza para nombrar la pieza. */
  const measured = narrow(suspectsFor("apretada-esc"), "apretada-esc", { tool: "C", red: "", black: "", bike: { ...newBike("apretada-esc"), throttleOpen: true }, repaired: [], started: false });
  assert.ok(placesLeft(measured) > 1);
  /* Sin el pistón arriba, la prueba de fugas no descarta. */
  const leak = (tdc) => narrow(measured, "apretada-esc", { tool: "F", red: "", black: "", bike: { ...newBike("apretada-esc"), tdc }, repaired: [], started: false });
  assert.equal(leak(false).length, measured.length);
  assert.deepEqual(leak(true).sort(), ["apretada-esc", "valvula-esc-leve"]);
});

test("desarme: orden de abrir y cerrar", () => {
  assert.equal(canOpen([], "levas"), false);
  assert.equal(canOpen(["tapa"], "levas"), true);
  assert.equal(canClose(["tapa", "levas"], "tapa"), false);
  assert.equal(canClose(["tapa", "levas"], "levas"), true);
});

test("desarme: sano todo dentro de límite y cada falla se separa de sana", () => {
  for (const id of CHECK_IDS) if (checkOf(id).kind === "medida") assert.equal(verdict(null, id, gaugeOf(id)), "dentro", id);
  /* Las holguras se separan con las pruebas del banco, no con el desarme. */
  const opened = ["leva-gastada", "culata-alabeada", "valvula-adm", "valvula-esc", "valvula-adm-leve", "valvula-esc-leve", "guias", "cilindro-gastado", "piston-gastado", "segmentos", "segmentos-rotos", "junta-culata", "retenes"];
  for (const f of opened) assert.ok(CHECK_IDS.some((id) => verdict(f, id, gaugeOf(id)) !== verdict(null, id, gaugeOf(id))), f);
});

test("desarme: cilindro gastado se nota arriba y no abajo", () => {
  assert.equal(verdict("cilindro-gastado", "cil-abajo", "interior"), "dentro");
  assert.equal(verdict("cilindro-gastado", "cil-arriba", "interior"), "fuera");
});

test("desarme: con otro instrumento no se descarta nada", () => {
  assert.equal(verdict("cilindro-gastado", "cil-arriba", "calibre"), "sin valor");
});

test("desarme: la junta nueva no cura la culata alabeada; cerrar la culata sí cura la junta", () => {
  const s = openStep(openStep(openStep(newBike("culata-alabeada"), "tapa"), "levas"), "culata");
  assert.equal(doJob(newBike("culata-alabeada"), "juntaCulata").state.fault, "culata-alabeada");
  const junta = openStep(openStep(openStep(newBike("junta-culata"), "tapa"), "levas"), "culata");
  assert.equal(closeStep(junta, "culata").cured, "juntaCulata");
  assert.ok(s.open.includes("culata"));
});

test("desarme: segmentos no curan el cilindro; el cilindro cura los segmentos", () => {
  const seg = doJob(newBike("cilindro-gastado"), "segmentos");
  assert.equal(seg.needed, false);
  assert.equal(seg.state.fault, "cilindro-gastado");
  const cil = doJob(newBike("segmentos"), "cilindro");
  assert.equal(cil.cured, "segmentos");
  assert.equal(cil.needed, false);
});

test("desarme: motor abierto no arranca ni se entrega", () => {
  const s = openStep(newBike(null), "tapa");
  assert.equal(engine({ ...s, key: true, start: true }).running, false);
  assert.equal(delivers({ ...s, key: true }), false);
});

test("desarme: caso 41 completo se entrega tras armar", () => {
  let s = newBike("cilindro-gastado");
  const steps = pathTo("piston");
  for (const step of steps) s = openStep(s, step);
  const job = doJob(s, "cilindro");
  s = job.state;
  for (const step of [...steps].reverse()) s = closeStep(s, step).state;
  assert.equal(s.open.length, 0);
  assert.equal(s.fault, null);
  assert.equal(delivers(applyFuses({ ...s, key: true })), true);
});
