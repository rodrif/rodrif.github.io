import type { Mode, Reading } from "./bike.ts";
import { auConnectors, auParts, auPinLabel, auPinUse, auWires, CYLS, systemOf, WHEELS, WHEEL_NAME, type AuPartId, type AuSystem, type Cyl, type Wheel } from "./au-circuit.ts";
import { solve, type Element } from "./solver.ts";

/* Cada central decide con las tensiones que llegan a sus pines, como en la moto a inyección. Lo que no es eléctrico (chispa, compresión, nafta, mezcla) se suma aparte. */
export const GROUND = "masa";
export type Fuse = "33" | "52" | "26" | "70";
export type AuFault =
  | `corte:${string}`
  | `corto:${string}`
  | `fusible:${Fuse}`
  /* `roto`: no da señal. `rotoB`: falla solo la segunda señal, o el medidor de aire. `corrido`: da un valor posible pero falso. `sucio`, `tapado`, `debil`, `baja` y `alta`: anda mal sin que la central lo vea en ese circuito. */
  | `pieza:${AuPartId}:${"roto" | "rotoB" | "corrido" | "sucio" | "tapado" | "debil" | "baja" | "alta"}`;
export type AuFix = { part: AuPartId } | { wire: string };
export type Unit = "motor" | "abs" | "eps";
export type AuCode = { unit: Unit; code: string };
export type Swap = "bobina" | "bujia" | "inyector";
export type Pair = "12" | "34";
export type AuState = {
  key: boolean;
  running: boolean;
  /* Pedal, de 0 a 1. */
  pedal: number;
  /* Andando a 40 km/h. */
  driving: boolean;
  steer: -1 | 0 | 1;
  unplugged: string[];
  blown: Fuse[];
  fault: AuFault | null;
  stored: AuCode[];
  /* Piezas cruzadas entre cilindros vecinos. */
  swaps: `${Swap}:${Pair}`[];
};

const NTC = { up: 1730, hot: 320, air: 2300 };
const BATTERY = { off: 12.4, on: 14.1 };
const PULL = 100000;
const TRACK = 4000;
/* Sensor de rueda: corriente chica en reposo, y el doble con cada polo. */
const SENSE = { ohms: 100, low: 1570, mean: 1050 };
const MAF = { idle: 1.7, span: 2.6, dirty: 0.8 };
const LIMP_RPM = 1500;

const parse = (fault: AuFault | null) => {
  const [kind, target, mode] = fault?.split(":") ?? [];
  return { kind, target, mode };
};
const piece = (s: AuState, part: AuPartId, mode: string) => s.fault === `pieza:${part}:${mode}`;
const plugged = (s: AuState, part: AuPartId) => !s.unplugged.includes(part);

