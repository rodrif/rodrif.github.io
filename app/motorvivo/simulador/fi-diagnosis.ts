import type { Item } from "./costs.ts";
import { fiConnectors, fiParts, fiWires, type FiPartId } from "./fi-circuit.ts";
import { codes, fiActuate, fiDelivers, fiEcuData, fiFaultInfo, fiFlow, fiMeasure, fiObserve, fiPeak, fiPointName, fiPotentials, fiPressure, fiTestLamp, newFi, type FiActuator, type FiChannel, type FiFault, type FiFix, type FiPartFault, type FiState } from "./fi.ts";

/* El mismo razonamiento que diagnosis.ts, con las pruebas de esta moto: luz, tester, presión y caudal. */

const PARTS: FiPartFault[] = ["map", "tp", "iat", "eot", "inclinacion", "oxigeno", "ckp", "mil", "fusible10", "ralenti", "inyector", "inyector-tapado", "bomba", "bomba-debil", "presion-alta", "manguera", "eot-corrido", "tp-corrido"];
/* Cables que a masa dan un código. En los de alimentación un corto quemaría un fusible y no está modelado. */
const SHORTS = ["fi-amarillo-rojo", "fi-amarillo", "fi-verde-claro-amarillo", "fi-gris-azul", "fi-amarillo-azul", "fi-rojo-azul", "fi-azul", "fi-azul-blanco", "fi-azul-negro", "fi-marron-blanco", "fi-marron-negro"];

let known: FiFault[] | null = null;
/* Las que se notan al probar la moto. */
export function fiFaults(): FiFault[] {
  known ??= [...PARTS, ...fiWires.map((w): FiFault => `corte:${w.id}`), ...SHORTS.map((w): FiFault => `corto:${w}`)].filter((f) => !fiDelivers({ ...newFi(f), stored: [] }).ok);
  return known;
}

/* Lo que nota el dueño: no cuenta los parpadeos, solo ve si la luz avisa. */
const signs = new Map<FiFault, string>();
function sign(fault: FiFault): string {
  let text = signs.get(fault);
  if (text === undefined) {
    const s = newFi(fault);
    const idle = fiObserve({ ...s, key: true });
    const cold = fiObserve({ ...s, key: true, start: true });
    const road = fiObserve({ ...s, key: true, running: true, hot: true, rpm: 7000 });
    const { starts } = cold;
    text = JSON.stringify([starts, idle.bulb, idle.light, idle.pump || fiObserve({ ...s, key: true, priming: true }).pump, cold.turning, starts && [road.codes.length > 0, cold.hardCold, road.lag, road.weak, road.rough, road.smoke, road.highIdle, road.scanner.on, road.scanner.link]]);
    signs.set(fault, text);
  }
  return text;
}
export const suspectsFor = (fault: FiFault): FiFault[] => [...new Set([fault, ...fiFaults().filter((f) => sign(f) === sign(fault))])];

const keyOf = (fix: FiFix) => ("part" in fix ? `p:${fix.part}` : `w:${fix.wire}`);
const placeOf = (fault: FiFault) => keyOf(fiFaultInfo(fault).fix);
export const placeName = (place: string) => {
  const [kind, id] = place.split(/:(.*)/);
  if (kind === "p") return fiParts[id as FiPartId].name;
  const { name } = fiWires.find((w) => w.id === id)!;
  return name.startsWith("Cable") ? name : `Cable ${name}`;
};
const places = (faults: FiFault[]) => [...new Set(faults.map(placeOf))];
export const placesLeft = (faults: FiFault[]) => places(faults).length;

/* `luz`: códigos que muestra la luz, presentes o guardados. Del escáner: `codigos`, `datos` (toda la lista) y `activar`, con la pieza en `red`. */
export type FiTool = "V" | "Ω" | "L" | "P" | "luz" | "presion" | "caudal" | "codigos" | "datos" | "activar";
/* Diferencia que un mecánico notaría en la lista del escáner. */
export const STEP: Record<FiChannel, number> = { rpm: 100, tpV: 0.25, tp: 5, mapV: 0.35, map: 12, eotV: 0.35, eot: 15, iatV: 0.35, iat: 9, o2V: 0.35, tiltV: 0.5, battery: 1, injection: 0.8, advance: 5 };
const CHANNELS = Object.keys(STEP) as FiChannel[];
export type FiReading = { tool: FiTool; red: string; black: string; bike: FiState; repaired: FiFix[] };

