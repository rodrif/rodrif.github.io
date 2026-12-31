import type { Item } from "./costs.ts";
import { auParts, auWires, CYLS, systemOf, WHEELS, WHEEL_NAME, type AuPartId, type AuSystem, type Cyl } from "./au-circuit.ts";
import { AU_CODES, GROUND, auCodes, auData, auDelivers, auFaultInfo, auMeasure, auObserve, auPointName, compression, cures, cylinder, fuelPressure, leaks, newAu, roadTest, wheelWave, type AuFault, type AuFix, type AuState, type Fuse, type Pair, type Swap } from "./au.ts";

/* Cada prueba es una función del auto: la misma sirve para lo que hace el alumno, las pistas y el camino corto. */
export type AuTest =
  | { kind: "codigos" }
  | { kind: "datos" }
  | { kind: "medir"; tool: "V" | "Ω"; red: string; black: string }
  | { kind: "cilindros" }
  | { kind: "compresion"; cyl: Cyl }
  | { kind: "presion" }
  | { kind: "humo" }
  | { kind: "osc"; wheel: (typeof WHEELS)[number] };
export type AuReading = { test: AuTest; car: AuState; repaired: AuFix[] };

const missing = (s: AuState) => CYLS.filter((n) => !cylinder(s, n).fires);
export function runTest(s: AuState, t: AuTest): number | string {
  if (t.kind === "codigos") return auCodes(s).map((c) => c.unit + c.code).sort().join();
  if (t.kind === "datos") {
    const d = auData(s);
    return [d.trim! > 1.25 ? "pobre" : d.trim! < 0.9 ? "rica" : "", d.ect! < 60 || d.ect! > 130, d.iat! < 0 || d.iat! > 90, Math.round(d.map! / 20), Math.round(d.appA! * 2), Math.round(d.appB! * 2), Math.round(d.tpA! * 2), Math.round(d.tpB! * 2), WHEELS.map((w) => d[`v${w}`]), missing(s)].join("|");
  }
  if (t.kind === "cilindros") return missing(s).join();
  if (t.kind === "compresion") return compression(s, t.cyl);
  if (t.kind === "presion") return fuelPressure(s);
  if (t.kind === "humo") return String(leaks(s));
  if (t.kind === "osc") {
    const w = wheelWave(s, t.wheel);
    return [Math.round(w.low * 4), w.moving, w.moving && w.gap].join();
  }
  const m = auMeasure(s, t.tool, t.red, t.black);
  return m.value === null ? m.reason : m.value;
}
const alike = (a: number | string, b: number | string, t: AuTest) => {
  if (typeof a !== "number" || typeof b !== "number") return a === b;
  if (t.kind === "compresion") return Math.abs(a - b) < 150;
  if (t.kind === "presion") return Math.abs(a - b) < 30;
  return Math.abs(a - b) < (t.kind === "medir" && t.tool === "V" ? 0.25 : Math.max(3, Math.min(a, b) * 0.2));
};