/* Arma solo el sistema que hace falta: son circuitos separados. */
function build(s: AuState, system: AuSystem, cold: boolean, opening: number): Element[] {
  const els: Element[] = [];
  const r = (a: string, b: string, ohms: number) => els.push({ kind: "r", id: `${els.length}`, a, b, ohms });
  const v = (a: string, b: string, volts: number, ohms: number) => els.push({ kind: "v", id: `${els.length}`, a, b, volts, ohms });
  const { kind, target } = parse(s.fault);
  const on = s.key && !cold;
  const battery = s.running ? BATTERY.on : BATTERY.off;
  const wires = auWires.filter((w) => w.system === system);
  const loom = (n: string) => (n === GROUND ? n : `${n}~`);
  for (const w of wires) {
    if (kind !== "corte" || target !== w.id) r(loom(w.from), loom(w.to), 0.03);
    if (kind === "corto" && target === w.id) r(loom(w.from), GROUND, 0.05);
  }
  for (const node of new Set(wires.flatMap((w) => [w.from, w.to]))) {
    if (node === GROUND) continue;
    const part = node.split(".")[0] as AuPartId;
    if (plugged(s, part)) r(node, `${node}~`, 0.002);
  }
  const C = (pin: string) => `auCentral.${pin}`;
  /* Las masas de sensores van a la central, y de ahí al chasis. */
  const earth = (node: string) => r(node, GROUND, 0.02);
  const five = (pin: string) => on && v(C(pin), GROUND, 5, 5);
  const feed = (pin: string, fuse: Fuse | null) => on && !(fuse && s.blown.includes(fuse)) && v(`auCaja.${pin}`, GROUND, battery, 0.05);

  if (system === "au-acelerador") {
    for (const pin of ["A36", "A35", "C43"]) earth(C(pin));
    for (const pin of ["A26", "A25", "C12"]) five(pin);
    feed("DBW", "52");
    r(C("C1"), GROUND, 1000);
    const track = (part: AuPartId, plus: string, out: string, minus: string, share: number, dead: boolean) => {
      if (dead) return;
      r(`${part}.${plus}`, `${part}.${out}`, TRACK * (1 - share));
      r(`${part}.${out}`, `${part}.${minus}`, TRACK * share);
    };
    const p = s.pedal;
    track("auPedal", "1", "3", "2", (1 + 3.5 * p + (piece(s, "auPedal", "corrido") ? 0.9 : 0)) / 5, piece(s, "auPedal", "roto"));
    track("auPedal", "4", "6", "5", (0.5 + 1.8 * p) / 5, piece(s, "auPedal", "rotoB"));
    track("auCuerpo", "2", "1", "4", (0.8 + 3.1 * opening + (piece(s, "auCuerpo", "corrido") ? 0.8 : 0)) / 5, false);
    track("auCuerpo", "2", "3", "4", (1.7 + 2.4 * opening) / 5, piece(s, "auCuerpo", "rotoB"));
    /* En el pedal, un cable cortado cae a 0; en la mariposa, sube a 5: así están hechas las entradas de la central. */
    for (const pin of ["A18", "A19"]) r(C(pin), GROUND, PULL);
    for (const pin of ["C20", "C21"]) if (on) v(C(pin), GROUND, 5, PULL);
    if (!piece(s, "auCuerpo", "roto")) r("auCuerpo.5", "auCuerpo.6", 1.5);
    if (on) {
      v(C("C3"), GROUND, p > 0.05 ? 1.8 : 0, 0.3);
      v(C("C4"), GROUND, 0, 0.3);
    }
  }
  if (system === "au-abs") {
    for (const w of WHEELS) {
      const [plus, minus] = ABS_PINS[w].map((pin) => `auAbs.${pin}`);
      if (on) v(plus, GROUND, 12, 20);
      r(minus, GROUND, SENSE.ohms);
      if (!piece(s, `auSensor${w}`, "roto")) r(`auSensor${w}.P`, `auSensor${w}.M`, on ? (s.driving ? SENSE.mean : SENSE.low) : 60000);
    }
  }
  if (system === "au-direccion") {
    const E = (pin: string) => `auEps.${pin}`;
    earth(E("3"));
    if (!s.blown.includes("70") && !cold) v("auFusible70.S", GROUND, battery, 0.02);
    if (on) {
      v(E("1"), GROUND, 10, 20);
      v(E("5"), GROUND, 3.3, 100);
    }
    for (const pin of ["2", "4"]) r(E(pin), GROUND, PULL);
    r("auPar.6", "auPar.3", 3000);
    r("auPar.5", "auPar.3", 20000);
    for (const pin of ["1", "2", "3"]) if (pin !== "2" || !piece(s, "auMotorEps", "roto")) r(`auMotorEps.${pin}`, "auMotorEps.estrella", 0.1);
    for (const pin of ["14", "15", "16"]) r(E(pin), GROUND, 200000);
  }
  if (system === "au-encendido") {
    feed("IGP", null);
    feed("BOB", "33");
    for (const n of CYLS) {
      const iny = `auIny${injectorAt(s, n)}` as AuPartId;
      if (!piece(s, iny, "roto")) r(`auIny${n}.1`, `auIny${n}.2`, 11.5);
      r(C(`C${4 + n}`), GROUND, 20000);
      r(`auBob${n}.3`, `auBob${n}.2`, 800);
      r(`auBob${n}.1`, `auBob${n}.2`, 10000);
      r(C(`C${14 + n}`), GROUND, 5000);
    }
  }
  if (system === "au-sensores") {
    for (const pin of ["B34", "C14", "B33"]) earth(C(pin));
    five("C13");
    feed("ACG", null);
    feed("LAF", "26");
    if (on) {
      v(C("B24"), GROUND, 5, NTC.up);
      v(C("B32"), GROUND, 5, NTC.up);
      v(C("C11"), GROUND, 5, PULL);
      v(C("C29"), GROUND, 2.2, 1000);
      v(C("C30"), GROUND, 1.8, 1000);
    }
    if (!piece(s, "auEct", "roto")) r("auEct.1", "auEct.2", NTC.hot * (piece(s, "auEct", "corrido") ? 5 : 1));
    if (!piece(s, "auMaf", "roto")) r("auMaf.2", "auMaf.1", NTC.air);
    r(C("B31"), GROUND, 200000);
    r("auMaf.5", GROUND, 200);
    r("auMap.1", "auMap.3", 2000);
    r("auMap.2", "auMap.3", 4000);
    r("auAf.1", "auAf.2", piece(s, "auAf", "corrido") ? 1e6 : 60000);
    if (!piece(s, "auAf", "roto")) r("auAf.3", "auAf.4", 4);
    r(C("C9"), GROUND, 20000);
  }
  return els;
}
export const ABS_PINS: Record<Wheel, [string, string]> = { DI: ["12", "3"], DD: ["2", "18"], TI: ["14", "5"], TD: ["6", "15"] };

