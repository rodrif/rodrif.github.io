import { connectors, faults, GROUND, parts, wires, type FaultId, type PartId } from "./circuit.ts";
import { solve, type Element } from "./solver.ts";

export type BikeState = {
  key: boolean;
  start: boolean;
  clutch: boolean;
  neutral: boolean;
  unplugged: string[];
  blown: PartId[];
  fault: FaultId | null;
};

export const newBike = (fault: FaultId | null): BikeState => ({
  key: false,
  start: false,
  clutch: false,
  neutral: true,
  unplugged: [],
  blown: fault === "fusible" ? ["fusible15"] : [],
  fault,
});

const FUSES: { part: PartId; amps: number }[] = [
  { part: "fusible15", amps: 15 },
  { part: "fusible10", amps: 10 },
];
const CLOSED = 0.005;
const REF = "bateria.-";
const PULL_IN = 7;
const DROP_OUT = 3.5;
const DIODE_VOLTS = 0.6;

/* Puntos de medición: `pieza.pin` es el lado de la pieza y `pieza.pin~` el del cableado. */
const loom = (node: string) => (node === GROUND || node.endsWith("*") ? node.replace("*", "") : `${node}~`);

function build(s: BikeState, relay: boolean, diode: boolean): Element[] {
  const els: Element[] = [];
  const r = (id: string, a: string, b: string, ohms: number) => els.push({ kind: "r", id, a, b, ohms });

  for (const c of connectors) {
    if (s.unplugged.includes(c.id)) continue;
    for (const pin of c.pins) r(`con:${c.part}.${pin}`, `${c.part}.${pin}`, `${c.part}.${pin}~`, 0.001);
  }
  for (const w of wires) {
    if (s.fault === "verde-rojo" && w.id === "verde-rojo-diodo") continue;
    /* Las uniones internas del relé parten de su propio terminal, no del cableado. */
    const from = w.id === "fusible-entrada" ? w.from : loom(w.from);
    r(`cable:${w.id}`, from, loom(w.to), s.fault === "masa" && w.id === "negativo" ? 0.25 : w.heavy ? 0.003 : 0.02);
  }
  if (s.fault === "corto") r("corto", loom("rele.S+"), GROUND, 0.05);

  const weak = s.fault === "bateria";
  els.push({ kind: "v", id: "bateria", a: "bateria.+", b: "bateria.-", volts: weak ? 12.1 : 13, ohms: weak ? 0.15 : 0.03 });
  for (const { part } of FUSES) if (!s.blown.includes(part)) r(part, `${part}.1`, `${part}.2`, CLOSED);
  if (s.key) r("llave", "llave.BAT1", "llave.BAT2", CLOSED);
  if (s.start && s.fault !== "boton") r("boton", "boton.IG", "boton.ST", CLOSED);
  if (s.clutch) r("embrague", "embrague.1", "embrague.2", CLOSED);
  if (s.neutral) r("neutro", "neutro.1", GROUND, CLOSED);
  r("testigo", "testigo.1", "testigo.2", 48);
  r("bobina", "rele.S+", "rele.S-", 4);
  if (relay) r("contacto", "rele.B", "rele.M", s.fault === "contacto" ? 4 : 0.004);
  if (s.fault !== "escobillas") r("motor", "motor.+", GROUND, 0.16);
  if (diode) els.push({ kind: "v", id: "diodo", a: "diodo.A", b: "diodo.K", volts: DIODE_VOLTS, ohms: 0.05 });
  return els;
}

/* Resuelve relé y diodo, que cambian de estado según el propio resultado. */
function settle(s: BikeState, extra: Element[] = []) {
  let relay = false;
  let diode = false;
  let result = solve([...build(s, relay, diode), ...extra], REF);
  for (let i = 0; i < 12; i++) {
    const coil = Math.abs(result.volts("rele.S+") - result.volts("rele.S-"));
    const nextRelay: boolean = coil >= (relay ? DROP_OUT : PULL_IN);
    const nextDiode: boolean = diode ? result.amps("diodo") > 0 : result.volts("diodo.A") - result.volts("diodo.K") > DIODE_VOLTS;
    if (nextRelay === relay && nextDiode === diode) break;
    relay = nextRelay;
    diode = nextDiode;
    result = solve([...build(s, relay, diode), ...extra], REF);
  }
  return { ...result, relay };
}

