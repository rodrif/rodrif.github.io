"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { saveLessonProgress, useProgress } from "../../_components/progress";
import { BeforeYouStart, lessonLink } from "../../_components/lesson-links";
import { useReducedMotion } from "../../_components/use-reduced-motion";
import { auCases } from "../au-cases.ts";
import { auConnectors, auParts, auPinLabel, auPinUse, auWires, CYLS, WHEELS, WHEEL_NAME, type AuPartId, type AuSystem, type Cyl, type Wheel } from "../au-circuit.ts";
import { boardOf, complaintFor, discard, hint as hintText, narrow, placesLeft, randomFault, shortPath, shows, stepItems, stepText, suspectsFor, SWAP_NAME, type AuReading, type AuTest } from "../au-diagnosis.ts";
import { AU_CODES, auData, auDelivers, auErase, auFaultInfo, auMeasure, auObserve, auPointName, auRepair, auSettle, auSwap, compression, cures, fuelPressure, leaks, newAu, wheelWave, type AuChannel, type AuCode, type AuFault, type AuFix, type AuState, type Pair, type Swap } from "../au.ts";
import { boards } from "../board-layout.ts";
import { costNote, invoice, type Item } from "../costs.ts";
import { bestStore, EMPTY_PRACTICE, parseBest, practiceStore } from "../practice-store.ts";
import { BikeSwitch } from "./bike-switch.tsx";
import { Board, type BoardStatus, type Color, type Selection } from "./board.tsx";
import { DashPanel } from "./car-dash.tsx";
import { EngineTests } from "./engine-tests.tsx";
import { nearestPoint, pointPositions, type Pt } from "./geometry.ts";
import { HintPanel, PracticeNumbers, ReportPanel, type Report } from "./guide-panels.tsx";
import { Toolbar, displayFor, type Tool } from "./meter.tsx";
import { DeliveryPanel, InvoicePanel, LogPanel, SelectionPanel } from "./panels.tsx";
import { nextProbe, PinPad, type PinButton } from "./probe-picker.tsx";
import { Scanner, type ScanChannel, type Screen } from "./scanner.tsx";
import { WheelScope } from "./wheel-scope.tsx";

type Probes = Record<Color, string | null>;
type Section = AuSystem | "escaner" | "osciloscopio" | "motor";
type Work = { id: string; fault: AuFault; complaint: string; board: AuSystem };
type Entry = { kind: "reading"; text: string; reading: AuReading } | { kind: "change"; text: string; needed: boolean; fix: AuFix };
type Confirm = null | "giveup" | "new" | "guided" | "free";
type Drag = { color: Color; x: number; y: number; snap: string | null };

const SECTIONS: { id: Section; label: string }[] = [
  { id: "escaner", label: "Escáner" },
  { id: "au-acelerador", label: "Acelerador" },
  { id: "au-abs", label: "ABS" },
  { id: "osciloscopio", label: "Osciloscopio de ruedas" },
  { id: "au-direccion", label: "Dirección" },
  { id: "au-encendido", label: "Inyectores y bobinas" },
  { id: "au-sensores", label: "Sensores del motor" },
  { id: "motor", label: "Pruebas del motor" },
];
const HOME: Record<AuSystem, AuPartId> = { "au-acelerador": "auCentral", "au-abs": "auAbs", "au-direccion": "auEps", "au-encendido": "auCentral", "au-sensores": "auCentral" };
const GROUPS = [
  { id: "sistemas", label: "Acelerador, ABS y dirección" },
  { id: "motor", label: "Motor de cuatro cilindros" },
] as const;
const UNIT = { motor: "Motor", abs: "ABS", eps: "Dirección" } as const;
const TOOLS: Tool[] = ["V", "Ω"];
const NO_PROBES: Probes = { red: null, black: null };
const KEY_NOTE = "Conviene cortar la llave antes de desconectar: la central guarda un código por lo que falta.";
const practiceNumbers = practiceStore("motorvivo:au-practice");
const bests = bestStore("motorvivo:au-best");
const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
const control = (active: boolean) => `h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${active ? on : "bg-white text-slate-900"}`;
const REST = { headlight: "baja", clutch: false, flash: true, turn: "centro", brakeFront: false, brakeRear: false, horn: false } as const;
const DARK: Omit<BoardStatus, "fi" | "spark"> = { relay: false, lamp: false, motor: "quieto", stop: "apagada", turns: { giroDI: "apagada", giroDD: "apagada", giroTI: "apagada", giroTD: "apagada" }, turnLamp: "apagada", horn: "callada", high: "apagada", lowBeam: "apagada", tail: "apagada", dash: "apagada", highLamp: "apagada" };

