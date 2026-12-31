import { connectors, faultInfo, GROUND, parts, REAR_SPLICE, splitFault, wires, type FaultId, type Fix, type PartId } from "./circuit.ts";
import { auPointName } from "./au.ts";
import { fiPointName } from "./fi.ts";
import { mechanics, POWER_MIN, pressure, START_MIN } from "./mech.ts";
import { solve, type Element } from "./solver.ts";
import type { OpenStep } from "./teardown.ts";

export type BikeState = {
  key: boolean;
  start: boolean;
  clutch: boolean;
  neutral: boolean;
  brakeFront: boolean;
  brakeRear: boolean;
  turn: "izquierda" | "centro" | "derecha";
  horn: boolean;
  /* Mitad encendida del parpadeo. La alterna la interfaz. */
  flash: boolean;
  /* Motor en marcha y su régimen. */
  running: boolean;
  rpm: number;
  headlight: "alta" | "baja";
  /* Para las pruebas de motor: acelerador a fondo, aceite en el cilindro y pistón arriba en compresión. */
  throttleOpen: boolean;
  oil: boolean;
  tdc: boolean;
  /* Pasos de desarme abiertos, en orden. Con alguno, el motor no arranca ni se entrega. */
  open: OpenStep[];
  oversize: boolean;
  /* Batería a medio cargar, porque el sistema de carga venía fallando. */
  low: boolean;
  unplugged: string[];
  blown: PartId[];
  fault: FaultId | null;
};

const initiallyBlown = (fault: FaultId | null): PartId[] => {
  const generated = splitFault(fault);
  if (generated?.kind === "fundido") return [generated.target as PartId];
  return fault === "fusible" ? ["fusible15"] : fault === "fusible-giros" ? ["fusible5"] : [];
};

export const IDLE_RPM = 1500;
export const TEST_RPM = 5000;

const healthyBattery = (fault: FaultId | null): BikeState => ({
  key: false,
  start: false,
  clutch: false,
  neutral: true,
  brakeFront: false,
  brakeRear: false,
  turn: "centro",
  horn: false,
  flash: true,
  running: false,
  rpm: IDLE_RPM,
  headlight: "baja",
  throttleOpen: false,
  oil: false,
  tdc: false,
  open: [],
  oversize: false,
  low: false,
  unplugged: [],
  blown: initiallyBlown(fault),
  fault,
});

const undercharged = new Map<FaultId, boolean>();
export function newBike(fault: FaultId | null): BikeState {
  const s = healthyBattery(fault);
  if (!fault) return s;
  let low = undercharged.get(fault);
  if (low === undefined) {
    const crank = observe({ ...s, key: true, start: true });
    const starts = crank.starts;
    low = starts && observe({ ...s, key: true, running: true, rpm: TEST_RPM, headlight: "alta" }).charge === "no carga";
    undercharged.set(fault, low);
  }
  return { ...s, low };
}

const FUSES: { part: PartId; amps: number }[] = [
  { part: "fusible15", amps: 15 },
  { part: "fusible10", amps: 10 },
  { part: "fusible5", amps: 5 },
];
const CLOSED = 0.005;
const REF = "bateria.-";
const PULL_IN = 7;
const DROP_OUT = 3.5;
const DIODE_VOLTS = 0.6;
const FLASHER_MIN = 8;
/* Resistencia en caliente (V²/W). En frío un filamento mide mucho menos. */
const LAMPS: { id?: string; part: PartId; pins: [string, string]; ohms: number; dead?: FaultId }[] = [
  { part: "testigo", pins: ["1", "2"], ohms: 48 },
  { part: "testigoGiro", pins: ["1", "2"], ohms: 48 },
  { part: "stop", pins: ["F", "G"], ohms: 6.9, dead: "filamento" },
  { part: "giroDI", pins: ["1", "2"], ohms: 9 },
  { part: "giroDD", pins: ["1", "2"], ohms: 9 },
  { part: "giroTI", pins: ["1", "2"], ohms: 9 },
  { part: "giroTD", pins: ["1", "2"], ohms: 9, dead: "lampara-giro" },
  { id: "faroAlta", part: "faro", pins: ["H", "G"], ohms: 4.1, dead: "faro-alta" },
  { id: "faroBaja", part: "faro", pins: ["L", "G"], ohms: 4.1, dead: "faro-baja" },
  { id: "posicion", part: "stop", pins: ["P", "G"], ohms: 28.8, dead: "posicion" },
  { part: "luzTablero", pins: ["1", "2"], ohms: 36 },
  { part: "testigoAlta", pins: ["1", "2"], ohms: 48 },
];
/* Encendido, valores de práctica salvo los mínimos, que son del manual. */
const CRANK_RPM = 400;
const PULSE_MIN = 0.7;
const PRIMARY_MIN = 100;
const PICKUP_OHMS = 220;
const PRIMARY_PULSE = { volts: 180, source: 30, load: 200 };
const COLD = 0.1;
/* Contacto sulfatado: deja medir tensión sin consumo, pero no alcanza para alimentar nada. */
const CORRODED = 150;
const CORRODED_HEAVY = 0.3;
const HORN_OHMS = 6;
const CUT: Record<string, string> = { "verde-rojo": "verde-rojo-diodo", "masa-trasera": "verde-trasero", "cable-giro": "naranja-tras" };