function asIf(fault: FiFault, r: FiReading): FiState {
  const fresh = newFi(fault);
  const renewed = r.repaired.map(keyOf);
  return { ...r.bike, fault, stored: fresh.stored, blown: fresh.blown.filter((part) => !renewed.includes(`p:${part}`)) };
}
/* La lista de datos se compara aparte, en narrow. */
function read(s: FiState, r: FiReading & { tool: Exclude<FiTool, "datos"> }): number | string {
  if (r.tool === "luz") return fiObserve(s).shown.join();
  if (r.tool === "codigos") return fiObserve(s).scanner.link ? `${codes(s).join()}|${s.stored.join()}` : "sin comunicación";
  if (r.tool === "activar") return fiObserve(s).scanner.link ? String(fiActuate(s, r.red as FiActuator)) : "sin comunicación";
  if (r.tool === "presion") return fiPressure(s);
  if (r.tool === "caudal") return fiFlow(s);
  if (r.tool === "L") return fiTestLamp(s, r.red, r.black);
  if (r.tool === "P") return fiPeak(s, r.red, r.black);
  const m = fiMeasure(s, r.tool, r.red, r.black);
  return m.value === null ? m.reason : m.value;
}
/* Diferencia que se ve en el instrumento. En las señales de 5 V medio voltio ya dice algo. */
const NOTICEABLE = 0.35;
const alike = (a: number | string, b: number | string, tool: FiTool) =>
  typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < (tool === "Ω" ? Math.max(2, Math.abs(a) * 0.2) : tool === "presion" || tool === "caudal" ? 10 : NOTICEABLE) : a === b;

export const discard = (suspects: FiFault[], repaired: FiFix[]) => suspects.filter((f) => !repaired.map(keyOf).includes(placeOf(f)));
/* Descarta las fallas que no habrían dado esa lectura. */
export function narrow(suspects: FiFault[], actual: FiFault, r: FiReading): FiFault[] {
  if (!r.bike.fault) return suspects;
  if (r.tool === "datos") {
    const list = (s: FiState) => (fiObserve(s).scanner.link ? fiEcuData(s) : null);
    const mine = list(r.bike);
    return discard(suspects, r.repaired).filter((f) => {
      if (f === actual) return true;
      const other = list(asIf(f, r));
      return mine && other ? CHANNELS.every((c) => Math.abs(mine[c] - other[c]) < STEP[c]) : mine === other;
    });
  }
  const single = { ...r, tool: r.tool };
  const seen = read(r.bike, single);
  return discard(suspects, r.repaired).filter((f) => f === actual || alike(read(asIf(f, r), single), seen, r.tool));
}

type Scenario = { change: Partial<FiState>; text: string; peak?: boolean };
const KEY_ON: Scenario = { change: { key: true }, text: "con la llave en ON" };
const HOT_ROAD: Scenario = { change: { key: true, running: true, hot: true, rpm: 7000 }, text: "con el motor caliente a 7.000 rpm" };
const CRANKING: Scenario = { change: { key: true, start: true }, text: "dando arranque", peak: true };

export type FiStep = { next: FiFault[] } & (
  | { kind: "luz"; stored: boolean }
  | { kind: "escaner"; channel: FiChannel; scenario: string; value: number; healthy: number }
  | { kind: "nafta"; tool: "presion" | "caudal"; value: number; healthy: number }
  | { kind: "medir"; tool: "V" | "P"; point: string; black?: string; scenario: string; value: number; healthy: number }
  | { kind: "corto"; point: string; connector: string; shorted: boolean }
);

const POINTS = fiConnectors.flatMap((c) => c.pins.map((pin) => `${c.part}.${pin}~`));
const groupsOf = (suspects: FiFault[], value: (f: FiFault) => number | string, gap: number) => {
  const groups: { v: number | string; list: FiFault[] }[] = [];
  const all = suspects.map((f) => ({ f, v: value(f) })).sort((a, b) => (typeof a.v === "number" && typeof b.v === "number" ? a.v - b.v : String(a.v).localeCompare(String(b.v))));
  for (const { f, v } of all) {
    const last = groups[groups.length - 1];
    if (last && (typeof v === "number" && typeof last.v === "number" ? v - last.v < gap : v === last.v)) {
      last.list.push(f);
      last.v = v;
    } else groups.push({ v, list: [f] });
  }
  return groups.map((g) => g.list);
};