const FUSES: Fuse[] = ["33", "52", "26", "70"];
const PIECES: AuFault[] = [
  "pieza:auPedal:roto", "pieza:auPedal:rotoB", "pieza:auPedal:corrido", "pieza:auCuerpo:roto", "pieza:auCuerpo:rotoB", "pieza:auCuerpo:corrido",
  "pieza:auPar:roto", "pieza:auPar:rotoB", "pieza:auPar:corrido", "pieza:auMotorEps:roto",
  "pieza:auEct:roto", "pieza:auEct:corrido", "pieza:auMaf:roto", "pieza:auMaf:rotoB", "pieza:auMaf:sucio", "pieza:auMap:roto", "pieza:auAf:roto", "pieza:auAf:corrido", "pieza:auVacio:roto", "pieza:auBomba:baja", "pieza:auRegulador:alta",
  ...WHEELS.flatMap((w): AuFault[] => [`pieza:auSensor${w}:roto`, `pieza:auMaza${w}:roto`]),
  ...CYLS.flatMap((n): AuFault[] => [`pieza:auIny${n}:roto`, `pieza:auIny${n}:tapado`, `pieza:auBob${n}:debil`, `pieza:auBujia${n}:roto`, `pieza:auValvulas${n}:roto`]),
];
let known: AuFault[] | null = null;
export function auFaults(): AuFault[] {
  known ??= [...auWires.flatMap((w): AuFault[] => (w.short ? [`corte:${w.id}`, `corto:${w.id}`] : [`corte:${w.id}`])), ...FUSES.map((f): AuFault => `fusible:${f}`), ...PIECES].filter((f) => !auDelivers({ ...newAu(f), stored: [] }).ok);
  return known;
}
const systemsOf = (f: AuFault): AuSystem => {
  const [kind, id] = f.split(":");
  if (kind === "fusible") return ({ 33: "au-encendido", 52: "au-acelerador", 26: "au-sensores", 70: "au-direccion" } as const)[id as Fuse];
  return kind === "pieza" ? (["auVacio", "auBomba", "auRegulador"].includes(id) ? "au-sensores" : systemOf(id as AuPartId)) : auWires.find((w) => w.id === id)!.system;
};
export const boardOf = systemsOf;

/* Lo que nota el dueño, sin instrumentos. */
const signs = new Map<AuFault, string>();
const sign = (f: AuFault) => {
  let text = signs.get(f);
  if (text === undefined) {
    const s = newAu(f);
    const o = auObserve(roadTest(s));
    /* La del ABS puede prender al dar contacto o recién al andar. */
    const parked = auCodes({ ...s, key: true, stored: [] }).some((c) => c.unit === "abs");
    text = JSON.stringify([o.lamps, o.blinking, o.starts, o.emergency, o.lean, o.rich, o.assist, parked]);
    signs.set(f, text);
  }
  return text;
};
export const suspectsFor = (fault: AuFault): AuFault[] => [...new Set([fault, ...auFaults().filter((f) => sign(f) === sign(fault))])];
const placeOf = (f: AuFault) => {
  const { fix } = auFaultInfo(f);
  return "part" in fix ? `p:${fix.part}` : `w:${fix.wire}`;
};
export const placeName = (place: string) => (place.startsWith("p:") ? auParts[place.slice(2) as AuPartId].name : `Cable ${auWires.find((w) => w.id === place.slice(2))!.name}`);
const places = (faults: AuFault[]) => [...new Set(faults.map(placeOf))];
export const placesLeft = (faults: AuFault[]) => places(faults).length;

const asIf = (f: AuFault, r: AuReading): AuState => ({ ...r.car, fault: f, blown: newAu(f).blown });
export const discard = (suspects: AuFault[], repaired: AuFix[]) => suspects.filter((f) => !repaired.some((x) => cures(f, x)));
export function narrow(suspects: AuFault[], actual: AuFault, r: AuReading): AuFault[] {
  if (!r.car.fault) return suspects;
  const seen = runTest(r.car, r.test);
  return discard(suspects, r.repaired).filter((f) => f === actual || alike(runTest(asIf(f, r), r.test), seen, r.test));
}

type Setup = { state: Partial<AuState>; text: string };
type Try = { test: AuTest; setup: Setup; bias: number; items: Item[] };
const ON: Setup = { state: { key: true }, text: "con la llave en ON" };
const RUN: Setup = { state: { key: true, running: true }, text: "en ralentí" };
const OFF: Setup = { state: {}, text: "sin llave" };
const MEASURE: Item[] = [{ kind: "medir" }];

