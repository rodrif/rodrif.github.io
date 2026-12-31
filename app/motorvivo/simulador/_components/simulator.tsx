"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { saveLessonProgress, useProgress } from "../../_components/progress";
import { useReducedMotion } from "../../_components/use-reduced-motion";
import { applyFuses, delivers, engine, measure, newBike, observe, pointName, repairWire, replacePart, sparkTest, testLamp, waveform, type BikeState, type Glow, type Mode } from "../bike.ts";
import { cases } from "../cases.ts";
import { connectors, faultInfo, GROUND, HIGH_VOLTAGE, parts, wires, type FaultId, type Fix, type PartId, type System } from "../circuit.ts";
import Link from "next/link";
import { bestStep, discard, hint, lessonFor, lookAtFuses, narrow, placesLeft, shortPath, stepItem, stepOpens, stepText, suspectsFor, type Reading, type Tool as DiagTool } from "../diagnosis.ts";
import { randomCase, type PracticeScope } from "../random.ts";
import { boards } from "../board-layout.ts";
import { costNote, HINT_PRICES, invoice, repairItems, type EngineTest, type Item } from "../costs.ts";
import { canClose, canOpen, closeStep, COVERS, doJob, openStep, pathTo, REACH, RENEWS, STEPS, type CheckId, type OpenStep } from "../teardown.ts";
import { PieceBench, StepList, type PieceReading } from "./teardown-bench.tsx";
import { modelCredit, spots } from "../bike-view.ts";
import { Board, type Color, type Selection } from "./board.tsx";
import { nearestPoint, pointPositions, type Pt } from "./geometry.ts";
import { Toolbar, displayFor, type Tool } from "./meter.tsx";
import { Scope } from "./scope.tsx";
import { BikeSwitch } from "./bike-switch.tsx";
import { EngineView } from "./engine-view.tsx";
import { EngineBench, type EngineReading } from "./engine-bench.tsx";
import { CargaRow, CargaStatus, ControlRow, EncendidoRow, EncendidoStatus, DeliveryPanel, InvoicePanel, LightsRow, LightsStatus, LogPanel, SelectionPanel, StatusStrip } from "./panels.tsx";

const BikeScene = dynamic(() => import("./bike-scene.tsx"), { ssr: false, loading: () => <p className="flex h-full items-center justify-center text-sm text-slate-600">Cargando la moto…</p> });

type Case = (typeof cases)[number];
type Drag = { color: Color; x: number; y: number; snap: string | null };
type Probes = Record<Color, string | null>;
type View = "moto" | "circuito" | "motor" | "desarme";
type Timeline = { kind: "reading"; text: string; reading: Reading } | { kind: "change"; text: string; needed: boolean; fix: Fix };
type Report = { total: number; lines: string[]; path: string[]; cost: number; lesson: { href: string; title: string }; fault: FaultId };
const HINT_LABELS = ["Pedir una pista", "Qué medir", "Qué significa"];

/* Informe del recorrido: repasa las lecturas y cambios en orden, con el mismo razonamiento de diagnosis.ts. */
function buildReport(fault: FaultId, system: System, timeline: Timeline[]): Report {
  const total = placesLeft(suspectsFor(fault));
  let s = suspectsFor(fault);
  const lines: string[] = [];
  for (const t of timeline) {
    const before = placesLeft(s);
    if (t.kind === "reading") {
      s = narrow(s, fault, t.reading);
      const after = placesLeft(s);
      const cut = before - after;
      lines.push(cut > 0 ? `${t.text}: descartó ${cut}, ${after === 1 ? "quedaba 1" : `quedaban ${after}`}` : `${t.text}: no descartó nada`);
    } else {
      s = discard(s, [t.fix]);
      const cause = JSON.stringify(t.fix) === JSON.stringify(faultInfo(fault).fix);
      lines.push(`${t.text}: ${cause ? "era la falla" : t.needed ? "hacía falta, pero no era la causa" : "no era necesario"}`);
    }
  }
  const steps = shortPath(fault, system);
  const path = steps.length === 0 ? ["La queja ya alcanzaba: solo una falla se comporta así."] : steps.map((st) => `${stepText(st)} → ${placesLeft(st.next) === 1 ? "queda 1" : `quedan ${placesLeft(st.next)}`}`);
  const fix = faultInfo(fault).fix;
  const repair: Item = "part" in fix ? { kind: "pieza", part: fix.part } : { kind: "cable" };
  const opened = [...new Set([...steps.flatMap(stepOpens), ...pathTo("part" in fix ? (REACH[fix.part] ?? null) : null)])];
  const cost = invoice([...opened.map((step): Item => ({ kind: "desarme", step })), ...steps.flatMap((st) => { const it = stepItem(st); return it ? [it] : []; }), repair]).total;
  return { total, lines, path, cost, lesson: lessonFor(fault), fault };
}

/* En qué condiciones se tomó una lectura. */
function conditions(b: BikeState) {
  if (!b.key) return b.unplugged.length ? "sin llave, con algo desconectado" : "sin llave";
  const on = [
    b.running && `motor a ${b.rpm.toLocaleString("es-AR")} rpm`,
    b.running && `luz ${b.headlight}`,
    b.start && !b.running && "dando arranque",
    b.clutch && "embrague apretado",
    !b.neutral && "un cambio puesto",
    b.brakeFront && "freno delantero",
    b.brakeRear && "freno trasero",
    b.turn !== "centro" && `giro ${b.turn === "izquierda" ? "izquierdo" : "derecho"}`,
    b.horn && "bocina pulsada",
    b.unplugged.length > 0 && "algo desconectado",
  ].filter(Boolean);
  return on.length ? `con llave y ${on.join(", ")}` : "con llave";
}

const placesText = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);

function reportText(r: Report) {
  return [
    `Al recibirla había ${placesText(r.total)}.`,
    ...r.lines,
    "Un camino corto:",
    ...r.path,
    `Costo aproximado: ${r.cost} créditos`,
    `Para repasar: ${r.lesson.title}`,
  ].join("\n");
}
type ConfirmKind = null | "new" | "giveup" | "guided" | "free";

const KEY_NOTE = "Conviene cortar la llave antes de desconectar.";
const EMPTY_PROBES: Probes = { red: null, black: null };
const IDLE_HINT = "Pasá el cursor o usá Tab sobre un punto para ver su nombre.";
const ARMED_HINT: Record<Color, string> = { red: "Elegí el punto para la punta roja.", black: "Elegí el punto para la punta negra." };
const BEST_KEY = "motorvivo:sim-best";
const PRACTICE_KEY = "motorvivo:sim-practice";
type Practice = { solved: number; unnecessary: number; credits: number; gaveUp: number };
/* Evita mostrar "-0,00". */
const cleanZero = (v: number) => (Math.abs(v) < 0.005 ? 0 : v);
/* Lo que se oye o se ve en marcha: lo que el alumno observa, sin decir la causa. */
function soundFacts(bike: BikeState): string[] {
  const o = observe(bike);
  const facts: string[] = [];
  if (!bike.running && o.backfire) facts.push("Pega explosiones por el carburador");
  if (bike.running) {
    if (o.noise) facts.push("Se oye un tic-tic arriba del motor");
    if (o.smoke) facts.push("Echa humo azul por el escape");
    if (o.ping) facts.push("Cascabelea al acelerar");
    if (o.weak) facts.push("Le falta fuerza");
    if (facts.length === 0) facts.push("No se nota nada raro");
  }
  return facts;
}

