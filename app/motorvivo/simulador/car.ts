import type { Mode, Reading } from "./bike.ts";
import { carModules, carWires, type CarModule, type Zone } from "./car-net.ts";
import { solve, type Element } from "./solver.ts";

/* Las dos redes calculadas: cada módulo escucha a otro solo si le llegan las tensiones. De ahí salen los códigos, las luces y lo que muestra el escáner. */
export const GROUND = "masa";
type OnF = "central" | "tablero" | "abs" | "eps" | "srs";
type OnB = "tablero" | "micu" | "inmo";
const F_PINS: Record<OnF, [string, string]> = { central: ["central.A3", "central.A4"], tablero: ["tablero.30", "tablero.29"], abs: ["abs.1", "abs.17"], eps: ["eps.5", "eps.3"], srs: ["srs.A17", "srs.A16"] };
const B_PINS: Record<OnB, string> = { tablero: "tablero.18", micu: "micu.Q3", inmo: "inmo.4" };
const ON_F = Object.keys(F_PINS) as OnF[];
const ON_B = Object.keys(B_PINS) as OnB[];
const FEEDS: Partial<Record<CarModule, [string, string]>> = { tablero: ["tablero.32", "tablero.28"], abs: ["abs.16", "abs.24"], eps: ["eps.1", "eps.10"], inmo: ["inmo.2", "inmo.7"] };

export type CarFault =
  | "fusible11"
  | `corte:${string}`
  /* Un cable con otro, o a masa. No importa en qué punto: se repara el mazo de esa zona. */
  | `corto:${"HL" | "H" | "L"}:${Zone}`
  | "corto:B"
  /* Dentro de un módulo. */
  | `interno:${OnF}`
  | `internoB:${OnB}`
  | `final:${"central" | "abs"}`
  | `mudo:${"tablero" | "abs" | "eps" | "srs" | "inmo"}`;
export type CarFix = { module: CarModule } | { wire: string };
export type CarCode = { module: CarModule; code: string };

export type CarState = { key: boolean; running: boolean; unplugged: CarModule[]; blown: boolean; fault: CarFault | null; stored: CarCode[] };

/* Del manual: resistencias finales de 108 a 132 Ω, y de 2,34 a 2,86 kΩ en los demás. La excitación está elegida para dar los 3,5 y 1,5 V del manual. El resto es de práctica. */
const END = 120;
const OTHER = 2600;
const DRIVE = 42;
const BIAS = 20000;
const B_VOLTS = 4;
const B_DRIVE = 60;
const B_LOAD = 10000;
/* Parte del tiempo en que la red está transmitiendo: el tester muestra el promedio. */
const BUSY = 0.2;

type Talk = { module: CarModule; bus: "F" | "B" } | null;

function build(s: CarState, talk: Talk, cold: boolean, live: (m: CarModule) => boolean): Element[] {
  const els: Element[] = [];
  const r = (a: string, b: string, ohms: number) => els.push({ kind: "r", id: `${a}|${b}|${els.length}`, a, b, ohms });
  const v = (a: string, b: string, volts: number, ohms: number) => els.push({ kind: "v", id: `${a}|${b}|${els.length}`, a, b, volts, ohms });
  const { fault } = s;
  for (const [id, m] of Object.entries(carModules)) if (!s.unplugged.includes(id as CarModule)) for (const pin of Object.keys(m.pins)) r(`${id}.${pin}`, `${id}.${pin}~`, 0.02);
  for (const w of carWires) if (fault !== `corte:${w.id}`) r(w.from, w.to, 0.05);

  const at = fault?.endsWith("vano motor") ? "j3" : "j1";
  if (fault?.startsWith("corto:HL")) r(`${at}.H`, `${at}.L`, 0.2);
  if (fault?.startsWith("corto:H:")) r(`${at}.H`, GROUND, 0.2);
  if (fault?.startsWith("corto:L:")) r(`${at}.L`, GROUND, 0.2);
  if (fault === "corto:B") r("jb.B", GROUND, 0.2);

  /* El conector de diagnóstico tiene batería siempre. */
  r("dlc.4", GROUND, 0.02);
  if (!cold) v("dlc.16", GROUND, 12.6, 0.05);
  if (!cold && s.key) v("contacto", GROUND, s.running ? 14.1 : 12.4, 0.05);
  if (!s.blown) r("contacto", "fusibles.11", 0.02);
  r("contacto", "fusibles.22", 0.02);
  for (const [plus, minus] of Object.values(FEEDS)) r(plus, minus, 60);
  r("micu.Q9", GROUND, 2000);

  for (const m of ON_F) {
    const [h, l] = F_PINS[m];
    const end = (m === "central" || m === "abs") && fault !== `final:${m}`;
    r(h, l, fault === `interno:${m}` ? 0.5 : end ? END : OTHER);
    if (cold || !live(m)) continue;
    v(h, GROUND, 2.5, BIAS);
    v(l, GROUND, 2.5, BIAS);
    if (talk?.bus === "F" && talk.module === m) {
      v(h, GROUND, 5, DRIVE);
      r(l, GROUND, DRIVE);
    }
  }
  for (const m of ON_B) {
    r(B_PINS[m], GROUND, fault === `internoB:${m}` ? 0.5 : B_LOAD);
    if (!cold && live(m) && talk?.bus === "B" && talk.module === m) v(B_PINS[m], GROUND, B_VOLTS, B_DRIVE);
  }
  return els;
}