const CHANNELS: (Omit<ScanChannel, "value" | "id"> & { id: AuChannel })[] = [
  { id: "rpm", label: "Régimen", unit: "rpm", digits: 0, min: 0, max: 7000 },
  { id: "speed", label: "Velocidad", unit: "km/h", digits: 0, min: 0, max: 80 },
  { id: "trim", label: "Corrección de mezcla", unit: "", digits: 2, min: 0.5, max: 1.5 },
  { id: "ect", label: "Temperatura del motor", unit: "°C", digits: 0, min: -40, max: 180 },
  { id: "iat", label: "Temperatura del aire", unit: "°C", digits: 0, min: -40, max: 180 },
  { id: "maf", label: "Medidor de aire", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "map", label: "Presión de admisión", unit: "kPa", digits: 0, min: 0, max: 170 },
  { id: "appA", label: "Pedal, señal A", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "appB", label: "Pedal, señal B", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "tpA", label: "Mariposa, señal A", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "tpB", label: "Mariposa, señal B", unit: "V", digits: 2, min: 0, max: 5 },
  ...CYLS.map((n) => ({ id: `mis${n}` as const, label: `Fallos, cilindro ${n}`, unit: "por minuto", digits: 0, min: 0, max: 60 })),
  ...WHEELS.map((w) => ({ id: `v${w}` as const, label: `Rueda ${WHEEL_NAME[w]}`, unit: "km/h", digits: 0, min: 0, max: 80 })),
  { id: "main", label: "Volante, señal principal", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "sub", label: "Volante, señal secundaria", unit: "V", digits: 2, min: 0, max: 5 },
];

const LESSON: Record<AuSystem, string> = { "au-acelerador": "acelerador-electronico", "au-abs": "abs-ruedas", "au-direccion": "direccion-electrica", "au-encendido": "cuatro-cilindros", "au-sensores": "mezcla-sensores" };
const isBoard = (s: Section): s is AuSystem => s.startsWith("au-");
const codeList = (list: AuCode[]) => list.map((c) => c.code).join(", ") || "ninguno";

function conditions(s: AuState) {
  const list = [s.key ? (s.running ? (s.driving ? "andando a 40 km/h" : s.pedal > 0 ? "en marcha, acelerando" : "en ralentí") : s.pedal > 0 ? "con llave, pisando el pedal" : "con llave") : "sin llave", s.steer !== 0 && `volante a la ${s.steer > 0 ? "derecha" : "izquierda"}`, s.unplugged.length > 0 && `desconectado: ${s.unplugged.map((id) => auParts[id as AuPartId].name).join(", ")}`, s.swaps.length > 0 && s.swaps.map((x) => `${SWAP_NAME[x.split(":")[0] as Swap].toLowerCase()} ${x.startsWith("inyector") ? "cruzados" : "cruzadas"}`).join(", ")];
  return list.filter(Boolean).join(", ");
}

function buildReport(fault: AuFault, timeline: Entry[]): Report {
  let left = suspectsFor(fault);
  const total = placesLeft(left);
  const lines = timeline.map((t) => {
    const before = placesLeft(left);
    if (t.kind === "change") {
      left = discard(left, [t.fix]);
      return `${t.text}: ${t.needed ? "era la falla" : "no era necesario"}`;
    }
    left = narrow(left, fault, t.reading);
    const after = placesLeft(left);
    return before > after ? `${t.text}: descartó ${before - after}, ${after === 1 ? "quedaba 1" : `quedaban ${after}`}` : `${t.text}: no descartó nada`;
  });
  const steps = shortPath(fault);
  const path = steps.length ? steps.map((s) => `${stepText(s)} → ${placesLeft(s.next) === 1 ? "queda 1" : `quedan ${placesLeft(s.next)}`}`) : ["La queja ya alcanzaba: solo una falla se comporta así."];
  const { fix } = auFaultInfo(fault);
  const repair: Item = "part" in fix ? { kind: "pieza", part: fix.part } : { kind: "cable" };
  return { total, lines, path, cost: invoice([...stepItems(steps), repair]).total, lesson: lessonLink(LESSON[boardOf(fault)]) };
}