/* Puntos de medición: `pieza.pin` es el lado de la pieza y `pieza.pin~` el del cableado. */
const loom = (node: string) => (node === GROUND || node === REAR_SPLICE || node.endsWith("*") ? node.replace("*", "") : `${node}~`);

/* Alternador, valores de práctica: la tensión en vacío sube con las vueltas y se va aplanando. */
const COIL = { light: 0.5, charge: 0.2 };
const emf = (rpm: number) => 40 * (1 - Math.exp(-rpm / 4500));
const LIGHT_LIMIT = 12.6;
const CHARGE_LIMIT = 14.5;

type Contacts = { relay: boolean; diode: boolean; flasher: boolean; charger: number | null; absorbing: boolean };
const RESTING: Contacts = { relay: false, diode: false, flasher: false, charger: null, absorbing: false };

function build(s: BikeState, { relay, diode, flasher, charger, absorbing }: Contacts, cold: boolean, ac = false): Element[] {
  const els: Element[] = [];
  const generated = splitFault(s.fault);
  const hit = (kind: string, target: string) => generated?.kind === kind && generated.target === target;
  const r = (id: string, a: string, b: string, ohms: number) => els.push({ kind: "r", id, a, b, ohms });

  for (const c of connectors) {
    if (s.unplugged.includes(c.id)) continue;
    for (const pin of c.pins) r(`con:${c.part}.${pin}`, `${c.part}.${pin}`, `${c.part}.${pin}~`, 0.001);
  }
  for (const w of wires) {
    if ((s.fault && CUT[s.fault] === w.id) || hit("corte", w.id)) continue;
    /* Las uniones internas del relé parten de su propio terminal, no del cableado. */
    const from = w.internal ? w.from.replace("fusible15.2", "fusible15.2~") : loom(w.from);
    r(`cable:${w.id}`, from, loom(w.to), s.fault === "masa" && w.id === "negativo" ? 0.25 : hit("sulfato", w.id) ? (w.heavy ? CORRODED_HEAVY : CORRODED) : w.heavy ? 0.003 : 0.02);
  }
  if (s.fault === "corto") r("corto", loom("rele.S+"), GROUND, 0.05);

  const weak = s.fault === "bateria";
  els.push({ kind: "v", id: "bateria", a: "bateria.+", b: "bateria.-", volts: weak ? 12.1 : s.low ? 12.3 : 13, ohms: weak ? 0.15 : absorbing ? 1 : 0.03 });
  for (const { part } of FUSES) if (!s.blown.includes(part)) r(part, `${part}.1`, `${part}.2`, CLOSED);
  if (s.key && !hit("abierto", "llave")) r("llave", "llave.BAT1", "llave.BAT2", CLOSED);
  if (s.start && s.fault !== "boton" && !hit("abierto", "boton")) r("boton", "boton.IG", "boton.ST", CLOSED);
  if (s.clutch && !hit("abierto", "embrague")) r("embrague", "embrague.1", "embrague.2", CLOSED);
  if (s.neutral && !hit("abierto", "neutro")) r("neutro", "neutro.1", GROUND, CLOSED);
  for (const l of LAMPS) if ((!l.dead || s.fault !== l.dead) && !hit("quemada", l.part)) r(l.id ?? l.part, `${l.part}.${l.pins[0]}`, `${l.part}.${l.pins[1]}`, l.ohms * (cold ? COLD : 1));
  if (s.brakeFront && s.fault !== "freno-delantero" && !hit("abierto", "frenoDel")) r("frenoDel", "frenoDel.1", "frenoDel.2", CLOSED);
  if (s.brakeRear && !hit("abierto", "frenoTras")) r("frenoTras", "frenoTras.1", "frenoTras.2", CLOSED);
  if (s.turn !== "centro") r("conmutador", "conmutador.C", s.turn === "izquierda" ? "conmutador.I" : "conmutador.D", CLOSED);
  /* Consumo de su electrónica: sin alimentación no conduce. */
  if (!cold) r("destellador", "destellador.B", "destellador.E", 1000);
  if (flasher) r("salida-giros", "destellador.B", "destellador.L", 0.05);
  if (s.horn && !hit("abierto", "botonBocina")) r("botonBocina", "botonBocina.BAT3", "botonBocina.HO", s.fault === "bocina" ? 25 : CLOSED);
  r("bocina", "bocina.1", "bocina.2", HORN_OHMS);
  r("bobina", "rele.S+", "rele.S-", 4);
  if (relay) r("contacto", "rele.B", "rele.M", s.fault === "contacto" ? 4 : 0.004);
  if (s.fault !== "escobillas") r("motor", "motor.+", GROUND, 0.16);
  /* El bobinado de carga sigue desde el de luces. Parado es una resistencia; girando, dos fuentes de alterna. */
  const coil = (id: string, a: string, b: string, volts: number, ohms: number, running: number) =>
    ac ? els.push({ kind: "v", id, a, b, volts, ohms: running }) : r(id, a, b, ohms);
  if (s.fault !== "estator-luz") coil("bobina-luces", "alternador.Y", GROUND, emf(s.rpm), COIL.light, 1.3);
  if (s.fault !== "estator-carga") coil("bobina-carga", "alternador.W", "alternador.Y", emf(s.rpm) * 0.5, COIL.charge, 0.8);
  r("masa-alternador", "alternador.G", GROUND, CLOSED);
  /* Lo que toma el rectificador para cargar. */
  if (ac) r("consumo-carga", "regulador.W", "regulador.G", 25);
  if (s.fault !== "captador") r("captador", "captador.P", GROUND, PICKUP_OHMS);
  r("primario", "bobinaEnc.P", GROUND, 0.5);
  if (!cold) {
    r("icm", "icm.B", "icm.G", 12);
    r("icm-entrada", "icm.P", "icm.G", 10000);
  }
  if (s.headlight === "alta") r("conmutadorFaro", "conmutadorFaro.HL", "conmutadorFaro.HI", CLOSED);
  else if (s.fault !== "cambio-luces") r("conmutadorFaro", "conmutadorFaro.HL", "conmutadorFaro.LO", CLOSED);
  if (charger !== null) els.push({ kind: "v", id: "cargador", a: "regulador.B", b: "regulador.G", volts: charger, ohms: 0.4 });
  if (diode) els.push({ kind: "v", id: "diodo", a: "diodo.A", b: "diodo.K", volts: DIODE_VOLTS, ohms: 0.05 });
  return els;
}