type Volts = (node: string) => number;
type Net = {
  live: (m: CarModule) => boolean;
  rest: Volts;
  talking: { module: CarModule; bus: "F" | "B"; volts: Volts }[];
  hearsF: (to: OnF | "dlc", from: OnF) => boolean;
  hearsB: (to: OnB, from: OnB) => boolean;
  ohms: number;
  degraded: boolean;
};

const cache = new Map<string, Net>();
const signature = (s: CarState) => JSON.stringify([s.key, s.running, [...s.unplugged].sort(), s.blown, s.fault]);

/* Resuelve la red en reposo y con cada módulo hablando. */
function network(s: CarState): Net {
  const key = signature(s);
  const known = cache.get(key);
  if (known) return known;
  const feed = solve(build(s, null, false, () => false), GROUND);
  const live = (m: CarModule) => {
    const pins = FEEDS[m];
    return s.key && !s.unplugged.includes(m) && s.fault !== `mudo:${m}` && (!pins || feed.volts(pins[0]) - feed.volts(pins[1]) > 8);
  };
  const run = (talk: Talk) => solve(build(s, talk, false, live), GROUND).volts;
  const rest = run(null);
  const talking = [...ON_F.map((module) => ({ module, bus: "F" as const })), ...ON_B.map((module) => ({ module, bus: "B" as const }))].filter((t) => live(t.module)).map((t) => ({ ...t, volts: run(t) }));
  const pair = (m: OnF | "dlc"): [string, string] => (m === "dlc" ? ["dlc.6", "dlc.14"] : F_PINS[m]);
  const gap = (volts: Volts, m: OnF | "dlc") => volts(pair(m)[0]) - volts(pair(m)[1]);
  /* Umbrales del estándar: más de 0,9 V de diferencia al hablar y menos de 0,5 en reposo. */
  const hearsF: Net["hearsF"] = (to, from) => {
    const t = talking.find((x) => x.bus === "F" && x.module === from);
    return Boolean(t) && (to === "dlc" || live(to)) && [to, from].every((m) => gap(t!.volts, m) > 0.9 && Math.abs(gap(rest, m)) < 0.5);
  };
  const hearsB: Net["hearsB"] = (to, from) => {
    const t = talking.find((x) => x.bus === "B" && x.module === from);
    return Boolean(t) && live(to) && [to, from].every((m) => t!.volts(B_PINS[m]) > 2 && rest(B_PINS[m]) < 1);
  };
  /* Se mira en la central: el conector de diagnóstico puede tener su propio corte. */
  const [h, l] = F_PINS.central;
  const ohms = resistance(s, h, l);
  const all = ON_F.every((a) => ON_F.every((b) => a === b || hearsF(a, b)));
  const middle = (rest(h) + rest(l)) / 2;
  const net: Net = { live, rest, talking, hearsF, hearsB, ohms, degraded: s.key && all && (ohms > 90 || middle < 1.5) };
  if (cache.size > 4000) cache.clear();
  cache.set(key, net);
  return net;
}

