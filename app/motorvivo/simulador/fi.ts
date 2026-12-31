import type { Glow, Mode, Reading } from "./bike.ts";
import { fiConnectors, fiParts, fiWires, type FiPartId } from "./fi-circuit.ts";
import { solve, type Element } from "./solver.ts";

/* Moto a inyección. La central decide con las tensiones que le llegan a sus pines, así que un código puede venir del sensor, de un cable cortado o de un corto. */
const GROUND = "masa";
const ECM = "fiCentral.2";
const IDLE = 1400;
/* Con el acelerador leído de más, la central lo deja acelerado. */
export const fiIdle = (s: Pick<FiState, "fault">) => (s.fault === "tp-corrido" ? 2200 : IDLE);
/* Lo que significa cada código de la moto. */
export const FI_CODES: [number, string][] = [[1, "Presión de admisión"], [7, "Temperatura del aceite"], [8, "Posición del acelerador"], [9, "Temperatura del aire"], [12, "Inyector"], [21, "Oxígeno"], [29, "Válvula de ralentí"], [54, "Inclinación"]];

export type FiPartFault = "map" | "tp" | "iat" | "eot" | "inclinacion" | "oxigeno" | "ckp" | "mil" | "fusible10" | "ralenti" | "inyector" | "inyector-tapado" | "bomba" | "bomba-debil" | "presion-alta" | "manguera" | "eot-corrido" | "tp-corrido";
export type FiFault = FiPartFault | `corte:${string}` | `corto:${string}`;
export type FiFix = { part: FiPartId } | { wire: string };

export type FiState = {
  key: boolean;
  start: boolean;
  running: boolean;
  rpm: number;
  /* Acelerador a fondo con el motor parado, para medir el sensor. */
  throttleOpen: boolean;
  /* Motor a temperatura de trabajo. */
  hot: boolean;
  tilted: boolean;
  /* Los 2 segundos en que la bomba presuriza al poner la llave. */
  priming: boolean;
  /* Puente en el conector de diagnóstico. */
  jumper: boolean;
  /* Se sacó el puente con la llave puesta: hay unos segundos para volver a ponerlo y borrar. */
  eraseReady: boolean;
  erased: boolean;
  unplugged: string[];
  blown: FiPartId[];
  fault: FiFault | null;
  stored: number[];
};

export const newFi = (fault: FiFault | null): FiState => {
  const s: FiState = { key: false, start: false, running: false, rpm: IDLE, throttleOpen: false, hot: false, tilted: false, priming: false, jumper: false, eraseReady: false, erased: false, unplugged: [], blown: fault === "fusible10" ? ["fiFusible10"] : [], fault, stored: [] };
  if (!fault) return s;
  /* El dueño ya la usó: la central guardó lo que vio. */
  const seen = [{ ...s, key: true }, { ...s, key: true, running: true, rpm: 7000, hot: true }].flatMap((x) => codes(x));
  return { ...s, stored: [...new Set(seen)].sort((a, b) => a - b) };
};

const split = (fault: FiFault | null) => {
  if (!fault?.includes(":")) return null;
  const [kind, wire] = fault.split(/:(.*)/);
  return { kind, wire };
};

/* Valores internos. Del manual son los resultados; las resistencias de la central son de práctica, elegidas para que den esos valores. */
const PULL = { aire: 1600, aceite: 1920, presion: 100000 };
const WEAK_DOWN = 200000;
const OIL_OHMS = { cold: 2650, hot: 360 };
const AIR_OHMS = 2200;
const THROTTLE = { total: 5000, closed: 0.1, open: 0.89 };
const PICKUP = { ohms: 200, volts: 2.5, crank: 400 };
const PUMP_OHMS = 4;
const LAMP_OHMS = 72;
const INJECTOR_OHMS = 10.5;
const IDLE_COIL = 130;
const COILS = [["21", "32", "1A", "1B"], ["20", "31", "2A", "2B"]];

