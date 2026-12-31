import assert from "node:assert/strict";
import { test } from "node:test";
import { auCases } from "./au-cases.ts";
import { auConnectors, auParts, auPinUse, auWires } from "./au-circuit.ts";
import { auFaults, boardOf, complaintFor, discard, hint, narrow, placesLeft, randomFault, shortPath, suspectsFor } from "./au-diagnosis.ts";
import { AU_CODES, auCodes, auData, auDelivers, auErase, auFaultInfo, auMeasure, auObserve, auRepair, auSettle, auSwap, compression, cures, cylinder, fuelPressure, newAu, roadTest, trims, wheelWave } from "./au.ts";
import { auBoards } from "./au-layout.ts";

const on = (fault = null, more = {}) => ({ ...newAu(fault), key: true, ...more });
const run = (fault = null, more = {}) => on(fault, { running: true, ...more });
const volts = (s, a, b = "masa") => auMeasure(s, "V", a, b).value;
const ohms = (s, a, b) => auMeasure({ ...s, key: false, running: false }, "Ω", a, b).value;
const between = (v, min, max, what) => assert.ok(v !== null && v >= min && v <= max, `${what}: ${v} fuera de ${min}–${max}`);
const pin = (n) => `auCentral.${n}~`;
const codes = (f) => newAu(f).stored.map((c) => c.code);

test("el catálogo cierra: cables, pines, usos y tableros", () => {
  for (const w of auWires) {
    for (const end of [w.from, w.to]) {
      if (end === "masa") continue;
      const [part, p] = end.split(".");
      assert.ok(auParts[part].pins[p], end);
      assert.ok(auBoards[w.system].boxes[part].pins[p] !== undefined, `${end} en el tablero`);
    }
    assert.ok(auBoards[w.system].paths[w.id].every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)), w.id);
  }
  assert.equal(new Set(auWires.map((w) => w.id)).size, auWires.length);
  for (const p of Object.keys(auParts.auCentral.pins)) assert.ok(auPinUse.auCentral[p], p);
  assert.ok(auConnectors.length > 15);
});

test("tensiones del manual en la central", () => {
  const s = on();
  for (const p of ["A26", "A25", "C12", "C13"]) between(volts(s, pin(p)), 4.9, 5.1, p);
  for (const p of ["A36", "A35", "C43", "B34", "B33", "C14"]) between(volts(s, pin(p)), -0.01, 0.2, p);
  between(volts(s, pin("A18")), 0.9, 1.1, "pedal A suelto");
  between(volts(s, pin("A19")), 0.45, 0.55, "pedal B suelto");
  between(volts(s, pin("C20")), 0.75, 0.9, "mariposa A cerrada");
  between(volts(s, pin("C21")), 1.65, 1.8, "mariposa B cerrada");
  const floor = on(null, { pedal: 1 });
  between(volts(floor, pin("A18")), 4.4, 4.6, "pedal A a fondo");
  between(volts(floor, pin("A19")), 2.2, 2.4, "pedal B a fondo");
  between(volts(floor, pin("C20")), 3.8, 4, "mariposa A abierta");
  between(volts(floor, pin("C21")), 4, 4.2, "mariposa B abierta");
  for (const p of ["C1", "C5", "C6", "C7", "C8", "C9"]) between(volts(s, pin(p)), 12, 13, p);
  between(volts(s, pin("C11")), 2.9, 3.1, "presión con el motor parado");
  between(volts(run(), pin("C11")), 0.9, 1.1, "presión en ralentí");
  between(volts(run(), pin("B31")), 1.6, 1.8, "medidor de aire en ralentí");
  between(volts(run(), pin("C29")), 2.1, 2.3, "sonda +");
  between(volts(run(), pin("C30")), 1.7, 1.9, "sonda −");
});

test("sensor de par, motor e inyectores según el manual", () => {
  between(volts(run(), "auEps.1~"), 9.5, 10.5, "alimentación del sensor de par");
  between(volts(run(), "auEps.5~"), 3.2, 3.4, "referencia");
  for (const steer of [-1, 0, 1]) {
    const s = run(null, { steer });
    const [main, sub] = [volts(s, "auEps.2~"), volts(s, "auEps.4~")];
    between(main, 1.6, 3.4, "principal");
    between(main + sub, 4.9, 5.1, "suman 5 V");
    assert.ok(Math.sign(Math.round((main - sub) * 10)) === steer || steer === 0);
  }
  const loose = { ...newAu(null), unplugged: ["auIny2"] };
  between(ohms(loose, "auIny2.1", "auIny2.2"), 10, 13, "inyector");
  assert.ok(compression(newAu(null), 1) > 980);
  assert.ok(compression(newAu("pieza:auValvulas4:roto"), 4) < 980);
  between(fuelPressure(on()), 320, 370, "presión de nafta");
  between(trims(run()), 0.8, 1.25, "corrección normal");
});