/* Sensores con electrónica propia: su salida depende de que tengan alimentación. */
function actives(s: AuState, system: AuSystem, volts: (n: string) => number): Element[] {
  const els: Element[] = [];
  const v = (a: string, b: string, value: number, ohms: number) => els.push({ kind: "v", id: `x${els.length}`, a, b, volts: value, ohms });
  const across = (a: string, b: string) => volts(a) - volts(b);
  if (system === "au-direccion" && across("auPar.6", "auPar.3") > 6 && across("auPar.5", "auPar.3") > 2.5) {
    const push = s.steer * 0.8;
    if (!piece(s, "auPar", "roto")) v("auPar.4", "auPar.3", 2.5 + push + (piece(s, "auPar", "corrido") ? 0.9 : 0), 500);
    if (!piece(s, "auPar", "rotoB")) v("auPar.1", "auPar.3", 2.5 - push, 500);
  }
  if (system === "au-sensores") {
    if (volts("auMaf.5") > 8 && !piece(s, "auMaf", "rotoB")) v("auMaf.3", "auMaf.4", mafVolts(s), 300);
    if (across("auMap.1", "auMap.3") > 4 && !piece(s, "auMap", "roto")) v("auMap.2", "auMap.3", mapKpa(s) * 0.0285 + 0.12, 20);
  }
  return els;
}
const mafVolts = (s: AuState) => (s.running ? (MAF.idle + MAF.span * throttle(s)) * (piece(s, "auMaf", "sucio") ? MAF.dirty : 1) : 0.6);
const mapKpa = (s: AuState) => (s.running ? 31 + 60 * throttle(s) + (piece(s, "auVacio", "roto") ? 9 : 0) : 101);

const cache = new Map<string, (n: string) => number>();
const signature = (s: AuState, system: AuSystem, extra = "") => JSON.stringify([system, s.key, s.running, s.pedal, s.driving, s.steer, s.unplugged, s.blown, s.fault, s.swaps, extra]);
function potentials(s: AuState, system: AuSystem): (n: string) => number {
  const key = signature(s, system);
  const known = cache.get(key);
  if (known) return known;
  const opening = system === "au-acelerador" ? throttle(s) : 0;
  const base = build(s, system, false, opening);
  const first = solve(base, GROUND).volts;
  const more = actives(s, system, first);
  const result = more.length ? solve([...base, ...more], GROUND).volts : first;
  if (cache.size > 6000) cache.clear();
  cache.set(key, result);
  return result;
}

/* Motor de la mariposa: necesita su alimentación y su circuito cerrado. */
function motorCloses(s: AuState) {
  const { kind, target } = parse(s.fault);
  const cut = kind === "corte" && ["Central.C3-Cuerpo.5", "Central.C4-Cuerpo.6"].some((w) => target === `au-${w}`);
  return !cut && !piece(s, "auCuerpo", "roto") && plugged(s, "auCuerpo") && plugged(s, "auCentral");
}
const motorFed = (s: AuState) => !s.blown.includes("52") && plugged(s, "auCaja") && s.fault !== "corte:au-Central.C1-Caja.DBW";

/* Cuánto abre la mariposa. Sin datos confiables, la central no la abre: modo de emergencia. */
function throttle(s: AuState): number {
  if (!motorCloses(s) || !motorFed(s)) return 0.05;
  return limp(s) ? 0 : s.pedal;
}
/* El pedal roto se ve en los cables, que no dependen de la mariposa: se calcula primero. */
function limp(s: AuState): boolean {
  const { kind, target } = parse(s.fault);
  if (!plugged(s, "auPedal") || !plugged(s, "auCuerpo")) return true;
  if ((kind === "corte" || kind === "corto") && /Pedal|Cuerpo/.test(target)) return true;
  return piece(s, "auPedal", "roto") || piece(s, "auPedal", "rotoB") || piece(s, "auPedal", "corrido") || piece(s, "auCuerpo", "rotoB") || piece(s, "auCuerpo", "corrido");
}

/* Dónde quedó cada pieza después de cruzarla. */
const neighbour = (n: Cyl): Cyl => ({ 1: 2, 2: 1, 3: 4, 4: 3 }[n] as Cyl);
const pairOf = (n: Cyl): Pair => (n < 3 ? "12" : "34");
const moved = (s: AuState, what: Swap, n: Cyl): Cyl => (s.swaps.includes(`${what}:${pairOf(n)}`) ? neighbour(n) : n);
const injectorAt = (s: AuState, n: Cyl) => moved(s, "inyector", n);