type Internal = { powered: boolean; lamp: boolean; pump: boolean; map: number; tilt: number; pulse: boolean };
const OFF: Internal = { powered: false, lamp: false, pump: false, map: 0, tilt: 0, pulse: false };

/* Un sensor corrido da valores posibles pero falsos: la central no lo puede notar. */
const DRIFT = { throttle: 0.09, oil: 1500 };
const throttle = (s: FiState) => Math.min(0.94, (s.fault === "tp-corrido" ? DRIFT.throttle : 0) + opening(s));
const opening = (s: FiState) => (s.running ? THROTTLE.closed + (Math.max(0, s.rpm - fiIdle(s)) / 6600) * 0.6 : s.throttleOpen ? THROTTLE.open : THROTTLE.closed);

/* `cold`: medición de resistencia, con la electrónica en reposo. */
function build(s: FiState, i: Internal, cold: boolean): Element[] {
  const els: Element[] = [];
  const r = (id: string, a: string, b: string, ohms: number) => els.push({ kind: "r", id, a, b, ohms });
  const v = (id: string, a: string, b: string, volts: number, ohms: number) => els.push({ kind: "v", id, a, b, volts, ohms });
  const broken = split(s.fault);
  const loom = (node: string) => (node === GROUND ? node : `${node}~`);

  for (const c of fiConnectors) if (!s.unplugged.includes(c.id)) for (const pin of c.pins) r(`con:${c.part}.${pin}`, `${c.part}.${pin}`, `${c.part}.${pin}~`, 0.001);
  for (const w of fiWires) {
    if (broken?.kind === "corte" && broken.wire === w.id) continue;
    r(`cable:${w.id}`, loom(w.from), loom(w.to), w.heavy ? 0.003 : 0.02);
    if (broken?.kind === "corto" && broken.wire === w.id) r("corto", loom(w.from), GROUND, 0.05);
  }

  v("bateria", "fiBateria.+", "fiBateria.-", s.running ? 14 : 13, 0.03);
  if (!s.blown.includes("fiFusible15")) r("fiFusible15", "fiFusible15.1", "fiFusible15.2", 0.005);
  if (!s.blown.includes("fiFusible10")) r("fiFusible10", "fiFusible10.1", "fiFusible10.2", 0.005);
  if (s.key) {
    r("llave-tablero", "fiLlave.BAT2", "fiLlave.VO2", 0.005);
    r("llave-inyeccion", "fiLlave.BAT1", "fiLlave.VO1", 0.005);
  }
  /* El paso por el regulador se queda con 1,1 V. */
  if (!cold) v("regulador", "fiRegulador.S", "fiRegulador.B", -1.1, 0.05);
  if (s.fault !== "mil") r("fiMil", "fiMil.1", "fiMil.2", LAMP_OHMS);
  if (s.fault !== "bomba") r("fiBomba", "fiBomba.1", "fiBomba.2", PUMP_OHMS);
  if (s.fault !== "inyector") r("fiInyector", "fiInyector.1", "fiInyector.2", INJECTOR_OHMS);
  r("fiBobina", "fiBobina.1", "fiBobina.2", 3);
  if (s.jumper && !s.unplugged.includes("fiConector")) r("puente", "fiConector.2~", "fiConector.4~", 0.01);

  /* Masas de la central, unidas por dentro. */
  for (const pin of ["4", "9", "10", "23"]) r(`masa-${pin}`, `fiCentral.${pin}`, ECM, 0.01);
  if (!cold) r("central", "fiCentral.1", ECM, 60);
  if (!cold && i.powered) {
    v("cinco", "central.5v", ECM, 5, 0.1);
    r("vcc", "central.5v", "fiCentral.6", 5);
    r("pull-aire", "central.5v", "fiCentral.14", PULL.aire);
    r("pull-aceite", "central.5v", "fiCentral.24", PULL.aceite);
    r("pull-presion", "central.5v", "fiCentral.27", PULL.presion);
    r("pull-scs", "central.5v", "fiCentral.15", 4700);
    r("baja-acelerador", "fiCentral.5", ECM, WEAK_DOWN);
    r("baja-inclinacion", "fiCentral.26", ECM, WEAK_DOWN);
    /* Vigila cada bobina del ralentí con una tensión baja. */
    for (const [high, low] of COILS) {
      r(`ralenti-${high}`, "central.5v", `fiCentral.${high}`, 1000);
      r(`ralenti-${low}`, `fiCentral.${low}`, ECM, 100);
    }
    if (i.lamp) r("mando-luz", "fiCentral.18", ECM, 0.5);
    if (i.pump) r("mando-bomba", "fiCentral.8", ECM, 0.05);
  }
  r("entrada-oxigeno", "fiCentral.3", ECM, 1e6);
  r("entrada-cigueñal", "fiCentral.12", ECM, 10000);

  for (const [high, , a, b] of COILS) if (s.fault !== "ralenti" || high !== "21") r(`bobina-${a}`, `fiRalenti.${a}`, `fiRalenti.${b}`, IDLE_COIL);

  /* Unidad de sensores. */
  const share = throttle(s);
  if (s.fault !== "tp") {
    r("acelerador-alto", "fiUnidad.VCC", "fiUnidad.THL", THROTTLE.total * (1 - share));
    r("acelerador-bajo", "fiUnidad.THL", "fiUnidad.SG", THROTTLE.total * share);
  }
  if (s.fault !== "iat") r("aire", "fiUnidad.TA", "fiUnidad.SG", AIR_OHMS);
  if (!cold) v("presion", "fiUnidad.PB", "fiUnidad.SG", i.map, 1000);
  if (s.fault !== "eot") r("aceite", "fiTemperatura.1", "fiTemperatura.2", s.hot ? (s.fault === "eot-corrido" ? DRIFT.oil : OIL_OHMS.hot) : OIL_OHMS.cold);
  if (!cold) {
    v("inclinacion", "fiInclinacion.2", "fiInclinacion.3", i.tilt, 1000);
    r("consumo-inclinacion", "fiInclinacion.1", "fiInclinacion.3", 2000);
    if (s.fault !== "oxigeno") v("oxigeno", "fiOxigeno.1", GROUND, s.running && s.hot ? 0.7 : 0, 5000);
  }
  if (s.fault !== "ckp") {
    if (i.pulse) v("captador", "fiCaptador.P", "fiCaptador.M", Math.min(20, (PICKUP.volts * (s.running ? s.rpm : PICKUP.crank)) / PICKUP.crank), PICKUP.ohms);
    else r("captador", "fiCaptador.P", "fiCaptador.M", PICKUP.ohms);
  }
  return els;
}