function resistance(s: CarState, a: string, b: string) {
  const amps = 1e-4;
  const els = build(s, null, true, () => false);
  const r = solve([...els, { kind: "r", id: "tester", a, b, ohms: 1e7 }, { kind: "i", id: "prueba", a, b, amps }], GROUND);
  return (r.volts(a) - r.volts(b)) / amps;
}

/* Qué código guarda cada módulo cuando deja de escuchar a otro. */
const LOST_F: Partial<Record<OnF, Partial<Record<OnF, string[]>>>> = {
  central: { abs: ["U0121"], eps: ["U0131"], tablero: ["U0155"] },
  tablero: { central: ["B1168", "B1169"], abs: ["B1170"], eps: ["B1183"], srs: ["B1187"] },
  abs: { central: ["86-24"] },
  eps: { central: ["23-03"] },
  srs: { tablero: ["86-31"] },
};
const LOST_B: Partial<Record<OnB, Partial<Record<OnB, string[]>>>> = {
  tablero: { micu: ["B1155", "B1156", "B1157", "B1159", "B1188"] },
  micu: { tablero: ["B1011"] },
  inmo: { micu: ["B1905"], tablero: ["B1906"] },
};
const DOWN_F: Partial<Record<OnF, string>> = { central: "U0029", abs: "86-01", eps: "23-04" };
const DOWN_B: Record<OnB, string> = { tablero: "B1150", micu: "B1000", inmo: "B1900" };

export const CODE_TEXT: Record<string, string> = {
  U0029: "Red del motor anulada", U0121: "Sin comunicación con el ABS", U0131: "Sin comunicación con la dirección", U0155: "Sin comunicación con el tablero",
  B1168: "Sin datos del motor", B1169: "Sin datos de la caja, que manda la central", B1170: "Sin datos del ABS", B1183: "Sin datos de la dirección", B1187: "Sin datos del airbag",
  B1150: "Red de carrocería anulada", B1155: "Sin datos de la llave de luces", B1156: "Sin datos del limpiaparabrisas", B1157: "Sin datos del módulo de carrocería", B1159: "Sin datos de las puertas", B1188: "Sin datos del módulo de carrocería",
  "86-01": "Red del motor anulada", "86-24": "Sin comunicación con la central", "23-03": "Sin datos de las vueltas del motor", "23-04": "Red del motor anulada", "86-31": "Sin comunicación con el tablero",
  B1000: "Red de carrocería anulada", B1011: "Sin datos del tablero", B1900: "Red de carrocería anulada", B1905: "Sin datos del módulo de carrocería", B1906: "Sin datos del tablero",
};

export function carCodes(s: CarState): CarCode[] {
  if (!s.key) return [];
  const net = network(s);
  const list: CarCode[] = [];
  const add = (module: CarModule, ...found: string[]) => list.push(...found.map((code) => ({ module, code })));
  for (const m of ON_F.filter(net.live)) {
    if (DOWN_F[m] && !ON_F.some((o) => o !== m && net.hearsF(m, o))) add(m, DOWN_F[m]);
    for (const [from, found] of Object.entries(LOST_F[m] ?? {})) if (!net.hearsF(m, from as OnF)) add(m, ...found);
  }
  for (const m of ON_B.filter(net.live)) {
    if (!ON_B.some((o) => o !== m && net.hearsB(m, o))) add(m, DOWN_B[m]);
    for (const [from, found] of Object.entries(LOST_B[m] ?? {})) if (!net.hearsB(m, from as OnB)) add(m, ...found);
  }
  return list;
}

const same = (a: CarCode, b: CarCode) => a.module === b.module && a.code === b.code;
const merge = (stored: CarCode[], seen: CarCode[]) => [...stored, ...seen.filter((c) => !stored.some((x) => same(x, c)))];