function triesFor(system: AuSystem): Try[] {
  const list: Try[] = [];
  const wires = auWires.filter((w) => w.system === system);
  const live = system === "au-direccion" ? RUN : ON;
  for (const w of wires) {
    for (const end of [w.from, w.to]) {
      if (end === GROUND) continue;
      list.push({ test: { kind: "medir", tool: "V", red: `${end}~`, black: GROUND }, setup: live, bias: end.startsWith("auCentral") || end.startsWith("auAbs") || end.startsWith("auEps") ? 0 : 0.05, items: MEASURE });
    }
    if (w.to !== GROUND) list.push({ test: { kind: "medir", tool: "Ω", red: `${w.from}~`, black: `${w.to}~` }, setup: OFF, bias: 0.1, items: MEASURE });
    /* Un corto se busca con la pieza suelta. */
    const far = (w.to === GROUND ? w.from : w.to).split(".")[0];
    if (w.short) list.push({ test: { kind: "medir", tool: "Ω", red: `${w.from}~`, black: GROUND }, setup: { state: { unplugged: [far, w.from.split(".")[0]] }, text: "sin llave y con las dos puntas desconectadas" }, bias: 0.15, items: [{ kind: "desconectar" }, { kind: "desconectar" }, ...MEASURE] });
  }
  /* La pieza sola, desconectada. */
  const inside: [AuPartId, string, string][] = system === "au-encendido" ? CYLS.map((n) => [`auIny${n}`, "1", "2"]) : system === "au-direccion" ? [["auMotorEps", "1", "2"], ["auMotorEps", "2", "3"]] : system === "au-acelerador" ? [["auCuerpo", "5", "6"], ["auPedal", "1", "2"]] : system === "au-sensores" ? [["auEct", "1", "2"], ["auMaf", "1", "2"], ["auAf", "3", "4"]] : WHEELS.map((w) => [`auSensor${w}`, "P", "M"]);
  for (const [part, a, b] of inside) list.push({ test: { kind: "medir", tool: "Ω", red: `${part}.${a}`, black: `${part}.${b}` }, setup: { state: { unplugged: [part] }, text: "sin llave y desconectado" }, bias: 0.12, items: [{ kind: "desconectar" }, ...MEASURE] });
  if (system === "au-encendido") {
    for (const what of ["bobina", "bujia", "inyector"] as Swap[]) for (const pair of ["12", "34"] as Pair[]) list.push({ test: { kind: "cilindros" }, setup: { state: { key: true, running: true, swaps: [`${what}:${pair}`] }, text: `${SWAP_NAME[what]} ${pair[0]} y ${pair[1]} cruzad${what === "inyector" ? "o" : "a"}s` }, bias: { bobina: 0.05, bujia: 0.1, inyector: 0.25 }[what], items: [{ kind: "cruce", what }] });
    for (const cyl of CYLS) list.push({ test: { kind: "compresion", cyl }, setup: OFF, bias: 0.3, items: [{ kind: "compresion" }] });
  }
  if (system === "au-sensores") {
    list.push({ test: { kind: "presion" }, setup: ON, bias: 0.15, items: [{ kind: "manometro" }] }, { test: { kind: "humo" }, setup: RUN, bias: 0.15, items: [{ kind: "humo" }] });
    list.push({ test: { kind: "medir", tool: "V", red: "auCentral.B31~", black: GROUND }, setup: RUN, bias: 0.05, items: MEASURE });
  }
  if (system === "au-abs") for (const wheel of WHEELS) list.push({ test: { kind: "osc", wheel }, setup: { state: { key: true, running: true, driving: true }, text: "andando a 40 km/h" }, bias: 0.05, items: MEASURE });
  return list;
}
export const SWAP_NAME: Record<Swap, string> = { bobina: "Bobinas", bujia: "Bujías", inyector: "Inyectores" };

const memo = new Map<string, number | string>();
const outcome = (f: AuFault | null, t: Try) => {
  const key = `${f}|${JSON.stringify([t.test, t.setup.state])}`;
  let value = memo.get(key);
  if (value === undefined) {
    value = runTest({ ...newAu(f), ...t.setup.state }, t.test);
    memo.set(key, value);
  }
  return value;
};
export type AuStep = { try: Try; value: number | string; healthy: number | string; next: AuFault[] };
const SCAN: Try = { test: { kind: "codigos" }, setup: { state: { key: true, running: true, driving: true }, text: "después de una prueba de manejo" }, bias: 0, items: [{ kind: "escaner" }] };
const LIVE: Try = { test: { kind: "datos" }, setup: RUN, bias: 0, items: [{ kind: "escaner" }] };
/* Los guardados al recibirlo son los de una prueba de manejo. */
const scanOf = (f: AuFault) => newAu(f).stored.map((c) => c.unit + c.code).sort().join();