/* La central y los sensores dependen de su propia alimentación: se repite hasta que no cambia. */
function settle(s: FiState, { lamp = false, pump = false, cold = false, extra = [] as Element[] } = {}) {
  let i: Internal = { ...OFF, lamp, pump };
  let result = solve([...build(s, i, cold), ...extra], GROUND);
  if (cold) return { ...result, powered: false, internal: i };
  for (let n = 0; n < 6; n++) {
    const across = (a: string, b: string) => result.volts(a) - result.volts(b);
    const fed = (a: string, b: string) => across(a, b) > 4;
    /* Presión: la atmosférica parado; en marcha, menos cuanto más cerrado va el acelerador. */
    const map = s.fault !== "map" && fed("fiUnidad.VCC", "fiUnidad.SG") ? across("fiUnidad.VCC", "fiUnidad.SG") * (s.running ? 0.24 + ((s.rpm - IDLE) / 6600) * 0.25 : 0.58) : 0;
    const tilt = s.fault !== "inclinacion" && fed("fiInclinacion.1", "fiInclinacion.3") ? across("fiInclinacion.1", "fiInclinacion.3") * (s.tilted ? 0.2 : 0.8) : 0;
    const next: Internal = { ...i, powered: across("fiCentral.1", ECM) > 8, map, tilt };
    if (next.powered === i.powered && Math.abs(next.map - i.map) < 0.01 && Math.abs(next.tilt - i.tilt) < 0.01) break;
    i = next;
    result = solve([...build(s, i, cold), ...extra], GROUND);
  }
  return { ...result, powered: i.powered, internal: i };
}

