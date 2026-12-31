import assert from "node:assert/strict";
import { test } from "node:test";
import { carCases } from "./car-cases.ts";
import { carFaults, complaintFor, discard, hint, narrow, placesLeft, randomFault, scanShows, shortPath, suspectsFor } from "./car-diagnosis.ts";
import { carModules, carWires } from "./car-net.ts";
import { carCodes, carDelivers, carErase, carFaultInfo, carMeasure, carObserve, carRepair, carScope, carSettle, cures, CODE_TEXT, newCar } from "./car.ts";

const on = (fault = null, more = {}) => ({ ...newCar(fault), key: true, ...more });
const ohms = (s, a = "dlc.6~", b = "dlc.14~") => carMeasure({ ...s, key: false }, "Ω", a, b).value;
const volts = (s, a, b = "masa") => carMeasure(s, "V", a, b).value;
const between = (v, min, max, what) => assert.ok(v !== null && v >= min && v <= max, `${what}: ${v} fuera de ${min}–${max}`);
const codes = (s, module) => carCodes(s).filter((c) => !module || c.module === module).map((c) => c.code);

test("cada cable va a un pin o a un empalme que existe", () => {
  for (const w of carWires) for (const end of [w.from, w.to]) {
    if (["masa", "contacto"].includes(end) || end.startsWith("j")) continue;
    const [m, pin] = end.replace("~", "").split(".");
    assert.ok(carModules[m].pins[pin], end);
  }
});

test("resistencias del manual", () => {
  const s = newCar(null);
  between(ohms(s), 54, 60, "red completa");
  const only = (keep) => ({ ...s, unplugged: ["central", "tablero", "abs", "eps", "srs"].filter((m) => m !== keep) });
  between(ohms(only("central")), 108, 132, "central");
  between(ohms(only("abs")), 108, 132, "ABS");
  for (const m of ["tablero", "eps", "srs"]) between(ohms(only(m)), 2340, 2860, m);
  between(ohms({ ...s, unplugged: ["abs"] }), 100, 125, "sin el ABS");
  assert.equal(carMeasure(on(), "Ω", "dlc.6~", "dlc.14~").reason, "tension");
});

test("tensiones del manual: H de 2,5 a 3,5 y L de 1,5 a 2,5", () => {
  const h = carScope(on(), "eps.5~");
  const l = carScope(on(), "eps.3~");
  between(h.rest, 2.4, 2.6, "H en reposo");
  between(h.talk, 3.4, 3.6, "H transmitiendo");
  between(l.rest, 2.4, 2.6, "L en reposo");
  between(l.talk, 1.4, 1.6, "L transmitiendo");
  between(volts(on(), "dlc.6~"), 2.5, 3.5, "H con el tester");
  between(volts(on(), "dlc.14~"), 1.5, 2.5, "L con el tester");
  between(volts(on(), "dlc.16~"), 12, 13, "batería en el conector");
  between(volts(on(), "abs.24~"), 0, 0.2, "masa del ABS");
});

test("sana: sin códigos y con todos contestando", () => {
  assert.deepEqual(carCodes(on()), []);
  const o = carObserve(on());
  assert.ok(Object.values(o.answers).every(Boolean));
  assert.ok(o.remote && o.doorWarning && o.autoLock && o.engine && !o.degraded);
  assert.equal(o.selfTest, "");
  assert.equal(carDelivers(newCar(null)).ok, true);
});

test("la tabla de códigos del manual: cada módulo que falta deja su marca en los demás", () => {
  const off = (m) => on(null, { unplugged: [m] });
  assert.deepEqual([codes(off("abs"), "central"), codes(off("abs"), "tablero")], [["U0121"], ["B1170"]]);
  assert.deepEqual([codes(off("eps"), "central"), codes(off("eps"), "tablero")], [["U0131"], ["B1183"]]);
  assert.deepEqual(codes(off("srs"), "tablero"), ["B1187"]);
  assert.deepEqual(codes(off("central"), "tablero"), ["B1168", "B1169"]);
  assert.deepEqual([codes(off("tablero"), "central"), codes(off("tablero"), "micu"), codes(off("tablero"), "inmo")], [["U0155"], ["B1011"], ["B1906"]]);
  assert.deepEqual([codes(off("micu"), "tablero"), codes(off("micu"), "inmo")], [["B1155", "B1156", "B1157", "B1159", "B1188"], ["B1905"]]);
  for (const f of ["corto:HL:habitáculo", "interno:eps", "corto:H:vano motor"]) assert.ok(codes(on(f), "central").includes("U0029"), f);
  assert.deepEqual([codes(on("corto:B"), "micu")[0], codes(on("corto:B"), "tablero")[0], codes(on("corto:B"), "inmo")[0]], ["B1000", "B1150", "B1900"]);
  for (const f of carFaults()) for (const c of carCodes(on(f))) assert.ok(CODE_TEXT[c.code], c.code);
});

test("módulo sin CAN contra módulo sin alimentación", () => {
  /* Mismos códigos en los demás, pero uno contesta por la línea K y el otro no. */
  const cut = on("corte:abs-H");
  const dead = on("corte:abs-masa");
  for (const m of ["central", "tablero"]) assert.deepEqual(codes(cut, m), codes(dead, m));
  assert.equal(carObserve(cut).answers.abs, true);
  assert.equal(carObserve(dead).answers.abs, false);
  between(volts(dead, "abs.24~"), 10, 13, "masa cortada");
});

