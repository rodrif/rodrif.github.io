"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { saveLessonProgress, useProgress } from "../../_components/progress";
import { useReducedMotion } from "../../_components/use-reduced-motion";
import { modelCredit, spots } from "../bike-view.ts";
import { boards } from "../board-layout.ts";
import { GROUND, allConnectors, allWires, parts, type PartId } from "../circuit.ts";
import { costNote, invoice, type Item } from "../costs.ts";
import { complaintFor, discard, hint as hintText, narrow, placesLeft, randomFault, shortPath, stepItems, stepText, suspectsFor, type FiReading, type FiTool } from "../fi-diagnosis.ts";
import { fiCases } from "../fi-cases.ts";
import type { FiPartId } from "../fi-circuit.ts";
import { FI_CODES, fiActuate, fiDelivers, fiEcuData, fiErase, fiFaultInfo, fiFlow, fiIdle, fiMeasure, fiObserve, fiPeak, fiPointName, fiPressure, fiRepairWire, fiReplace, fiSettle, fiTestLamp, newFi, setJumper, type FiActuator, type FiChannel, type FiFault, type FiFix, type FiState } from "../fi.ts";
import { EMPTY_PRACTICE, practiceStore } from "../practice-store.ts";
import { BikeSwitch } from "./bike-switch.tsx";
import { Board, type BoardStatus, type Color, type Selection } from "./board.tsx";
import { FaultLight } from "./fault-light.tsx";
import { FuelPanel } from "./fuel-panel.tsx";
import { HintPanel, PracticeNumbers, ReportPanel, type Report } from "./guide-panels.tsx";
import { nearestPoint, pointPositions, type Pt } from "./geometry.ts";
import { Toolbar, displayFor, type Tool } from "./meter.tsx";
import { DeliveryPanel, InvoicePanel, LogPanel, SelectionPanel } from "./panels.tsx";
import { PinBox } from "./pin-box.tsx";
import { Scanner, type ScanChannel, type Screen } from "./scanner.tsx";

const BikeScene = dynamic(() => import("./bike-scene.tsx"), { ssr: false, loading: () => <p className="flex h-full items-center justify-center text-sm text-slate-600">Cargando la moto…</p> });

type Probes = Record<Color, string | null>;
type Drag = { color: Color; x: number; y: number; snap: string | null };
type System = "fi-sensores" | "fi-alimentacion";
/* La línea de nafta y el escáner no son tableros eléctricos: se muestran en su lugar. */
type Section = System | "nafta" | "escaner";
type Work = { id: string; fault: FiFault; complaint: string };
type Entry = { kind: "reading"; text: string; reading: FiReading } | { kind: "change"; text: string; needed: boolean; fix: FiFix };
type Confirm = null | "giveup" | "new" | "guided" | "free";
const SECTIONS: { id: Section; label: string }[] = [
  { id: "fi-sensores", label: "Sensores" },
  { id: "fi-alimentacion", label: "Alimentación" },
  { id: "nafta", label: "Nafta" },
  { id: "escaner", label: "Escáner" },
];
const TOOLS: Tool[] = ["V", "Ω", "Lámpara", "Pico"];
const NO_PROBES: Probes = { red: null, black: null };
const BULB_MS = 2500;
const PRIME_MS = 2000;
const ERASE_SECONDS = 5;
const CRANK_MS = 800;
const COLD_CRANK_MS = 2500;
const KEY_NOTE = "Conviene cortar la llave antes de desconectar.";
const LESSON = { href: "/motorvivo/alimentacion/inyeccion", title: "Inyección electrónica" };
const PART_IDS = (Object.keys(spots) as PartId[]).filter((id) => id.startsWith("fi"));
/* Lo que esta moto no tiene en sus tableros. */
const DARK: Omit<BoardStatus, "motor" | "spark" | "fi"> = { relay: false, lamp: false, stop: "apagada", turns: { giroDI: "apagada", giroDD: "apagada", giroTI: "apagada", giroTD: "apagada" }, turnLamp: "apagada", horn: "callada", high: "apagada", lowBeam: "apagada", tail: "apagada", dash: "apagada", highLamp: "apagada" };
const REST = { headlight: "baja", clutch: false, neutral: true, flash: true, turn: "centro", brakeFront: false, brakeRear: false, horn: false } as const;