/* Tensiones que la central considera imposibles para cada señal: por ahí se da cuenta de la falla. */
const LIMITS: { code: number; pin: string; min: number; max: number }[] = [
  { code: 1, pin: "27", min: 0.2, max: 4.8 },
  { code: 7, pin: "24", min: 0.15, max: 4.8 },
  { code: 8, pin: "5", min: 0.2, max: 4.8 },
  { code: 9, pin: "14", min: 0.15, max: 4.8 },
  { code: 54, pin: "26", min: 0.4, max: 4.7 },
];

/* Códigos presentes ahora. El de oxígeno aparece recién caliente y a más de 6.000 rpm. */
export function codes(s: FiState): number[] {
  const r = settle(s);
  if (!r.powered) return [];
  const at = (pin: string) => r.volts(`fiCentral.${pin}`) - r.volts(ECM);
  const found = LIMITS.filter(({ pin, min, max }) => at(pin) < min || at(pin) > max).map((l) => l.code);
  if (at("16") < 6) found.push(12);
  if (COILS.some(([high]) => at(high) < 0.75 || at(high) > 1.2)) found.push(29);
  if (s.running && s.hot && at("3") < 0.3 && (s.rpm >= 6000 || s.stored.includes(21))) found.push(21);
  return found.sort((a, b) => a - b);
}

/* Pico de tensión, con la señal del cigüeñal. */
export function fiPeak(s: FiState, red: string, black: string): number {
  const base = settle(s, { extra: [meter(red, black)] });
  const dc = base.volts(red) - base.volts(black);
  if (!turning(s)) return dc;
  const pulse = solve([...build(s, { ...(base.internal), pulse: true }, false), meter(red, black)], GROUND);
  return Math.max(dc, pulse.volts(red) - pulse.volts(black));
}
const meter = (a: string, b: string): Element => ({ kind: "r", id: "tester", a, b, ohms: 1e7 });

/* El motor de arranque no está en este tablero: gira si hay llave y batería conectada. */
const turning = (s: FiState) => s.running || (s.start && s.key && !s.blown.includes("fiFusible15") && s.fault !== "corte:fi-negativo" && !s.unplugged.some((id) => id.startsWith("fiBateria")));

function fires(s: FiState) {
  const r = settle(s, { pump: true });
  if (!r.powered || !turning(s)) return false;
  const pulse = fiPeak(s, "fiCentral.12", "fiCentral.23") >= 0.7;
  const at = (pin: string) => r.volts(`fiCentral.${pin}`) - r.volts(ECM);
  return pulse && at("16") >= 6 && at("11") >= 6 && Math.abs(r.amps("fiBomba")) > 1 && !s.tilted;
}

/* Con el escáner conectado: si prende y si la central le contesta. */
function scanLink(s: FiState, r: ReturnType<typeof settle>) {
  const cut = (id: string) => s.fault === `corte:${id}`;
  const on = !s.unplugged.includes("fiConector") && r.volts("fiConector.1") - r.volts(GROUND) > 8 && !cut("fi-verde-negro-conector");
  return { on, link: on && r.powered && !cut("fi-amarillo-escaner") && !s.unplugged.includes("fiCentral") };
}

