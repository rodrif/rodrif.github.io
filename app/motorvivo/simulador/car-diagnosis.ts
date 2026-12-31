import type { Item } from "./costs.ts";
import { carModules, carWires, type CarModule } from "./car-net.ts";
import { GROUND, carCodes, carDelivers, carFaultInfo, carMeasure, carObserve, carPointName, carScope, newCar, type CarCode, type CarFault, type CarFix, type CarState } from "./car.ts";

/* El mismo razonamiento que en las motos, con las pruebas de una red: escáner, resistencias, tensiones y desconectar módulos. */
const ZONES = ["habitáculo", "vano motor"] as const;
const CANDIDATES: CarFault[] = [
  "fusible11",
  ...carWires.filter((w) => !["inmo-contacto", "inmo-masa", "micu-masa"].includes(w.id)).map((w): CarFault => `corte:${w.id}`),
  ...ZONES.flatMap((z): CarFault[] => [`corto:HL:${z}`, `corto:H:${z}`, `corto:L:${z}`]),
  "corto:B",
  ...(["central", "tablero", "abs", "eps", "srs"] as const).map((m): CarFault => `interno:${m}`),
  ...(["tablero", "micu", "inmo"] as const).map((m): CarFault => `internoB:${m}`),
  "final:central",
  "final:abs",
  ...(["tablero", "abs", "eps", "srs", "inmo"] as const).map((m): CarFault => `mudo:${m}`),
];
let known: CarFault[] | null = null;
export function carFaults(): CarFault[] {
  known ??= CANDIDATES.filter((f) => !carDelivers({ ...newCar(f), stored: [] }).ok);
  return known;
}

/* Lo que nota el dueño, sin instrumentos. */
const sign = (fault: CarFault) => {
  const o = carObserve({ ...newCar(fault), key: true });
  return JSON.stringify([o.dash, o.lamps, o.engine, o.degraded, o.remote, o.doorWarning, o.autoLock, o.assist, o.answers.central]);
};
export const suspectsFor = (fault: CarFault): CarFault[] => [...new Set([fault, ...carFaults().filter((f) => sign(f) === sign(fault))])];

/* Los cortos se arreglan revisando el mazo de la zona, no un cable en particular. */
const placeOf = (fault: CarFault) => {
  const [kind, line, zone] = fault.split(":");
  if (kind === "corto") return line === "B" ? "z:B" : `z:${zone}`;
  const { fix } = carFaultInfo(fault);
  return "module" in fix ? `m:${fix.module}` : `w:${fix.wire}`;
};
export const placeName = (place: string) => {
  const [kind, id] = place.split(":");
  if (kind === "z") return id === "B" ? "Cable de la red de carrocería, a masa" : `Mazo de la red del motor, en el ${id}`;
  return kind === "m" ? carModules[id as CarModule].name : `Cable ${carWires.find((w) => w.id === id)!.name}`;
};
const places = (faults: CarFault[]) => [...new Set(faults.map(placeOf))];
export const placesLeft = (faults: CarFault[]) => places(faults).length;

export type CarTool = "V" | "Ω" | "escaner" | "fusibles" | "osc" | "prueba-tablero";
export type CarReading = { tool: CarTool; red: string; black: string; car: CarState; repaired: CarFix[] };

/* Lo que muestra el escáner: quién contesta y los códigos de los que contestan. */
export const scanShows = (s: CarState): { answers: Partial<Record<CarModule, boolean>>; present: CarCode[]; stored: CarCode[] } => {
  const { answers } = carObserve(s);
  const readable = (list: CarCode[]) => list.filter((c) => answers[c.module]);
  return { answers, present: readable(carCodes(s)), stored: readable(s.stored) };
};
const show = (list: CarCode[]) => list.map((c) => `${c.module}${c.code}`).sort().join();

