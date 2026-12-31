import { applyFuses, compressionTest, measure, newBike, observe, peaksToGround, pointName, sparkTest, TEST_RPM, testLamp, voltsToGround, waveform, type BikeState, type Mode } from "./bike.ts";
import { boards } from "./board-layout.ts";
import { faultInfo, HIGH_VOLTAGE, parts, wires, type FaultId, type Fix, type System } from "./circuit.ts";
import type { Item } from "./costs.ts";
import { band, feel, GAPS, isMechanical, mechanics, oilRaises, pressure, type LeakPath, type Marks, type Valve } from "./mech.ts";
import { allFaults } from "./random.ts";
import { CHECK_IDS, checkOf, checkText, GAUGES, gaugeOf, pathTo, PIECES, specText, STEPS, verdict, type CheckId, type Gauge, type OpenStep } from "./teardown.ts";

/* Razona como un mecánico: guarda qué fallas siguen siendo posibles y busca la medición que más descarta. */

type Controls = Partial<Pick<BikeState, "start" | "clutch" | "neutral" | "brakeFront" | "brakeRear" | "turn" | "horn" | "running" | "rpm" | "headlight">>;
const SCENARIOS: { change: Controls; text: string }[] = [
  { change: {}, text: "con la llave puesta" },
  { change: { start: true }, text: "con la llave puesta y el arranque pulsado, en punto muerto" },
  { change: { start: true, neutral: false, clutch: true }, text: "con un cambio puesto, el embrague apretado y el arranque pulsado" },
  { change: { brakeFront: true }, text: "con la llave puesta y la maneta del freno apretada" },
  { change: { brakeRear: true }, text: "con la llave puesta y el pedal del freno pisado" },
  { change: { turn: "izquierda" }, text: "con la llave puesta y el giro izquierdo" },
  { change: { turn: "derecha" }, text: "con la llave puesta y el giro derecho" },
  { change: { horn: true }, text: "con la llave puesta y la bocina pulsada" },
  { change: { running: true, rpm: TEST_RPM, headlight: "alta" }, text: "con el motor a 5.000 rpm y luz alta" },
  { change: { running: true, rpm: TEST_RPM, headlight: "baja" }, text: "con el motor a 5.000 rpm y luz baja" },
];

/* L: lámpara de prueba. P: pico, con adaptador u osciloscopio. S: prueba de chispa. C: compresión. F: fugas. M: marcas de distribución.
   G: calibre de espesores, con la válvula en `red` y la lámina en `black`. D: pieza desarmada, con lo que se revisa en `red` y el instrumento en `black`. */
export type Tool = Mode | "L" | "P" | "S" | "C" | "F" | "M" | "G" | "D";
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

/* Cómo se comporta la moto con cada mando. La chispa no cuenta: a simple vista solo se nota si arranca. Se calcula de a uno: la mayoría se distingue enseguida. */
const behaviours = new Map<string, string>();
function behaviour(fault: FaultId, i: number): string {
  const key = `${fault}#${i}`;
  let known = behaviours.get(key);
  if (known === undefined) {
    const { change } = SCENARIOS[i];
    known = change.running && !starts(fault) ? "no arranca" : JSON.stringify({ ...observe(applyFuses({ ...newBike(fault), key: true, ...change })), spark: null });
    behaviours.set(key, known);
  }
  return known;
}
const starts = (fault: FaultId) => behaviour(fault, 1).includes('"starts":true');
const behavesLike = (a: FaultId, b: FaultId) => SCENARIOS.every((_, i) => behaviour(a, i) === behaviour(b, i));

/* Fallas que se comportan igual que la real en todos los mandos. */
export function suspectsFor(fault: FaultId): FaultId[] {
  const same = allFaults().filter((f) => f === fault || behavesLike(f, fault));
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
  if (r.tool === "S") return sparkTest(s);
  if (r.tool === "D") return verdict(s.fault, r.red as CheckId, r.black as Gauge);
  if (r.tool === "C") {
    const value = compressionTest(s);
    /* Con el acelerador cerrado la medida no sirve para descartar. */
    return value === null ? "sin girar" : !s.throttleOpen ? "sin valor" : s.oil ? String(oilRaises(s.fault)) : band(value);
  }
  /* Con el pistón fuera de lugar hay válvulas abiertas y tampoco se descarta nada. */
  if (!s.tdc && (r.tool === "F" || r.tool === "M" || r.tool === "G")) return "sin valor";
  if (r.tool === "F") return mechanics(s.fault).leak.path;
  if (r.tool === "M") return mechanics(s.fault).marks;
  if (r.tool === "G") return feel(s.fault, r.red as Valve, Number(r.black));
  if (r.tool === "P") return waveform(s, r.red, r.black).peak;
  const m = measure(s, r.tool, r.red, r.black);
  return m.value === null ? m.reason : m.value;
}
const alike = (a: number | string, b: number | string, tool: Tool) =>
  typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < (tool !== "Ω" ? VOLTS_ALIKE : Math.max(0.5, Math.abs(a) * 0.2)) : a === b;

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
  | { kind: "chispa"; next: FaultId[] }
  | { kind: "pieza"; check: CheckId; result: string; healthy: string; next: FaultId[] }
  | { kind: "motor"; test: "C" | "F" | "M" | "G"; oil: boolean; valve?: Valve; result: string; healthy: string; next: FaultId[] }
  | { kind: "medir"; tool: "V" | "V~" | "P"; point: string; scenario: string; change: Controls; volts: number; healthy: number; next: FaultId[] };