/* Lo que falla en cada cilindro. */
export function cylinder(s: AuState, n: Cyl) {
  const v = potentials(s, "au-encendido");
  const { kind, target } = parse(s.fault);
  const pin = `auCentral.C${4 + n}`;
  const injector = v(pin) > 8 && plugged(s, `auIny${n}`);
  const coil = plugged(s, `auBob${n}`) && v(`auBob${n}.3`) - v(`auBob${n}.2`) > 8 && !((kind === "corte" || kind === "corto") && target === `au-Central.C${14 + n}-Bob${n}.1`);
  const spark = coil && !piece(s, `auBob${moved(s, "bobina", n)}`, "debil") && !piece(s, `auBujia${moved(s, "bujia", n)}`, "roto");
  const fuel = injector && !piece(s, `auIny${injectorAt(s, n)}`, "tapado");
  const seal = !piece(s, `auValvulas${n}`, "roto");
  return { injector, coil, fires: spark && fuel && seal };
}
export const compression = (s: AuState, n: Cyl) => (piece(s, `auValvulas${n}`, "roto") ? 540 : 1240 + ((n * 7) % 4) * 10);
export const FUEL = { min: 320, max: 370 };
export const fuelPressure = (s: AuState) => (!s.key ? 0 : piece(s, "auBomba", "baja") ? 230 : piece(s, "auRegulador", "alta") ? 450 : 345);
export const leaks = (s: AuState) => piece(s, "auVacio", "roto");

/* Corrección de mezcla: 1 es neutro. Arriba, agrega nafta; abajo, quita. */
export function trims(s: AuState): number {
  if (!s.running) return 1;
  const load = Math.min(1, throttle(s) * 3);
  if (piece(s, "auVacio", "roto")) return 1.38 - 0.3 * load;
  if (piece(s, "auMaf", "sucio")) return 1.28 + 0.06 * load;
  if (piece(s, "auBomba", "baja")) return 1.27 + 0.13 * load;
  if (piece(s, "auRegulador", "alta")) return 0.74;
  if (piece(s, "auEct", "corrido")) return 0.86;
  return 1 + 0.02 * load;
}

/* Continuidad de los cables del motor de dirección, que la central revisa sola. */
function motorPhases(s: AuState): "sano" | "abierto" | "corto" {
  const cold = { ...s, key: false, running: false };
  if (["14", "15", "16"].some((p) => resistance(cold, "au-direccion", `auEps.${p}`, GROUND) < 5)) return "corto";
  return resistance(cold, "au-direccion", "auEps.14", "auEps.15") < 5 && resistance(cold, "au-direccion", "auEps.15", "auEps.16") < 5 ? "sano" : "abierto";
}
const ohmCache = new Map<string, number>();
function resistance(s: AuState, system: AuSystem, a: string, b: string) {
  const key = signature(s, system, `${a}|${b}`);
  const known = ohmCache.get(key);
  if (known !== undefined) return known;
  const amps = 1e-4;
  const r = solve([...build({ ...s, key: false }, system, true, 0), { kind: "r", id: "tester", a, b, ohms: 1e7 }, { kind: "i", id: "prueba", a, b, amps }], GROUND);
  const value = (r.volts(a) - r.volts(b)) / amps;
  if (ohmCache.size > 6000) ohmCache.clear();
  ohmCache.set(key, value);
  return value;
}

const WHEEL_CODE: Record<Wheel, [string, string]> = { DD: ["11-13", "21-11"], DI: ["13-13", "22-11"], TD: ["15-13", "23-11"], TI: ["17-13", "24-11"] };
const WHEEL_TEXT = (w: Wheel) => `rueda ${WHEEL_NAME[w]}`;
export const AU_CODES: Record<string, string> = {
  P0122: "Señal A de la mariposa, baja", P0123: "Señal A de la mariposa, alta", P0222: "Señal B de la mariposa, baja", P0223: "Señal B de la mariposa, alta", P2135: "Las señales de la mariposa no coinciden",
  P2122: "Señal A del pedal, baja", P2123: "Señal A del pedal, alta", P2127: "Señal B del pedal, baja", P2128: "Señal B del pedal, alta", P2138: "Las señales del pedal no coinciden",
  P2101: "La mariposa no responde", P1659: "Sin alimentación en el motor de la mariposa",
  P0102: "Medidor de aire, señal baja", P0103: "Medidor de aire, señal alta", P0112: "Temperatura del aire, señal baja", P0113: "Temperatura del aire, señal alta", P0117: "Temperatura del motor, señal baja", P0118: "Temperatura del motor, señal alta", P0107: "Presión de admisión, señal baja", P0108: "Presión de admisión, señal alta",
  P0135: "Calefactor de la sonda de mezcla", P1157: "Sonda de mezcla, circuito abierto", P2238: "Sonda de mezcla (+), a masa", P2252: "Sonda de mezcla (−), a masa", P2195: "Sonda de mezcla clavada en pobre",
  P0171: "Mezcla demasiado pobre", P0172: "Mezcla demasiado rica", P0300: "Fallos de encendido en varios cilindros",
  ...Object.fromEntries(CYLS.flatMap((n) => [[`P020${n}`, `Circuito del inyector ${n}`], [`P030${n}`, `Fallo de encendido, cilindro ${n}`], [`P035${n}`, `Circuito de la bobina ${n}`]])),
  ...Object.fromEntries(WHEELS.flatMap((w) => [[WHEEL_CODE[w][0], `Circuito del sensor, ${WHEEL_TEXT(w)}`], [WHEEL_CODE[w][1], `Faltan pulsos de la corona, ${WHEEL_TEXT(w)}`]])),
  "52-02": "Alimentación del sensor de par", "52-03": "Señal principal del sensor de par", "52-04": "Señal secundaria del sensor de par", "52-05": "Las señales del sensor de par no coinciden",
  "12-01": "Alimentación del motor de dirección", "61-05": "Motor de dirección, corto a masa", "61-06": "Motor de dirección, cable abierto",
};