function asIf(fault: CarFault, r: CarReading): CarState {
  const fresh = newCar(fault);
  return { ...r.car, fault, blown: fresh.blown && !r.repaired.some((x) => "module" in x && x.module === "fusibles"), stored: fresh.stored };
}
function read(s: CarState, r: CarReading): number | string {
  if (r.tool === "escaner") {
    const { answers, present } = scanShows(s);
    /* Lo guardado se compara solo en el auto como llegó: después se mezcla con lo que hizo el alumno. */
    return JSON.stringify([answers, show(present)]);
  }
  if (r.tool === "fusibles") return String(s.blown);
  if (r.tool === "prueba-tablero") return String(carObserve({ ...s, key: true }).selfTest);
  if (r.tool === "osc") {
    const [a, b] = [r.red, r.black].map((p) => (p ? carScope(s, p) : { rest: 0, talk: 0 }));
    return [a.rest, a.talk, b.rest, b.talk].map((v) => Math.round(v * 2) / 2).join();
  }
  const m = carMeasure(s, r.tool, r.red, r.black);
  return m.value === null ? m.reason : m.value;
}
const alike = (a: number | string, b: number | string, tool: CarTool) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < (tool === "Ω" ? Math.max(3, Math.min(a, b) * 0.15) : 0.35) : a === b);

const fixKey = (fix: CarFix) => ("module" in fix ? `m:${fix.module}` : `w:${fix.wire}`);
const cleared = (f: CarFault, fix: CarFix) => {
  if (!f.startsWith("corto")) return placeOf(f) === fixKey(fix);
  const w = "wire" in fix && carWires.find((x) => x.id === fix.wire);
  const [, line, zone] = f.split(":");
  return Boolean(w) && (line === "B" ? (w as { bus: string }).bus === "B" : (w as { zone: string }).zone === zone && line.includes((w as { bus: string }).bus));
};
export const discard = (suspects: CarFault[], repaired: CarFix[]) => suspects.filter((f) => !repaired.some((x) => cleared(f, x)));
export function narrow(suspects: CarFault[], actual: CarFault, r: CarReading): CarFault[] {
  if (!r.car.fault) return suspects;
  const seen = read(r.car, r);
  return discard(suspects, r.repaired).filter((f) => f === actual || alike(read(asIf(f, r), r), seen, r.tool));
}

export type CarStep = { next: CarFault[] } & (
  | { kind: "escaner"; text: string }
  | { kind: "fusibles"; blown: boolean }
  | { kind: "medir"; tool: "V" | "Ω"; red: string; black: string; unplugged: CarModule[]; value: number | string; healthy: number | string }
);

type Try = { tool: "V" | "Ω"; red: string; black: string; unplugged: CarModule[]; bias: number };
const DLC = { H: "dlc.6~", L: "dlc.14~" };
const FAR: { H: string; L: string }[] = [
  { H: "central.A3~", L: "central.A4~" },
  { H: "tablero.30~", L: "tablero.29~" },
  { H: "abs.1~", L: "abs.17~" },
  { H: "eps.5~", L: "eps.3~" },
  { H: "c201.4~", L: "c201.3~" },
  { H: "c201.4", L: "c201.3" },
];
const TRIES: Try[] = [
  { tool: "Ω", red: DLC.H, black: DLC.L, unplugged: [], bias: 0 },
  { tool: "Ω", red: DLC.H, black: GROUND, unplugged: [], bias: 0.05 },
  { tool: "Ω", red: DLC.L, black: GROUND, unplugged: [], bias: 0.05 },
  ...(["c201", "abs", "eps", "tablero", "central", "srs"] as CarModule[]).flatMap((m): Try[] => {
    const bias = m === "srs" ? 0.4 : m === "c201" ? 0.12 : 0.2;
    return [{ tool: "Ω", red: DLC.H, black: DLC.L, unplugged: [m], bias }, { tool: "Ω", red: DLC.H, black: GROUND, unplugged: [m], bias }, { tool: "Ω", red: DLC.L, black: GROUND, unplugged: [m], bias }];
  }),
  ...FAR.flatMap((p): Try[] => [{ tool: "Ω", red: DLC.H, black: p.H, unplugged: [], bias: 0.1 }, { tool: "Ω", red: DLC.L, black: p.L, unplugged: [], bias: 0.1 }]),
  { tool: "Ω", red: "tablero.18~", black: "micu.Q3~", unplugged: [], bias: 0.1 },
  { tool: "Ω", red: "tablero.18~", black: "inmo.4~", unplugged: [], bias: 0.1 },
  ...([[], ["inmo"], ["tablero"], ["micu"]] as CarModule[][]).map((unplugged): Try => ({ tool: "Ω", red: "micu.Q3~", black: GROUND, unplugged, bias: 0.1 + unplugged.length * 0.1 })),
  ...["abs.16~", "abs.24~", "eps.1~", "eps.10~", "tablero.32~", "tablero.28~"].map((red): Try => ({ tool: "V", red, black: GROUND, unplugged: [], bias: 0.05 })),
  ...[DLC.H, DLC.L].map((red): Try => ({ tool: "V", red, black: GROUND, unplugged: [], bias: 0.15 })),
];
const memo = new Map<string, number | string>();
const measured = (f: CarFault | null, t: Try): number | string => {
  const key = `${f}|${t.tool}|${t.red}|${t.black}|${t.unplugged}`;
  let value = memo.get(key);
  if (value === undefined) {
    const m = carMeasure({ ...newCar(f), key: t.tool === "V", unplugged: t.unplugged }, t.tool, t.red, t.black);
    value = m.value === null ? m.reason : m.value;
    memo.set(key, value);
  }
  return value;
};

