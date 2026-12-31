import { applyFuses, measure, newBike, observe, pointName, testLamp, voltsToGround, type BikeState, type Mode } from "./bike.ts";
import { boards } from "./board-layout.ts";
import { faultInfo, parts, wires, type FaultId, type Fix, type System } from "./circuit.ts";
import { allFaults } from "./random.ts";

/* Razona como un mecánico: guarda qué fallas siguen siendo posibles y busca la medición que más descarta. */

type Controls = Partial<Pick<BikeState, "start" | "clutch" | "neutral" | "brakeFront" | "brakeRear" | "turn" | "horn">>;
const SCENARIOS: { change: Controls; text: string }[] = [
  { change: {}, text: "con la llave puesta" },
  { change: { start: true }, text: "con la llave puesta y el arranque pulsado, en punto muerto" },
  { change: { start: true, neutral: false, clutch: true }, text: "con un cambio puesto, el embrague apretado y el arranque pulsado" },
  { change: { brakeFront: true }, text: "con la llave puesta y la maneta del freno apretada" },
  { change: { brakeRear: true }, text: "con la llave puesta y el pedal del freno pisado" },
  { change: { turn: "izquierda" }, text: "con la llave puesta y el giro izquierdo" },
  { change: { turn: "derecha" }, text: "con la llave puesta y el giro derecho" },
  { change: { horn: true }, text: "con la llave puesta y la bocina pulsada" },
];

export type Tool = Mode | "L";
/* `bike` es el estado al medir; `repaired`, lo ya cambiado; `started`, si alguna vez se pulsó el arranque. */
export type Reading = { tool: Tool; red: string; black: string; bike: BikeState; repaired: Fix[]; started: boolean };

const keyOf = (fix: Fix) => ("part" in fix ? `p:${fix.part}` : `w:${fix.wire}`);
const placeOf = (fault: FaultId) => keyOf(faultInfo(fault).fix);
export const placeName = (place: string) => {
  const [kind, id] = place.split(/:(.*)/);
  if (kind === "p") return parts[id as keyof typeof parts].name;
  const { name } = wires.find((w) => w.id === id)!;
  return name.startsWith("Cable") ? name : `Cable ${name}`;
};

const signatures = new Map<FaultId, string>();
function signature(fault: FaultId) {
  let known = signatures.get(fault);
  if (!known) {
    known = JSON.stringify(SCENARIOS.map(({ change }) => observe(applyFuses({ ...newBike(fault), key: true, ...change }))));
    signatures.set(fault, known);
  }
  return known;
}

/* Fallas que se comportan igual que la real en todos los mandos. */
export function suspectsFor(fault: FaultId): FaultId[] {
  const same = allFaults().filter((f) => f === fault || signature(f) === signature(fault));
  return same.includes(fault) ? same : [fault, ...same];
}

const places = (faults: FaultId[]) => [...new Set(faults.map(placeOf))];

function asIf(fault: FaultId, r: Reading): BikeState {
  const fresh = r.started ? applyFuses({ ...newBike(fault), key: true, start: true }) : newBike(fault);
  const renewed = r.repaired.map(keyOf);
  return applyFuses({ ...r.bike, fault, blown: fresh.blown.filter((part) => !renewed.includes(`p:${part}`)) });
}

const VOLTS_ALIKE = 0.8;
function read(s: BikeState, r: Reading): number | string {
  if (r.tool === "L") return testLamp(s, r.red, r.black);
  const m = measure(s, r.tool, r.red, r.black);
  return m.value === null ? m.reason : m.value;
}
const alike = (a: number | string, b: number | string, tool: Tool) =>
  typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < (tool === "V" ? VOLTS_ALIKE : Math.max(0.5, Math.abs(a) * 0.2)) : a === b;

/* Descarta las fallas que no habrían dado esa lectura. */
export function narrow(suspects: FaultId[], actual: FaultId, r: Reading): FaultId[] {
  /* Con la falla ya resuelta no hay nada más que descartar. */
  if (!r.bike.fault) return suspects;
  const seen = read(r.bike, r);
  return discard(suspects, r.repaired).filter((f) => f === actual || alike(read(asIf(f, r), r), seen, r.tool));
}

export const discard = (suspects: FaultId[], repaired: Fix[]) => suspects.filter((f) => !repaired.map(keyOf).includes(placeOf(f)));

/* Los fusibles se ven: comparar cuáles están cortados también descarta. */
const fusesOf = (f: FaultId) => newBike(f).blown.join();
export const lookAtFuses = (suspects: FaultId[], actual: FaultId) => suspects.filter((f) => fusesOf(f) === fusesOf(actual));

export type Step =
  | { kind: "fusibles"; next: FaultId[] }
  | { kind: "medir"; point: string; scenario: string; change: Controls; volts: number; healthy: number; next: FaultId[] };