/* El paso que deja, en promedio, menos lugares posibles. La luz va primero: es gratis y es lo que pide el manual. */
export function bestStep(suspects: FiFault[], actual: FiFault): FiStep | null {
  if (placesLeft(suspects) <= 1) return null;
  const score = (groups: FiFault[][]) => groups.reduce((sum, g) => sum + g.length * placesLeft(g), 0) / suspects.length;
  const mine = (groups: FiFault[][]) => groups.find((g) => g.includes(actual))!;

  const light = groupsOf(suspects, (f) => codes({ ...newFi(f), key: true }).join() || newFi(f).stored.join(), 0);
  if (light.length > 1) return { kind: "luz", stored: codes({ ...newFi(actual), key: true }).length === 0, next: mine(light) };

  let best: FiStep | null = null;
  let bestScore = placesLeft(suspects) - 0.001;
  const offer = (groups: FiFault[][], bias: number, make: (next: FiFault[]) => FiStep) => {
    if (groups.length < 2) return;
    const value = score(groups) + bias;
    if (value >= bestScore - 0.001) return;
    bestScore = value;
    best = make(mine(groups));
  };

  for (const scenario of [KEY_ON, HOT_ROAD, CRANKING]) {
    if (scenario.change.running && !fiObserve({ ...newFi(actual), key: true, start: true }).starts) continue;
    const at = (f: FiFault | null) => fiPotentials({ ...newFi(f), ...scenario.change }, scenario.peak);
    const all = new Map(suspects.map((f) => [f, at(f)]));
    const healthy = at(null);
    for (const point of POINTS) {
      /* A igual utilidad se prefiere la caja de pines: no hace falta llegar a la pieza. */
      const bias = (point.startsWith("fiCentral") ? 0 : 0.05) + (scenario === KEY_ON ? 0 : 0.1);
      offer(groupsOf(suspects, (f) => all.get(f)!(point), 0.45), bias, (next) => ({ kind: "medir", tool: scenario.peak ? "P" : "V", point, scenario: scenario.text, value: all.get(actual)!(point), healthy: healthy(point), next }));
    }
  }
  /* El escáner muestra lo que la central cree. Conviene cuando el dato está mal y no hay código. */
  const linked = suspects.every((f) => fiObserve({ ...newFi(f), key: true }).scanner.link);
  if (linked) {
    const warm: Scenario = { change: { key: true, running: true, hot: true }, text: "con el motor caliente en ralentí" };
    for (const scenario of [warm, CRANKING]) {
      if (scenario === warm && !fiObserve({ ...newFi(actual), key: true, start: true }).starts) continue;
      const all = new Map(suspects.map((f) => [f, fiEcuData({ ...newFi(f), ...scenario.change })]));
      const sane = fiEcuData({ ...newFi(null), ...scenario.change });
      for (const channel of scenario === warm ? (["eot", "tp"] as const) : (["rpm"] as const))
        offer(groupsOf(suspects, (f) => all.get(f)![channel], STEP[channel]), 0.05, (next) => ({ kind: "escaner", channel, scenario: scenario.text, value: all.get(actual)![channel], healthy: sane[channel], next }));
    }
  }
  /* El sensor de cigüeñal no tiene masa propia: hay que medirlo entre sus dos cables. */
  const [red, black] = ["fiCaptador.P~", "fiCaptador.M~"];
  if (suspects.some((f) => placeOf(f) === "p:fiCaptador")) {
    const between = (f: FiFault | null) => fiPeak({ ...newFi(f), ...CRANKING.change }, red, black);
    offer(groupsOf(suspects, between, 0.45), 0.12, (next) => ({ kind: "medir", tool: "P", point: red, black, scenario: CRANKING.text, value: between(actual), healthy: between(null), next }));
  }
  /* Un sensor muerto y su cable a masa marcan 0 V los dos: se separan soltando la pieza y midiendo continuidad. */
  for (const c of fiConnectors) {
    if (c.part === "fiCentral") continue;
    for (const pin of c.pins) {
      const point = `${c.part}.${pin}~`;
      const ohms = new Map(suspects.map((f) => [f, isShort(f, point)]));
      offer(groupsOf(suspects, (f) => String(ohms.get(f)), 0), 0.15, (next) => ({ kind: "corto", point, connector: c.id, shorted: ohms.get(actual)!, next }));
    }
  }
  for (const [tool, of, bias] of [["presion", (f: FiFault | null) => fiPressure({ ...newFi(f), key: true }), 0.1], ["caudal", (f: FiFault | null) => fiFlow({ ...newFi(f), key: true }), 0.2]] as const)
    offer(groupsOf(suspects, of, 10), bias, (next) => ({ kind: "nafta", tool, value: of(actual), healthy: of(null), next }));
  return best;
}
/* ¿La falla une ese punto con masa? Vale para todo el cable, también si sale del mismo pin que otro. */
function isShort(f: FiFault, point: string) {
  const wire = f.startsWith("corto:") && fiWires.find((w) => w.id === f.slice(6));
  if (!wire) return false;
  const base = point.replace("~", "");
  return [wire.from, wire.to].includes(base) || fiWires.some((w) => w.to === base && w.from === wire.from);
}