/* Lo que la central ve en sus pines, en voltios, y lo que cree. Si da por mala una señal, usa el valor de reemplazo del manual. */
const KELVIN = 273.15;
const NTC = Math.log(2650 / 220) / (1 / (20 + KELVIN) - 1 / (100 + KELVIN));
const degrees = (volts: number, pull: number, ohms: number, at: number) => 1 / (1 / (at + KELVIN) + Math.log((volts * pull) / (5 - volts) / ohms) / NTC) - KELVIN;
export type FiChannel = "rpm" | "tpV" | "tp" | "mapV" | "map" | "eotV" | "eot" | "iatV" | "iat" | "o2V" | "tiltV" | "battery" | "injection" | "advance";
export function fiEcuData(s: FiState): Record<FiChannel, number> {
  const r = settle(s, { pump: s.priming || s.running });
  const bad = codes(s);
  const at = (pin: string) => r.volts(`fiCentral.${pin}`) - r.volts(ECM);
  const pick = (code: number, spare: number, value: number) => (bad.includes(code) ? spare : value);
  const rpm = !turning(s) || fiPeak(s, "fiCentral.12", "fiCentral.23") < 0.7 ? 0 : s.running ? s.rpm : PICKUP.crank;
  const map = pick(1, 101.3, at("27") * 34.9);
  const eot = pick(7, 151, degrees(at("24"), PULL.aceite, OIL_OHMS.cold, 20));
  const tp = pick(8, 0, Math.min(100, Math.max(0, ((at("5") - 0.5) / 3.95) * 100)));
  /* Tiempo de inyección: más carga y motor más frío, más tiempo. De práctica. */
  const injection = s.running ? (map / 101.3) * 5.2 * (1 + Math.max(0, 80 - eot) / 130) : 0;
  return { rpm, tpV: at("5"), tp, mapV: at("27"), map, eotV: at("24"), eot, iatV: at("14"), iat: pick(9, 35, degrees(at("14"), PULL.aire, AIR_OHMS, 25)), o2V: at("3"), tiltV: at("26"), battery: r.volts("fiCentral.1") - r.volts(ECM), injection, advance: s.running ? 8 + Math.min(20, ((s.rpm - IDLE) / 4000) * 20) : 0 };
}

/* Pruebas activas: la central acciona una pieza y el alumno escucha o mira. */
export type FiActuator = "bomba" | "inyector" | "luz";
export function fiActuate(s: FiState, what: FiActuator): boolean {
  const [pin, element, amps] = ({ bomba: ["8", "fiBomba", 1], inyector: ["16", "fiInyector", 0.5], luz: ["18", "fiMil", 0.08] } as const)[what];
  const r = solve([...build(s, OFF, false), { kind: "r", id: "mando-prueba", a: `fiCentral.${pin}`, b: ECM, ohms: 0.05 }], GROUND);
  return Math.abs(r.amps(element)) > amps;
}

/* Línea de nafta. Del manual: 294 kPa en ralentí y 120 cm³ como mínimo en 10 segundos. Lo que da cada falla es de práctica. */
export const FUEL = { pressure: 294, flow: 120 };
const PRESSURE: Partial<Record<FiFault, number>> = { "bomba-debil": 180, manguera: 200, "presion-alta": 390 };
/* La presión se mide después de la manguera, y se mantiene con la llave puesta. */
export function fiPressure(s: FiState): number {
  const r = settle(s, { pump: true });
  return s.key && r.powered && Math.abs(r.amps("fiBomba")) > 1 ? (PRESSURE[s.fault ?? "map"] ?? FUEL.pressure) : 0;
}
/* El caudal se junta a la salida de la bomba, con el pin 8 puesto a masa desde la caja: la central no interviene. */
export function fiFlow(s: FiState): number {
  const r = solve([...build(s, OFF, false), { kind: "r", id: "puente-bomba", a: "fiCentral.8~", b: GROUND, ohms: 0.05 }], GROUND);
  return Math.abs(r.amps("fiBomba")) > 1 ? (s.fault === "bomba-debil" ? 80 : 150) : 0;
}

export type FiLight = "apagada" | "fija" | "códigos" | "borrada";