const CHANNELS: (Omit<ScanChannel, "value" | "id"> & { id: FiChannel })[] = [
  { id: "rpm", label: "Régimen", unit: "rpm", digits: 0, min: 0, max: 9000 },
  { id: "battery", label: "Alimentación de la central", unit: "V", digits: 1, min: 0, max: 16 },
  { id: "tp", label: "Acelerador", unit: "%", digits: 0, min: 0, max: 100 },
  { id: "tpV", label: "Acelerador, señal", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "map", label: "Presión de admisión", unit: "kPa", digits: 0, min: 0, max: 120 },
  { id: "mapV", label: "Presión, señal", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "eot", label: "Temperatura del aceite", unit: "°C", digits: 0, min: 0, max: 160 },
  { id: "eotV", label: "Temperatura del aceite, señal", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "iat", label: "Temperatura del aire", unit: "°C", digits: 0, min: 0, max: 80 },
  { id: "iatV", label: "Temperatura del aire, señal", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "o2V", label: "Oxígeno, señal", unit: "V", digits: 2, min: 0, max: 1 },
  { id: "tiltV", label: "Inclinación, señal", unit: "V", digits: 2, min: 0, max: 5 },
  { id: "injection", label: "Tiempo de inyección", unit: "ms", digits: 1, min: 0, max: 12 },
  { id: "advance", label: "Avance del encendido", unit: "°", digits: 0, min: 0, max: 40 },
];
const TESTS: { id: FiActuator; label: string; yes: string; no: string }[] = [
  { id: "bomba", label: "Accionar la bomba", yes: "Se oye girar la bomba.", no: "No se oye nada." },
  { id: "inyector", label: "Accionar el inyector", yes: "Se oye el clic del inyector.", no: "No se oye nada." },
  { id: "luz", label: "Encender la luz de falla", yes: "La luz del tablero prende.", no: "La luz no prende." },
];
const codeText = (list: number[]) => list.map((code) => ({ code: String(code), text: FI_CODES.find(([n]) => n === code)?.[1] ?? "" }));

const practiceNumbers = practiceStore("motorvivo:fi-practice");

/* Repasa lecturas y cambios en orden, con el mismo razonamiento de las pistas. */
function buildReport(fault: FiFault, timeline: Entry[]): Report {
  let left = suspectsFor(fault);
  const total = placesLeft(left);
  const { fix } = fiFaultInfo(fault);
  const lines = timeline.map((t) => {
    const before = placesLeft(left);
    if (t.kind === "change") {
      left = discard(left, [t.fix]);
      return `${t.text}: ${JSON.stringify(t.fix) === JSON.stringify(fix) ? "era la falla" : t.needed ? "hacía falta, pero no era la causa" : "no era necesario"}`;
    }
    left = narrow(left, fault, t.reading);
    const after = placesLeft(left);
    return before > after ? `${t.text}: descartó ${before - after}, ${after === 1 ? "quedaba 1" : `quedaban ${after}`}` : `${t.text}: no descartó nada`;
  });
  const steps = shortPath(fault);
  const path = steps.length ? steps.map((s) => `${stepText(s)} → ${placesLeft(s.next) === 1 ? "queda 1" : `quedan ${placesLeft(s.next)}`}`) : ["La queja ya alcanzaba: solo una falla se comporta así."];
  const repair: Item = "part" in fix ? { kind: "pieza", part: fix.part } : { kind: "cable" };
  return { total, lines, path, cost: invoice([...stepItems(steps), repair]).total, lesson: LESSON };
}

/* En qué estado estaba la moto al medir. */
function conditions(b: FiState) {
  const list = [b.key ? "con llave" : "sin llave", b.running && `en marcha a ${b.rpm.toLocaleString("es-AR")} rpm`, b.start && "dando arranque", b.unplugged.length > 0 && "algo desconectado"];
  return list.filter(Boolean).join(", ");
}

const BEST_KEY = "motorvivo:fi-best";
const BEST_EVENT = "motorvivo:fi-best-change";
const readBest = () => {
  try {
    return window.localStorage.getItem(BEST_KEY) ?? "{}";
  } catch {
    return "{}";
  }
};
const parseBest = (raw: string): Record<string, number> => {
  try {
    const data: unknown = JSON.parse(raw);
    return typeof data === "object" && data !== null ? Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === "number" && Number.isFinite(v))) : {};
  } catch {
    return {};
  }
};
const subscribeBest = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(BEST_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(BEST_EVENT, onChange);
  };
};
const writeBest = (next: Record<string, number>) => {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(BEST_EVENT));
};

const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
const off = "bg-white text-slate-900";
const control = (active: boolean) => `h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${active ? on : off}`;
const peakText = (v: number) => `${(Math.abs(v) < 0.005 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} V`;