export function auCodes(s: AuState): AuCode[] {
  if (!s.key) return [];
  const list: AuCode[] = [];
  const add = (unit: Unit, ...codes: string[]) => list.push(...codes.map((code) => ({ unit, code })));
  if (plugged(s, "auCentral")) {
    const a = potentials(s, "au-acelerador");
    const at = (pin: string) => a(`auCentral.${pin}`);
    const range = (pin: string, low: number, high: number, below: string, above: string) => {
      const value = at(pin);
      if (value <= low) add("motor", below);
      if (value >= high) add("motor", above);
      return value > low && value < high;
    };
    const tp = [range("C20", 0.3, 4.8, "P0122", "P0123"), range("C21", 0.3, 4.8, "P0222", "P0223")];
    const app = [range("A18", 0.2, 4.9, "P2122", "P2123"), range("A19", 0.2, 4.9, "P2127", "P2128")];
    if (tp.every(Boolean) && Math.abs((at("C20") - 0.8) / 3.1 - (at("C21") - 1.7) / 2.4) > 0.12) add("motor", "P2135");
    if (app.every(Boolean) && Math.abs(at("A18") / 2 - at("A19")) > 0.25) add("motor", "P2138");
    if (!motorFed(s)) add("motor", "P1659");
    else if (tp.every(Boolean) && !motorCloses(s)) add("motor", "P2101");

    const e = potentials(s, "au-sensores");
    const se = (pin: string) => e(`auCentral.${pin}`);
    if (se("B31") <= 0.2) add("motor", "P0102");
    if (se("B31") >= 4.89) add("motor", "P0103");
    for (const [pin, low, high] of [["B32", "P0112", "P0113"], ["B24", "P0117", "P0118"]] as const) {
      if (se(pin) <= 0.08) add("motor", low);
      if (se(pin) >= 4.9) add("motor", high);
    }
    if (se("C11") <= 0.23) add("motor", "P0107");
    if (se("C11") >= 4.49) add("motor", "P0108");
    if (se("C9") < 8) add("motor", "P0135");
    if (se("C29") < 0.5) add("motor", "P2238");
    if (se("C30") < 0.5) add("motor", "P2252");
    if (s.running && !(se("C29") < 0.5 || se("C30") < 0.5)) {
      const { kind, target } = parse(s.fault);
      if (!plugged(s, "auAf") || (kind === "corte" && ["au-Central.C29-Af.1", "au-Central.C30-Af.2"].includes(target))) add("motor", "P1157");
      else if (piece(s, "auAf", "corrido")) add("motor", "P2195");
    }

    const cyl = CYLS.map((n) => ({ n, ...cylinder(s, n) }));
    for (const { n, injector, coil } of cyl) {
      if (!injector) add("motor", `P020${n}`);
      if (!coil) add("motor", `P035${n}`);
    }
    if (s.running) {
      const missing = cyl.filter((c) => !c.fires);
      if (missing.length > 1) add("motor", "P0300");
      for (const { n } of missing) add("motor", `P030${n}`);
      const t = trims(s);
      if (t > 1.25) add("motor", "P0171");
      if (t < 0.8) add("motor", "P0172");
    }
  }
  if (plugged(s, "auAbs")) {
    const v = potentials(s, "au-abs");
    for (const w of WHEELS) {
      const sense = v(`auAbs.${ABS_PINS[w][1]}`);
      if (sense < 0.3 || sense > 2.5) add("abs", WHEEL_CODE[w][0]);
      else if (s.driving && piece(s, `auMaza${w}`, "roto")) add("abs", WHEEL_CODE[w][1]);
    }
  }
  if (plugged(s, "auEps")) {
    const v = potentials(s, "au-direccion");
    const at = (pin: string) => v(`auEps.${pin}`);
    if (at("11") < 8) add("eps", "12-01");
    if (at("1") < 7 || at("5") < 2.5) add("eps", "52-02");
    else {
      const bad = ["2", "4"].map((pin) => at(pin) < 1 || at(pin) > 4.2);
      if (bad[0]) add("eps", "52-03");
      if (bad[1]) add("eps", "52-04");
      if (!bad.includes(true) && Math.abs(at("2") + at("4") - 5) > 0.5) add("eps", "52-05");
    }
    const phases = motorPhases(s);
    if (phases !== "sano") add("eps", phases === "corto" ? "61-05" : "61-06");
  }
  return list;
}