/* Mejor paso siguiente: el que deja, en promedio, menos lugares posibles. */
export function bestStep(suspects: FaultId[], actual: FaultId, system: System): Step | null {
  const total = places(suspects).length;
  if (total <= 1) return null;
  const score = (groups: FaultId[][]) => groups.reduce((sum, g) => sum + g.length * places(g).length, 0) / suspects.length;
  let best: Step | null = null;
  let bestScore = Infinity;

  const looks = new Map<string, FaultId[]>();
  for (const f of suspects) looks.set(fusesOf(f), [...(looks.get(fusesOf(f)) ?? []), f]);
  if (looks.size > 1) {
    best = { kind: "fusibles", next: lookAtFuses(suspects, actual) };
    /* Mirar es gratis: se prefiere aunque descarte algo menos. */
    bestScore = score([...looks.values()]) - 1;
  }

  const board = boards[system];
  const points = Object.entries(board.boxes).flatMap(([part, box]) => Object.keys(box!.pins).flatMap((pin) => [`${part}.${pin}`, `${part}.${pin}~`]));
  for (const { change, text } of SCENARIOS) {
    const state = (f: FaultId | null) => applyFuses({ ...newBike(f), key: true, ...change });
    const volts = suspects.map((f) => voltsToGround(state(f)));
    const actualVolts = voltsToGround(state(actual));
    const healthy = voltsToGround(state(null));
    /* Se prefiere medir con el mando que está fallando. */
    const offTopic = JSON.stringify(observe(state(actual))) === JSON.stringify(observe(state(null))) ? 0.4 : 0;
    for (const point of points) {
      const values = volts.map((v, i) => ({ v: v(point), f: suspects[i] })).sort((a, b) => a.v - b.v);
      const groups: FaultId[][] = [];
      values.forEach(({ v, f }, i) => {
        if (i === 0 || v - values[i - 1].v > 1.5) groups.push([]);
        groups[groups.length - 1].push(f);
      });
      if (groups.length < 2) continue;
      const s = score(groups) + offTopic;
      if (s < bestScore - 0.001) {
        bestScore = s;
        best = { kind: "medir", point, scenario: text, change, volts: actualVolts(point), healthy: healthy(point), next: groups.find((g) => g.includes(actual)) ?? suspects };
      }
    }
  }
  return best;
}

/* Un recorrido corto desde la queja hasta un único lugar. */
export function shortPath(actual: FaultId, system: System): Step[] {
  const steps: Step[] = [];
  let suspects = suspectsFor(actual);
  for (let i = 0; i < 8; i++) {
    const step = bestStep(suspects, actual, system);
    if (!step) break;
    steps.push(step);
    suspects = step.next;
  }
  return steps;
}

const volt = (v: number) => `${(Math.abs(v) < 0.005 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} V`;
const count = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);

export const stepText = (s: Step) =>
  s.kind === "fusibles" ? "Mirar los fusibles." : `Medir tensión entre ${pointName(s.point)} y masa, ${s.scenario}: ${volt(s.volts)} (sana: ${volt(s.healthy)}).`;

/* Tres niveles: por dónde seguir, qué medir y qué significa. */
export function hint(level: number, suspects: FaultId[], actual: FaultId, system: System): string {
  const left = places(suspects).length;
  const step = bestStep(suspects, actual, system);
  if (!step) {
    if (left !== 1) return "Las mediciones con tensión ya no alcanzan para separar lo que queda. Probá desconectar y medir resistencia.";
    if (level < 2) return "Ya tenés datos suficientes: todo apunta a un solo lugar. Repasá lo que mediste.";
    return `Queda un solo sospechoso: ${placeName(places(suspects)[0])}.`;
  }
  if (level === 0) return `Quedan ${count(left)}. ${step.kind === "fusibles" ? "Antes de medir, empezá por lo que se ve a simple vista." : `Conviene medir tensión ${step.scenario}.`}`;
  if (level === 1) return step.kind === "fusibles" ? "Mirá si hay algún fusible cortado." : `Poné la roja en ${pointName(step.point)} y la negra en masa, ${step.scenario}.`;
  const names = places(step.next).map(placeName);
  const after = names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`;
  return step.kind === "fusibles" ? `${fusesOf(actual) ? "Hay un fusible cortado." : "Los fusibles están sanos."} ${after}` : `En una moto sana ahí hay ${volt(step.healthy)} y en esta ${volt(step.volts)}. ${after}`;
}

export const placesLeft = (suspects: FaultId[]) => places(suspects).length;

/* Lección que conviene repasar según dónde estaba la falla. */
export function lessonFor(fault: FaultId): { href: string; title: string } {
  const { fix } = faultInfo(fault);
  const lesson = (path: string, title: string) => ({ href: `/motorvivo/${path}`, title });
  if ("wire" in fix) return lesson("electricidad/circuito", "El circuito eléctrico");
  if (fix.part === "bateria") return lesson("electricidad/bateria", "La batería");
  if (["rele", "motor", "boton", "embrague", "diodo", "neutro"].includes(fix.part)) return lesson("transmision/arranque", "El arranque");
  if (fix.part.startsWith("fusible") || fix.part === "llave") return lesson("electricidad/circuito", "El circuito eléctrico");
  return lesson("electricidad/luces", "Luces");
}