test("sano: arranca, sin códigos, y se entrega", () => {
  const s = newAu(null);
  assert.deepEqual(s.stored, []);
  assert.deepEqual(auCodes(run(null, { driving: true, pedal: 0.6, steer: 1 })), []);
  assert.equal(auDelivers(s).ok, true);
  assert.equal(auObserve(run(null, { pedal: 1 })).rpm, 6000);
});

test("cada falla da el código del manual", () => {
  const table = {
    P2122: ["corte:au-Central.A18-Pedal.3", "corto:au-Central.A26-Pedal.1"], P2127: ["corte:au-Central.A19-Pedal.6", "pieza:auPedal:rotoB"], P0223: ["pieza:auCuerpo:rotoB", "corte:au-Central.C21-Cuerpo.3"], P0123: ["corte:au-Central.C20-Cuerpo.1"], P0122: ["corto:au-Central.C20-Cuerpo.1"],
    P2138: ["pieza:auPedal:corrido"], P2135: ["pieza:auCuerpo:corrido"], P2101: ["corte:au-Central.C3-Cuerpo.5", "pieza:auCuerpo:roto"], P1659: ["fusible:52", "corte:au-Central.C1-Caja.DBW"],
    P0118: ["corte:au-Central.B24-Ect.1", "pieza:auEct:roto"], P0117: ["corto:au-Central.B24-Ect.1"], P0113: ["corte:au-Central.B32-Maf.2"], P0112: ["corto:au-Central.B32-Maf.2"], P0102: ["corte:au-Central.B31-Maf.3", "corte:au-Maf.5-Caja.ACG"],
    P0108: ["corte:au-Central.C11-Map.2", "corte:au-Central.C14-Map.3"], P0107: ["corto:au-Central.C11-Map.2", "corte:au-Central.C13-Map.1"], P0135: ["fusible:26", "corte:au-Central.C9-Af.3", "pieza:auAf:roto"],
    P1157: ["corte:au-Central.C29-Af.1", "corte:au-Central.C30-Af.2"], P2238: ["corto:au-Central.C29-Af.1"], P2252: ["corto:au-Central.C30-Af.2"], P2195: ["pieza:auAf:corrido"], P0171: ["pieza:auVacio:roto", "pieza:auMaf:sucio", "pieza:auBomba:baja"], P0172: ["pieza:auRegulador:alta"],
    "11-13": ["corte:au-Abs.18-SensorDD.M", "corto:au-Abs.2-SensorDD.P"], "13-13": ["pieza:auSensorDI:roto"], "15-13": ["corte:au-Abs.6-SensorTD.P"], "17-13": ["corte:au-Abs.5-SensorTI.M"], "21-11": ["pieza:auMazaDD:roto"], "24-11": ["pieza:auMazaTI:roto"],
    "52-02": ["corto:au-Eps.1-Par.6"], "52-03": ["corte:au-Eps.2-Par.4"], "52-04": ["corte:au-Eps.4-Par.1", "pieza:auPar:rotoB"], "52-05": ["pieza:auPar:corrido"], "12-01": ["fusible:70"], "61-06": ["corte:au-Eps.14-MotorEps.1", "pieza:auMotorEps:roto"], "61-05": ["corto:au-Eps.15-MotorEps.2"],
  };
  for (const [code, faults] of Object.entries(table)) for (const f of faults) assert.deepEqual(codes(f), [code], f);
  assert.deepEqual(codes("corte:au-Central.C43-Cuerpo.4"), ["P0123", "P0223"]);
  assert.deepEqual(codes("corte:au-Iny1.1-Caja.IGP"), ["P0201", "P0301"]);
  assert.deepEqual(codes("corte:au-Bob4.2-masa"), ["P0354", "P0304"]);
  assert.deepEqual(codes("pieza:auBob3:debil"), ["P0303"]);
  for (const f of auFaults()) for (const c of codes(f)) assert.ok(AU_CODES[c], c);
});

test("cruzar piezas muda la falla solo si la pieza es la culpable", () => {
  const fails = (f, ...swaps) => {
    let s = on(f);
    for (const [what, pair] of swaps) s = auSwap(s, what, pair);
    return [1, 2, 3, 4].filter((n) => !cylinder(s, n).fires);
  };
  assert.deepEqual(fails("pieza:auBob3:debil"), [3]);
  assert.deepEqual(fails("pieza:auBob3:debil", ["bobina", "34"]), [4]);
  assert.deepEqual(fails("pieza:auBob3:debil", ["bujia", "34"], ["inyector", "34"]), [3]);
  assert.deepEqual(fails("pieza:auBob3:debil", ["bobina", "34"], ["bobina", "34"]), [3]);
  assert.deepEqual(fails("pieza:auValvulas4:roto", ["bobina", "34"], ["bujia", "34"], ["inyector", "34"]), [4]);
  assert.deepEqual(fails("corte:au-Central.C15-Bob1.1", ["bobina", "12"]), [1]);
  /* Después de cruzarla, la bobina mala está en el cilindro 4. */
  const crossed = auSwap(on("pieza:auBob3:debil"), "bobina", "34");
  assert.equal(auRepair(crossed, { part: "auBob3" }).needed, false);
  assert.equal(auRepair(crossed, { part: "auBob4" }).needed, true);
});