export function fiObserve(s: FiState) {
  const now = codes(s);
  const r = settle(s, { lamp: true });
  const lights = Math.abs(r.amps("fiMil")) > 0.08;
  const asked = r.powered && r.volts("fiCentral.15") - r.volts(ECM) < 1;
  /* Qué hace la luz pasado el control inicial de la llave. */
  const blinking = now.length > 0 && !(s.running && s.rpm >= 2000);
  const shown = blinking ? now : asked && now.length === 0 ? s.stored : [];
  const light: FiLight = !lights || !r.powered ? "apagada" : s.erased ? "borrada" : shown.length ? "códigos" : now.length || asked || s.eraseReady ? "fija" : "apagada";
  return {
    powered: r.powered,
    codes: now,
    /* Lo que se cuenta en la luz. */
    shown: light === "códigos" ? shown : [],
    light,
    /* Al poner la llave se prende unos segundos: así se sabe que la luz funciona. */
    bulb: lights && r.powered,
    turning: turning(s),
    starts: fires(s),
    pump: r.powered && (s.priming || s.running) && Math.abs(settle(s, { pump: true }).amps("fiBomba")) > 1,
    /* La central usa un valor fijo en lugar del que falta: la moto anda, pero se nota. */
    hardCold: now.includes(7),
    lag: now.includes(8),
    /* Lo que se nota andando. */
    weak: s.fault === "inyector-tapado" || s.fault === "bomba-debil" || s.fault === "manguera",
    rough: now.includes(29),
    smoke: s.fault === "presion-alta" || s.fault === "eot-corrido",
    highIdle: s.fault === "tp-corrido",
    /* El conector de diagnóstico le da energía al escáner; la línea K lo comunica. */
    scanner: scanLink(s, r),
  };
}

/* Aplica lo que pasa solo: arranca, se para, y la central guarda lo que detecta. */
export function fiSettle(s: FiState): FiState {
  let next = s;
  if (next.running && (!next.key || !fires(next))) next = { ...next, running: false, rpm: IDLE };
  if (next.start && !next.running && fires(next)) next = { ...next, running: true, start: false, rpm: fiIdle(next), throttleOpen: false };
  if (!next.key) next = { ...next, start: false, eraseReady: false, erased: false, priming: false };
  const seen = codes(next).filter((c) => !next.stored.includes(c));
  return seen.length ? { ...next, erased: false, stored: [...next.stored, ...seen].sort((a, b) => a - b) } : next;
}

/* Borrado, como en el manual: con la llave puesta se saca el puente y se lo vuelve a poner mientras la luz está encendida. */
export function setJumper(s: FiState, jumper: boolean): FiState {
  const { powered } = fiObserve(s);
  if (!jumper) return fiSettle({ ...s, jumper, erased: false, eraseReady: s.jumper && powered && !s.running });
  return fiSettle(s.eraseReady ? { ...s, jumper, eraseReady: false, erased: true, stored: [] } : { ...s, jumper });
}

/* Borrado con el escáner. Si la falla sigue, la central lo vuelve a guardar. */
export const fiErase = (s: FiState): FiState => fiSettle({ ...s, stored: [], erased: false, eraseReady: false });

/* Parpadeos de un código: los largos valen diez y los cortos, uno. */
export const LONG = 1300;
export const SHORT = 500;
export function blinks(list: number[]): { on: boolean; ms: number }[] {
  return list.flatMap((code) => [
    ...Array.from({ length: Math.floor(code / 10) }, () => [{ on: true, ms: LONG }, { on: false, ms: SHORT }]).flat(),
    ...Array.from({ length: code % 10 }, () => [{ on: true, ms: SHORT }, { on: false, ms: SHORT }]).flat(),
    { on: false, ms: 2000 },
  ]);
}

/* Tensión de todos los puntos respecto de masa. `peak`: con la señal del cigüeñal sumada. */
export function fiPotentials(s: FiState, peak = false) {
  const base = settle(s, { pump: s.priming || s.running });
  const dc = (point: string) => base.volts(point) - base.volts(GROUND);
  if (!peak || !turning(s)) return dc;
  const pulse = solve(build(s, { ...base.internal, pulse: true }, false), GROUND);
  return (point: string) => Math.max(dc(point), pulse.volts(point) - pulse.volts(GROUND));
}