export const newCar = (fault: CarFault | null): CarState => {
  const s: CarState = { key: false, running: false, unplugged: [], blown: fault === "fusible11", fault, stored: [] };
  const on = { ...s, key: true };
  /* Con la red al límite, los avisos van y vienen: quedan guardados, no presentes. */
  return { ...s, stored: network(on).degraded ? [{ module: "central", code: "U0155" }, { module: "tablero", code: "B1168" }] : carCodes(on) };
};
/* Cada cambio pasa por acá: los módulos guardan lo que detectan. */
export const carSettle = (s: CarState): CarState => {
  const next = s.key && !s.unplugged.includes("central") ? s : { ...s, running: false };
  return { ...next, stored: merge(next.stored, carCodes(next)) };
};
/* El escáner borra solo los módulos que le contestan. */
export const carErase = (s: CarState): CarState => {
  const answers = carObserve(s).answers;
  return carSettle({ ...s, stored: s.stored.filter((c) => !answers[c.module]) });
};

export type Lamp = "motor" | "abs" | "eps" | "srs";
/* Cómo llega el escáner a cada módulo. */
export const VIA: Partial<Record<CarModule, string>> = { central: "red del motor", abs: "línea K", eps: "línea K", srs: "línea K", micu: "línea K", tablero: "módulo de carrocería", inmo: "módulo de carrocería" };

export function carObserve(s: CarState) {
  const net = network(s);
  const { live, hearsF, hearsB } = net;
  const dash = live("tablero");
  const engine = dash && hearsF("tablero", "central");
  const answers: Partial<Record<CarModule, boolean>> = {
    central: hearsF("dlc", "central"), tablero: live("micu") && hearsB("micu", "tablero"), abs: live("abs"), eps: live("eps"), srs: live("srs"), micu: live("micu"), inmo: live("micu") && hearsB("micu", "inmo"),
  };
  const lamps: Record<Lamp, boolean> = {
    motor: dash && (!engine || !hearsF("central", "tablero")),
    abs: dash && !hearsF("tablero", "abs"),
    eps: dash && !hearsF("tablero", "eps"),
    srs: dash && !hearsF("tablero", "srs"),
  };
  const body = dash && hearsB("tablero", "micu");
  return {
    dash,
    lamps,
    /* Las agujas usan lo que manda la central. */
    engine,
    degraded: net.degraded,
    remote: hearsB("micu", "inmo"),
    doorWarning: body,
    /* La traba automática necesita la velocidad: sale de la central, pasa por el tablero y llega a la carrocería. */
    autoLock: engine && hearsB("micu", "tablero"),
    assist: live("eps"),
    answers,
    selfTest: !dash ? null : [ON_F.some((m) => m !== "tablero" && !hearsF("tablero", m)) && "1", !hearsB("tablero", "micu") && "2"].filter(Boolean).join(""),
  };
}
export type CarSigns = ReturnType<typeof carObserve>;

/* Módulo que más mueve la tensión de un punto cuando habla. */
function loudest(net: Net, point: string): Volts {
  let best = net.rest;
  for (const t of net.talking) if (Math.abs(t.volts(point) - net.rest(point)) > Math.abs(best(point) - net.rest(point))) best = t.volts;
  return best;
}
export function carMeasure(s: CarState, mode: Mode, red: string, black: string): Reading {
  if (red === black) return { value: 0 };
  const net = network(s);
  const average = (p: string) => (p === GROUND ? 0 : net.rest(p) * (1 - BUSY) + loudest(net, p)(p) * BUSY);
  if (mode === "V") return { value: average(red) - average(black) };
  if (mode === "V~") return { value: 0 };
  if (s.key || [red, black].some((p) => p.startsWith("dlc.16"))) return { value: null, reason: "tension" };
  const ohms = resistance(s, red, black);
  return ohms > 2e6 ? { value: null, reason: "abierto" } : { value: Math.max(0, ohms) };
}

export type CarTrace = { rest: number; talk: number };
/* Lo que ve un canal del osciloscopio: tensión en reposo y al transmitir. */
export function carScope(s: CarState, point: string): CarTrace {
  const net = network(s);
  return { rest: net.rest(point), talk: loudest(net, point)(point) };
}
/* Velocidad con que vuelve la señal al reposo: depende de la resistencia entre los cables. */
export const carDecay = (s: CarState) => 0.12 * Math.min(6, network(s).ohms / 56);