/* Parte alterna, en valor eficaz: solo existe con el motor en marcha. */
function alternating(s: BikeState, contacts: Contacts, extra: Element[]) {
  if (!s.running) return null;
  const passive = [...build(s, { ...contacts, charger: null, diode: false }, false, true), ...extra].map((e): Element =>
    /* Para la alterna, la batería es casi un cable. */
    e.kind === "v" && e.id === "bateria" ? { kind: "r", id: e.id, a: e.a, b: e.b, ohms: e.ohms } : e,
  );
  const free = solve(passive, GROUND);
  const light = free.volts("regulador.Y") - free.volts("regulador.G");
  if (s.fault === "regulador-luz" || light <= LIGHT_LIMIT) return free;
  return solve([...passive, { kind: "v", id: "limite-luces", a: "regulador.Y", b: "regulador.G", volts: LIGHT_LIMIT, ohms: 0.02 }], GROUND);
}

/* Resuelve relés, diodo y cargador, que cambian de estado según el propio resultado. */
function settle(s: BikeState, extra: Element[] = [], cold = false) {
  let c = RESTING;
  const ac = alternating(s, c, extra);
  const input = ac ? ac.volts("regulador.W") - ac.volts("regulador.G") : 0;
  const offered = Math.min(s.fault === "regulador-alto" ? 17.8 : CHARGE_LIMIT, input - 1.4);
  let blocked = s.fault === "regulador-carga" || offered <= 0;
  let result = solve([...build(s, c, cold), ...extra], REF);
  for (let i = 0; i < 12; i++) {
    const coil = Math.abs(result.volts("rele.S+") - result.volts("rele.S-"));
    /* Los diodos del rectificador no dejan volver corriente de la batería. */
    if (c.charger !== null && result.amps("cargador") > 0) blocked = true;
    const next: Contacts = {
      relay: coil >= (c.relay ? DROP_OUT : PULL_IN),
      diode: c.diode ? result.amps("diodo") > 0 : result.volts("diodo.A") - result.volts("diodo.K") > DIODE_VOLTS,
      flasher: s.flash && s.fault !== "destellador" && result.volts("destellador.B") - result.volts("destellador.E") > FLASHER_MIN,
      charger: blocked ? null : offered,
      absorbing: c.charger !== null && result.amps("bateria") > 0,
    };
    if ((Object.keys(next) as (keyof Contacts)[]).every((k) => next[k] === c[k])) break;
    c = next;
    result = solve([...build(s, c, cold), ...extra], REF);
  }
  return { ...result, relay: c.relay, ac };
}