test("el tablero pasa datos de una red a la otra", () => {
  const o = carObserve(on("corte:central-H"));
  assert.equal(o.autoLock, false);
  assert.equal(o.remote, true);
  assert.equal(o.selfTest, "1");
  assert.equal(carObserve(on("corte:micu-B")).selfTest, "2");
  assert.equal(carObserve(on("corte:tablero-masa")).selfTest, null);
});

test("cortos: el módulo culpable libera la red al desconectarlo", () => {
  between(ohms(newCar("interno:eps")), 0, 2, "corto dentro de la dirección");
  between(ohms({ ...newCar("interno:eps"), unplugged: ["eps"] }), 54, 62, "sin la dirección");
  between(ohms({ ...newCar("interno:eps"), unplugged: ["abs"] }), 0, 2, "sin el ABS sigue el corto");
  assert.equal(carObserve(on("interno:eps", { unplugged: ["eps"] })).engine, true);
  between(ohms({ ...newCar("corto:HL:vano motor"), unplugged: ["c201"] }), 100, 125, "red dividida");
  /* CAN-L a masa sigue andando al límite; CAN-H a masa no. */
  assert.equal(carObserve(on("corto:L:habitáculo")).degraded, true);
  assert.equal(carObserve(on("corto:L:habitáculo")).engine, true);
  assert.equal(carObserve(on("corto:H:habitáculo")).engine, false);
});

test("sin resistencia final anda, pero deja códigos guardados", () => {
  const s = newCar("final:abs");
  assert.deepEqual(carCodes({ ...s, key: true }), []);
  assert.equal(s.stored.length, 2);
  assert.match(carDelivers({ ...s, stored: [] }).reason, /al límite/);
});

test("el escáner borra solo a los que contestan", () => {
  const s = on("corte:tablero-masa");
  assert.ok(scanShows(s).stored.every((c) => carObserve(s).answers[c.module]));
  const fixed = carRepair(on("corte:abs-H"), { wire: "abs-H" }).state;
  assert.match(carDelivers(fixed).reason, /guardados/);
  assert.equal(carDelivers(carErase(fixed)).ok, true);
  /* Desconectar con la llave puesta deja códigos nuevos. */
  const poked = carSettle({ ...carSettle(on(null, { unplugged: ["eps"] })), unplugged: [] });
  assert.ok(poked.stored.some((c) => c.code === "U0131"));
});

test("cada falla se nota, tiene queja, se arregla y se puede ubicar", () => {
  const all = carFaults();
  assert.ok(all.length >= 45);
  for (const f of all) {
    assert.doesNotMatch(complaintFor(f), /no sé decirte/, f);
    const { fix } = carFaultInfo(f);
    assert.ok(cures(f, fix), f);
    assert.equal(carDelivers({ ...carRepair(on(f), fix).state, stored: [] }).ok, true, f);
    const path = shortPath(f);
    const left = path.length ? path.at(-1).next : suspectsFor(f);
    assert.ok(left.includes(f) && placesLeft(left) === 1, `${f}: quedan ${placesLeft(left)}`);
  }
  for (const c of carCases) {
    assert.ok(all.includes(c.fault), c.id);
    /* Cambiar un módulo sano no arregla nada. */
    const wrong = ["central", "tablero", "srs"].find((m) => !cures(c.fault, { module: m }));
    assert.equal(carDelivers({ ...carRepair(on(c.fault), { module: wrong }).state, stored: [] }).ok, false, c.id);
  }
});

test("un corto se arregla desde cualquier cable de esa zona, y no desde la otra", () => {
  assert.ok(cures("corto:HL:vano motor", { wire: "abs-L" }) && cures("corto:HL:vano motor", { wire: "eps-H" }));
  assert.ok(!cures("corto:HL:vano motor", { wire: "tronco-H" }) && !cures("corto:H:habitáculo", { wire: "tronco-L" }));
});

test("cada lectura descarta sin perder la falla real", () => {
  const base = (car, tool, red = "", black = "") => ({ tool, red, black, car, repaired: [] });
  for (const f of ["corte:abs-L", "corto:HL:vano motor", "interno:srs", "final:central", "fusible11", "internoB:inmo", "corte:rama-H", "mudo:eps"]) {
    let left = suspectsFor(f);
    for (const r of [base(on(f), "escaner"), base(newCar(f), "Ω", "dlc.6~", "dlc.14~"), base({ ...newCar(f), unplugged: ["c201"] }, "Ω", "dlc.6~", "dlc.14~"), base(on(f), "osc", "dlc.6~", "dlc.14~"), base(on(f), "V", "eps.10~", "masa"), base(on(f), "prueba-tablero"), base(on(f), "fusibles")]) {
      const next = narrow(left, f, r);
      assert.ok(next.includes(f) && next.length <= left.length, `${f}, ${r.tool}`);
      left = next;
    }
  }
  assert.deepEqual(discard(["interno:eps", "interno:abs"], [{ module: "eps" }]), ["interno:abs"]);
  assert.match(hint(0, suspectsFor("corte:abs-H"), "corte:abs-H"), /quién contesta/);
  assert.match(hint(2, ["interno:eps"], "interno:eps"), /Dirección eléctrica/);
  for (let i = 0; i < 10; i++) assert.notEqual(randomFault("corto:B"), "corto:B");
});