/* Separa a los sospechosos por lo que daría la prueba. */
function groupsOf(suspects: CarFault[], value: (f: CarFault) => number | string, tool: CarTool) {
  const groups: { v: number | string; list: CarFault[] }[] = [];
  for (const { f, v } of suspects.map((f) => ({ f, v: value(f) })).sort((a, b) => (typeof a.v === "number" && typeof b.v === "number" ? a.v - b.v : typeof a.v === typeof b.v ? String(a.v).localeCompare(String(b.v)) : typeof a.v === "number" ? -1 : 1))) {
    const last = groups[groups.length - 1];
    if (last && alike(last.v, v, tool)) {
      last.list.push(f);
      last.v = v;
    } else groups.push({ v, list: [f] });
  }
  return groups.map((g) => g.list);
}

export function bestStep(suspects: CarFault[], actual: CarFault): CarStep | null {
  if (placesLeft(suspects) <= 1) return null;
  const mine = (groups: CarFault[][]) => groups.find((g) => g.includes(actual))!;
  /* El escáner va primero: con la red completa a la vista se elige qué medir. */
  const scan = (f: CarFault) => {
    const { answers, present } = scanShows({ ...newCar(f), key: true });
    return JSON.stringify([answers, show(present)]);
  };
  const scanned = groupsOf(suspects, scan, "escaner");
  if (scanned.length > 1) {
    const { answers, present } = scanShows({ ...newCar(actual), key: true });
    const silent = (Object.keys(answers) as CarModule[]).filter((m) => !answers[m]).map((m) => carModules[m].name);
    const codes = present.map((c) => c.code);
    return { kind: "escaner", next: mine(scanned), text: `${silent.length ? `No contesta${silent.length > 1 ? "n" : ""}: ${silent.join(", ")}` : "Contestan todos los módulos"}. ${codes.length ? `Códigos: ${codes.join(", ")}` : "Sin códigos"}` };
  }
  const score = (groups: CarFault[][]) => groups.reduce((sum, g) => sum + g.length * placesLeft(g), 0) / suspects.length;
  let best: CarStep | null = null;
  let bestScore = placesLeft(suspects) - 0.001;
  const offer = (groups: CarFault[][], bias: number, make: (next: CarFault[]) => CarStep) => {
    const value = score(groups) + bias;
    if (groups.length < 2 || value >= bestScore - 0.001) return;
    bestScore = value;
    best = make(mine(groups));
  };
  offer(groupsOf(suspects, (f) => String(newCar(f).blown), "fusibles"), 0, (next) => ({ kind: "fusibles", blown: newCar(actual).blown, next }));
  for (const t of TRIES) offer(groupsOf(suspects, (f) => measured(f, t), t.tool), t.bias, (next) => ({ kind: "medir", tool: t.tool, red: t.red, black: t.black, unplugged: t.unplugged, value: measured(actual, t), healthy: measured(null, t), next }));
  return best;
}

export function shortPath(actual: CarFault): CarStep[] {
  const steps: CarStep[] = [];
  let suspects = suspectsFor(actual);
  for (let i = 0; i < 8; i++) {
    const step = bestStep(suspects, actual);
    if (!step) break;
    steps.push(step);
    suspects = step.next;
  }
  return steps;
}
export const stepItems = (steps: CarStep[]): Item[] =>
  steps.flatMap((s): Item[] => (s.kind === "escaner" ? [{ kind: "escaner" }] : s.kind === "fusibles" ? [{ kind: "medir" }] : [...s.unplugged.map((): Item => ({ kind: "desconectar" })), { kind: "medir" }]));