/* Encendido: el captador da un pulso por vuelta; si alcanza, el módulo descarga en el primario. */
function ignition(s: BikeState, settled: ReturnType<typeof settle>) {
  const cranking = Math.abs(settled.amps("motor")) > 20;
  const motorVolts = settled.volts("motor.+") - settled.volts(GROUND);
  const rpm = s.running ? s.rpm : cranking ? CRANK_RPM * Math.min(1, motorVolts / 9.5) : 0;
  const none = { rpm, pickup: null, primary: null, tester: false, spark: false };
  if (rpm <= 0) return none;
  /* Para un pulso, las fuentes de continua son casi un cable. */
  const passive = build(s, RESTING, false).map((e): Element => (e.kind === "v" ? { kind: "r", id: e.id, a: e.a, b: e.b, ohms: e.ohms } : e));
  const volts = Math.min(20, (2.5 * rpm) / CRANK_RPM) * (s.fault === "captador-debil" ? 0.12 : 1);
  const pickup = s.fault === "captador" ? null : solve(passive.map((e): Element => (e.id === "captador" && e.kind === "r" ? { kind: "v", id: e.id, a: e.a, b: e.b, volts, ohms: e.ohms } : e)), GROUND);
  const supplied = settled.volts("icm.B") - settled.volts("icm.G") > 7;
  const triggered = pickup !== null && pickup.volts("icm.P") - pickup.volts("icm.G") >= PULSE_MIN;
  if (!supplied || !triggered || s.fault === "icm") return { ...none, pickup };
  const primary = solve(
    [
      ...passive.map((e): Element => (e.id === "primario" && e.kind === "r" ? { ...e, ohms: PRIMARY_PULSE.load } : e)),
      { kind: "v", id: "descarga", a: "icm.C", b: "icm.G", volts: PRIMARY_PULSE.volts, ohms: PRIMARY_PULSE.source },
    ],
    GROUND,
  );
  /* `tester`: chispa con una bujía buena en el capuchón. `spark`: chispa con la bujía puesta. */
  const tester = primary.volts("bobinaEnc.P") >= PRIMARY_MIN && s.fault !== "bobina-encendido" && !s.unplugged.includes("bobinaEnc-ht");
  return { rpm, pickup, primary, tester, spark: tester && s.fault !== "bujia" && !s.unplugged.includes("bujia") };
}