const same = (a: AuCode, b: AuCode) => a.unit === b.unit && a.code === b.code;
export const newAu = (fault: AuFault | null): AuState => {
  const { kind, target } = parse(fault);
  const s: AuState = { key: false, running: false, pedal: 0, driving: false, steer: 0, unplugged: [], blown: kind === "fusible" ? [target as Fuse] : [], fault, stored: [], swaps: [] };
  /* El dueño ya lo usó: las centrales guardaron lo que vieron en ruta. */
  return { ...s, stored: auCodes(roadTest(s)) };
};
export const roadTest = (s: AuState): AuState => {
  const on = { ...s, key: true, steer: 0 as const, pedal: 0 };
  return { ...on, running: starts(on), driving: starts(on) };
};
const starts = (s: AuState) => plugged(s, "auCentral") && CYLS.filter((n) => cylinder({ ...s, key: true }, n).fires).length >= 2;
export const auSettle = (s: AuState): AuState => {
  const running = s.running && s.key && starts(s);
  const next = { ...s, running, driving: s.driving && running };
  return { ...next, stored: [...next.stored, ...auCodes(next).filter((c) => !next.stored.some((x) => same(x, c)))] };
};
export const auErase = (s: AuState): AuState => auSettle({ ...s, stored: [] });

export function auObserve(s: AuState) {
  const codes = auCodes(s);
  const seen = [...codes, ...(s.key ? s.stored : [])];
  const has = (unit: Unit) => seen.some((c) => c.unit === unit);
  const missing = CYLS.filter((n) => !cylinder(s, n).fires);
  const emergency = limp(s) || !motorCloses(s) || !motorFed(s);
  const t = trims(s);
  return {
    codes,
    starts: starts(s),
    lamps: { motor: has("motor"), abs: has("abs"), eps: has("eps") },
    /* Con fallos de encendido la luz del motor parpadea: se puede dañar el catalizador. */
    blinking: s.running && missing.length > 0,
    missing,
    emergency,
    rough: s.running && missing.length > 0,
    lean: t > 1.25,
    rich: t < 0.9,
    assist: s.running && !codes.some((c) => c.unit === "eps"),
    abs: !seen.some((c) => c.unit === "abs"),
    rpm: !s.running ? 0 : Math.round((800 + Math.min(emergency ? LIMP_RPM - 800 : 9999, 5200 * s.pedal) - missing.length * 60 + (piece(s, "auVacio", "roto") ? 250 : 0)) / 10) * 10,
  };
}

export type AuChannel = "rpm" | "speed" | "appA" | "appB" | "tpA" | "tpB" | "maf" | "map" | "ect" | "iat" | "trim" | `mis${Cyl}` | `v${Wheel}` | "main" | "sub";
/* Datos que muestra el escáner, tal como los ve cada central. */
export function auData(s: AuState): Record<AuChannel, number | null> {
  const a = potentials(s, "au-acelerador");
  const e = potentials(s, "au-sensores");
  const d = potentials(s, "au-direccion");
  const b = potentials(s, "au-abs");
  const o = auObserve(s);
  const degrees = (volts: number) => (volts >= 4.9 ? -40 : volts <= 0.08 ? 180 : 1 / (1 / 353.15 + Math.log((volts * NTC.up) / (5 - volts) / NTC.hot) / 3650) - 273.15);
  const wheel = (w: Wheel) => {
    const sense = b(`auAbs.${ABS_PINS[w][1]}`);
    return sense < 0.3 || sense > 2.5 ? 0 : s.driving ? (piece(s, `auMaza${w}`, "roto") ? 31 : 40) : 0;
  };
  return {
    rpm: o.rpm, speed: s.driving ? 40 : 0,
    appA: a("auCentral.A18"), appB: a("auCentral.A19"), tpA: a("auCentral.C20"), tpB: a("auCentral.C21"),
    maf: e("auCentral.B31"), map: Math.max(0, (e("auCentral.C11") - 0.12) / 0.0285), ect: degrees(e("auCentral.B24")), iat: degrees(e("auCentral.B32")), trim: trims(s),
    ...(Object.fromEntries(CYLS.map((n) => [`mis${n}`, s.running && !cylinder(s, n).fires ? 38 + n * 3 : 0])) as Record<`mis${Cyl}`, number>),
    ...(Object.fromEntries(WHEELS.map((w) => [`v${w}`, wheel(w)])) as Record<`v${Wheel}`, number>),
    main: d("auEps.2"), sub: d("auEps.4"),
  };
}
/* Pulsos de una rueda, para el osciloscopio: niveles en el cable de retorno, y si falta alguno. */
export function wheelWave(s: AuState, w: Wheel): { low: number; high: number; gap: boolean; moving: boolean } {
  const sense = potentials({ ...s, driving: false }, "au-abs")(`auAbs.${ABS_PINS[w][1]}`);
  return { low: sense, high: s.driving ? sense * 1.95 : sense, gap: piece(s, `auMaza${w}`, "roto"), moving: s.driving && sense > 0.3 };
}