function groupsOf(suspects: AuFault[], value: (f: AuFault) => number | string, t: AuTest) {
  const groups: { v: number | string; list: AuFault[] }[] = [];
  const all = suspects.map((f) => ({ f, v: value(f) })).sort((a, b) => (typeof a.v === "number" && typeof b.v === "number" ? a.v - b.v : typeof a.v === typeof b.v ? String(a.v).localeCompare(String(b.v)) : typeof a.v === "number" ? -1 : 1));
  for (const { f, v } of all) {
    const last = groups[groups.length - 1];
    if (last && alike(last.v, v, t)) {
      last.list.push(f);
      last.v = v;
    } else groups.push({ v, list: [f] });
  }
  return groups.map((g) => g.list);
}
export function bestStep(suspects: AuFault[], actual: AuFault): AuStep | null {
  if (placesLeft(suspects) <= 1) return null;
  const mine = (groups: AuFault[][]) => groups.find((g) => g.includes(actual))!;
  const codes = groupsOf(suspects, scanOf, SCAN.test);
  if (codes.length > 1) return { try: SCAN, value: scanOf(actual), healthy: "", next: mine(codes) };
  const systems = [...new Set(suspects.map(systemsOf))];
  const tries = systems.flatMap(triesFor).concat(systems.includes("au-sensores") ? [LIVE] : []);
  const score = (groups: AuFault[][]) => groups.reduce((sum, g) => sum + g.length * placesLeft(g), 0) / suspects.length;
  let best: AuStep | null = null;
  let bestScore = placesLeft(suspects) - 0.001;
  for (const t of tries) {
    const groups = groupsOf(suspects, (f) => outcome(f, t), t.test);
    if (groups.length < 2) continue;
    const value = score(groups) + t.bias;
    if (value >= bestScore - 0.001) continue;
    bestScore = value;
    best = { try: t, value: outcome(actual, t), healthy: outcome(null, t), next: mine(groups) };
  }
  return best;
}
export function shortPath(actual: AuFault): AuStep[] {
  const steps: AuStep[] = [];
  let suspects = suspectsFor(actual);
  for (let i = 0; i < 9; i++) {
    const step = bestStep(suspects, actual);
    if (!step) break;
    steps.push(step);
    suspects = step.next;
  }
  return steps;
}
export const stepItems = (steps: AuStep[]) => steps.flatMap((s) => s.try.items);

const num = (v: number, digits: number) => v.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const list = (value: string) => value.split(",").filter(Boolean).map((c) => c.replace(/^(motor|abs|eps)/, ""));
export function shows(t: AuTest, value: number | string): string {
  if (t.kind === "codigos") return list(String(value)).map((c) => `${c} (${AU_CODES[c][0].toLowerCase()}${AU_CODES[c].slice(1)})`).join("; ") || "sin códigos";
  if (t.kind === "cilindros") return value === "" ? "no falla ningún cilindro" : `falla el cilindro ${String(value).split(",").join(" y ")}`;
  if (t.kind === "compresion" || t.kind === "presion") return `${value} kPa`;
  if (t.kind === "humo") return value === "true" ? "sale humo por una manguera" : "no sale humo";
  if (t.kind === "osc") return String(value).endsWith("true") ? "faltan pulsos en cada vuelta" : String(value).includes("true") ? "pulsos parejos" : "sin pulsos";
  if (t.kind === "datos") return String(value).startsWith("pobre") ? "la central agrega nafta" : String(value).startsWith("rica") ? "la central quita nafta" : "la mezcla está normal";
  if (typeof value === "string") return value === "abierto" ? "OL" : "hay tensión";
  if (t.tool === "V") return `${num(Math.abs(value) < 0.005 ? 0 : value, 2)} V`;
  return value >= 1000 ? `${num(value / 1000, 1)} kΩ` : `${num(value, value < 10 ? 1 : 0)} Ω`;
}
export function testName(t: AuTest): string {
  if (t.kind === "codigos") return "leer los códigos con el escáner";
  if (t.kind === "datos") return "mirar los datos en vivo";
  if (t.kind === "cilindros") return "ver qué cilindro falla";
  if (t.kind === "compresion") return `medir la compresión del cilindro ${t.cyl}`;
  if (t.kind === "presion") return "medir la presión de nafta";
  if (t.kind === "humo") return "buscar entradas de aire con humo";
  if (t.kind === "osc") return `ver los pulsos de la rueda ${WHEEL_NAME[t.wheel]} en el osciloscopio`;
  return `medir ${t.tool === "V" ? "la tensión" : "la resistencia"} entre ${auPointName(t.red)} y ${auPointName(t.black)}`;
}
const upper = (text: string) => text[0].toUpperCase() + text.slice(1);
export const stepText = (s: AuStep) => `${upper(testName(s.try.test))}, ${s.try.setup.text}: ${shows(s.try.test, s.value)}${s.try.test.kind === "codigos" ? "" : ` (sano: ${shows(s.try.test, s.healthy)})`}.`;