const MODULE_TEXT = (m: CarModule) => carModules[m].name.toLowerCase().replace("abs", "ABS");
export function carFaultInfo(fault: CarFault): { fix: CarFix; explanation: string } {
  const [kind, target, zone] = fault.split(":");
  if (fault === "fusible11") return { fix: { module: "fusibles" }, explanation: "Estaba cortado el fusible Nº 11, que alimenta al ABS y a la dirección. Los dos faltaban en la red, pero la red estaba sana." };
  if (kind === "corte") {
    const w = carWires.find((x) => x.id === target)!;
    return { fix: { wire: target }, explanation: w.bus === "P" ? `Estaba cortado: ${w.name}. El módulo no estaba roto: le faltaba alimentación.` : `Estaba cortado: ${w.name}. Los módulos estaban sanos.` };
  }
  if (fault === "corto:B") return { fix: { wire: "micu-B" }, explanation: "El cable de la red de carrocería tocaba masa. Como es uno solo y lo comparten todos, ninguno podía hablar." };
  if (kind === "corto") {
    const wire = `${zone === "vano motor" ? "rama" : "tronco"}-${target === "L" ? "L" : "H"}`;
    const text = target === "HL" ? "Los dos cables de la red del motor se tocaban" : `El cable CAN-${target} tocaba masa`;
    return { fix: { wire }, explanation: `${text} en el ${zone}.${target === "L" ? " La red seguía andando, pero al límite." : " Un solo corto deja mudos a todos los módulos."}` };
  }
  const m = target as CarModule;
  const text =
    kind === "interno" ? `Dentro del módulo (${MODULE_TEXT(m)}) se unían los dos cables de la red. Al desconectarlo, los demás volvían a hablar.`
    : kind === "internoB" ? `Dentro del módulo (${MODULE_TEXT(m)}) la red de carrocería estaba a masa. Al desconectarlo, los demás volvían a hablar.`
    : kind === "final" ? `Faltaba la resistencia final que está dentro del módulo (${MODULE_TEXT(m)}). Entre los dos cables había unos 110 Ω en lugar de 56, y la red fallaba de a ratos.`
    : `El módulo (${MODULE_TEXT(m)}) recibía alimentación y masa, pero no funcionaba.`;
  return { fix: { module: m }, explanation: text };
}

export function cures(fault: CarFault | null, target: CarFix): boolean {
  if (!fault) return false;
  const [kind, line, zone] = fault.split(":");
  if (kind === "corto" && "wire" in target) {
    const w = carWires.find((x) => x.id === target.wire)!;
    return line === "B" ? w.bus === "B" : w.zone === zone && w.bus !== "P" && line.includes(w.bus);
  }
  const { fix } = carFaultInfo(fault);
  return "module" in fix ? "module" in target && target.module === fix.module : "wire" in target && target.wire === fix.wire;
}
/* Cambia un módulo o repara un cable. */
export function carRepair(s: CarState, target: CarFix): { state: CarState; needed: boolean } {
  const needed = cures(s.fault, target);
  const fixed = needed ? { ...s, fault: null, blown: false } : s;
  /* Un módulo nuevo viene sin códigos. */
  const next = "module" in target ? { ...fixed, unplugged: s.unplugged.filter((m) => m !== target.module), stored: s.stored.filter((c) => c.module !== target.module) } : fixed;
  return { needed, state: carSettle(next) };
}

export function carDelivers(s: CarState): { ok: boolean; reason: string | null } {
  const no = (reason: string) => ({ ok: false, reason });
  if (s.unplugged.length) return no("Quedó algo desconectado.");
  const on = { ...s, key: true };
  const o = carObserve(on);
  if (carCodes(on).length || !Object.values(o.answers).every(Boolean)) return no("Todavía hay módulos que no se comunican.");
  if (o.degraded) return no("Por ahora anda, pero la red está al límite: medí la resistencia y las tensiones.");
  if (s.stored.length) return no("Quedaron códigos guardados. Borralos con el escáner.");
  return { ok: true, reason: null };
}

export const carPointName = (point: string) => {
  if (point === GROUND) return "Masa (chasis)";
  const [m, pin] = point.replace("~", "").split(".");
  const { name, pins } = carModules[m as CarModule];
  return `${name}, pin ${pin} (${pins[pin].label})${point.endsWith("~") ? "" : ", lado del módulo"}`;
};