const systemAt = (point: string): AuSystem | null => {
  const part = point.split(".")[0];
  if (point === GROUND) return null;
  if (part !== "auCentral" && part !== "auCaja") return systemOf(part as AuPartId);
  const base = point.replace("~", "");
  return auWires.find((w) => w.from === base || w.to === base)?.system ?? null;
};
export function auMeasure(s: AuState, mode: Mode, red: string, black: string): Reading {
  if (red === black) return { value: 0 };
  const systems = [red, black].map(systemAt);
  const volt = (p: string, i: number) => (p === GROUND ? 0 : potentials(s, systems[i]!)(p));
  const volts = volt(red, 0) - volt(black, 1);
  if (mode === "V") return { value: volts };
  if (mode === "V~") return { value: 0 };
  if (s.key || Math.abs(volts) > 0.02) return { value: null, reason: "tension" };
  /* Puntos de circuitos distintos: no hay unión entre ellos más que por masa. */
  const system = systems[0] ?? systems[1]!;
  if (systems[0] && systems[1] && systems[0] !== systems[1]) return { value: null, reason: "abierto" };
  const ohms = resistance(s, system, red, black);
  return ohms > 2e6 ? { value: null, reason: "abierto" } : { value: Math.max(0, ohms) };
}

const lower = (text: string) => (/^(ABS|EPS)/.test(text) ? text : text[0].toLowerCase() + text.slice(1));
export function auFaultInfo(fault: AuFault): { fix: AuFix; explanation: string } {
  const { kind, target, mode } = parse(fault);
  if (kind === "fusible") {
    const what = { 33: "las cuatro bobinas", 52: "el motor de la mariposa", 26: "el calefactor de la sonda de mezcla", 70: "el motor de la dirección" }[target]!;
    return { fix: { part: target === "70" ? "auFusible70" : "auCaja" }, explanation: `Estaba cortado el fusible ${target === "70" ? "de 70 A" : `Nº ${target}`}, que alimenta ${what}. Ninguna pieza estaba rota.` };
  }
  if (kind === "corte" || kind === "corto") {
    const w = auWires.find((x) => x.id === target)!;
    return { fix: { wire: target }, explanation: `${kind === "corte" ? "Estaba cortado" : "Tocaba masa"} el cable ${lower(w.name)}. La pieza de la punta estaba sana.` };
  }
  const part = target as AuPartId;
  const name = lower(auParts[part].name);
  const why: Record<string, string> = {
    "auPedal:corrido": "Una de las dos señales del pedal estaba corrida. Cada una sola parecía posible, pero no coincidían: por eso el pedal tiene dos.",
    "auCuerpo:corrido": "Una de las dos señales de la mariposa estaba corrida y no coincidía con la otra.",
    "auCuerpo:roto": "El motor de la mariposa estaba cortado. Las señales y los cables estaban bien.",
    "auPar:corrido": "Una señal del sensor de par estaba corrida: sumadas tenían que dar 5 V y daban de más. El sensor viene con la cremallera.",
    "auPedal:roto": "El sensor A del pedal estaba cortado por dentro. Los 5 V y los cables estaban bien.",
    "auPedal:rotoB": "El sensor B del pedal estaba cortado por dentro. Los 5 V y los cables estaban bien.",
    "auCuerpo:rotoB": "El sensor B de la mariposa estaba cortado por dentro. Los cables estaban bien.",
    "auPar:roto": "La señal principal del sensor de par no salía. Los cables estaban sanos, y el sensor viene con la cremallera.",
    "auPar:rotoB": "La señal secundaria del sensor de par no salía. Los cables estaban sanos, y el sensor viene con la cremallera.",
    "auMaf:roto": "El sensor de temperatura del aire, que viene dentro del medidor, estaba cortado.",
    "auMaf:rotoB": "El medidor de aire recibía tensión y masa, pero no daba señal.",
    "auMotorEps:roto": "El motor de la dirección tenía una fase cortada por dentro.",
    "auMaf:sucio": "El medidor de aire estaba sucio y contaba menos aire del que entraba. La central ponía poca nafta y después corregía agregando.",
    "auEct:corrido": "El sensor marcaba frío con el motor caliente. Era un valor posible, así que no había código, pero la central ponía nafta de más.",
    "auVacio:roto": "Entraba aire por una manguera rajada, después del medidor. En ralentí se notaba mucho y acelerando, poco.",
    "auBomba:baja": "La bomba no llegaba a la presión mínima, y la mezcla quedaba pobre, sobre todo al acelerar.",
    "auRegulador:alta": "El regulador no aliviaba y sobraba presión: entraba nafta de más.",
    "auAf:corrido": "La sonda de mezcla había quedado clavada en pobre. Su calefactor y sus cables estaban bien.",
    "auAf:roto": "El calefactor de la sonda de mezcla estaba cortado por dentro.",
  };
  const text = why[`${part}:${mode}`]
    ?? (/Iny/.test(part) && mode === "tapado" ? `El ${name} estaba tapado: eléctricamente medía bien, y por eso había que cruzarlo con otro para encontrarlo.`
    : /Bob/.test(part) ? `La ${name} no daba chispa suficiente. Su circuito medía bien, y por eso había que cruzarla con otra para encontrarla.`
    : /Bujia/.test(part) ? `La ${name} estaba fuera de uso.`
    : /Valvulas/.test(part) ? `El cilindro ${part.slice(-1)} no tenía compresión: una válvula no cerraba.`
    : /Maza/.test(part) ? `La corona magnética estaba dañada y viene con el rulemán. El sensor estaba sano y leía bien: los pulsos que faltaban no existían.`
    : `Estaba cortado por dentro: ${name}. Los cables estaban sanos.`);
  return { fix: { part }, explanation: text };
}
export const cures = (fault: AuFault | null, target: AuFix) => {
  if (!fault) return false;
  const { fix } = auFaultInfo(fault);
  return "part" in fix ? "part" in target && fix.part === target.part : "wire" in target && fix.wire === target.wire;
};
/* Al cambiar una pieza cruzada se cambia la que está en ese lugar. */
export function auRepair(s: AuState, target: AuFix): { state: AuState; needed: boolean } {
  let real = target;
  if ("part" in target) {
    const m = /^au(Bob|Bujia|Iny)(\d)$/.exec(target.part);
    if (m) real = { part: `au${m[1]}${moved(s, m[1] === "Bob" ? "bobina" : m[1] === "Bujia" ? "bujia" : "inyector", Number(m[2]) as Cyl)}` as AuPartId };
  }
  const needed = cures(s.fault, real);
  const own = "part" in target ? target.part : null;
  return { needed, state: auSettle({ ...s, fault: needed ? null : s.fault, blown: needed ? [] : s.blown, unplugged: s.unplugged.filter((x) => x !== own) }) };
}
export const auSwap = (s: AuState, what: Swap, pair: Pair): AuState => {
  const id = `${what}:${pair}` as const;
  return auSettle({ ...s, swaps: s.swaps.includes(id) ? s.swaps.filter((x) => x !== id) : [...s.swaps, id] });
};