const count = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);
export function hint(level: number, suspects: AuFault[], actual: AuFault): string {
  const step = bestStep(suspects, actual);
  const left = placesLeft(suspects);
  if (!step) {
    if (left !== 1) return "Las pruebas sugeridas ya no alcanzan para separar lo que queda. Probá desconectar la pieza y medir continuidad.";
    return level < 2 ? "Ya tenés datos suficientes: todo apunta a un solo lugar. Repasá lo que mediste." : `Queda un solo sospechoso: ${placeName(places(suspects)[0])}.`;
  }
  const t = step.try.test;
  if (level === 0) return `Quedan ${count(left)}. ${t.kind === "codigos" ? "Empezá por el escáner." : t.kind === "medir" ? (t.tool === "V" ? "Conviene medir tensión." : "Con la llave cortada, medí resistencia o continuidad.") : t.kind === "cilindros" ? "Lo eléctrico ya no alcanza: cruzá una pieza con el cilindro de al lado." : t.kind === "datos" ? "Fijate qué cree la central." : "Falta una prueba que no es eléctrica."}`;
  if (level === 1) return `Probá ${testName(t)}, ${step.try.setup.text[0].toLowerCase()}${step.try.setup.text.slice(1)}.`;
  const names = places(step.next).map(placeName);
  const after = names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`;
  return `${t.kind === "codigos" ? `Muestra ${shows(t, step.value)}.` : `En un auto sano: ${shows(t, step.healthy)}. En este: ${shows(t, step.value)}.`} ${after}`;
}

export function complaintFor(fault: AuFault): string {
  const s = newAu(fault);
  const o = auObserve(roadTest(s));
  const told: string[] = [];
  if (!o.starts) told.push("gira bien, pero no arranca");
  else {
    if (o.rough) told.push("tiembla en ralentí");
    if (o.emergency) told.push("piso el acelerador y casi no responde");
    if (!o.assist) told.push("la dirección se puso dura");
    if (o.lean) told.push("le falta reacción");
    if (o.rich) told.push("gasta mucha más nafta que antes");
    if (o.lamps.abs) told.push(auCodes({ ...s, key: true, stored: [] }).length ? "se prendió la luz del ABS" : "la luz del ABS se prende al andar");
  }
  if (o.blinking) told.push("la luz del motor parpadea");
  else if (o.lamps.motor) told.push("se prendió la luz del motor");
  const text = told.slice(0, 2).join(" y ") || "algo no anda bien, pero no sé decirte qué";
  return `“${upper(text)}.”`;
}
/* Primero se sortea el sistema: si no, casi todo sería de cilindros. */
export function randomFault(previous: AuFault | null, random: () => number = Math.random): AuFault {
  const pool = auFaults().filter((f) => f !== previous);
  const systems = [...new Set(pool.map(systemsOf))];
  const system = systems[Math.floor(random() * systems.length)];
  const own = pool.filter((f) => systemsOf(f) === system);
  return own[Math.floor(random() * own.length)];
}