/* Prueba de chispa con una bujía en buen estado, apoyada en la culata. */
export const sparkTest = (s: BikeState) => {
  const { rpm, tester } = ignition(s, settle(s));
  return rpm <= 0 ? ("sin girar" as const) : tester ? ("hay chispa" as const) : ("no hay chispa" as const);
};

/* Señal entre dos puntos. El tiempo está en milisegundos y el cero es el instante de la descarga. */
export function waveform(s: BikeState, red: string, black: string) {
  const probe: Element = { kind: "r", id: "tester", a: red, b: black, ohms: 1e7 };
  const settled = settle(s, [probe]);
  const { rpm, pickup, primary } = ignition(s, settled);
  const between = (r: { volts: (n: string) => number } | null | undefined) => (r ? r.volts(red) - r.volts(black) : 0);
  const dc = between(settled);
  const pulse = between(pickup);
  const discharge = between(primary);
  const alternate = between(settled.ac) * Math.SQRT2;
  const turn = rpm > 0 ? 60000 / rpm : 100;
  const width = (turn * 4) / 360;
  const at = (time: number) => {
    if (rpm <= 0) return dc;
    const t = time - Math.round(time / turn) * turn;
    const after = ((time % turn) + turn) % turn;
    const u = t / width;
    return (
      dc +
      pulse * -u * Math.exp((1 - u * u) / 2) +
      discharge * Math.exp(-after / 0.15) * Math.cos((2 * Math.PI * after) / 0.6) +
      alternate * Math.sin((2 * Math.PI * 6 * time) / turn)
    );
  };
  let peak = Math.max(dc, at(0), at(-width));
  if (alternate) peak = Math.max(peak, dc + Math.abs(alternate));
  return { at, turn, rpm, peak };
}

/* Pico de tensión de todos los puntos respecto de masa, como lo mide el adaptador de pico. */
export function peaksToGround(s: BikeState) {
  const settled = settle(s);
  const { pickup, primary } = ignition(s, settled);
  const over = (r: { volts: (n: string) => number } | null, point: string) => (r ? r.volts(point) - r.volts(GROUND) : 0);
  return (point: string) => settled.volts(point) - settled.volts(GROUND) + Math.max(0, over(pickup, point), over(primary, point));
}

/* Compresión al dar arranque sin la bujía, como pide el manual. */
export function compressionTest(s: BikeState): number | null {
  if (s.open.length) return null;
  const turning = observe(applyFuses({ ...s, key: true, start: true, running: false })).motor === "gira";
  return turning ? pressure(s.fault, s) : null;
}