const HV_NOTICE = "Ahí hay miles de voltios: no se mide con estas herramientas. Usá “Probar chispa”.";
const peakText = (v: number) => `${v.toLocaleString("es-AR", { minimumFractionDigits: v >= 10 ? 1 : 2, maximumFractionDigits: v >= 10 ? 1 : 2 })} V`;
const isHighVoltage = (point: string) => HIGH_VOLTAGE.includes(point.replace("~", ""));
const SPARK_TEXT = { "hay chispa": "Con una bujía buena: hay chispa", "no hay chispa": "Con una bujía buena: no hay chispa", "sin girar": "Da arranque mientras probás: el motor no gira." } as const;
const EMPTY_PRACTICE: Practice = { solved: 0, unnecessary: 0, credits: 0, gaveUp: 0 };
const PRACTICE_EVENT = "motorvivo:sim-practice-change";
let practiceRaw: string | null | undefined;
let practiceCache: Practice = EMPTY_PRACTICE;

function parsePractice(raw: string | null): Practice {
  if (!raw) return EMPTY_PRACTICE;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null || Array.isArray(data)) return EMPTY_PRACTICE;
    const num = (k: keyof Practice) => {
      const v = (data as Record<string, unknown>)[k];
      return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
    };
    return { solved: num("solved"), unnecessary: num("unnecessary"), credits: num("credits"), gaveUp: num("gaveUp") };
  } catch {
    return EMPTY_PRACTICE;
  }
}

function readPracticeSnapshot(): Practice {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PRACTICE_KEY);
  } catch {}
  if (raw !== practiceRaw) {
    practiceRaw = raw;
    practiceCache = parsePractice(raw);
  }
  return practiceCache;
}

function subscribePractice(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PRACTICE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PRACTICE_EVENT, onChange);
  };
}

function writePractice(next: Practice) {
  try {
    window.localStorage.setItem(PRACTICE_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(PRACTICE_EVENT));
}
const PART_IDS = Object.keys(spots) as PartId[];

const freshBike = (c: Case) => applyFuses(newBike(c.fault));
const connectorName = (id: string) => connectors.find((c) => c.id === id)?.name ?? id;

const BEST_EVENT = "motorvivo:sim-best-change";
const EMPTY_BEST: Record<string, number> = {};
let bestRaw: string | null | undefined;
let bestCache: Record<string, number> = EMPTY_BEST;

function parseBest(raw: string | null): Record<string, number> {
  if (!raw) return EMPTY_BEST;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null || Array.isArray(data)) return EMPTY_BEST;
    return Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === "number" && Number.isFinite(v)));
  } catch {
    return EMPTY_BEST;
  }
}

function readBestSnapshot(): Record<string, number> {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BEST_KEY);
  } catch {}
  if (raw !== bestRaw) {
    bestRaw = raw;
    bestCache = parseBest(raw);
  }
  return bestCache;
}

function subscribeBest(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(BEST_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(BEST_EVENT, onChange);
  };
}

function writeBest(next: Record<string, number>) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(BEST_EVENT));
}