const stepOf = (check: CheckId) => PIECES[checkOf(check).piece].step;
const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
const upTo = (check: CheckId) => lower(STEPS[stepOf(check)].name);

const LEAK_TEXT: Record<LeakPath, string> = {
  ninguna: "casi no pierde",
  carburador: "sopla por el carburador",
  escape: "sopla por el escape",
  respiradero: "sopla por el respiradero del cárter",
  junta: "burbujea entre el cilindro y la culata",
};
const MARK_TEXT: Record<Marks, string> = { alineadas: "marcas alineadas y cadena tensa", corridas: "marcas corridas un diente", "cadena floja": "marcas alineadas, pero la cadena está floja" };
export const kPa = (v: number) => `${v.toLocaleString("es-AR")} kPa (${(v / 98.07).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg/cm²)`;
export const resultText = (test: "C" | "F" | "M" | "G", value: number | string) =>
  test === "C" ? (typeof value === "number" ? kPa(value) : "el motor no gira") : test === "F" ? LEAK_TEXT[value as LeakPath] : test === "M" ? MARK_TEXT[value as Marks] : `la lámina ${value}`;
const valveText = (v: Valve) => (v === "adm" ? "admisión con la lámina de 0,08 mm" : "escape con la lámina de 0,12 mm");
export const testName = (test: "C" | "F" | "M" | "G", oil = false, valve?: Valve) =>
  test === "C" ? `compresión${oil ? " con aceite en el cilindro" : ""}` : test === "F" ? "fugas con aire comprimido" : test === "M" ? "marcas de la distribución" : `holgura de ${valveText(valve ?? "adm")}`;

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

  const cranking = { key: true, start: true };
  const sparkOf = (f: FaultId) => sparkTest(applyFuses({ ...newBike(f), ...cranking }));
  if (system === "encendido") {
    const groups = [...new Set(suspects.map(sparkOf))].map((result) => suspects.filter((f) => sparkOf(f) === result));
    /* El manual empieza por la chispa: se prefiere si descarta algo. */
    if (groups.length > 1 && score(groups) - 5 < bestScore) {
      bestScore = score(groups) - 5;
      best = { kind: "chispa", next: groups.find((g) => g.includes(actual))! };
    }
  }

  /* Pruebas de motor, en el orden del manual: compresión, aceite y después válvulas. */
  if (suspects.some(isMechanical)) {
    const kpa = (oil: boolean) => (f: FaultId | null) => pressure(f, { throttleOpen: true, oil });
    /* `of` agrupa; `show` es lo que se lee. */
    const tests: { test: "C" | "F" | "M" | "G"; oil?: boolean; valve?: Valve; bias: number; of: (f: FaultId | null) => string; show?: (f: FaultId | null) => number }[] = [
      { test: "C", bias: -4, of: (f) => band(kpa(false)(f)), show: kpa(false) },
      { test: "F", bias: 0, of: (f) => mechanics(f).leak.path },
      { test: "G", valve: "adm", bias: 0.1, of: (f) => feel(f, "adm", GAPS.adm) },
      { test: "G", valve: "esc", bias: 0.1, of: (f) => feel(f, "esc", GAPS.esc) },
      { test: "M", bias: 0.2, of: (f) => mechanics(f).marks },
      { test: "C", oil: true, bias: 0.3, of: (f) => String(oilRaises(f)), show: kpa(true) },
    ];
    for (const t of tests) {
      const same = (a: FaultId, b: FaultId) => t.of(a) === t.of(b);
      const show = t.show ?? t.of;
      const groups: FaultId[][] = [];
      for (const f of suspects) {
        const group = groups.find((g) => same(g[0], f));
        if (group) group.push(f);
        else groups.push([f]);
      }
      if (groups.length < 2) continue;
      const value = score(groups) + t.bias;
      if (value < bestScore - 0.001) {
        bestScore = value;
        best = { kind: "motor", test: t.test, oil: t.oil ?? false, valve: t.valve, result: resultText(t.test, show(actual)), healthy: resultText(t.test, show(null)), next: suspects.filter((f) => f === actual || same(f, actual)) };
      }
    }
  }

  const board = boards[system];
  const points = Object.entries(board.boxes).flatMap(([part, box]) => Object.keys(box!.pins).flatMap((pin) => [`${part}.${pin}`, `${part}.${pin}~`]));
  for (const { change, text } of SCENARIOS) {
    if (change.running && !starts(actual)) continue;
    const state = (f: FaultId | null) => applyFuses({ ...newBike(f), key: true, ...change });
    /* Se prefiere medir con el mando que está fallando. */
    const offTopic = JSON.stringify(observe(state(actual))) === JSON.stringify(observe(state(null))) ? 0.4 : 0;
    const tools = change.running ? (["V", "V~"] as const) : change.start && system === "encendido" ? (["V", "P"] as const) : (["V"] as const);
    for (const tool of tools) {
      const potentials = (f: FaultId | null) => (tool === "P" ? peaksToGround(state(f)) : voltsToGround(state(f), tool));
      const volts = suspects.map(potentials);
      const actualVolts = potentials(actual);
      const healthy = potentials(null);
      for (const point of points) {
        if (HIGH_VOLTAGE.includes(point.replace("~", ""))) continue;
        const values = volts.map((v, i) => ({ v: v(point), f: suspects[i] })).sort((x, y) => x.v - y.v);
        const groups: FaultId[][] = [];
        values.forEach(({ v, f }, i) => {
          if (i === 0 || v - values[i - 1].v > 1.5) groups.push([]);
          groups[groups.length - 1].push(f);
        });
        if (groups.length < 2) continue;
        const s = score(groups) + offTopic;
        if (s < bestScore - 0.001) {
          bestScore = s;
          best = { kind: "medir", tool, point, scenario: text, change, volts: actualVolts(point), healthy: healthy(point), next: groups.find((g) => g.includes(actual)) ?? suspects };
        }
      }
    }
  }
  if (best || !suspects.every(isMechanical)) return best;

  /* Por fuera ya no se distinguen: recién ahí conviene desarmar, y lo menos posible. */
  for (const check of CHECK_IDS) {
    const of = (f: FaultId) => verdict(f, check, gaugeOf(check));
    const groups = [...new Set(suspects.map(of))].map((v) => suspects.filter((f) => of(f) === v));
    if (groups.length < 2) continue;
    const value = score(groups) + 0.05 * pathTo(stepOf(check)).length;
    if (value < bestScore - 0.001) {
      bestScore = value;
      best = { kind: "pieza", check, result: checkText(actual, check), healthy: checkText(null, check), next: groups.find((g) => g.includes(actual))! };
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

const volt = (v: number) => `${(Math.abs(v) < 0.05 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} V`;
const count = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);

const WHAT = { V: "tensión", "V~": "tensión alterna", P: "el pico de tensión" };

/* Hasta dónde hay que desarmar para un paso. */
export const stepOpens = (s: Step): OpenStep[] => (s.kind === "pieza" ? pathTo(stepOf(s.check)) : []);
/* Lo que cuesta un paso, sin el desarme, para la factura del camino corto. */
export const stepItem = (s: Step): Item | null => (s.kind === "fusibles" ? null : s.kind === "pieza" ? { kind: "pieza-medida" } : s.kind === "motor" ? { kind: "prueba", test: s.test } : { kind: "medir" });

export const stepText = (s: Step) =>
  s.kind === "pieza" ? `Desarmar hasta sacar ${upTo(s.check)} y revisar ${lower(checkOf(s.check).name)}: ${s.result} (sana: ${s.healthy}).` : s.kind === "motor" ? `Revisar ${testName(s.test, s.oil, s.valve)}: ${s.result} (sana: ${s.healthy}).` : s.kind === "fusibles" ? "Mirar los fusibles." : s.kind === "chispa" ? "Probar la chispa con una bujía buena." : `Medir ${WHAT[s.tool]} entre ${pointName(s.point)} y masa, ${s.scenario}: ${volt(s.volts)} (sana: ${volt(s.healthy)}).`;

const sparkOfBike = (f: FaultId) => sparkTest(applyFuses({ ...newBike(f), key: true, start: true }));

/* Tres niveles: por dónde seguir, qué medir y qué significa. */
export function hint(level: number, suspects: FaultId[], actual: FaultId, system: System): string {
  const left = places(suspects).length;
  const step = bestStep(suspects, actual, system);
  if (!step) {
    if (left !== 1) return "Las mediciones sugeridas ya no alcanzan para separar lo que queda. Probá desconectar y medir resistencia.";
    if (level < 2) return "Ya tenés datos suficientes: todo apunta a un solo lugar. Repasá lo que mediste.";
    return `Queda un solo sospechoso: ${placeName(places(suspects)[0])}.`;
  }
  if (step.kind === "motor") {
    if (level === 0) return `Quedan ${count(left)}. ${step.test === "C" && !step.oil ? "La parte eléctrica ya no alcanza para explicarlo: medí la compresión." : "Seguí con las pruebas de motor."}`;
    if (level === 1) return `En Mecánica, revisá ${testName(step.test, step.oil, step.valve)}.${step.test === "C" ? " Con el acelerador a fondo." : " Con el pistón arriba, en compresión."}`;
    const names = places(step.next).map(placeName);
    return `En una moto sana: ${step.healthy}. En esta: ${step.result}. ${names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`}`;
  }
  if (step.kind === "pieza") {
    if (level === 0) return `Quedan ${count(left)}. Por fuera ya no se pueden separar: hay que desarmar.`;
    if (level === 1) return `En Desarme, sacá hasta ${upTo(step.check)} y revisá ${lower(checkOf(step.check).name)}. Instrumento: ${lower(GAUGES[gaugeOf(step.check)].name)}.`;
    const names = places(step.next).map(placeName);
    const spec = specText(step.check);
    return `En una moto sana: ${step.healthy}. En esta: ${step.result}.${spec ? ` ${spec}.` : ""} ${names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`}`;
  }
  if (level === 0) return `Quedan ${count(left)}. ${step.kind === "fusibles" ? "Antes de medir, empezá por lo que se ve a simple vista." : step.kind === "chispa" ? "Primero averiguá si hay chispa." : `Conviene medir ${WHAT[step.tool]} ${step.scenario}.`}`;
  if (level === 1) return step.kind === "fusibles" ? "Mirá si hay algún fusible cortado." : step.kind === "chispa" ? "Usá “Probar chispa” mientras das arranque: pone una bujía buena en el capuchón." : `${step.tool === "V" ? "" : `Pasá a ${step.tool === "P" ? "Pico" : "V~"}. `}Poné la roja en ${pointName(step.point)} y la negra en masa, ${step.scenario}.`;
  const names = places(step.next).map(placeName);
  const after = names.length === 1 ? `Queda un solo lugar: ${names[0]}.` : `Quedan ${names.length}: ${names.join("; ")}.`;
  if (step.kind === "chispa") return `Con una bujía buena, en esta ${sparkOfBike(actual)}. ${after}`;
  return step.kind === "fusibles" ? `${fusesOf(actual) ? "Hay un fusible cortado." : "Los fusibles están sanos."} ${after}` : `En una moto sana ahí hay ${volt(step.healthy)} y en esta ${volt(step.volts)}. ${after}`;
}

export const placesLeft = (suspects: FaultId[]) => places(suspects).length;

/* Lección que conviene repasar según dónde estaba la falla. */
export function lessonFor(fault: FaultId): { href: string; title: string } {
  const { fix } = faultInfo(fault);
  const lesson = (path: string, title: string) => ({ href: `/motorvivo/${path}`, title });
  if (/^(regulador|estator)/.test(fault) || ("wire" in fix && ["rojo-blanco", "blanco", "amarillo-regulador", "verde-regulador"].includes(fix.wire))) return lesson("electricidad/carga", "El sistema de carga");
  if (("wire" in fix && ["rojo-negro-icm", "verde-icm", "azul-amarillo", "negro-amarillo"].includes(fix.wire)) || ("part" in fix && ["icm", "captador", "bobinaEnc", "bujia"].includes(fix.part))) return lesson("electricidad/encendido", "Encendido");
  if ("part" in fix && ["reglajeAdm", "reglajeEsc"].includes(fix.part)) return lesson("distribucion/reglaje", "Reglaje de válvulas");
  if ("part" in fix && ["distribucion", "tensor", "levas", "valvulaAdm", "valvulaEsc", "retenes", "guias"].includes(fix.part)) return lesson("distribucion/levas", "Levas y mando");
  if ("part" in fix && ["segmentos", "piston", "cilindro", "juntaCulata", "culata", "camara"].includes(fix.part)) return lesson("motor-4-tiempos/cilindrada", "Cilindrada y compresión");
  if ("wire" in fix) return lesson("electricidad/circuito", "El circuito eléctrico");
  if (fix.part === "bateria") return lesson("electricidad/bateria", "La batería");
  if (["rele", "motor", "boton", "embrague", "diodo", "neutro"].includes(fix.part)) return lesson("transmision/arranque", "El arranque");
  if (fix.part.startsWith("fusible") || fix.part === "llave") return lesson("electricidad/circuito", "El circuito eléctrico");
  return lesson("electricidad/luces", "Luces");
}

