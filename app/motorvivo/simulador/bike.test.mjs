/* node --test app/motorvivo/simulador/bike.test.mjs */
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyFuses, delivers, measure, newBike, observe, repairWire, replacePart } from "./bike.ts";
import { faults } from "./circuit.ts";
import { invoice } from "./costs.ts";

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
  for (const [id, { fix }] of Object.entries(faults)) {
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
  assert.deepEqual(invoice([{ kind: "medir" }, { kind: "pieza", part: "fusible15" }]), { minutes: 3, labour: 6, materials: 3, total: 9 });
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