/* Arranca si gira, hay chispa y compresión; se para al cortar la llave, la alimentación o la chispa. */
export function engine(s: BikeState): BikeState {
  if (s.open.length) return s;
  if (s.running) {
    const settled = settle(s);
    return s.key && settled.volts("llave.BAT2") - settled.volts(GROUND) > 8 && ignition(s, settled).spark ? s : { ...s, running: false, rpm: IDLE_RPM };
  }
  const seen = observe(s);
  return s.key && s.start && seen.starts ? { ...s, running: true, start: false, rpm: IDLE_RPM, oil: false, tdc: false } : s;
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

export type Glow = "apagada" | "débil" | "encendida";

export function observe(s: BikeState) {
  const r = settle(s);
  /* Continua y alterna calientan el filamento por igual. */
  const share = (id: string) => Math.hypot(r.amps(id), r.ac?.amps(id) ?? 0) / (12 / LAMPS.find((l) => (l.id ?? l.part) === id)!.ohms);
  const glow = (id: string): Glow => (share(id) > 0.7 ? "encendida" : share(id) > 0.2 ? "débil" : "apagada");
  const battery = r.volts("bateria.+");
  const rest = s.fault === "bateria" ? 12.1 : s.low ? 12.3 : 13;
  const hornVolts = Math.abs(r.amps("bocina")) * HORN_OHMS;
  const load = Math.abs(r.amps("salida-giros"));
  const motorVolts = r.volts("motor.+") - r.volts(GROUND);
  const spinning = s.open.length === 0 && Math.abs(r.amps("motor")) > 20;
  const spark = ignition(s, r).spark;
  const mech = mechanics(s.fault);
  return {
    relay: r.relay,
    lamp: Math.abs(r.amps("testigo")) > 0.15,
    motor: !spinning ? ("quieto" as const) : motorVolts >= 8.5 ? ("gira" as const) : ("lento" as const),
    stop: glow("stop"),
    turns: { giroDI: glow("giroDI"), giroDD: glow("giroDD"), giroTI: glow("giroTI"), giroTD: glow("giroTD") },
    turnLamp: glow("testigoGiro"),
    horn: hornVolts >= 9 ? ("suena" as const) : hornVolts >= 1.5 ? ("suena apenas" as const) : ("callada" as const),
    /* Con menos carga que las dos lámparas de un lado, parpadea más rápido. */
    spark,
    /* Con el motor de arranque girando bien: ¿enciende? */
    starts: spinning && motorVolts >= 8.5 && spark && mech.dry >= START_MIN,
    backfire: spinning && spark && mech.backfire,
    /* Lo que se nota andando. */
    weak: s.running && (mech.dry < POWER_MIN || mech.weak),
    noise: s.running && mech.noise,
    smoke: s.running && mech.smoke,
    ping: s.running && s.rpm >= 3000 && mech.ping,
    fastBlink: load > 0.3 && load < 2.2,
    high: glow("faroAlta"),
    lowBeam: glow("faroBaja"),
    tail: glow("posicion"),
    dash: glow("luzTablero"),
    highLamp: glow("testigoAlta"),
    glare: ["faroAlta", "faroBaja", "posicion", "luzTablero"].some((id) => share(id) > 1.2),
    charge: !s.running ? ("parado" as const) : battery > 15.5 ? ("sobrecarga" as const) : battery > rest + 0.4 ? ("carga" as const) : ("no carga" as const),
  };
}

/* Tensión de todos los puntos a la vez, respecto de masa y sin tester conectado. */
export function voltsToGround(s: BikeState, kind: "V" | "V~" = "V") {
  const settled = settle(s);
  const volts = kind === "V" ? settled.volts : settled.ac?.volts;
  if (!volts) return () => 0;
  const ground = volts(GROUND);
  return (point: string) => (kind === "V" ? volts(point) - ground : Math.abs(volts(point) - ground));
}

/* V: continua. V~: alterna, en valor eficaz. */
export type Mode = "V" | "V~" | "Ω";
export type Reading = { value: number } | { value: null; reason: "abierto" | "tension" };
const TEST_AMPS = 1e-4;

/* Lectura del multímetro entre dos puntos. El propio instrumento carga el circuito con 10 MΩ. */
export function measure(s: BikeState, mode: Mode, red: string, black: string): Reading {
  if (red === black) return { value: 0 };
  const meter: Element = { kind: "r", id: "tester", a: red, b: black, ohms: 1e7 };
  const before = settle(s, [meter], mode === "Ω");
  const v0 = before.volts(red) - before.volts(black);
  if (mode === "V") return { value: v0 };
  const alternate = before.ac ? Math.abs(before.ac.volts(red) - before.ac.volts(black)) : 0;
  if (mode === "V~") return { value: alternate };
  if (Math.abs(v0) > 0.02 || alternate > 0.02) return { value: null, reason: "tension" };
  const after = settle(s, [meter, { kind: "i", id: "prueba", a: red, b: black, amps: TEST_AMPS }], true);
  const ohms = (after.volts(red) - after.volts(black) - v0) / TEST_AMPS;
  return ohms > 2e6 ? { value: null, reason: "abierto" } : { value: Math.max(0, ohms) };
}

/* Lámpara de prueba de 5 W: consume corriente, así que delata los malos contactos que el tester no ve. */
const TEST_LAMP_OHMS = 28.8;
export function testLamp(s: BikeState, tip: string, clip: string): Glow {
  if (tip === clip) return "apagada";
  const r = settle(s, [{ kind: "r", id: "lampara-prueba", a: tip, b: clip, ohms: TEST_LAMP_OHMS }]);
  const share = Math.hypot(r.amps("lampara-prueba"), r.ac?.amps("lampara-prueba") ?? 0) / (12 / TEST_LAMP_OHMS);
  return share > 0.75 ? "encendida" : share > 0.2 ? "débil" : "apagada";
}

const fixes = (fault: FaultId | null, target: Fix) => {
  if (!fault) return false;
  const { fix } = faultInfo(fault);
  return "part" in fix ? "part" in target && fix.part === target.part : "wire" in target && fix.wire === target.wire;
};

/* La pieza nueva queda conectada. `needed` indica si el cambio resolvía algo. */
export function replacePart(s: BikeState, part: PartId): { state: BikeState; needed: boolean } {
  const cures = fixes(s.fault, { part });
  const own = connectors.filter((c) => c.part === part).map((c) => c.id);
  return {
    needed: cures || s.blown.includes(part),
    state: { ...s, low: part === "bateria" ? false : s.low, fault: cures ? null : s.fault, blown: s.blown.filter((p) => p !== part), unplugged: s.unplugged.filter((id) => !own.includes(id)) },
  };
}

export function repairWire(s: BikeState, wire: string): { state: BikeState; needed: boolean } {
  const cures = fixes(s.fault, { wire });
  return { needed: cures, state: { ...s, fault: cures ? null : s.fault } };
}

/* Prueba de entrega: arranque en sus dos condiciones, cada freno por separado, giros, bocina, carga y luces en marcha. */
export function delivers(s: BikeState) {
  if (s.open.length) return false;
  const base: BikeState = { ...s, key: true, start: false, clutch: false, neutral: true, brakeFront: false, brakeRear: false, turn: "centro", horn: false, flash: true, running: false, rpm: IDLE_RPM, headlight: "baja" };
  const road = { running: true, rpm: TEST_RPM };
  type Seen = ReturnType<typeof observe>;
  const lit = (o: Seen, on: (keyof Seen["turns"])[]) => (Object.keys(o.turns) as (keyof Seen["turns"])[]).every((k) => o.turns[k] === (on.includes(k) ? "encendida" : "apagada"));
  const tests: [Partial<BikeState>, (o: Seen) => boolean][] = [
    [{ start: true }, (o) => o.starts],
    [{ start: true, neutral: false, clutch: true }, (o) => o.starts],
    [{}, (o) => o.lamp && o.stop === "apagada" && o.horn === "callada"],
    [{ brakeFront: true }, (o) => o.stop === "encendida" && lit(o, [])],
    [{ brakeRear: true }, (o) => o.stop === "encendida" && lit(o, [])],
    [{ turn: "izquierda" }, (o) => lit(o, ["giroDI", "giroTI"]) && o.turnLamp === "encendida"],
    [{ turn: "derecha" }, (o) => lit(o, ["giroDD", "giroTD"]) && o.turnLamp === "encendida"],
    [{ horn: true }, (o) => o.horn === "suena"],
    [{ ...road, headlight: "alta" }, (o) => o.charge === "carga" && o.high === "encendida" && o.lowBeam === "apagada" && o.highLamp === "encendida" && o.tail === "encendida" && o.dash === "encendida" && !o.glare && !o.weak && !o.noise && !o.smoke && !o.ping],
    [{ ...road, headlight: "baja" }, (o) => o.lowBeam === "encendida" && o.high === "apagada" && o.highLamp === "apagada"],
  ];
  return s.unplugged.length === 0 && tests.every(([change, ok]) => {
    const test = { ...base, ...change };
    return applyFuses(test).blown.length === 0 && ok(observe(test));
  });
}

export const pointName = (point: string) => {
  if (point === GROUND) return "Masa (chasis)";
  if (point.startsWith("fi")) return fiPointName(point);
  if (point.startsWith("au")) return auPointName(point);
  const [part, pin] = point.replace("~", "").split(".");
  return `${parts[part as PartId].name}: ${parts[part as PartId].pins[pin]}${point.endsWith("~") ? " (lado del cableado)" : ""}`;
};