/* Quema los fusibles sobrecargados. Llamar después de cada acción. */
export function applyFuses(state: BikeState): BikeState {
  let s = state;
  for (;;) {
    const { amps } = settle(s);
    /* Primero cae el más exigido respecto de su valor. */
    const [worst] = FUSES.map((f) => ({ part: f.part, load: Math.abs(amps(f.part)) / f.amps })).sort((a, b) => b.load - a.load);
    if (worst.load < 1.35) return s;
    s = { ...s, blown: [...s.blown, worst.part] };
  }
}

export function observe(s: BikeState) {
  const r = settle(s);
  const motorVolts = r.volts("motor.+") - r.volts(GROUND);
  const spinning = Math.abs(r.amps("motor")) > 20;
  return {
    relay: r.relay,
    lamp: Math.abs(r.amps("testigo")) > 0.15,
    motor: !spinning ? ("quieto" as const) : motorVolts >= 8.5 ? ("gira" as const) : ("lento" as const),
  };
}

export type Mode = "V" | "Ω";
export type Reading = { value: number } | { value: null; reason: "abierto" | "tension" };
const TEST_AMPS = 1e-4;

/* Lectura del multímetro entre dos puntos. El propio instrumento carga el circuito con 10 MΩ. */
export function measure(s: BikeState, mode: Mode, red: string, black: string): Reading {
  if (red === black) return { value: 0 };
  const meter: Element = { kind: "r", id: "tester", a: red, b: black, ohms: 1e7 };
  const before = settle(s, [meter]);
  const v0 = before.volts(red) - before.volts(black);
  if (mode === "V") return { value: v0 };
  if (Math.abs(v0) > 0.02) return { value: null, reason: "tension" };
  const after = settle(s, [meter, { kind: "i", id: "prueba", a: red, b: black, amps: TEST_AMPS }]);
  const ohms = (after.volts(red) - after.volts(black) - v0) / TEST_AMPS;
  return ohms > 2e6 ? { value: null, reason: "abierto" } : { value: Math.max(0, ohms) };
}

const fixes = (fault: FaultId | null, target: { part: PartId } | { wire: string }) => {
  if (!fault) return false;
  const fix = faults[fault].fix;
  return "part" in fix ? "part" in target && fix.part === target.part : "wire" in target && fix.wire === target.wire;
};

/* La pieza nueva queda conectada. `needed` indica si el cambio resolvía algo. */
export function replacePart(s: BikeState, part: PartId): { state: BikeState; needed: boolean } {
  const cures = fixes(s.fault, { part });
  const own = connectors.filter((c) => c.part === part).map((c) => c.id);
  return {
    needed: cures || s.blown.includes(part),
    state: { ...s, fault: cures ? null : s.fault, blown: s.blown.filter((p) => p !== part), unplugged: s.unplugged.filter((id) => !own.includes(id)) },
  };
}

export function repairWire(s: BikeState, wire: string): { state: BikeState; needed: boolean } {
  const cures = fixes(s.fault, { wire });
  return { needed: cures, state: { ...s, fault: cures ? null : s.fault } };
}

/* Prueba de entrega: arranca en punto muerto y también con marcha y embrague apretado. */
export function delivers(s: BikeState) {
  const base = { ...s, key: true, start: true };
  return [
    { ...base, neutral: true, clutch: false },
    { ...base, neutral: false, clutch: true },
  ].every((test) => applyFuses(test).blown.length === 0 && observe(test).motor === "gira") && s.unplugged.length === 0;
}

export const pointName = (point: string) => {
  if (point === GROUND) return "Masa (chasis)";
  const [part, pin] = point.replace("~", "").split(".");
  return `${parts[part as PartId].name}: ${parts[part as PartId].pins[pin]}${point.endsWith("~") ? " (lado del cableado)" : ""}`;
};