export function SysSimulator() {
  const progress = useProgress();
  const reduced = useReducedMotion();
  const [free, setFree] = useState(false);
  const [work, setWork] = useState<Work | null>(auCases[0]);
  const current: Work = work ?? auCases[0];
  const caseId = work?.id;
  const [car, setCar] = useState<AuState>(() => newAu(auCases[0].fault));
  const [section, setSection] = useState<Section>("escaner");
  const [selection, setSelection] = useState<Selection>(null);
  const [tool, setTool] = useState<Tool>("V");
  const [probes, setProbes] = useState<Probes>(NO_PROBES);
  const [active, setActive] = useState<Color>("red");
  const [hover, setHover] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [plugged, setPlugged] = useState(false);
  const [screen, setScreen] = useState<Screen>("inicio");
  const [wheel, setWheel] = useState<Wheel>("DI");
  const [results, setResults] = useState<Partial<Record<Cyl, number>>>({});
  const [gauge, setGauge] = useState(false);
  const [smoke, setSmoke] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [changes, setChanges] = useState<boolean[]>([]);
  const [placements, setPlacements] = useState<string[]>([]);
  const [delivery, setDelivery] = useState<"idle" | "refused" | "done">("idle");
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [hintLevel, setHintLevel] = useState(-1);
  const [hintHistory, setHintHistory] = useState<string[]>([]);
  const [hintBusy, setHintBusy] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [tick, setTick] = useState(false);
  const timeline = useRef<Entry[]>([]);
  const readKeys = useRef(new Set<string>());
  const repaired = useRef<AuFix[]>([]);
  const practice = useSyncExternalStore(practiceNumbers.subscribe, practiceNumbers.read, () => EMPTY_PRACTICE);
  const bestRaw = useSyncExternalStore(bests.subscribe, bests.read, () => "{}");
  const best = useMemo(() => parseBest(bestRaw), [bestRaw]);

  const seen = useMemo(() => auObserve(car), [car]);
  const board = isBoard(section) ? section : null;
  const layout = boards[board ?? "au-acelerador"];
  const pos = useMemo(() => pointPositions(car.unplugged, layout), [car.unplugged, layout]);
  const mode = tool === "Ω" ? "Ω" : "V";
  const reading = probes.red && probes.black ? auMeasure(car, mode, probes.red, probes.black) : null;
  const shown = displayFor(reading, mode);
  const bill = useMemo(() => invoice(items), [items]);
  const wave = useMemo(() => wheelWave(car, wheel), [car, wheel]);
  const data = useMemo(() => (plugged && section === "escaner" && screen === "datos" ? auData(car) : null), [plugged, section, screen, car]);

  /* Con fallos de encendido la luz del motor parpadea. */
  useEffect(() => {
    if (!seen.blinking || reduced) return;
    const id = window.setInterval(() => setTick((t) => !t), 500);
    return () => window.clearInterval(id);
  }, [seen.blinking, reduced]);

  /* Guarda una prueba para las pistas y el informe, sin repetir la misma en las mismas condiciones. */
  const record = (state: AuState, test: AuTest, text: string) => {
    if (!state.fault) return;
    const key = JSON.stringify([test, { ...state, fault: null, stored: null }, repaired.current.length]);
    if (readKeys.current.has(key)) return;
    readKeys.current.add(key);
    timeline.current.push({ kind: "reading", text, reading: { test, car: state, repaired: [...repaired.current] } });
    setHintLevel(-1);
  };
  const recordProbes = (state: AuState, t: Tool = tool, at: Probes = probes) => {
    if (!at.red || !at.black || (t === "V") !== state.key) return;
    const kind = t === "V" ? "V" : "Ω";
    record(state, { kind: "medir", tool: kind, red: at.red, black: at.black }, `${kind === "V" ? "Tensión" : "Resistencia"} entre ${auPointName(at.red)} y ${auPointName(at.black)}, ${conditions(state)}: ${displayFor(auMeasure(state, kind, at.red, at.black), kind).main}`);
  };
  /* Los códigos guardados al recibirlo valen como una prueba de manejo. */
  const recordScan = (state: AuState, at: Screen) => {
    if (!state.key) return;
    if (at === "codigos") {
      const fresh = state.fault ? newAu(state.fault).stored : [];
      const untouched = !state.unplugged.length && !state.swaps.length && fresh.every((c) => state.stored.some((x) => x.code === c.code && x.unit === c.unit));
      const as = untouched ? { ...state, running: true, driving: true, pedal: 0, steer: 0 as const } : state;
      record(as, { kind: "codigos" }, `Escáner, códigos presentes: ${codeList(auObserve(state).codes)}; guardados: ${codeList(state.stored)}`);
    }
    if (at === "datos") {
      const d = auData(state);
      record(state, { kind: "datos" }, `Escáner, datos en vivo, ${conditions(state)}: corrección ${d.trim!.toLocaleString("es-AR", { maximumFractionDigits: 2 })}, motor a ${Math.round(d.ect!)} °C`);
    }
  };
  const recordCylinders = (state: AuState) => {
    if (!state.running || !auObserve(state).missing.length) return;
    record(state, { kind: "cilindros" }, `Motor, ${conditions(state)}: ${shows({ kind: "cilindros" }, auObserve(state).missing.join())}`);
  };
  const recordScope = (state: AuState, w: Wheel) => {
    if (!state.key) return;
    const v = wheelWave(state, w);
    record(state, { kind: "osc", wheel: w }, `Osciloscopio, rueda ${WHEEL_NAME[w]}, ${conditions(state)}: ${v.low < 0.3 ? "sin señal" : !v.moving ? "rueda quieta" : v.gap ? "faltan pulsos" : "pulsos parejos"}`);
  };

  const update = (next: AuState) => {
    const settled = auSettle(next);
    setCar(settled);
    setNotice(next.running && !settled.running ? "El motor gira, pero no arranca." : null);
    setDelivery("idle");
    recordProbes(settled);
    if (section === "escaner" && plugged) recordScan(settled, screen);
    if (section === "motor") recordCylinders(settled);
    if (section === "osciloscopio") recordScope(settled, wheel);
    if (gauge && settled.key) record(settled, { kind: "presion" }, `Presión de nafta: ${fuelPressure(settled)} kPa`);
  };

  const reset = (next: Work | null) => {
    setWork(next);
    setCar(newAu((next ?? auCases[0]).fault));
    timeline.current = [];
    readKeys.current = new Set();
    repaired.current = [];
    setSection("escaner");
    setSelection(null);
    setProbes(NO_PROBES);
    setActive("red");
    setHover(null);
    setDrag(null);
    setPlugged(false);
    setScreen("inicio");
    setResults({});
    setGauge(false);
    setSmoke(null);
    setNotice(null);
    setFeedback(null);
    setLog([]);
    setItems([]);
    setChanges([]);
    setPlacements([]);
    setDelivery("idle");
    setConfirm(null);
    setGaveUp(false);
    setHintLevel(-1);
    setHintHistory([]);
    setReport(null);
  };
  const busy = work !== null && log.length > 0 && delivery !== "done" && !gaveUp;
  const deal = () => {
    const fault = randomFault(free ? (work?.fault ?? null) : null);
    reset({ id: "libre", fault, complaint: complaintFor(fault), board: boardOf(fault) });
  };
  const switchMode = (toFree: boolean) => {
    setFree(toFree);
    reset(toFree ? null : auCases[0]);
  };
  const finish = () => {
    window.setTimeout(() => setReport(buildReport(current.fault, timeline.current)), 0);
  };
  const confirmed = () => {
    setConfirm(null);
    if (confirm === "new") deal();
    else if (confirm === "guided" || confirm === "free") switchMode(confirm === "free");
    else {
      setGaveUp(true);
      if (free) practiceNumbers.write({ ...practice, gaveUp: practice.gaveUp + 1 });
      finish();
    }
  };
  const askHint = () => {
    const level = hintLevel >= 2 ? 0 : hintLevel + 1;
    setHintBusy(true);
    window.setTimeout(() => {
      let left = suspectsFor(current.fault);
      for (const t of timeline.current) left = t.kind === "reading" ? narrow(left, current.fault, t.reading) : discard(left, [t.fix]);
      const text = hintText(level, left.length ? left : [current.fault], current.fault);
      setHintLevel(level);
      setHintHistory((h) => [...h, text]);
      setItems((i) => [...i, { kind: "pista", level }]);
      setLog((l) => [...l, "Pedí una pista"]);
      setHintBusy(false);
    }, 0);
  };

  const put = (color: Color, point: string) => {
    const next = { ...probes, [color]: point };
    setProbes(next);
    setActive(nextProbe(color, probes));
    if (!next.red || !next.black) return;
    recordProbes(car, tool, next);
    const key = `${next.red}|${next.black}`;
    if (!placements.includes(key)) {
      setPlacements((p) => [...p, key]);
      setItems((i) => [...i, { kind: "medir" }]);
    }
    setLog((l) => [...l, `Medí entre ${auPointName(next.red!)} y ${auPointName(next.black!)}: ${displayFor(auMeasure(car, mode, next.red!, next.black!), mode).main}`]);
  };
  const unplug = (id: string) => {
    setFeedback(car.key ? KEY_NOTE : null);
    setLog((l) => [...l, `Desconecté: ${auParts[id as AuPartId].name}`]);
    setItems((i) => [...i, { kind: "desconectar" }]);
    update({ ...car, unplugged: [...car.unplugged, id] });
  };
  const plug = (id: string) => {
    setFeedback(null);
    update({ ...car, unplugged: car.unplugged.filter((x) => x !== id) });
  };
  const change = (fix: AuFix, item: Item, text: string, note: string) => {
    const r = auRepair(car, fix);
    /* Si estaba cruzada, la que se cambia es la que hoy está en ese lugar. */
    const real = r.needed && car.fault && !cures(car.fault, fix) ? auFaultInfo(car.fault).fix : fix;
    repaired.current = [...repaired.current, real];
    timeline.current.push({ kind: "change", text, needed: r.needed, fix: real });
    setHintLevel(-1);
    setSmoke(null);
    setItems((i) => [...i, item]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, text]);
    setFeedback([note, car.key && KEY_NOTE].filter(Boolean).join(" "));
    update(r.state);
  };
  const replace = (part: string) => {
    const id = part as AuPartId;
    change({ part: id }, { kind: "pieza", part: id }, auParts[id].done ?? `Cambié por uno nuevo: ${auParts[id].name}`, id === "auCentral" ? "Pieza cambiada. Era la más cara: conviene descartar antes cables y sensores." : id === "auCaja" ? "Fusibles revisados: se cambió lo que estaba cortado." : "Listo.");
  };
  const repair = (wire: string) => change({ wire }, { kind: "cable" }, `Reparé el cable: ${auWires.find((w) => w.id === wire)?.name}`, "Cable reparado.");

  const swap = (what: Swap, pair: Pair) => {
    if (car.running) {
      setNotice("Apagá el motor antes de cruzar piezas.");
      return;
    }
    setItems((i) => [...i, { kind: "cruce", what }]);
    setLog((l) => [...l, `Crucé ${SWAP_NAME[what].toLowerCase()} ${pair[0]} y ${pair[1]}`]);
    update(auSwap(car, what, pair));
  };
  const testCompression = (n: Cyl) => {
    if (car.running) {
      setNotice("Apagá el motor: hay que sacar las bujías.");
      return;
    }
    const value = compression(car, n);
    setNotice(null);
    setResults((r) => ({ ...r, [n]: value }));
    setItems((i) => [...i, { kind: "compresion" }]);
    setLog((l) => [...l, `Compresión, cilindro ${n}: ${value} kPa`]);
    record(car, { kind: "compresion", cyl: n }, `Compresión, cilindro ${n}: ${value} kPa`);
  };
  const toggleGauge = () => {
    if (car.key) {
      setNotice("Cortá la llave y descargá la presión antes de tocar la línea de nafta.");
      return;
    }
    setNotice(null);
    if (!gauge && !items.some((i) => i.kind === "manometro")) setItems((i) => [...i, { kind: "manometro" }]);
    setLog((l) => [...l, gauge ? "Saqué el manómetro" : "Conecté el manómetro de nafta"]);
    setGauge(!gauge);
  };
  const testSmoke = () => {
    const text = leaks(car) ? "Sale humo por una manguera de vacío." : "No sale humo por ningún lado.";
    setSmoke(text);
    setItems((i) => [...i, { kind: "humo" }]);
    setLog((l) => [...l, `Prueba de humo: ${text}`]);
    record(car, { kind: "humo" }, `Prueba de humo: ${text.toLowerCase().replace(/\.$/, "")}`);
  };
  const togglePlug = () => {
    if (!plugged && !items.some((i) => i.kind === "escaner")) setItems((i) => [...i, { kind: "escaner" }]);
    setLog((l) => [...l, plugged ? "Desenchufé el escáner" : "Enchufé el escáner"]);
    setScreen("inicio");
    setPlugged(!plugged);
  };
  const eraseCodes = () => {
    if (car.running) return "Apagá el motor y dejá la llave en ON para borrar.";
    const next = auErase(car);
    setCar(next);
    setDelivery("idle");
    setLog((l) => [...l, "Borré los códigos con el escáner"]);
    return next.stored.length ? "Se borró, pero hay códigos que volvieron enseguida: la falla sigue presente." : null;
  };
  const openSection = (next: Section) => {
    setSection(next);
    if (isBoard(next)) setSelection({ kind: "part", id: HOME[next] });
    if (next === "escaner" && plugged) recordScan(car, screen);
    if (next === "motor") recordCylinders(car);
    if (next === "osciloscopio") {
      if (!placements.includes("osc")) {
        setPlacements((p) => [...p, "osc"]);
        setItems((i) => [...i, { kind: "medir" }]);
      }
      recordScope(car, wheel);
    }
  };

  const refusal = delivery === "refused" ? auDelivers(car).reason : null;
  const deliver = () => {
    if (!auDelivers(car).ok) {
      setDelivery("refused");
      return;
    }
    setDelivery("done");
    if (gaveUp) return;
    finish();
    if (free) {
      practiceNumbers.write({ ...practice, solved: practice.solved + 1, credits: practice.credits + bill.total, unnecessary: practice.unnecessary + changes.filter((needed) => !needed).length });
      return;
    }
    saveLessonProgress(`au-${current.id}`, { workshop: true });
    if (best[current.id] === undefined || bill.total < best[current.id]) bests.write({ ...best, [current.id]: bill.total });
  };

  const tipAt = (color: Color): Pt | null => (drag?.color === color ? { x: drag.x, y: drag.y } : probes[color] ? (pos[probes[color]!] ?? null) : null);
  const status: BoardStatus = { ...DARK, spark: car.running, fi: { mil: false, pump: false, injecting: car.running, jumper: false, tilted: false } };
  const boardProps = {
    system: board ?? undefined,
    bike: { ...REST, unplugged: car.unplugged, key: car.key, start: false, blown: [] },
    status,
    pos,
    probes,
    tips: { red: tipAt("red"), black: tipAt("black") },
    selection,
    hover,
    onHover: setHover,
    onPin: (point: string) => put(active, point),
    onSelectPart: (id: string) => setSelection({ kind: "part", id: id as AuPartId }),
    onSelectWire: (id: string) => setSelection({ kind: "wire", id }),
    onDragStart: (color: Color, x: number, y: number) => setDrag({ color, x, y, snap: nearestPoint(pos, x, y) }),
    onDragMove: (x: number, y: number) => setDrag((d) => (d ? { ...d, x, y, snap: nearestPoint(pos, x, y) } : d)),
    onDragEnd: () => {
      if (drag?.snap && drag.snap !== probes[drag.color]) put(drag.color, drag.snap);
      setDrag(null);
    },
  };
  const part = selection?.kind === "part" ? (selection.id as AuPartId) : null;
  const box = part ? layout.boxes[part] : undefined;
  const pinsOf = (id: AuPartId, side: "" | "~"): PinButton[] => Object.keys(box!.pins).map((pin) => ({ point: `${id}.${pin}${side}`, name: `Pin ${auPinLabel(pin)}`, detail: auPinUse[id]?.[pin] ?? auParts[id].pins[pin] }));
  const connector = part && auConnectors.some((c) => c.id === part);
  const loose = part !== null && car.unplugged.includes(part);

  const withText = (list: AuCode[]) => list.map((c) => ({ code: c.code, text: AU_CODES[c.code], from: UNIT[c.unit] }));
  const readout = hover ? auPointName(hover) : (shown.hint ?? (probes.red && probes.black ? `${auPointName(probes.red)}  →  ${auPointName(probes.black)}` : probes.red ? `Roja: ${auPointName(probes.red)}` : probes.black ? `Negra: ${auPointName(probes.black)}` : "Elegí un tablero y tocá un pin para poner la punta elegida."));
  const lit = [seen.lamps.motor && "motor", seen.lamps.abs && "ABS", seen.lamps.eps && "dirección"].filter(Boolean).join(", ");
  const facts: [string, string][] = !car.key
    ? []
    : [
        ["Motor", !car.running ? "Apagado" : `${seen.rpm.toLocaleString("es-AR")} rpm${seen.rough ? ", tiembla" : ""}`],
        ["Acelerador", seen.emergency ? "Casi no responde" : "Responde"],
        ...(car.running ? ([["Mezcla", seen.lean ? "Le falta reacción" : seen.rich ? "Gasta de más, olor a nafta" : "Normal"], ["Dirección", seen.assist ? "Liviana" : "Dura"]] as [string, string][]) : []),
        ["ABS", seen.abs ? "Disponible" : "Fuera de servicio: frena sin ABS"],
      ];

  return (
    <div className="space-y-4 xl:-mx-16">
      <header className="space-y-3">
        <BikeSwitch current="sistemas" />
        <h1 className="text-3xl font-bold tracking-tight">Simulador de sistemas del auto</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">Acelerador electrónico, ABS, dirección eléctrica y un motor de cuatro cilindros. Leé el código, medí y encontrá qué falla antes de cambiar piezas caras.</p>
        <details className="max-w-3xl text-sm leading-relaxed text-slate-800">
          <summary className="cursor-pointer font-semibold">Cómo piensa cada sistema</summary>
          <p className="mt-2">
            <strong className="font-semibold">Acelerador:</strong> el pedal no tira de un cable. Manda dos señales, y la central mueve la mariposa con un motor. Si las dos señales no coinciden, no confía en ninguna y casi no acelera.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">ABS:</strong> cada rueda tiene un sensor que cuenta los polos de una corona magnética, metida en el rulemán.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">Dirección:</strong> un sensor mide cuánta fuerza hacés y un motor ayuda. Sus dos señales van en espejo: sumadas dan siempre 5 V.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">Motor:</strong> la central corrige la mezcla sola. Cerca de 1,00 está bien; más de 1,25 quiere decir que agrega mucha nafta porque falta, y menos de 0,80, que quita porque sobra.
          </p>
        </details>
      </header>

      <section aria-labelledby="casos" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="casos" className="sr-only">
          Casos
        </h2>
        <div role="tablist" aria-label="Modo de práctica" className="flex flex-wrap gap-2">
          {[false, true].map((value) => (
            <Button key={String(value)} role="tab" aria-selected={free === value} variant={free === value ? "default" : "outline"} onClick={() => (value === free ? undefined : busy ? setConfirm(value ? "free" : "guided") : switchMode(value))} className="h-10">
              {value ? "Práctica libre" : "Casos guiados"}
            </Button>
          ))}
        </div>
        {free ? (
          <div className="space-y-3">
            <Button onClick={() => (busy ? setConfirm("new") : deal())} className="h-10">
              Nuevo auto
            </Button>
            <PracticeNumbers practice={practice} noun="Autos entregados" />
            {!work && <p className="text-base leading-relaxed text-slate-700">Tocá “Nuevo auto” para recibir uno con una falla al azar.</p>}
          </div>
        ) : (
          GROUPS.map((g) => (
            <div key={g.id} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-700">{g.label}</h3>
              <div className="flex flex-wrap gap-2">
                {auCases
                  .filter((c) => c.group === g.id)
                  .map((c) => (
                    <Button key={c.id} variant={c.id === caseId ? "default" : "outline"} aria-pressed={c.id === caseId} onClick={() => reset(c)} className="h-auto min-h-10 py-2">
                      Caso {c.id}
                      {progress[`au-${c.id}`]?.workshop && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">Resuelto</span>}
                      {best[c.id] !== undefined && <span className="ml-2 text-xs font-semibold">Mejor: {best[c.id]} créditos</span>}
                    </Button>
                  ))}
              </div>
            </div>
          ))
        )}
        {confirm && (
          <div role="group" aria-label="Confirmar" className="flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 p-3">
            <p className="text-sm font-semibold text-amber-950">{confirm === "giveup" ? "¿Rendirse y ver la falla?" : "¿Dejar este auto sin terminar?"}</p>
            <Button onClick={confirmed} className="h-9">
              Sí
            </Button>
            <Button variant="outline" onClick={() => setConfirm(null)} className="h-9 bg-white">
              No
            </Button>
          </div>
        )}
        {work && (
          <div className="rounded-lg bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">Orden de trabajo</p>
            <p className="mt-1 text-base leading-relaxed text-amber-950">{current.complaint}</p>
          </div>
        )}
        {work && !free && <BeforeYouStart sim="sistemas" id={current.id} />}
        {work && gaveUp && (
          <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
            La falla era: {auFaultInfo(current.fault).explanation}
          </p>
        )}
        {work && !gaveUp && !confirm && delivery !== "done" && (
          <Button variant="outline" onClick={() => setConfirm("giveup")} className="h-10">
            Rendirse y ver la falla
          </Button>
        )}
      </section>

      {work && (
        <>
          <div className="z-30 space-y-2 bg-slate-50 py-1 md:sticky md:top-0">
            <Toolbar
              tools={TOOLS}
              peak={null}
              mode={tool}
              onMode={(t) => {
                setTool(t);
                recordProbes(car, t);
              }}
              armed={active}
              onArm={setActive}
              onRetire={() => {
                setProbes(NO_PROBES);
                setActive("red");
              }}
              reading={reading}
              lamp={null}
              readout={readout}
              probesSet={Boolean(probes.red || probes.black)}
            />
            <section aria-label="El auto" className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 md:flex md:items-center">
              <Button variant="outline" aria-pressed={car.key} onClick={() => update({ ...car, key: !car.key, running: false, driving: false })} className={control(car.key)}>
                Llave: {car.key ? "ON" : "OFF"}
              </Button>
              <Button variant="outline" aria-pressed={car.running} disabled={!car.key} onClick={() => update({ ...car, running: !car.running, driving: false })} className={control(car.running)}>
                {car.running ? "Apagar el motor" : "Arrancar el motor"}
              </Button>
              <label className="col-span-2 flex flex-[1.6] items-center gap-2 px-2 py-1 text-sm font-semibold">
                Pedal
                <input type="range" min={0} max={100} step={10} value={Math.round(car.pedal * 100)} aria-label="Pedal del acelerador" onChange={(e) => update({ ...car, pedal: Number(e.target.value) / 100 })} className="min-w-0 flex-1 accent-slate-900" />
                <span className="w-11 text-right tabular-nums">{Math.round(car.pedal * 100)} %</span>
              </label>
              <Button variant="outline" aria-pressed={car.driving} disabled={!car.running} onClick={() => update({ ...car, driving: !car.driving })} className={control(car.driving)}>
                {car.driving ? "Andando a 40 km/h" : "Salir a andar"}
              </Button>
              <Button variant="outline" aria-pressed={car.steer !== 0} onClick={() => update({ ...car, steer: car.steer === 0 ? 1 : car.steer === 1 ? -1 : 0 })} className={control(car.steer !== 0)}>
                Volante: {car.steer === 0 ? "derecho" : car.steer > 0 ? "a la derecha" : "a la izquierda"}
              </Button>
            </section>
          </div>
          {notice && (
            <p role="alert" className="rounded-lg bg-white p-3 text-sm font-semibold ring-1 ring-slate-300">
              {notice}
            </p>
          )}

          <DashPanel
            on={car.key}
            title={!car.key ? "Tablero apagado" : lit ? `Luces prendidas: ${lit}` : "Tablero sin luces de aviso"}
            lamps={[
              { id: "motor", name: "motor", short: "MOTOR", lit: seen.lamps.motor && !(seen.blinking && tick && !reduced) },
              { id: "abs", name: "ABS", short: "ABS", lit: seen.lamps.abs },
              { id: "eps", name: "dirección", short: "EPS", lit: seen.lamps.eps },
            ]}
            status={!car.key ? "Poné la llave en ON." : `${lit ? `Luces prendidas: ${lit}.` : "Sin luces de aviso."}${seen.blinking ? " La del motor parpadea." : ""}`}
            facts={facts}
            rpmTurn={-120 + (240 * seen.rpm) / 8000}
            kmhTurn={-120 + (car.driving ? 48 : 0)}
          />

          <div role="tablist" aria-label="Herramienta" className="flex flex-wrap gap-2">
            {SECTIONS.map((s) => (
              <Button key={s.id} role="tab" aria-selected={section === s.id} variant={section === s.id ? "default" : "outline"} onClick={() => openSection(s.id)} className="h-10">
                {s.label}
              </Button>
            ))}
          </div>

          {board && (
            <section aria-label="Tablero eléctrico" className="space-y-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              {part && box && Object.keys(box.pins).length > 0 ? (
                <PinPad
                  title={auParts[part].name}
                  probes={probes}
                  active={active}
                  onPick={setActive}
                  onPin={(point) => put(active, point)}
                  action={
                    connector && (
                      <Button variant="outline" onClick={() => (loose ? plug(part) : unplug(part))} className="h-9 bg-white">
                        {loose ? "Conectar" : "Desconectar"}
                      </Button>
                    )
                  }
                  sides={loose ? [{ label: "Lado del cableado", pins: pinsOf(part, "~") }, { label: "Lado de la pieza", pins: pinsOf(part, "") }] : [{ pins: pinsOf(part, "~") }]}
                />
              ) : (
                <p className="rounded-lg bg-slate-100 p-3 text-sm">Tocá una pieza del tablero para ver sus pines acá. Lo elegido se cambia o se repara más abajo.</p>
              )}
              <div className="overflow-x-auto">
                <Board {...boardProps} />
              </div>
            </section>
          )}
          {section === "escaner" && (
            <Scanner
              plugged={plugged}
              on
              link={car.key}
              screen={screen}
              onPlug={togglePlug}
              onScreen={(next) => {
                setScreen(next);
                recordScan(car, next);
              }}
              onErase={eraseCodes}
              onTest={() => ""}
              help="El código dice qué circuito mirar, no qué pieza cambiar. Los datos en vivo muestran lo que cree cada central."
              silent="Ningún módulo contesta. Poné la llave en ON."
              vehicle={{
                name: "Auto 1.5, cuatro cilindros",
                protocol: "CAN y línea K",
                info: [
                  ["Vehículo", "Auto 1.5, cuatro cilindros"],
                  ["Inyección", "Un inyector y una bobina por cilindro"],
                  ["Acelerador", "Electrónico, sin cable"],
                  ["Frenos", "Con ABS"],
                  ["Dirección", "Eléctrica"],
                ],
                codes: { present: withText(seen.codes), stored: withText(car.stored) },
                channels: data ? CHANNELS.map((c) => ({ ...c, value: data[c.id] })) : [],
                tests: [],
              }}
            />
          )}
          {section === "osciloscopio" && (
            <WheelScope
              wheel={wheel}
              onWheel={(w) => {
                setWheel(w);
                recordScope(car, w);
              }}
              wave={wave}
              on={car.key}
            />
          )}
          {section === "motor" && <EngineTests car={car} missing={seen.missing} results={results} gauge={gauge} pressure={fuelPressure(car)} smoke={smoke} onSwap={swap} onCompression={testCompression} onGauge={toggleGauge} onSmoke={testSmoke} onReplace={replace} />}

          <div className="grid gap-6 md:grid-cols-2">
            <SelectionPanel bike={car} selection={selection} feedback={feedback} onUnplug={unplug} onPlug={plug} onReplace={replace} onRepairWire={repair} />
            <div className="space-y-6">
              <InvoicePanel bill={bill} note={costNote} />
              <HintPanel level={hintLevel} history={hintHistory} disabled={delivery === "done" || gaveUp || hintBusy} onAsk={askHint} />
              <DeliveryPanel
                state={delivery}
                vehicle="auto"
                reason={refusal}
                explanation={auFaultInfo(current.fault).explanation}
                measured={placements.length}
                changed={changes.length}
                unnecessary={changes.filter((needed) => !needed).length}
                total={bill.total}
                best={best[current.id]}
                free={free}
                onDeliver={deliver}
                onNext={() => (free ? deal() : reset(auCases[(auCases.findIndex((c) => c.id === caseId) + 1) % auCases.length]))}
                onRepeat={() => reset(current)}
              />
            </div>
          </div>
          {report && <ReportPanel report={report} />}
          <LogPanel entries={log} />
        </>
      )}
    </div>
  );
}