const amount = (tool: "V" | "Ω", v: number | string) => {
  if (typeof v === "string") return v === "abierto" ? "OL" : "hay tensión";
  if (tool === "V") return `${(Math.abs(v) < 0.05 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} V`;
  return v >= 1000 ? `${(v / 1000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} kΩ` : `${Math.round(v)} Ω`;
};
const what = (s: Extract<CarStep, { kind: "medir" }>) => {
  const off = s.unplugged.map((m) => carModules[m].name.toLowerCase().replace("abs", "ABS"));
  return `${s.tool === "V" ? "la tensión" : "la resistencia"} entre ${carPointName(s.red)} y ${carPointName(s.black)}, ${s.tool === "V" ? "con la llave en ON" : "sin llave"}${off.length ? ` y desconectado: ${off.join(", ")}` : ""}`;
};
export const stepText = (s: CarStep): string =>
  s.kind === "escaner" ? `Mirar la red con el escáner. ${s.text}.` : s.kind === "fusibles" ? `Mirar los fusibles: el Nº 11 está ${s.blown ? "cortado" : "sano"}.` : `Medir ${what(s)}: ${amount(s.tool, s.value)} (sano: ${amount(s.tool, s.healthy)}).`;

const count = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);
export function hint(level: number, suspects: CarFault[], actual: CarFault): string {
  const step = bestStep(suspects, actual);
  const left = placesLeft(suspects);
  if (!step) {
    if (left !== 1) return "Las pruebas sugeridas ya no alcanzan para separar lo que queda. Probá desconectar módulos de a uno.";
    return level < 2 ? "Ya tenés datos suficientes: todo apunta a un solo lugar. Repasá lo que mediste." : `Queda un solo sospechoso: ${placeName(places(suspects)[0])}.`;
  }
  const names = places(step.next).map(placeName);
  const after = names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`;
  if (level === 0) return `Quedan ${count(left)}. ${step.kind === "escaner" ? "Antes de medir, fijate quién contesta en la red." : step.kind === "fusibles" ? "Lo que falta, ¿comparte alimentación?" : step.tool === "V" ? "Conviene medir tensión." : step.unplugged.length ? "Conviene dividir la red: desconectar algo y volver a medir." : "Con la llave cortada, la resistencia dice mucho."}`;
  if (level === 1) return step.kind === "escaner" ? "Con el escáner, mirá qué módulos contestan y qué códigos guardó cada uno." : step.kind === "fusibles" ? "Mirá el fusible Nº 11." : `Medí ${what(step)}.`;
  if (step.kind === "escaner") return `${step.text}. ${after}`;
  if (step.kind === "fusibles") return `El fusible Nº 11 está ${step.blown ? "cortado" : "sano"}. ${after}`;
  return `En un auto sano: ${amount(step.tool, step.healthy)}. En este: ${amount(step.tool, step.value)}. ${after}`;
}

export function complaintFor(fault: CarFault): string {
  const o = carObserve({ ...newCar(fault), key: true });
  const told: string[] = [];
  const lit = Object.values(o.lamps).filter(Boolean).length;
  if (!o.dash) told.push("se apagó el tablero entero, pero el auto arranca");
  else if (o.degraded) told.push("cada tanto se prenden luces y se apagan solas");
  else {
    if (!o.assist) told.push("se puso dura la dirección");
    if (lit === 4) told.push("se prendieron todas las luces del tablero");
    else if (lit > 1) told.push("se prendieron varias luces juntas");
    else if (lit === 1 && o.engine) told.push(`se prendió la luz ${o.lamps.abs ? "del ABS" : o.lamps.eps ? "de la dirección" : o.lamps.srs ? "del airbag" : "del motor"}`);
    if (!o.engine) told.push("no se mueven las agujas");
    if (!o.remote) told.push("no anda el control remoto");
    if (!o.doorWarning) told.push("el tablero no avisa si queda una puerta abierta");
    if (!told.length && !o.autoLock) told.push("las puertas no se traban solas al andar");
    if (!told.length && !o.answers.central) told.push("anda bien, pero no pudieron leer el motor con el escáner");
  }
  const text = told.slice(0, 2).join(" y ") || "algo no anda bien, pero no sé decirte qué";
  return `“${text[0].toUpperCase()}${text.slice(1)}.”`;
}
export function randomFault(previous: CarFault | null, random: () => number = Math.random): CarFault {
  const pool = carFaults().filter((f) => f !== previous);
  return pool[Math.floor(random() * pool.length)];
}