test("emergencia, ruedas y datos falsos", () => {
  assert.ok(auObserve(run("pieza:auPedal:corrido", { pedal: 1 })).rpm <= 1500);
  between(volts(on("corte:au-Central.A18-Pedal.3", { pedal: 1 }), pin("C20")), 0.7, 1, "la mariposa no abre");
  assert.equal(auObserve(roadTest(newAu("fusible:33"))).starts, false);
  assert.deepEqual([wheelWave(run(null, { driving: true }), "TI").gap, wheelWave(run("pieza:auMazaTI:roto", { driving: true }), "TI").gap], [false, true]);
  assert.deepEqual(auCodes(on("pieza:auMazaTI:roto")), []);
  assert.deepEqual(codes("pieza:auEct:corrido"), []);
  assert.ok(auData(run("pieza:auEct:corrido")).ect < 50);
  between(auData(run()).ect, 75, 85, "motor caliente");
  assert.match(auDelivers(newAu("pieza:auEct:corrido")).reason, /mezcla/);
});

test("cada falla se nota, tiene queja, se arregla y se puede ubicar", () => {
  const all = auFaults();
  assert.ok(all.length >= 140);
  for (const c of auCases) {
    assert.ok(all.includes(c.fault), `caso ${c.id}`);
    assert.equal(boardOf(c.fault), c.board, `caso ${c.id}`);
    assert.equal(auDelivers({ ...auRepair(on(c.fault), { part: "auCentral" }).state, stored: [] }).ok, false);
  }
  for (const f of all) {
    assert.doesNotMatch(complaintFor(f), /no sé decirte/, f);
    const { fix } = auFaultInfo(f);
    assert.ok(cures(f, fix), f);
    const { state, needed } = auRepair(on(f), fix);
    assert.ok(needed, f);
    assert.equal(auDelivers(auErase({ ...state, running: false })).ok, true, f);
    const path = shortPath(f);
    const left = path.length ? path.at(-1).next : suspectsFor(f);
    assert.ok(left.includes(f) && placesLeft(left) === 1 && path.length <= 5, `${f}: quedan ${placesLeft(left)}`);
  }
});

test("memoria, pistas y sorteo", () => {
  const fixed = auRepair(on("fusible:52"), { part: "auCaja" }).state;
  assert.match(auDelivers(fixed).reason, /guardados/);
  const poked = auSettle({ ...auSettle(on(null, { unplugged: ["auPedal"] })), unplugged: [] });
  assert.ok(poked.stored.length > 0);
  assert.deepEqual(auCodes(on(null, { unplugged: ["auCaja"] })).filter((c) => ["P1659", "P0135", "P0351", "P0201"].includes(c.code)).length, 4);
  assert.deepEqual(auCodes(on(null, { unplugged: ["auFusible70"] })).map((c) => c.code), ["12-01"]);
  const read = (f, t, more = {}) => ({ test: t, car: { ...newAu(f), ...more }, repaired: [] });
  for (const f of ["pieza:auIny2:tapado", "corte:au-Eps.4-Par.1", "pieza:auMazaTI:roto", "pieza:auMaf:sucio", "corto:au-Abs.3-SensorDI.M"]) {
    let left = suspectsFor(f);
    const road = { key: true, running: true, driving: true };
    for (const r of [read(f, { kind: "codigos" }, road), read(f, { kind: "datos" }, { key: true, running: true }), read(f, { kind: "cilindros" }, { key: true, running: true, swaps: ["bobina:12"] }), read(f, { kind: "medir", tool: "V", red: "auEps.4~", black: "masa" }, { key: true, running: true }), read(f, { kind: "osc", wheel: "TI" }, road), read(f, { kind: "humo" })]) {
      const next = narrow(left, f, r);
      assert.ok(next.includes(f) && next.length <= left.length, `${f}, ${r.test.kind}`);
      left = next;
    }
  }
  assert.deepEqual(discard(["pieza:auBob1:debil", "pieza:auBujia1:roto"], [{ part: "auBob1" }]), ["pieza:auBujia1:roto"]);
  assert.match(hint(0, suspectsFor("pieza:auBob3:debil"), "pieza:auBob3:debil"), /escáner/);
  for (let i = 0; i < 10; i++) assert.notEqual(randomFault("fusible:33"), "fusible:33");
});