export function auDelivers(s: AuState): { ok: boolean; reason: string | null } {
  const no = (reason: string) => ({ ok: false, reason });
  if (s.unplugged.length) return no("Quedó algo desconectado.");
  const road = roadTest(s);
  if (!road.running) return no("El motor no arranca.");
  const o = auObserve({ ...road, stored: [] });
  if (o.codes.length || auCodes({ ...road, pedal: 0.5 }).length || auCodes({ ...road, steer: 1 }).length) return no("En la prueba de manejo volvió a guardarse un código.");
  if (o.rich || o.lean) return no("Anda, pero la mezcla no es la correcta.");
  if (s.stored.length) return no("Quedaron códigos guardados. Borralos con el escáner.");
  return { ok: true, reason: null };
}

export const auPointName = (point: string) => {
  if (point === GROUND) return "Masa (chasis)";
  const [id, pin] = point.replace("~", "").split(".");
  const part = id as AuPartId;
  const use = auPinUse[part]?.[pin];
  const side = point.endsWith("~") || !auConnectors.some((c) => c.id === part) ? "" : ", lado de la pieza";
  return part === "auCentral" ? `Pin ${pin} de la central (${use})${side}` : `${auParts[part].name}, pin ${auPinLabel(pin)} (${use ?? auParts[part].pins[pin]})${side}`;
};