export function Simulator() {
  const progress = useProgress();
  const reduced = useReducedMotion();
  const [caseId, setCaseId] = useState(cases[0].id);
  const [bench, setBench] = useState<Case | null>(cases[0]);
  const current = bench ?? cases[0];
  const [modeTab, setModeTab] = useState<"guided" | "free">("guided");
  const [scope, setScope] = useState<PracticeScope>("todo");
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const [lastFault, setLastFault] = useState<FaultId | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const practice = useSyncExternalStore(subscribePractice, readPracticeSnapshot, () => EMPTY_PRACTICE);
  const [bike, setBike] = useState<BikeState>(() => freshBike(cases[0]));
  const [probes, setProbes] = useState<Probes>(EMPTY_PROBES);
  const [armed, setArmed] = useState<Color | null>(null);
  const [tool, setTool] = useState<Tool>("V");
  const mode: Mode = tool === "Ω" ? "Ω" : tool === "V~" ? "V~" : "V";
  const peakTool = tool === "Pico" || tool === "Osc.";
  const [selection, setSelection] = useState<Selection>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [hoverPart, setHoverPart] = useState<PartId | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [readoutHint, setReadoutHint] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [changes, setChanges] = useState<boolean[]>([]);
  const [placements, setPlacements] = useState<string[]>([]);
  const [delivery, setDelivery] = useState<"idle" | "refused" | "done">("idle");
  const [drag, setDrag] = useState<Drag | null>(null);
  const [view, setView] = useState<View>("moto");
  const [engineResults, setEngineResults] = useState<Partial<Record<EngineTest, EngineReading>>>({});
  const [pieceResults, setPieceResults] = useState<Partial<Record<CheckId, PieceReading>>>({});
  const [system, setSystem] = useState<System>("arranque");
  const layout = boards[system];
  const [seeInside, setSeeInside] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const best = useSyncExternalStore(subscribeBest, readBestSnapshot, () => EMPTY_BEST);

  const pos = useMemo(() => pointPositions(bike.unplugged, layout), [bike.unplugged, layout]);
  const stable = useMemo(() => observe({ ...bike, flash: true }), [bike]);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; engine: OscillatorNode; engineGain: GainNode } | null>(null);
  const toggleSound = () => {
    const current = audioRef.current;
    if (soundOn) {
      current?.ctx.close();
      audioRef.current = null;
    } else if (!current) {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 420;
      gain.gain.value = 0;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      engineOsc.type = "sawtooth";
      engineGain.gain.value = 0;
      engineOsc.connect(engineGain).connect(ctx.destination);
      engineOsc.start();
      audioRef.current = { ctx, gain, engine: engineOsc, engineGain };
    }
    setSoundOn((v) => !v);
  };
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const level = !bike.horn ? 0 : stable.horn === "suena" ? 0.08 : stable.horn === "suena apenas" ? 0.012 : 0;
    audio.gain.gain.value = soundOn ? level : 0;
  }, [soundOn, bike.horn, stable.horn]);
  /* Un cilindro de 4 tiempos explota cada dos vueltas. */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.engine.frequency.value = bike.rpm / 120;
    audio.engineGain.gain.value = soundOn && bike.running ? 0.05 : 0;
  }, [soundOn, bike.running, bike.rpm]);
  useEffect(() => {
    return () => {
      audioRef.current?.ctx.close();
      audioRef.current = null;
    };
  }, []);
  const bikeRef = useRef(bike);
  const readingsRef = useRef<Reading[]>([]);
  const timelineRef = useRef<Timeline[]>([]);
  const readingKeysRef = useRef<Set<string>>(new Set());
  const repairedRef = useRef<Fix[]>([]);
  const startedRef = useRef(false);
  const fusesLookedRef = useRef(false);
  const fuseHintRef = useRef(false);
  const [hintLevel, setHintLevel] = useState(-1);
  const [hintHistory, setHintHistory] = useState<{ level: number; text: string }[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [fuseHintRound, setFuseHintRound] = useState(false);
  const [hintBusy, setHintBusy] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "no">("");
  useEffect(() => {
    bikeRef.current = bike;
  });
  /* El parpadeo solo alterna `flash`: no toca entrega, avisos, registro ni factura. */
  useEffect(() => {
    if (reduced || !bike.key || bike.turn === "centro") return;
    const id = window.setInterval(() => {
      const b = bikeRef.current;
      const next = applyFuses({ ...b, flash: !b.flash });
      if (next.blown.length > b.blown.length) setNotice("Se quemó un fusible.");
      bikeRef.current = next;
      setBike(next);
    }, stable.fastBlink ? 176 : 353);
    return () => window.clearInterval(id);
  }, [reduced, bike.key, bike.turn, stable.fastBlink]);
  const status = useMemo(() => observe(bike), [bike]);
  const reading = useMemo(() => (probes.red && probes.black ? measure(bike, mode, probes.red, probes.black) : null), [bike, mode, probes]);
  const lampState: Glow | null = useMemo(() => (tool === "Lámpara" && probes.red && probes.black ? testLamp(bike, probes.red, probes.black) : null), [bike, tool, probes]);
  const peakValue = useMemo(() => (peakTool && probes.red && probes.black ? cleanZero(waveform(bike, probes.red, probes.black).peak) : null), [peakTool, bike, probes]);
  const shown = displayFor(reading, mode);
  const bill = useMemo(() => invoice(items), [items]);
  const sceneStatus = useMemo(() => ({ ...status, running: bike.running, headlight: bike.headlight, key: bike.key, start: bike.start, clutch: bike.clutch, neutral: bike.neutral, blown: bike.blown, flash: bike.flash, turn: bike.turn, brakeFront: bike.brakeFront, brakeRear: bike.brakeRear }), [status, bike]);
  const selectedPart = selection?.kind === "part" ? selection.id : null;

  useEffect(() => {
    if (!selection || window.innerWidth >= 768) return;
    const el = document.getElementById("seleccion");
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selection]);

  const tipAt = (color: Color): Pt | null => {
    if (drag?.color === color) return { x: drag.x, y: drag.y };
    const point = probes[color];
    return point ? (pos[point] ?? null) : null;
  };
  const tips = { red: tipAt("red"), black: tipAt("black") };

  const solved = (id: string) => progress[`sim-${id}`]?.workshop === true;

  const resetAll = (c: Case) => {
    setGaveUp(false);
    setEngineResults({});
    setPieceResults({});
    readingsRef.current = [];
    timelineRef.current = [];
    readingKeysRef.current = new Set();
    repairedRef.current = [];
    startedRef.current = false;
    fusesLookedRef.current = false;
    fuseHintRef.current = false;
    setHintLevel(-1);
    setFuseHintRound(false);
    setHintHistory([]);
    setReport(null);
    setCopied("");
    setBike(freshBike(c));
    setProbes(EMPTY_PROBES);
    setArmed(null);
    setSelection(null);
    setHover(null);
    setHoverPart(null);
    setNotice(null);
    setFeedback(null);
    setReadoutHint(null);
    setLog([]);
    setItems([]);
    setChanges([]);
    setPlacements([]);
    setDelivery("idle");
    setDrag(null);
    setResetKey((k) => k + 1);
  };

  const pick = (id: string) => {
    const c = cases.find((x) => x.id === id) ?? cases[0];
    setCaseId(c.id);
    setBench(c);
    setSystem(c.system);
    setView(c.system === "mecanica" ? "motor" : "moto");
    resetAll(c);
  };

  const hasWork = bench !== null && log.length > 0 && delivery !== "done" && !gaveUp;
  const dealBike = () => {
    const c = randomCase(scope, lastFault);
    setLastFault(c.fault);
    setConfirm(null);
    setBench(c);
    setSystem(c.system);
    setView(c.system === "mecanica" ? "motor" : "moto");
    resetAll(c);
  };
  const requestNew = () => (hasWork ? setConfirm("new") : dealBike());
  const doSwitchMode = (m: "guided" | "free") => {
    setConfirm(null);
    setModeTab(m);
    setGaveUp(false);
    if (m === "guided") {
      setCaseId(cases[0].id);
      setBench(cases[0]);
      setSystem(cases[0].system);
      setView("moto");
      resetAll(cases[0]);
    } else {
      setBench(null);
      resetAll(cases[0]);
      setBench(null);
    }
  };
  const askMode = (m: "guided" | "free") => {
    if (m === modeTab) return;
    if (hasWork) setConfirm(m);
    else doSwitchMode(m);
  };
  const doGiveUp = () => {
    setConfirm(null);
    setGaveUp(true);
    if (modeTab === "free") writePractice({ ...practice, gaveUp: practice.gaveUp + 1 });
    finishReport();
  };
  const confirmYes = () => {
    if (confirm === "new") dealBike();
    else if (confirm === "giveup") doGiveUp();
    else if (confirm === "guided" || confirm === "free") doSwitchMode(confirm);
  };
  const confirmText = confirm === "giveup" ? "¿Rendirse y ver la falla?" : "¿Dejar esta moto sin terminar?";

  /* Análisis caro: solo al pedir pista o al mostrar el informe, en un manejador de evento. */
  const finishReport = () => {
    window.setTimeout(() => {
      setReport(buildReport(current.fault, current.system, timelineRef.current));
    }, 0);
  };

  const requestHint = () => {
    if (hintBusy || (hintLevel >= 2 && !fuseHintRound)) return;
    const nextLevel = hintLevel >= 2 ? 0 : hintLevel + 1;
    setHintBusy(true);
    window.setTimeout(() => {
      const readings = readingsRef.current;
      let suspects = suspectsFor(current.fault);
      for (const r of readings) suspects = narrow(suspects, current.fault, r);
      /* Tras la pista de los fusibles, la ronda siguiente los da por vistos. */
      if (nextLevel === 0 && fuseHintRef.current) fusesLookedRef.current = true;
      if (fusesLookedRef.current) suspects = lookAtFuses(suspects, current.fault);
      let text = hint(nextLevel, suspects, current.fault, current.system);
      if (!bestStep(suspects, current.fault, current.system) && placesLeft(suspects) > 1) {
        const other = (["arranque", "luces", "carga", "encendido", "mecanica"] as System[]).find((sys) => sys !== current.system && bestStep(suspects, current.fault, sys));
        if (other) text = hint(nextLevel, suspects, current.fault, other);
      }
      if (bestStep(suspects, current.fault, current.system)?.kind === "fusibles") fuseHintRef.current = true;
      /* Mirar fusibles no es una lectura: al terminar esa pista se puede pedir otra. */
      setFuseHintRound(fuseHintRef.current && !fusesLookedRef.current);
      setHintLevel(nextLevel);
      setHintHistory((h) => [...h, { level: nextLevel, text }]);
      setItems((i) => [...i, { kind: "pista", level: nextLevel }]);
      setLog((l) => [...l, "Pedí una pista"]);
      setHintBusy(false);
    }, 0);
  };

  const copyReport = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(reportText(report));
      setCopied("ok");
    } catch {
      setCopied("no");
    }
  };

  /* Los controles momentáneos del sistema que se deja se sueltan; la llave se conserva. */
  const switchSystem = (next: System) => {
    if (next === system) return;
    if (next === "mecanica") {
      setView("motor");
      setProbes(EMPTY_PROBES);
      setArmed(null);
    } else if (view === "motor") {
      setView("moto");
    }
    const released: Partial<BikeState> =
      system === "arranque" ? { start: false } : system === "carga" || system === "encendido" || system === "mecanica" ? { running: false, rpm: 1500, start: false } : { horn: false, brakeFront: false, brakeRear: false };
    setSystem(next);
    if (selection?.kind === "part" && !boards[next].boxes[selection.id]) setSelection(null);
    if (selection?.kind === "wire" && !boards[next].paths[selection.id]) setSelection(null);
    update({ ...bike, ...released });
  };
  const toggleFront = () => update({ ...bike, brakeFront: !bike.brakeFront });
  const toggleRear = () => update({ ...bike, brakeRear: !bike.brakeRear });
  const setTurn = (turn: BikeState["turn"]) => update({ ...bike, turn, flash: true });
  const toggleHorn = () => update({ ...bike, horn: !bike.horn });

  const nextCase = () => pick(cases[(cases.findIndex((c) => c.id === caseId) + 1) % cases.length].id);

  /* Cada acción pasa por applyFuses: un fusible sobrecargado se quema al instante. */
  /* Guarda una lectura con las condiciones actuales; sin repetidas ni costo. */
  const recordReading = (state: BikeState, t: Tool, red: string | null, black: string | null) => {
    if (!red || !black || !state.fault) return;
    const dt: DiagTool = t === "Lámpara" ? "L" : t === "Pico" || t === "Osc." ? "P" : t;
    const key = JSON.stringify([dt, red, black, state.key, state.start, state.clutch, state.neutral, state.brakeFront, state.brakeRear, state.turn, state.horn, state.unplugged, state.blown, state.running, state.rpm, state.headlight]);
    if (readingKeysRef.current.has(key)) return;
    readingKeysRef.current.add(key);
    const flashed = { ...state, flash: true };
    const reading: Reading = { tool: dt, red, black, bike: flashed, repaired: [...repairedRef.current], started: startedRef.current };
    const value = dt === "L" ? `Lámpara ${testLamp(flashed, red, black)}` : dt === "P" ? `Pico ${peakText(cleanZero(waveform(flashed, red, black).peak))}` : dt === "V~" ? `Tensión alterna ${displayFor(measure(flashed, "V~", red, black), "V~").main}` : dt === "V" ? `Tensión ${displayFor(measure(flashed, "V", red, black), "V").main}` : `Resistencia ${displayFor(measure(flashed, "Ω", red, black), "Ω").main}`;
    readingsRef.current.push(reading);
    timelineRef.current.push({ kind: "reading", text: `${pointName(red)} con ${pointName(black)}, ${conditions(state)}: ${value}`, reading });
    setHintLevel(-1);
  };

  const update = (next: BikeState) => {
    const fixed = applyFuses(system === "carga" || system === "encendido" || system === "mecanica" ? engine(applyFuses(next)) : next);
    setNotice(fixed.blown.length > bike.blown.length ? "Se quemó un fusible." : !bike.running && fixed.running ? "Arrancó." : null);
    setReadoutHint(null);
    setBike(fixed);
    setDelivery("idle");
    recordReading(fixed, tool, probes.red, probes.black);
  };

  const toggleKey = () => update({ ...bike, key: !bike.key, flash: true });
  const toggleStart = () => {
    if (bike.open.length) {
      setNotice("El motor está desarmado: armalo primero.");
      return;
    }
    if (!bike.start && bike.key) startedRef.current = true;
    update({ ...bike, start: !bike.start });
  };
  const turnOffEngine = () => update({ ...bike, key: false, start: false });
  /* Desarme: abrir cobra el paso; cerrar lo arma y renueva lo que trae. El motor tiene que estar parado. */
  const stopFirst = () => {
    setNotice("Apagá el motor primero.");
  };
  const openPart = (step: OpenStep) => {
    if (bike.running || bike.start) return stopFirst();
    if (step === "levas" && !bike.tdc) {
      setNotice("Poné el pistón arriba, en compresión, antes de sacar el árbol de levas.");
      return;
    }
    if (!canOpen(bike.open, step)) return;
    setLog((l) => [...l, STEPS[step].off]);
    setItems((i) => [...i, { kind: "desarme", step }]);
    setNotice(null);
    update(openStep(bike, step));
  };
  const closePart = (step: OpenStep) => {
    if (bike.running || bike.start) return stopFirst();
    if (!canClose(bike.open, step)) return;
    const r = closeStep(bike, step);
    repairedRef.current = [...repairedRef.current, ...RENEWS[step].map((part) => ({ part }))];
    setLog((l) => [...l, STEPS[step].on]);
    if (r.cured) {
      timelineRef.current.push({ kind: "change", text: STEPS[step].on, needed: true, fix: { part: r.cured } });
      setChanges((c) => [...c, true]);
      setEngineResults({});
      setPieceResults({});
    }
    setHintLevel(-1);
    setNotice(null);
    update(r.state);
  };
  /* Un trabajo sobre la pieza: se cobra lo que hay que abrir para llegar, y la pieza. */
  const doJobPart = (part: PartId) => {
    if (bike.running || bike.start) return stopFirst();
    const r = doJob(bike, part);
    const done = parts[part].done ?? parts[part].name;
    repairedRef.current = [...repairedRef.current, { part }, ...(COVERS[part] ?? []).map((p) => ({ part: p })), ...r.steps.flatMap((st) => RENEWS[st].map((p) => ({ part: p })))];
    timelineRef.current.push({ kind: "change", text: done, needed: r.needed, fix: { part } });
    if (r.cured && r.cured !== part) timelineRef.current.push({ kind: "change", text: `El trabajo incluyó: ${parts[r.cured].name.toLowerCase()}`, needed: true, fix: { part: r.cured } });
    setHintLevel(-1);
    setItems((i) => [...i, ...repairItems(part, bike.open)]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, done]);
    setEngineResults({});
    setPieceResults({});
    setNotice(null);
    setFeedback(`${done}.`);
    update({ ...r.state, oil: false });
  };
  /* Medir una pieza: lectura del diagnóstico; el cobro es una vez por medida y reparación. */
  const onCheck = (r: PieceReading) => {
    setPieceResults((prev) => ({ ...prev, [r.check]: r }));
    const repairs = repairedRef.current.length;
    const key = JSON.stringify(["D", r.check, r.gauge, repairs]);
    if (!readingKeysRef.current.has(key)) {
      readingKeysRef.current.add(key);
      const reading: Reading = { tool: "D", red: r.check, black: r.gauge, bike: { ...bike, flash: true }, repaired: [...repairedRef.current], started: startedRef.current };
      readingsRef.current.push(reading);
      timelineRef.current.push({ kind: "reading", text: r.text, reading });
      setItems((i) => [...i, { kind: "pieza-medida" }]);
    }
    setLog((l) => [...l, r.text]);
    setHintLevel(-1);
  };
  /* Cada prueba queda como lectura del diagnóstico y se cobra una vez por condición (C) o por reparación (F, M, G). */
  const onTest = (r: EngineReading) => {
    setEngineResults((prev) => ({ ...prev, [r.test]: r }));
    const repairs = repairedRef.current.length;
    const readingKey = JSON.stringify(["E", r.test, bike.throttleOpen, bike.oil, bike.tdc, r.valve ?? null, r.blade ?? null, repairs]);
    if (!readingKeysRef.current.has(readingKey)) {
      readingKeysRef.current.add(readingKey);
      const reading: Reading = { tool: r.test, red: r.test === "G" ? (r.valve ?? "adm") : "", black: r.test === "G" ? String(r.blade ?? "") : "", bike: { ...bike, flash: true }, repaired: [...repairedRef.current], started: startedRef.current };
      readingsRef.current.push(reading);
      timelineRef.current.push({ kind: "reading", text: r.text, reading });
    }
    const invoiceKey = JSON.stringify(r.test === "C" ? ["C", bike.throttleOpen, bike.oil, bike.tdc, repairs] : r.test === "G" ? ["G", r.valve, repairs] : [r.test, repairs]);
    if (!readingKeysRef.current.has("cobro" + invoiceKey)) {
      readingKeysRef.current.add("cobro" + invoiceKey);
      setItems((i) => [...i, { kind: "prueba", test: r.test }]);
    }
    setLog((l) => [...l, r.text]);
    setHintLevel(-1);
    if (r.test === "C") update({ ...bike, tdc: false });
  };
  const onSet = (change: Partial<Pick<BikeState, "throttleOpen" | "oil" | "tdc">>) => update({ ...bike, ...change });
  /* Prueba de chispa: queda como lectura con su texto; cada condición se cobra una sola vez. */
  const sparkCheck = () => {
    if (bike.open.length) {
      setNotice("El motor está desarmado: armalo primero.");
      return;
    }
    const result = sparkTest(bike);
    const text = SPARK_TEXT[result];
    setReadoutHint(text);
    /* Sin girar no prueba nada; repetirla en la misma condición tampoco se cobra. */
    if (result === "sin girar") return;
    const key = JSON.stringify(["S", bike.start, bike.running, bike.rpm, bike.key, bike.unplugged, bike.blown, result]);
    if (readingKeysRef.current.has(key)) return;
    readingKeysRef.current.add(key);
    const reading: Reading = { tool: "S", red: "", black: "", bike: { ...bike, flash: true }, repaired: [...repairedRef.current], started: startedRef.current };
    readingsRef.current.push(reading);
    timelineRef.current.push({ kind: "reading", text: `Prueba de chispa: ${text}`, reading });
    setItems((i) => [...i, { kind: "medir" }]);
    setLog((l) => [...l, `Prueba de chispa: ${text}`]);
    setHintLevel(-1);
  };
  const setRpm = (rpm: number) => {
    setBike(applyFuses({ ...bike, rpm }));
    setDelivery("idle");
  };
  const setHeadlight = (headlight: BikeState["headlight"]) => update({ ...bike, headlight });
  const toggleRearBrake = () => update({ ...bike, brakeRear: !bike.brakeRear });

  /* En carga la moto arranca sola tras ~0,8 s de manivela; en arranque se queda girando para medir. */
  useEffect(() => {
    if ((system !== "carga" && system !== "encendido" && system !== "mecanica") || !bike.start || !bike.key || bike.running) return;
    const id = window.setTimeout(() => {
      const b = bikeRef.current;
      if (!b.start || !b.key || b.running) return;
      const started = engine(b);
      if (started.running) {
        setBike(applyFuses(started));
        setNotice("Arrancó.");
      } else {
        setNotice("No arranca.");
      }
    }, 800);
    return () => window.clearTimeout(id);
  }, [system, bike.start, bike.key, bike.running]);
  const toggleClutch = () => update({ ...bike, clutch: !bike.clutch });
  const toggleNeutral = () => update({ ...bike, neutral: !bike.neutral });

  const unplug = (id: string) => {
    setFeedback(bike.key ? KEY_NOTE : null);
    setLog((l) => [...l, `Desconecté: ${connectorName(id)}`]);
    setItems((i) => [...i, { kind: "desconectar" }]);
    update({ ...bike, unplugged: [...bike.unplugged, id] });
  };
  const plug = (id: string) => {
    setFeedback(null);
    update({ ...bike, unplugged: bike.unplugged.filter((x) => x !== id) });
  };
  const replace = (part: PartId) => {
    if (parts[part].action) {
      doJobPart(part);
      return;
    }
    const r = replacePart(bike, part);
    repairedRef.current = [...repairedRef.current, { part }];
    timelineRef.current.push({ kind: "change", text: `Cambié ${parts[part].name}`, needed: r.needed, fix: { part } });
    setHintLevel(-1);
    setItems((i) => [...i, { kind: "pieza", part }]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, `Cambié por una nueva: ${parts[part].name}`]);
    setFeedback(bike.key ? `Pieza cambiada. ${KEY_NOTE}` : "Pieza cambiada.");
    update(r.state);
  };
  const repair = (id: string) => {
    const r = repairWire(bike, id);
    repairedRef.current = [...repairedRef.current, { wire: id }];
    timelineRef.current.push({ kind: "change", text: `Reparé ${wires.find((w) => w.id === id)?.name ?? id}`, needed: r.needed, fix: { wire: id } });
    setHintLevel(-1);
    setItems((i) => [...i, { kind: "cable" }]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, `Reparé el cable: ${wires.find((w) => w.id === id)?.name}`]);
    setFeedback(bike.key ? `Cable reparado. ${KEY_NOTE}` : "Cable reparado.");
    update(r.state);
  };

  const place = (color: Color, point: string) => {
    if (isHighVoltage(point)) {
      setReadoutHint(HV_NOTICE);
      return;
    }
    const next = { ...probes, [color]: point };
    setProbes(next);
    setArmed(color === "red" && !next.black ? "black" : null);
    setReadoutHint(null);
    if (next.red && next.black) {
      recordReading({ ...bike, flash: true }, tool, next.red, next.black);
      const lampMode = tool === "Lámpara";
      const key = lampMode ? `lampara|${next.red}|${next.black}` : `${next.red}|${next.black}`;
      if (!placements.includes(key)) {
        setPlacements((p) => [...p, key]);
        setItems((i) => [...i, { kind: "medir" }]);
      }
      if (lampMode) {
        const glow = testLamp({ ...bike, flash: true }, next.red, next.black);
        setLog((l) => [...l, `Lámpara entre ${pointName(next.red!)} y ${pointName(next.black!)}: ${glow}`]);
      } else if (peakTool) {
        setLog((l) => [...l, `Pico entre ${pointName(next.red!)} y ${pointName(next.black!)}: ${peakText(cleanZero(waveform({ ...bike, flash: true }, next.red!, next.black!).peak))}`]);
      } else {
        const value = displayFor(measure({ ...bike, flash: true }, mode, next.red, next.black), mode).main;
        setLog((l) => [...l, `Medí entre ${pointName(next.red!)} y ${pointName(next.black!)}: ${value}`]);
      }
    }
  };

  const onPin = (point: string) => {
    if (armed) place(armed, point);
    else setReadoutHint("Armá primero una punta, roja o negra, y después elegí el punto.");
  };

  const arm = (color: Color) => {
    setArmed(color);
    setReadoutHint(null);
  };
  const retire = () => {
    setProbes(EMPTY_PROBES);
    setArmed(null);
    setReadoutHint(null);
  };

  const dragStart = (color: Color, x: number, y: number) => setDrag({ color, x, y, snap: nearestPoint(pos, x, y) });
  const dragMove = (x: number, y: number) => setDrag((d) => (d ? { ...d, x, y, snap: nearestPoint(pos, x, y) } : d));
  const dragEnd = () => {
    if (drag?.snap && drag.snap !== probes[drag.color]) place(drag.color, drag.snap);
    setDrag(null);
  };

  const selectPart = (id: PartId) => setSelection({ kind: "part", id });

  const deliver = () => {
    if (!delivers(bike)) {
      setDelivery("refused");
      return;
    }
    setDelivery("done");
    /* Después de rendirse se puede practicar la reparación, pero no suma. */
    if (gaveUp) return;
    finishReport();
    if (modeTab === "free") {
      writePractice({ ...practice, solved: practice.solved + 1, credits: practice.credits + bill.total, unnecessary: practice.unnecessary + changes.filter((needed) => !needed).length });
      return;
    }
    saveLessonProgress(`sim-${current.id}`, { workshop: true });
    const total = bill.total;
    if (best[current.id] === undefined || total < best[current.id]) writeBest({ ...best, [current.id]: total });
  };

  const namesLine = probes.red && probes.black ? `${pointName(probes.red)}  →  ${pointName(probes.black)}` : probes.red ? `Roja: ${pointName(probes.red)}` : probes.black ? `Negra: ${pointName(probes.black)}` : null;
  const readout = hover ? pointName(hover) : (readoutHint ?? shown.hint ?? (armed ? ARMED_HINT[armed] : (namesLine ?? IDLE_HINT)));

  const engineProps = {
    turning: bike.running || (bike.start && status.motor === "gira"),
    tdc: bike.tdc,
    reduced,
    selected: selectedPart,
    leak: engineResults.F?.leak ?? null,
    marks: engineResults.M?.marks ?? null,
    spark: status.spark,
    open: bike.open,
    onSelect: selectPart,
  };
  const boardProps = {
    system,
    bike,
    status,
    pos,
    probes,
    tips,
    selection,
    hover,
    onHover: setHover,
    onPin,
    onSelectPart: selectPart,
    onSelectWire: (id: string) => setSelection({ kind: "wire", id }),
    onDragStart: dragStart,
    onDragMove: dragMove,
    onDragEnd: dragEnd,
  };

  const renderPistas = () => {
    const finished = delivery === "done" || gaveUp;
    const next = HINT_LABELS[hintLevel + 1];
    const price = HINT_PRICES[hintLevel + 1];
    return (
      <section aria-labelledby="pistas" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="pistas" className="text-lg font-semibold">
          Pistas
        </h3>
        {hintHistory.length > 1 && (
          <details className="text-sm text-slate-700">
            <summary className="cursor-pointer">Pistas anteriores ({hintHistory.length - 1})</summary>
            <ul className="mt-2 space-y-1">
              {hintHistory.slice(0, -1).map((h, i) => (
                <li key={i}>{h.text}</li>
              ))}
            </ul>
          </details>
        )}
        {hintHistory.length > 0 && <p className="text-base leading-relaxed text-slate-900">{hintHistory[hintHistory.length - 1].text}</p>}
        {(hintLevel < 2 || fuseHintRound) && (
          <Button variant="outline" disabled={finished || hintBusy} onClick={requestHint} className="h-10">
            {hintLevel < 0 || hintLevel >= 2 ? `Pedir una pista (${HINT_PRICES[0]} créditos)` : `${next} (${price} créditos)`}
          </Button>
        )}
        <p className="text-xs leading-5 text-slate-600">Se calculan con lo que ya mediste.</p>
      </section>
    );
  };

  const renderReport = () => {
    if (!report) return null;
    return (
      <section aria-labelledby="recorrido" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="recorrido" className="text-lg font-semibold">
          Tu recorrido
        </h2>
        <p className="text-base font-semibold text-slate-900">Al recibirla había {placesText(report.total)}.</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-800">
          {report.lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ol>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-900">Un camino corto</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-800">
            {report.path.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </div>
        <p className="text-sm font-semibold text-slate-900">Costo aproximado: {report.cost} créditos</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={report.lesson.href} className="text-sm font-semibold underline">
            Para repasar: {report.lesson.title}
          </Link>
          <Button variant="outline" onClick={copyReport} className="h-9">
            Copiar informe
          </Button>
          {copied === "ok" && <span className="text-sm text-slate-700">Copiado.</span>}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-4 xl:-mx-16">
      <header className="space-y-3">
        <BikeSwitch current="carburador" />
        <h1 className="text-3xl font-bold tracking-tight">Simulador de diagnóstico</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Medí, desconectá y repará. Cada moto tiene una falla distinta; cuando creas haberla resuelto, entregala.
        </p>
      </header>

      <section aria-labelledby="casos" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div role="tablist" aria-label="Modo de práctica" className="flex flex-wrap gap-2">
          {(["guided", "free"] as const).map((m) => (
            <Button key={m} role="tab" aria-selected={modeTab === m} variant={modeTab === m ? "default" : "outline"} onClick={() => askMode(m)} className="h-10">
              {m === "guided" ? "Casos guiados" : "Práctica libre"}
            </Button>
          ))}
        </div>
        <h2 id="casos" className="sr-only">
          Casos
        </h2>
        {modeTab === "guided" ? (
          <>
            <div className="space-y-4">
              {(["arranque", "luces", "carga", "encendido", "mecanica"] as System[]).map((sys) => (
                <div key={sys} className="space-y-2">
                  <p className="text-sm font-semibold text-slate-700">{sys === "arranque" ? "Arranque (1–8)" : sys === "luces" ? "Luces y bocina (9–16)" : sys === "carga" ? "Carga y faro (17–24)" : sys === "encendido" ? "Encendido (25–32)" : "Mecánica (33–46)"}</p>
                  <div className="flex flex-wrap gap-2">
                    {cases
                      .filter((c) => c.system === sys)
                      .map((c) => (
                        <Button key={c.id} variant={c.id === caseId ? "default" : "outline"} aria-pressed={c.id === caseId} onClick={() => pick(c.id)} className="h-auto min-h-10 py-2">
                          Caso {c.id}
                          {solved(c.id) && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">Resuelto</span>}
                          {best[c.id] !== undefined && <span className="ml-2 text-xs font-semibold">Mejor: {best[c.id]} créditos</span>}
                        </Button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div role="group" aria-label="Alcance" className="flex flex-wrap gap-2">
              {(["todo", "arranque", "luces", "carga", "encendido", "mecanica"] as PracticeScope[]).map((sc) => (
                <Button key={sc} variant={scope === sc ? "default" : "outline"} aria-pressed={scope === sc} onClick={() => setScope(sc)} className="h-10">
                  {sc === "todo" ? "Todo" : sc === "arranque" ? "Arranque" : sc === "luces" ? "Luces y bocina" : sc === "carga" ? "Carga y faro" : sc === "encendido" ? "Encendido" : "Mecánica"}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={requestNew} className="h-10">
                Nueva moto
              </Button>

            </div>
            <p className="text-sm font-semibold text-slate-700">
              Motos entregadas: {practice.solved} · Promedio: {practice.solved ? Math.round(practice.credits / practice.solved) : 0} créditos · Cambios sin necesidad: {practice.unnecessary}
            </p>
            {!bench && <p className="text-base leading-relaxed text-slate-700">Tocá “Nueva moto” para recibir una con una falla al azar.</p>}
          </div>
        )}
        {confirm && (
          <div role="group" aria-label="Confirmar" className="flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 p-3">
            <p className="text-sm font-semibold text-amber-950">{confirm === "guided" || confirm === "free" ? "¿Dejar esta moto sin terminar?" : confirmText}</p>
            <Button onClick={confirmYes} className="h-9">
              Sí
            </Button>
            <Button variant="outline" onClick={() => setConfirm(null)} className="h-9 bg-white">
              No
            </Button>
          </div>
        )}
{bench && (
        <div className="rounded-lg bg-amber-50 p-4">
          <p className="text-xs font-semibold tracking-wide text-amber-900 uppercase">Orden de trabajo</p>
          <p className="mt-1 text-base leading-relaxed text-amber-950">{current.complaint}</p>
        </div>
)}
        {bench && delivery !== "done" && !gaveUp && confirm === null && (
          <Button variant="outline" onClick={() => setConfirm("giveup")} className="h-10">
            Rendirse y ver la falla
          </Button>
        )}
        {gaveUp && bench && (
              <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
                La falla era: {faultInfo(bench.fault).explanation}
              </p>
            )}
      </section>

      {bench && (
      <>
      <div className={`sticky top-0 z-30 bg-slate-50 pt-1 ${system === "mecanica" ? "hidden" : ""}`}>
        <Toolbar peak={peakValue !== null ? peakText(peakValue) : null} mode={tool} onMode={(t) => { setTool(t); recordReading({ ...bike, flash: true }, t, probes.red, probes.black); }} armed={armed} onArm={arm} onRetire={retire} reading={reading} lamp={lampState} readout={readout} probesSet={Boolean(probes.red || probes.black)} />
      </div>
      {tool === "Osc." && system !== "mecanica" && (
        <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <Scope bike={bike} red={probes.red} black={probes.black} />
        </div>
      )}
      <div className={`z-20 bg-slate-50 pb-2 md:sticky ${system === "mecanica" ? "md:top-0" : "md:top-[108px]"}`}>
        {system === "arranque" ? (
          <ControlRow bike={bike} onKey={toggleKey} onStart={toggleStart} onClutch={toggleClutch} onNeutral={toggleNeutral} />
        ) : system === "luces" ? (
          <LightsRow bike={bike} onKey={toggleKey} onBrakeFront={toggleFront} onBrakeRear={toggleRear} onTurn={setTurn} onHorn={toggleHorn} />
        ) : system === "encendido" || system === "mecanica" ? (
          <EncendidoRow bike={bike} onKey={toggleKey} onStart={() => (bike.running ? turnOffEngine() : toggleStart())} onRpm={setRpm} onRpmCommit={() => recordReading({ ...bike, flash: true }, tool, probes.red, probes.black)} onSpark={sparkCheck} />
        ) : (
          <CargaRow bike={bike} onKey={toggleKey} onStart={() => (bike.running ? turnOffEngine() : toggleStart())} onRpm={setRpm} onRpmCommit={() => recordReading({ ...bike, flash: true }, tool, probes.red, probes.black)} onHeadlight={setHeadlight} onBrakeRear={toggleRearBrake} />
        )}
      </div>

      {system === "mecanica" && readoutHint && (
        <p role="status" className="rounded-lg bg-white p-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200">
          {readoutHint}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <div role="tablist" aria-label="Sistema" className="flex flex-wrap gap-2">
        {(["arranque", "luces", "carga", "encendido", "mecanica"] as System[]).map((sys) => (
          <Button key={sys} role="tab" aria-selected={system === sys} variant={system === sys ? "default" : "outline"} onClick={() => switchSystem(sys)} className="h-10">
            {sys === "arranque" ? "Arranque" : sys === "luces" ? "Luces y bocina" : sys === "carga" ? "Carga y faro" : sys === "encendido" ? "Encendido" : "Mecánica"}
          </Button>
        ))}
      </div>
      <div role="tablist" aria-label="Vista" className="flex gap-2">
        {(system === "mecanica" ? (["moto", "motor", "desarme"] as View[]) : (["moto", "circuito"] as View[])).map((v) => (
          <Button key={v} role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} onClick={() => setView(v)} className="h-10">
            {v === "moto" ? "Moto" : v === "motor" ? "Motor" : v === "desarme" ? "Desarme" : "Circuito"}
          </Button>
        ))}
      </div>
        <Button variant="outline" aria-pressed={soundOn} onClick={toggleSound} className="h-10 bg-white">
          Sonido: {soundOn ? "encendido" : "apagado"}
        </Button>
      </div>

      {view === "moto" ? (
        <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0 space-y-3">
            <div className="relative h-[460px] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
              <BikeScene
                system={system}
                selected={selectedPart}
                hovered={hoverPart}
                seeInside={seeInside}
                status={sceneStatus}
                onHover={setHoverPart}
                onSelect={selectPart}
                reduced={reduced}
                resetKey={resetKey}
              />
              {hoverPart && <p className="pointer-events-none absolute left-3 top-3 rounded bg-white/90 px-2 py-1 text-sm font-semibold shadow-sm">{parts[hoverPart].name}</p>}
              <div className="absolute right-3 top-3 flex flex-wrap justify-end gap-2">
                <Button variant="outline" aria-pressed={seeInside} onClick={() => setSeeInside((v) => !v)} className="h-9 bg-white">
                  Ver por dentro: {seeInside ? "sí" : "no"}
                </Button>
                <Button variant="outline" onClick={() => { setSelection(null); setResetKey((k) => k + 1); }} className="h-9 bg-white">
                  Ver moto completa
                </Button>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Modelo 3D: “{modelCredit.title}” de{" "}
              <a className="underline" href={modelCredit.authorUrl} target="_blank" rel="noreferrer">
                {modelCredit.author}
              </a>{" "}
              (
              <a className="underline" href={modelCredit.url} target="_blank" rel="noreferrer">
                original
              </a>
              ), licencia{" "}
              <a className="underline" href={modelCredit.licenseUrl} target="_blank" rel="noreferrer">
                {modelCredit.license}
              </a>
              . Adaptado: texturas reducidas. Las piezas eléctricas son esquemáticas y no están a escala real.
            </p>
          </div>

          <section aria-labelledby="primer-plano" className="self-start md:row-span-2 min-w-0 space-y-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <h2 id="primer-plano" className="px-2 pt-1 text-lg font-semibold">
              Primer plano
            </h2>
            {selectedPart || system === "mecanica" ? (
              <>
                <div className="overflow-x-auto">
                  {system === "mecanica" ? <EngineView {...engineProps} /> : <Board {...boardProps} focus={selectedPart} />}
                </div>
                {system !== "mecanica" && selectedPart && (
                  <>
                <ol className="grid gap-x-4 gap-y-1 px-2 text-sm sm:grid-cols-2">
                  {Object.values(parts[selectedPart].pins).map((name, i) => (
                    <li key={name}>
                      <strong className="font-semibold">{i + 1}.</strong> {name}
                    </li>
                  ))}
                </ol>

                  <Button variant="outline" disabled={!armed} onClick={() => onPin(GROUND)} className="w-full">
                  Poner la punta armada en masa
                </Button>
                  </>
                )}
              </>
            ) : (
              <p className="px-2 pb-6 text-sm leading-relaxed text-slate-600">Tocá una pieza en la moto para ver sus conexiones de cerca.</p>
            )}
          </section>

          <ul aria-label="Piezas" className="grid content-start gap-2 sm:grid-cols-2">
            {PART_IDS.filter((id) => layout.boxes[id]).map((id) => (
              <li key={id}>
                <Button variant="outline" aria-pressed={selectedPart === id} onClick={() => selectPart(id)} className="h-auto w-full flex-col items-start gap-0 whitespace-normal py-2 text-left">
                  <span className="font-semibold">{parts[id].name}</span>
                  <span className="text-xs text-slate-600">{spots[id].place}</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : view === "motor" ? (
        <div className="space-y-4">
          <EngineView {...engineProps} />
          {bike.open.length ? <p className="rounded-xl bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm ring-1 ring-slate-200">Armá el motor para hacer estas pruebas.</p> : <EngineBench bike={bike} results={engineResults} onSet={onSet} onTest={onTest} />}
        </div>
      ) : view === "desarme" ? (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="min-w-0 overflow-x-auto">
              <EngineView {...engineProps} />
            </div>
            <div className="min-w-0 space-y-3">
              <StepList open={bike.open} blocked={bike.running || bike.start} onOpen={openPart} onClose={closePart} />
              <Button variant="outline" disabled={bike.open.includes("levas")} aria-pressed={bike.tdc} onClick={() => onSet({ tdc: !bike.tdc })} className={`h-auto min-h-10 w-full whitespace-normal py-2 ${bike.tdc ? "border-slate-900 bg-slate-900 text-white" : "bg-white"}`}>
                Pistón arriba, en compresión: {bike.tdc ? "sí" : "no"}
              </Button>
              {notice && (
                <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-900 ring-1 ring-rose-200">
                  {notice}
                </p>
              )}
            </div>
          </div>
          <PieceBench bike={bike} results={pieceResults} onCheck={onCheck} onJob={doJobPart} feedback={feedback} />
        </div>
      ) : (
        <section aria-label="Tablero" className="overflow-x-auto rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <Board {...boardProps} />
        </section>
      )}

      {system === "arranque" ? (
        <StatusStrip status={status} notice={notice} />
      ) : system === "encendido" || system === "mecanica" ? (
        <EncendidoStatus bike={bike} notice={view === "desarme" ? null : notice} facts={soundFacts(bike)} />
      ) : system === "carga" ? (
        <CargaStatus stable={stable} bike={bike} notice={notice} facts={soundFacts(bike)} />
      ) : (
        <LightsStatus stable={{ stop: stable.stop, turns: stable.turns, horn: stable.horn, fastBlink: stable.fastBlink, turn: bike.turn }} notice={notice} />
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <SelectionPanel bike={bike} selection={selection} feedback={feedback} onUnplug={unplug} onPlug={plug} onReplace={replace} onRepairWire={repair} />
        <div className="space-y-6">
          <InvoicePanel bill={bill} note={costNote} />
          {renderPistas()}
          <DeliveryPanel
            state={delivery}
            openMotor={bike.open.length > 0}
            explanation={faultInfo(current.fault).explanation}
            measured={items.filter((i) => ["medir", "prueba", "pieza-medida"].includes(i.kind)).length}
            changed={changes.length}
            unnecessary={changes.filter((needed) => !needed).length}
            total={bill.total}
            best={best[current.id]}
            free={modeTab === "free"}
            onDeliver={deliver}
            onNext={modeTab === "free" ? requestNew : nextCase}
            onRepeat={() => resetAll(current)}
          />
        </div>
      </div>

      {renderReport()}

      <LogPanel entries={log} />
      </>
      )}
    </div>
  );
}