export function fiMeasure(s: FiState, mode: Mode, red: string, black: string): Reading {
  if (red === black) return { value: 0 };
  const lamp = ["fija"].includes(fiObserve(s).light);
  const live = settle(s, { lamp, pump: s.priming || s.running, extra: [meter(red, black)] });
  const v0 = live.volts(red) - live.volts(black);
  if (mode === "V") return { value: v0 };
  if (mode === "V~") return { value: 0 };
  if (Math.abs(v0) > 0.02) return { value: null, reason: "tension" };
  const amps = 1e-4;
  const base = settle(s, { cold: true, extra: [meter(red, black)] });
  const pushed = settle(s, { cold: true, extra: [meter(red, black), { kind: "i", id: "prueba", a: red, b: black, amps }] });
  const ohms = (pushed.volts(red) - pushed.volts(black) - (base.volts(red) - base.volts(black))) / amps;
  return ohms > 2e6 ? { value: null, reason: "abierto" } : { value: Math.max(0, ohms) };
}

export function fiTestLamp(s: FiState, tip: string, clip: string): Glow {
  if (tip === clip) return "apagada";
  const r = settle(s, { pump: s.priming || s.running, extra: [{ kind: "r", id: "lampara-prueba", a: tip, b: clip, ohms: 28.8 }] });
  const share = Math.abs(r.amps("lampara-prueba")) / (12 / 28.8);
  return share > 0.75 ? "encendida" : share > 0.2 ? "débil" : "apagada";
}

const PART_FAULTS: Record<FiPartFault, { part: FiPartId; explanation: string }> = {
  map: { part: "fiUnidad", explanation: "El sensor de presión no entregaba señal. Los 5 V y los cables estaban bien, así que la falla estaba en la unidad de sensores." },
  tp: { part: "fiUnidad", explanation: "El sensor del acelerador estaba cortado por dentro. Los 5 V y los cables estaban bien." },
  iat: { part: "fiUnidad", explanation: "El sensor de temperatura del aire estaba abierto: a la central le quedaban los 5 V enteros." },
  eot: { part: "fiTemperatura", explanation: "El sensor de temperatura del aceite estaba abierto. La central usaba un valor fijo de motor caliente y por eso costaba arrancar en frío." },
  inclinacion: { part: "fiInclinacion", explanation: "El sensor de inclinación recibía sus 5 V pero no devolvía señal." },
  oxigeno: { part: "fiOxigeno", explanation: "El sensor de oxígeno no generaba tensión. El código aparecía recién con el motor caliente y a más de 6.000 rpm." },
  ckp: { part: "fiCaptador", explanation: "El sensor de cigüeñal estaba cortado. Sin esa señal la central no sabe que el motor gira: ni inyecta ni da chispa, y no guarda ningún código." },
  mil: { part: "fiMil", explanation: "La luz de falla estaba quemada: la moto parecía sana porque no podía avisar." },
  ralenti: { part: "fiRalenti", explanation: "Una de las dos bobinas de la válvula de ralentí estaba cortada: la central no podía regular el aire con el acelerador cerrado." },
  inyector: { part: "fiInyector", explanation: "La bobina del inyector estaba cortada. La central lo detecta, guarda el código 12 y no deja arrancar." },
  "inyector-tapado": { part: "fiInyector", explanation: "El inyector estaba tapado. Su bobina medía bien y la presión era normal, así que la central no podía darse cuenta." },
  bomba: { part: "fiBomba", explanation: "La bomba estaba cortada por dentro: le llegaba tensión y no giraba. La central no la vigila, por eso no había código." },
  "bomba-debil": { part: "fiBomba", explanation: "La bomba entregaba poca nafta: el caudal estaba por debajo del mínimo y por eso faltaba presión." },
  "presion-alta": { part: "fiBomba", explanation: "El regulador de presión, que viene dentro de la bomba, estaba trabado: sobraba presión y entraba nafta de más." },
  manguera: { part: "fiManguera", explanation: "La manguera estaba doblada. La bomba daba buen caudal, pero después de la manguera faltaba presión." },
  "eot-corrido": { part: "fiTemperatura", explanation: "El sensor de temperatura del aceite marcaba frío con el motor caliente. Era un valor posible, así que la central le creía e inyectaba de más, sin guardar ningún código." },
  "tp-corrido": { part: "fiUnidad", explanation: "El sensor del acelerador marcaba abierto con el acelerador cerrado. Estaba dentro de lo posible, así que la central no guardaba ningún código." },
  fusible10: { part: "fiFusible10", explanation: "El fusible del tablero estaba cortado: sin él, la luz de falla no puede avisar nada." },
};