export function shortPath(actual: FiFault): FiStep[] {
  const steps: FiStep[] = [];
  let suspects = suspectsFor(actual);
  for (let i = 0; i < 8; i++) {
    const step = bestStep(suspects, actual);
    if (!step) break;
    steps.push(step);
    suspects = step.next;
  }
  return steps;
}

export const stepItems = (steps: FiStep[]): Item[] => {
  const box = steps.some((s) => (s.kind === "medir" && s.point.startsWith("fiCentral")) || (s.kind === "nafta" && s.tool === "caudal"));
  return [
    ...(box ? [{ kind: "caja-pines" } as Item] : []),
    ...(steps.some((s) => s.kind === "escaner") ? [{ kind: "escaner" } as Item] : []),
    ...steps.flatMap((s): Item[] => (s.kind === "luz" || s.kind === "escaner" ? [] : s.kind === "nafta" ? [{ kind: s.tool === "presion" ? "manometro" : "caudal" }] : s.kind === "corto" ? [{ kind: "desconectar" }, { kind: "medir" }] : [{ kind: "medir" }])),
  ];
};

const volt = (v: number) => `${(Math.abs(v) < 0.05 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} V`;
const CHANNEL_NAME: Partial<Record<FiChannel, string>> = { eot: "la temperatura del aceite", tp: "la apertura del acelerador", rpm: "las vueltas" };
const channelValue = (c: FiChannel, v: number) => `${Math.round(v).toLocaleString("es-AR")} ${c === "eot" ? "°C" : c === "tp" ? "%" : "rpm"}`;
const FUEL_NAME = { presion: "la presión de nafta", caudal: "el caudal de la bomba" };
const fuel = (tool: "presion" | "caudal", v: number) => (tool === "presion" ? `${v} kPa` : `${v} cm³ en 10 segundos`);
const what = (s: Extract<FiStep, { kind: "medir" }>) => `${s.tool === "P" ? "el pico" : "la tensión"} entre ${fiPointName(s.point)} y ${s.black ? fiPointName(s.black) : "masa"}, ${s.scenario}`;

export const stepText = (s: FiStep): string =>
  s.kind === "luz"
    ? s.stored
      ? "Leer los códigos guardados con el puente."
      : "Contar los parpadeos de la luz."
    : s.kind === "escaner"
      ? `Ver en el escáner ${CHANNEL_NAME[s.channel]}, ${s.scenario}: ${channelValue(s.channel, s.value)} (sana: ${channelValue(s.channel, s.healthy)}).`
    : s.kind === "nafta"
      ? `Medir ${FUEL_NAME[s.tool]}: ${fuel(s.tool, s.value)} (sana: ${fuel(s.tool, s.healthy)}).`
      : s.kind === "corto"
        ? `Desconectar la pieza y medir Ω entre ${fiPointName(s.point)} y masa, sin llave: ${s.shorted ? "hay continuidad" : "no hay continuidad"} (sana: no hay).`
        : `Medir ${what(s)}: ${volt(s.value)} (sana: ${volt(s.healthy)}).`;