export function FiSimulator() {
  const progress = useProgress();
  const reduced = useReducedMotion();
  const [free, setFree] = useState(false);
  /* Nada en el banco: práctica libre antes de pedir una moto. */
  const [work, setWork] = useState<Work | null>(fiCases[0]);
  const current: Work = work ?? fiCases[0];
  const caseId = work?.id;
  const practice = useSyncExternalStore(practiceNumbers.subscribe, practiceNumbers.read, () => EMPTY_PRACTICE);
  const [bike, setBike] = useState<FiState>(() => newFi(fiCases[0].fault));
  const [section, setSection] = useState<Section>("fi-sensores");
  const [board, setBoard] = useState<System>("fi-sensores");
  const system = section === "nafta" || section === "escaner" ? board : section;
  const [plugged, setPlugged] = useState(false);
  const [screen, setScreen] = useState<Screen>("inicio");
  const [view, setView] = useState<"circuito" | "moto">("circuito");
  const [tool, setTool] = useState<Tool>("V");
  const [probes, setProbes] = useState<Probes>(NO_PROBES);
  const [armed, setArmed] = useState<Color | null>(null);
  const [turn, setTurn] = useState<Color>("red");
  const [boxed, setBoxed] = useState(false);
  const [selection, setSelection] = useState<Selection>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [hoverPart, setHoverPart] = useState<PartId | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [changes, setChanges] = useState<boolean[]>([]);
  const [placements, setPlacements] = useState<string[]>([]);
  const [delivery, setDelivery] = useState<"idle" | "refused" | "done">("idle");
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [gauge, setGauge] = useState(false);
  const [flow, setFlow] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState(-1);
  const [hintHistory, setHintHistory] = useState<string[]>([]);
  const [hintBusy, setHintBusy] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const timeline = useRef<Entry[]>([]);
  const readKeys = useRef(new Set<string>());
  const repaired = useRef<FiFix[]>([]);
  const [gaveUp, setGaveUp] = useState(false);
  const [bulbCheck, setBulbCheck] = useState(false);
  const [erasing, setErasing] = useState(ERASE_SECONDS);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [seeInside, setSeeInside] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const bestRaw = useSyncExternalStore(subscribeBest, readBest, () => "{}");
  const best = useMemo(() => parseBest(bestRaw), [bestRaw]);
  const bikeRef = useRef(bike);
  useEffect(() => {
    bikeRef.current = bike;
  });

  const layout = boards[system];
  const seen = useMemo(() => fiObserve(bike), [bike]);
  const pos = useMemo(() => pointPositions(bike.unplugged, layout), [bike.unplugged, layout]);
  const peakTool = tool === "Pico";
  const mode = tool === "Ω" ? "Ω" : "V";
  const both = probes.red && probes.black ? { red: probes.red, black: probes.black } : null;
  const reading = both ? fiMeasure(bike, mode, both.red, both.black) : null;
  const lamp = both && tool === "Lámpara" ? fiTestLamp(bike, both.red, both.black) : null;
  const peak = both && peakTool ? fiPeak(bike, both.red, both.black) : null;
  const shown = displayFor(reading, mode);
  const scanData = useMemo(() => (plugged && section === "escaner" && screen === "datos" ? fiEcuData(bike) : null), [plugged, section, screen, bike]);
  const bill = useMemo(() => invoice(items), [items]);
  const selectedPart = selection?.kind === "part" ? selection.id : null;
  const cold = seen.hardCold && !bike.hot;
  const lit = bulbCheck || (seen.light !== "apagada" && bike.key);

  /* Guarda una lectura para las pistas y el informe, sin repetir la misma en las mismas condiciones. */
  const record = (state: FiState, t: FiTool, red: string, black: string, text: string) => {
    if (!state.fault) return;
    const key = JSON.stringify([t, red, black, { ...state, fault: null, priming: false, eraseReady: false }, repaired.current.length]);
    if (readKeys.current.has(key)) return;
    readKeys.current.add(key);
    timeline.current.push({ kind: "reading", text, reading: { tool: t, red, black, bike: { ...state, priming: false }, repaired: [...repaired.current] } });
    setHintLevel(-1);
  };
  const recordProbes = (state: FiState, t: Tool = tool, at: Probes = probes) => {
    if (!at.red || !at.black) return;
    const { red, black } = at;
    const kind: FiTool = t === "Lámpara" ? "L" : t === "Pico" ? "P" : t === "Ω" ? "Ω" : "V";
    /* Sin llave no hay tensión que medir: esa lectura no aporta. */
    if (!state.key && kind !== "Ω") return;
    const value = kind === "L" ? fiTestLamp(state, red, black) : kind === "P" ? peakText(fiPeak(state, red, black)) : displayFor(fiMeasure(state, kind, red, black), kind).main;
    record(state, kind, red, black, `${kind === "L" ? "Lámpara" : kind === "P" ? "Pico" : kind === "Ω" ? "Resistencia" : "Tensión"} entre ${fiPointName(red)} y ${fiPointName(black)}, ${conditions(state)}: ${value}`);
  };
  /* La luz se lee mirándola: cuenta como lectura cuando parpadea, o cuando el puente muestra que no hay nada guardado. */
  const { light } = seen;
  const shownCodes = seen.shown.join(", ");
  useEffect(() => {
    if (bulbCheck || !bike.key || !work || (!shownCodes && !(bike.jumper && light === "fija"))) return;
    record(bikeRef.current, "luz", "", "", shownCodes ? `Luz de falla: ${shownCodes.includes(",") ? "códigos" : "código"} ${shownCodes}` : "Luz de falla: ningún código guardado");
  }, [bulbCheck, bike.key, bike.jumper, light, shownCodes, work]);

  /* Cada cambio pasa por fiSettle: el motor se para solo y la central guarda lo que detecta. */
  const update = (next: FiState) => {
    const settled = fiSettle(next);
    setBike(settled);
    setNotice(null);
    setDelivery("idle");
    recordProbes(settled);
    if (gauge) recordPressure(settled);
    if (plugged && section === "escaner") recordScan(settled, screen);
  };
  /* Mirar una pantalla del escáner es una lectura. Los datos en vivo cuentan enteros. */
  const recordScan = (state: FiState, at: Screen) => {
    const o = fiObserve(state);
    if (!o.scanner.on || (at !== "codigos" && at !== "datos")) return;
    if (!o.scanner.link) return record(state, "codigos", "", "", "Escáner: sin comunicación");
    if (at === "datos") {
      const d = fiEcuData(state);
      const show = (id: FiChannel) => `${Math.round(d[id]).toLocaleString("es-AR")} ${CHANNELS.find((c) => c.id === id)!.unit}`;
      record(state, "datos", "", "", `Escáner, ${conditions(state)}: ${show("rpm")}, acelerador ${show("tp")}, admisión ${show("map")}, aceite ${show("eot")}, aire ${show("iat")}`);
    } else record(state, "codigos", "", "", `Escáner, códigos: ${o.codes.join(", ") || "ninguno presente"}; guardados: ${state.stored.join(", ") || "ninguno"}`);
  };
  const recordPressure = (state: FiState) => {
    if (state.key) record(state, "presion", "", "", `Presión de nafta: ${fiPressure(state)} kPa`);
  };

  useEffect(() => {
    if (!bike.priming) return;
    const id = window.setTimeout(() => setBike((b) => ({ ...b, priming: false })), PRIME_MS);
    return () => window.clearTimeout(id);
  }, [bike.priming]);
  useEffect(() => {
    if (!bulbCheck) return;
    const id = window.setTimeout(() => setBulbCheck(false), BULB_MS);
    return () => window.clearTimeout(id);
  }, [bulbCheck]);
  useEffect(() => {
    if (!bike.eraseReady) return;
    let left = ERASE_SECONDS;
    const id = window.setInterval(() => {
      left -= 1;
      setErasing(left);
      if (left <= 0) setBike((b) => ({ ...b, eraseReady: false }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [bike.eraseReady]);
  /* Gira un momento antes de arrancar; en frío y sin dato de temperatura le cuesta más. */
  useEffect(() => {
    if (!bike.start) return;
    const id = window.setTimeout(
      () => {
        const next = fiSettle(bikeRef.current);
        setBike(next);
        setNotice(next.running ? "Arrancó." : seen.turning ? "No arranca." : "No gira.");
      },
      cold ? COLD_CRANK_MS : CRANK_MS,
    );
    return () => window.clearTimeout(id);
  }, [bike.start, cold, seen.turning]);

  const reset = (next: Work | null) => {
    setWork(next);
    setBike(newFi((next ?? fiCases[0]).fault));
    timeline.current = [];
    readKeys.current = new Set();
    repaired.current = [];
    setGauge(false);
    setFlow(null);
    setPlugged(false);
    setScreen("inicio");
    setHintLevel(-1);
    setHintHistory([]);
    setReport(null);
    setProbes(NO_PROBES);
    setArmed(null);
    setTurn("red");
    setBoxed(false);
    setSelection(null);
    setHover(null);
    setHoverPart(null);
    setHint(null);
    setNotice(null);
    setFeedback(null);
    setLog([]);
    setItems([]);
    setChanges([]);
    setPlacements([]);
    setDelivery("idle");
    setConfirm(null);
    setGaveUp(false);
    setBulbCheck(false);
    setDrag(null);
    setResetKey((k) => k + 1);
  };

  const busy = work !== null && log.length > 0 && delivery !== "done" && !gaveUp;
  const deal = () => {
    const fault = randomFault(free ? (work?.fault ?? null) : null);
    reset({ id: "libre", fault, complaint: complaintFor(fault) });
  };
  const switchMode = (toFree: boolean) => {
    setFree(toFree);
    reset(toFree ? null : fiCases[0]);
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
  /* Calcular la pista tarda un momento: va fuera del clic. */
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

  const toggleGauge = () => {
    if (bike.key) {
      setNotice("Cortá la llave y descargá la presión antes de tocar la línea de nafta.");
      return;
    }
    setNotice(null);
    if (!gauge && !items.some((i) => i.kind === "manometro")) setItems((i) => [...i, { kind: "manometro" }]);
    setLog((l) => [...l, gauge ? "Saqué el manómetro" : "Conecté el manómetro de nafta"]);
    setGauge(!gauge);
  };
  const togglePlug = () => {
    if (bike.jumper) {
      setNotice("El puente ocupa el conector de diagnóstico: sacalo primero.");
      return;
    }
    setNotice(null);
    if (!plugged && !items.some((i) => i.kind === "escaner")) setItems((i) => [...i, { kind: "escaner" }]);
    setLog((l) => [...l, plugged ? "Desenchufé el escáner" : "Enchufé el escáner"]);
    setScreen("inicio");
    setPlugged(!plugged);
  };
  const openScreen = (next: Screen) => {
    setScreen(next);
    recordScan(bike, next);
  };
  const eraseCodes = () => {
    if (bike.running) return "Apagá el motor y dejá la llave en ON para borrar.";
    const next = fiErase(bike);
    setBike(next);
    setDelivery("idle");
    setLog((l) => [...l, "Borré los códigos con el escáner"]);
    return next.stored.length ? "Se borró, pero el código volvió enseguida: la falla sigue presente." : null;
  };
  const actuate = (id: string) => {
    const t = TESTS.find((x) => x.id === id)!;
    if (bike.running || bike.start) return "Primero apagá el motor.";
    const text = fiActuate(bike, t.id) ? t.yes : t.no;
    setLog((l) => [...l, `Escáner, ${t.label.toLowerCase()}: ${text}`]);
    record(bike, "activar", t.id, "", `Escáner, ${t.label.toLowerCase()}: ${text.replace(/\.$/, "")}`);
    return text;
  };
  const measureFlow = () => {
    const missing = !boxed ? "Conectá la caja de pines: hay que poner el pin 8 a masa." : bike.running ? "Apagá el motor para medir el caudal." : !bike.key ? "Poné la llave en ON para que la bomba reciba tensión." : null;
    setNotice(missing);
    if (missing) return null;
    const value = fiFlow(bike);
    setFlow(value);
    setItems((i) => [...i, { kind: "caudal" }]);
    setLog((l) => [...l, `Caudal de la bomba: ${value} cm³ en 10 segundos`]);
    record(bike, "caudal", "", "", `Caudal de la bomba: ${value} cm³ en 10 segundos`);
    return value;
  };

  const toggleKey = () => {
    const key = !bike.key;
    const next = { ...bike, key, priming: key };
    setBulbCheck(key && fiObserve(next).bulb);
    update(next);
  };
  const toggleStart = () => {
    if (bike.running) {
      setBulbCheck(false);
      update({ ...bike, key: false });
      return;
    }
    if (!bike.key) {
      setNotice("Primero poné la llave en ON.");
      return;
    }
    setNotice(null);
    setDelivery("idle");
    const next = { ...bike, start: !bike.start };
    setBike(next);
    if (peakTool) recordProbes(next);
  };
  const toggleJumper = () => {
    if (plugged) {
      setNotice("El escáner ocupa el conector de diagnóstico: desenchufalo primero.");
      return;
    }
    setErasing(ERASE_SECONDS);
    setBulbCheck(false);
    setBike(setJumper(bike, !bike.jumper));
    setHintLevel(-1);
    setNotice(null);
    setDelivery("idle");
    setLog((l) => [...l, bike.jumper ? "Saqué el puente del conector de diagnóstico" : "Puse el puente en el conector de diagnóstico"]);
  };
  const toggleBox = () => {
    if (bike.key) {
      setNotice(`Cortá la llave antes de ${boxed ? "desconectar" : "conectar"} la caja de pines.`);
      return;
    }
    setNotice(null);
    if (!boxed && !items.some((i) => i.kind === "caja-pines")) setItems((i) => [...i, { kind: "caja-pines" }]);
    setLog((l) => [...l, boxed ? "Desconecté la caja de pines" : "Conecté la caja de pines"]);
    setBoxed(!boxed);
  };

  const place = (color: Color, point: string) => {
    const next = { ...probes, [color]: point };
    setProbes(next);
    setArmed(color === "red" && !next.black ? "black" : null);
    setTurn(color === "red" ? "black" : "red");
    setHint(null);
    if (!next.red || !next.black) return;
    recordProbes(bike, tool, next);
    const key = `${tool === "Lámpara" ? "lámpara" : "tester"}|${next.red}|${next.black}`;
    if (!placements.includes(key)) {
      setPlacements((p) => [...p, key]);
      setItems((i) => [...i, { kind: "medir" }]);
    }
    const value = tool === "Lámpara" ? fiTestLamp(bike, next.red, next.black) : peakTool ? peakText(fiPeak(bike, next.red, next.black)) : displayFor(fiMeasure(bike, mode, next.red, next.black), mode).main;
    setLog((l) => [...l, `${tool === "Lámpara" ? "Lámpara" : peakTool ? "Pico" : "Medí"} entre ${fiPointName(next.red!)} y ${fiPointName(next.black!)}: ${value}`]);
  };
  const onPin = (point: string) => (armed ? place(armed, point) : setHint("Armá primero una punta, roja o negra, y después elegí el punto."));

  const unplug = (id: string) => {
    setFeedback(bike.key ? KEY_NOTE : null);
    setLog((l) => [...l, `Desconecté: ${allConnectors.find((c) => c.id === id)?.name}`]);
    setItems((i) => [...i, { kind: "desconectar" }]);
    update({ ...bike, unplugged: [...bike.unplugged, id] });
  };
  const plug = (id: string) => {
    setFeedback(null);
    update({ ...bike, unplugged: bike.unplugged.filter((x) => x !== id) });
  };
  const changed = (r: { state: FiState; needed: boolean }, fix: FiFix, item: Item, text: string, note: string) => {
    repaired.current = [...repaired.current, fix];
    timeline.current.push({ kind: "change", text, needed: r.needed, fix });
    setHintLevel(-1);
    setFlow(null);
    setItems((i) => [...i, item]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, text]);
    setFeedback([note, bike.key && KEY_NOTE].filter(Boolean).join(" "));
    update(r.state);
  };
  const replace = (part: PartId) => {
    const r = fiReplace(bike, part as FiPartId);
    changed(r, { part: part as FiPartId }, { kind: "pieza", part }, parts[part].done ?? `Cambié por una nueva: ${parts[part].name}`, `Pieza cambiada.${part === "fiCentral" && !r.needed ? " Era la pieza más cara: conviene descartar antes cables y sensores." : ""}`);
  };
  const repair = (wire: string) => changed(fiRepairWire(bike, wire), { wire }, { kind: "cable" }, `Reparé el cable: ${allWires.find((w) => w.id === wire)?.name}`, "Cable reparado.");

  const result = delivery === "refused" ? fiDelivers(bike) : null;
  const deliver = () => {
    if (!fiDelivers(bike).ok) {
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
    saveLessonProgress(`fi-${current.id}`, { workshop: true });
    if (best[current.id] === undefined || bill.total < best[current.id]) writeBest({ ...best, [current.id]: bill.total });
  };

  const switchSection = (next: Section) => {
    setSection(next);
    if (next === "escaner" && plugged) recordScan(bike, screen);
    if (next === "nafta" || next === "escaner") return;
    setBoard(next);
    if (selection?.kind === "part" && !boards[next].boxes[selection.id]) setSelection(null);
    if (selection?.kind === "wire" && !boards[next].paths[selection.id]) setSelection(null);
  };
  /* Desde la moto se puede elegir una pieza que está en el otro tablero. */
  const selectPart = (id: PartId) => {
    setSelection({ kind: "part", id });
    if (id === "fiManguera") setSection("nafta");
    else if ((section === "fi-sensores" || section === "fi-alimentacion") && !layout.boxes[id]) switchSection(system === "fi-sensores" ? "fi-alimentacion" : "fi-sensores");
  };

  const tipAt = (color: Color): Pt | null => {
    if (drag?.color === color) return { x: drag.x, y: drag.y };
    const point = probes[color];
    return point ? (pos[point] ?? null) : null;
  };
  const motor = seen.turning ? ("gira" as const) : ("quieto" as const);
  const status: BoardStatus = { ...DARK, motor, spark: bike.running, fi: { mil: lit, pump: seen.pump, injecting: bike.running, jumper: bike.jumper, tilted: bike.tilted } };
  const boardProps = {
    system,
    bike: { ...REST, ...bike },
    status,
    pos,
    probes,
    tips: { red: tipAt("red"), black: tipAt("black") },
    selection,
    hover,
    onHover: setHover,
    onPin,
    onSelectPart: selectPart,
    onSelectWire: (id: string) => setSelection({ kind: "wire", id }),
    onDragStart: (color: Color, x: number, y: number) => setDrag({ color, x, y, snap: nearestPoint(pos, x, y) }),
    onDragMove: (x: number, y: number) => setDrag((d) => (d ? { ...d, x, y, snap: nearestPoint(pos, x, y) } : d)),
    onDragEnd: () => {
      if (drag?.snap && drag.snap !== probes[drag.color]) place(drag.color, drag.snap);
      setDrag(null);
    },
  };

  const names = both ? `${fiPointName(both.red)}  →  ${fiPointName(both.black)}` : probes.red ? `Roja: ${fiPointName(probes.red)}` : probes.black ? `Negra: ${fiPointName(probes.black)}` : null;
  const readout = hover ? fiPointName(hover) : (hint ?? (peakTool || tool === "Lámpara" ? null : shown.hint) ?? (armed ? `Elegí el punto para la punta ${armed === "red" ? "roja" : "negra"}.` : (names ?? "Pasá el cursor o usá Tab sobre un punto para ver su nombre.")));
  const symptoms = bike.running
    ? [seen.lag && "Responde mal al acelerar", seen.rough && bike.rpm < 2000 && "Ralentí irregular: se quiere apagar", seen.highIdle && bike.rpm < 3000 && "El ralentí queda acelerado", seen.weak && bike.rpm >= 4000 && "Le falta fuerza", seen.smoke && "Echa humo negro"].filter((x): x is string => Boolean(x))
    : bike.start && cold
      ? ["Le cuesta arrancar en frío"]
      : [];
  if (bike.running && symptoms.length === 0) symptoms.push("No se nota nada raro");

  return (
    <div className="space-y-4 xl:-mx-16">
      <header className="space-y-3">
        <BikeSwitch current="inyeccion" />
        <h1 className="text-3xl font-bold tracking-tight">Simulador de inyección</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">Leé la luz de falla, medí en los pines de la central y encontrá qué cable o qué sensor falla. Antes de entregar, borrá la memoria.</p>
      </header>

      <section aria-labelledby="casos" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="casos" className="sr-only">
          Casos
        </h2>
        <div role="tablist" aria-label="Modo de práctica" className="flex flex-wrap gap-2">
          {[false, true].map((mode) => (
            <Button key={String(mode)} role="tab" aria-selected={free === mode} variant={free === mode ? "default" : "outline"} onClick={() => (mode === free ? undefined : busy ? setConfirm(mode ? "free" : "guided") : switchMode(mode))} className="h-10">
              {mode ? "Práctica libre" : "Casos guiados"}
            </Button>
          ))}
        </div>
        {free ? (
          <div className="space-y-3">
            <Button onClick={() => (busy ? setConfirm("new") : deal())} className="h-10">
              Nueva moto
            </Button>
            <PracticeNumbers practice={practice} />
            {!work && <p className="text-base leading-relaxed text-slate-700">Tocá “Nueva moto” para recibir una con una falla al azar.</p>}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {fiCases.map((c) => (
              <Button key={c.id} variant={c.id === caseId ? "default" : "outline"} aria-pressed={c.id === caseId} onClick={() => reset(c)} className="h-auto min-h-10 py-2">
                Caso {c.id}
                {progress[`fi-${c.id}`]?.workshop && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">Resuelto</span>}
                {best[c.id] !== undefined && <span className="ml-2 text-xs font-semibold">Mejor: {best[c.id]} créditos</span>}
              </Button>
            ))}
          </div>
        )}
        {confirm && (
          <div role="group" aria-label="Confirmar" className="flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 p-3">
            <p className="text-sm font-semibold text-amber-950">{confirm === "giveup" ? "¿Rendirse y ver la falla?" : "¿Dejar esta moto sin terminar?"}</p>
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
        {work && gaveUp && (
          <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
            La falla era: {fiFaultInfo(current.fault).explanation}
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
      <div className="sticky top-0 z-30 bg-slate-50 pt-1">
        <Toolbar tools={TOOLS} peak={peak === null ? null : peakText(peak)} mode={tool} onMode={(t) => { setTool(t); recordProbes(bike, t); }} armed={armed} onArm={(c) => { setArmed(c); setHint(null); }} onRetire={() => { setProbes(NO_PROBES); setArmed(null); setTurn("red"); setHint(null); }} reading={reading} lamp={lamp} readout={readout} probesSet={Boolean(probes.red || probes.black)} />
      </div>
      <div className="z-20 space-y-2 bg-slate-50 pb-2 md:sticky md:top-[108px]">
        <section aria-label="La moto" className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 md:flex md:items-center">
          <Button variant="outline" aria-pressed={bike.key} onClick={toggleKey} className={control(bike.key)}>
            Llave: {bike.key ? "ON" : "OFF"}
          </Button>
          <Button variant="outline" aria-pressed={bike.start || bike.running} onClick={toggleStart} className={control(bike.start || bike.running)}>
            {bike.running ? "Apagar" : bike.start ? "Soltar el arranque" : "Dar arranque"}
          </Button>
          {bike.running ? (
            <label className="col-span-2 flex flex-[1.6] items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold">
              <span className="whitespace-nowrap tabular-nums">{bike.rpm.toLocaleString("es-AR")} rpm</span>
              <input type="range" min={fiIdle(bike)} max={8000} step={200} value={bike.rpm} aria-label="Acelerador" onChange={(e) => update({ ...bike, rpm: Number(e.target.value) })} className="min-w-0 flex-1 accent-slate-900" />
            </label>
          ) : (
            <Button variant="outline" aria-pressed={bike.throttleOpen} onClick={() => update({ ...bike, throttleOpen: !bike.throttleOpen })} className={control(bike.throttleOpen)}>
              Acelerador: {bike.throttleOpen ? "a fondo" : "cerrado"}
            </Button>
          )}
          <Button variant="outline" aria-pressed={bike.hot} disabled={!bike.hot && !bike.running} onClick={() => update({ ...bike, hot: !bike.hot })} className={control(bike.hot)}>
            {bike.hot ? "Motor caliente: dejar enfriar" : "Motor frío: calentar"}
          </Button>
          <Button variant="outline" aria-pressed={bike.tilted} onClick={() => update({ ...bike, tilted: !bike.tilted })} className={control(bike.tilted)}>
            Moto: {bike.tilted ? "inclinada" : "derecha"}
          </Button>
        </section>
      </div>
      {notice && (
        <p role="alert" className="rounded-lg bg-white p-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-300">
          {notice}
        </p>
      )}
      <ul aria-label="Estado de la moto" className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-slate-200">
        <li>{bike.running ? `Motor: en marcha a ${bike.rpm.toLocaleString("es-AR")} rpm` : seen.turning ? "Motor: gira" : "Motor: apagado"}</li>
        <li>Bomba de nafta: {seen.pump ? "funcionando" : "parada"}</li>
        {symptoms.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      <div className="grid gap-4 md:grid-cols-2">
        <FaultLight light={bike.key ? seen.light : "apagada"} shown={seen.shown} bulbCheck={bulbCheck} reduced={reduced} jumper={bike.jumper} erasing={bike.eraseReady ? erasing : null} onJumper={toggleJumper} />
        <PinBox connected={boxed} onConnect={toggleBox} probes={probes} onPin={(point) => place(armed ?? turn, point)} />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div role="tablist" aria-label="Sistema" className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <Button key={s.id} role="tab" aria-selected={section === s.id} variant={section === s.id ? "default" : "outline"} onClick={() => switchSection(s.id)} className="h-10">
              {s.label}
            </Button>
          ))}
        </div>
        {(section === "fi-sensores" || section === "fi-alimentacion") && (
        <div role="tablist" aria-label="Vista" className="flex gap-2">
          {(["circuito", "moto"] as const).map((v) => (
            <Button key={v} role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} onClick={() => setView(v)} className="h-10">
              {v === "moto" ? "Moto" : "Circuito"}
            </Button>
          ))}
        </div>
        )}
      </div>

      {section === "escaner" ? (
        <Scanner
          plugged={plugged}
          on={seen.scanner.on}
          link={seen.scanner.link}
          screen={screen}
          onPlug={togglePlug}
          onScreen={openScreen}
          onErase={eraseCodes}
          onTest={actuate}
          vehicle={{
            name: "Moto 150 a inyección",
            protocol: "línea K",
            info: [
              ["Vehículo", "Moto 150 a inyección, un cilindro"],
              ["Comunicación", "Línea K, pin 30 de la central"],
              ["Conector", "Rojo, de 4 vías"],
              ["Códigos guardados", String(bike.stored.length)],
            ],
            codes: { present: codeText(seen.codes), stored: codeText(bike.stored) },
            channels: scanData ? CHANNELS.map((c) => ({ ...c, value: scanData[c.id] })) : [],
            tests: TESTS,
          }}
        />
      ) : section === "nafta" ? (
        <FuelPanel gauge={gauge} pressure={fiPressure(bike)} flow={flow} pumping={seen.pump} injecting={bike.running} reduced={reduced} selected={selectedPart} onGauge={toggleGauge} onFlow={measureFlow} onSelect={selectPart} />
      ) : view === "circuito" ? (
        <section aria-label="Tablero" className="overflow-x-auto rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <Board {...boardProps} />
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0 space-y-3">
            <div className="relative h-[460px] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
              <BikeScene
                system={system}
                selected={selectedPart}
                hovered={hoverPart}
                seeInside={seeInside}
                status={{ ...REST, ...DARK, motor, spark: bike.running, running: bike.running, key: bike.key, start: bike.start, blown: bike.blown, mil: lit }}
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
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelection(null);
                    setResetKey((k) => k + 1);
                  }}
                  className="h-9 bg-white"
                >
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
              . Adaptado: texturas reducidas. Las piezas internas son esquemáticas y su ubicación es aproximada.
            </p>
          </div>
          <section aria-labelledby="primer-plano" className="min-w-0 space-y-3 self-start rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 md:row-span-2">
            <h2 id="primer-plano" className="px-2 pt-1 text-lg font-semibold">
              Primer plano
            </h2>
            {selectedPart && layout.boxes[selectedPart] ? (
              <div className="overflow-x-auto">
                <Board {...boardProps} focus={selectedPart} />
              </div>
            ) : (
              <p className="px-2 pb-6 text-sm leading-relaxed text-slate-600">Tocá una pieza en la moto para ver sus conexiones de cerca.</p>
            )}
            {selectedPart && (
              <Button variant="outline" disabled={!armed} onClick={() => onPin(GROUND)} className="w-full">
                Poner la punta armada en masa
              </Button>
            )}
          </section>
          <ul aria-label="Piezas" className="grid content-start gap-2 sm:grid-cols-2">
            {PART_IDS.map((id) => (
              <li key={id}>
                <Button variant="outline" aria-pressed={selectedPart === id} onClick={() => selectPart(id)} className="h-auto w-full flex-col items-start gap-0 whitespace-normal py-2 text-left">
                  <span className="font-semibold">{parts[id].name}</span>
                  <span className="text-xs text-slate-600">{spots[id].place}</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <SelectionPanel bike={bike} selection={selection} feedback={feedback} onUnplug={unplug} onPlug={plug} onReplace={replace} onRepairWire={repair} />
        <div className="space-y-6">
          <InvoicePanel bill={bill} note={costNote} />
          <HintPanel level={hintLevel} history={hintHistory} disabled={delivery === "done" || gaveUp || hintBusy} onAsk={askHint} />
          <DeliveryPanel
            state={delivery}
            reason={result?.reason}
            explanation={fiFaultInfo(current.fault).explanation}
            measured={placements.length}
            changed={changes.length}
            unnecessary={changes.filter((needed) => !needed).length}
            total={bill.total}
            best={best[current.id]}
            free={free}
            onDeliver={deliver}
            onNext={() => (free ? deal() : reset(fiCases[(fiCases.findIndex((c) => c.id === caseId) + 1) % fiCases.length]))}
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