export function fiFaultInfo(fault: FiFault): { fix: FiFix; explanation: string } {
  const broken = split(fault);
  if (!broken) {
    const { part, explanation } = PART_FAULTS[fault as FiPartFault];
    return { fix: { part }, explanation };
  }
  const { name } = fiWires.find((w) => w.id === broken.wire)!;
  return { fix: { wire: broken.wire }, explanation: broken.kind === "corte" ? `Estaba cortado: ${name}. La pieza de la punta estaba sana.` : `Hacía contacto con masa: ${name}. La pieza de la punta estaba sana.` };
}

const cures = (fault: FiFault | null, target: FiFix) => {
  if (!fault) return false;
  const { fix } = fiFaultInfo(fault);
  return "part" in fix ? "part" in target && fix.part === target.part : "wire" in target && fix.wire === target.wire;
};

export function fiReplace(s: FiState, part: FiPartId): { state: FiState; needed: boolean } {
  const cured = cures(s.fault, { part });
  const own = fiConnectors.filter((c) => c.part === part).map((c) => c.id);
  /* Una central nueva viene con la memoria vacía. */
  const stored = part === "fiCentral" ? [] : s.stored;
  return { needed: cured || s.blown.includes(part), state: fiSettle({ ...s, stored, fault: cured ? null : s.fault, blown: s.blown.filter((p) => p !== part), unplugged: s.unplugged.filter((id) => !own.includes(id)) }) };
}

export function fiRepairWire(s: FiState, wire: string): { state: FiState; needed: boolean } {
  const needed = cures(s.fault, { wire });
  return { needed, state: fiSettle({ ...s, fault: needed ? null : s.fault }) };
}

/* Entrega: arranca, la luz se prende y se apaga, no hay códigos en ruta y la memoria quedó limpia. */
export function fiDelivers(s: FiState): { ok: boolean; reason: string | null } {
  const no = (reason: string) => ({ ok: false, reason });
  if (s.unplugged.length) return no("Quedó algo desconectado.");
  if (s.jumper) return no("Quedó el puente en el conector de diagnóstico.");
  const base: FiState = { ...s, key: true, start: false, running: false, tilted: false, throttleOpen: false, eraseReady: false, erased: false };
  if (!fiObserve({ ...base, start: true }).starts) return no("La moto no arranca.");
  if (!fiObserve(base).bulb) return no("La luz de falla no se prende al poner la llave.");
  const road = fiObserve({ ...base, running: true, hot: true, rpm: 7000, stored: [] });
  if (road.weak || road.smoke || road.highIdle) return no("Anda, pero no como debería.");
  if (!road.scanner.link) return no("El escáner no se comunica con la central.");
  if (road.codes.length || fiObserve(base).codes.length || road.light !== "apagada") return no("La luz de falla sigue avisando.");
  if (s.stored.length) return no("Quedó un código guardado en la memoria de la central.");
  return { ok: true, reason: null };
}

export const fiPointName = (point: string) => {
  if (point === GROUND) return "Masa (chasis)";
  const [part, pin] = point.replace("~", "").split(".");
  const { name, pins } = fiParts[part as FiPartId];
  /* Los pines de la central se miden casi siempre del lado del cableado, como en la caja: se aclara solo lo contrario. */
  if (part === "fiCentral") return `Pin ${pin} (${pins[pin]})${point.endsWith("~") ? "" : ", lado de la central"}`;
  return `${name}: ${pins[pin]}${point.endsWith("~") ? " (lado del cableado)" : ""}`;
};