const count = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);
/* Tres niveles: por dónde seguir, qué medir y qué significa. */
export function hint(level: number, suspects: FiFault[], actual: FiFault): string {
  const step = bestStep(suspects, actual);
  const left = placesLeft(suspects);
  if (!step) {
    if (left !== 1) return "Las mediciones sugeridas ya no alcanzan para separar lo que queda. Probá desconectar y medir resistencia.";
    return level < 2 ? "Ya tenés datos suficientes: todo apunta a un solo lugar. Repasá lo que mediste." : `Queda un solo sospechoso: ${placeName(places(suspects)[0])}.`;
  }
  const names = places(step.next).map(placeName);
  const after = names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`;
  if (level === 0) return `Quedan ${count(left)}. ${step.kind === "luz" ? "Antes de medir, preguntale a la luz de falla." : step.kind === "escaner" ? "Mirá en el escáner si lo que cree la central es verdad." : step.kind === "nafta" ? "Seguí por la línea de nafta." : step.kind === "corto" ? "Puede ser la pieza o un cable a masa: hay que separarlos." : "Conviene medir tensión."}`;
  if (level === 1)
    return step.kind === "luz"
      ? step.stored
        ? "Poné el puente en el conector de diagnóstico, dale contacto y contá los parpadeos."
        : "Con la llave en ON, contá los parpadeos largos y cortos, y buscá el código en la tabla."
      : step.kind === "escaner"
        ? `Con el escáner, en datos en vivo, mirá ${CHANNEL_NAME[step.channel]}, ${step.scenario}.`
      : step.kind === "nafta"
        ? `Medí ${FUEL_NAME[step.tool]}.`
        : step.kind === "corto"
          ? `Cortá la llave, desconectá esa pieza y medí Ω entre ${fiPointName(step.point)} y masa.`
          : `Medí ${what(step)}.`;
  if (step.kind === "luz") return `${step.stored && !newFi(actual).stored.length ? "No hay ningún código: la central no ve la falla." : `La luz marca ${(codes({ ...newFi(actual), key: true }).length ? codes({ ...newFi(actual), key: true }) : newFi(actual).stored).join(", ")}.`} ${after}`;
  if (step.kind === "corto") return `${step.shorted ? "Hay continuidad con masa: el cable está tocando el chasis." : "No hay continuidad con masa: el cable está bien aislado."} ${after}`;
  const show = (v: number) => (step.kind === "nafta" ? fuel(step.tool, v) : step.kind === "escaner" ? channelValue(step.channel, v) : volt(v));
  return `En una moto sana: ${show(step.healthy)}. En esta: ${show(step.value)}. ${after}`;
}

/* Lo que cuenta el cliente, según lo que hace la moto. */
export function complaintFor(fault: FiFault): string {
  const s = newFi(fault);
  const idle = fiObserve({ ...s, key: true });
  const start = fiObserve({ ...s, key: true, start: true });
  const road = fiObserve({ ...s, key: true, running: true, hot: true, rpm: 7000 });
  const told: string[] = [];
  if (!start.turning) told.push("pongo la llave, aprieto el arranque y no pasa nada");
  else if (!start.starts) told.push("gira bien, pero no arranca");
  else {
    if (start.hardCold) told.push("a la mañana le cuesta arrancar");
    if (road.lag) told.push("responde mal cuando acelero");
    if (road.weak) told.push("no tiene fuerza cuando la exijo");
    if (road.rough) told.push("se apaga en los semáforos");
    if (road.highIdle) told.push("en los semáforos queda acelerada");
    if (road.smoke) told.push("gasta mucho y echa humo negro");
  }
  if (idle.light === "códigos") told.push("la luz del motor parpadea");
  else if (start.starts && !road.scanner.on) told.push("anda bien", "le enchufan el escáner y no prende");
  else if (start.starts && !road.scanner.link) told.push("anda bien", "el escáner no se comunica");
  else if (idle.light === "fija") told.push("la luz del motor queda prendida");
  else if (start.starts && !idle.bulb) told.push("la luz del motor no prende nunca");
  else if (start.starts && road.codes.length) told.push("en la ruta, a fondo, se prende la luz del motor");
  else if (!start.starts && start.turning && !idle.bulb) told.push("la luz del motor no prende");
  const text = told.slice(0, 2).join(told[0] === "anda bien" ? ", pero " : " y ") || "algo no anda bien, pero no sé decirte qué";
  return `“${text[0].toUpperCase()}${text.slice(1)}.”`;
}

export function randomFault(previous: FiFault | null, random: () => number = Math.random): FiFault {
  const pool = fiFaults().filter((f) => f !== previous);
  return pool[Math.floor(random() * pool.length)];
}
