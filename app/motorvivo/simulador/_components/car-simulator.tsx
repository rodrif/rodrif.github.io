"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { saveLessonProgress, useProgress } from "../../_components/progress";
import { BeforeYouStart, lessonLink } from "../../_components/lesson-links";
import { useReducedMotion } from "../../_components/use-reduced-motion";
import { carCases } from "../car-cases.ts";
import { complaintFor, discard, hint as hintText, narrow, placesLeft, randomFault, scanShows, shortPath, stepItems, stepText, suspectsFor, type CarReading, type CarTool } from "../car-diagnosis.ts";
import { carModules, carWires, type CarModule } from "../car-net.ts";
import { CODE_TEXT, GROUND, VIA, carDecay, carDelivers, carErase, carFaultInfo, carMeasure, carObserve, carPointName, carRepair, carScope, carSettle, cures, newCar, type CarCode, type CarFault, type CarFix, type CarState } from "../car.ts";
import { mainLesson } from "../../lesson-links.ts";
import { costNote, invoice, type Item } from "../costs.ts";
import { bestStore, EMPTY_PRACTICE, parseBest, practiceStore } from "../practice-store.ts";
import { BikeSwitch } from "./bike-switch.tsx";
import type { Color } from "./board.tsx";
import { CarDash } from "./car-dash.tsx";
import { CarDetail, PinStrip } from "./car-detail.tsx";
import { CarScope, type ScopePlace } from "./car-scope.tsx";
import { HintPanel, PracticeNumbers, ReportPanel, type Report } from "./guide-panels.tsx";
import { Toolbar, displayFor, type Tool } from "./meter.tsx";
import { NetView, type NetSelection } from "./net-view.tsx";
import { DeliveryPanel, InvoicePanel, LogPanel } from "./panels.tsx";
import { nextProbe } from "./probe-picker.tsx";
import { Scanner, type Screen } from "./scanner.tsx";

type Probes = Record<Color, string | null>;
type Section = "auto" | "escaner" | "osciloscopio";
type Work = { id: string; fault: CarFault; complaint: string };
type Entry = { kind: "reading"; text: string; reading: CarReading } | { kind: "change"; text: string; needed: boolean; fix: CarFix };
type Confirm = null | "giveup" | "new" | "guided" | "free";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "auto", label: "El auto y la red" },
  { id: "escaner", label: "Escáner" },
  { id: "osciloscopio", label: "Osciloscopio" },
];
const GROUPS = [
  { id: "motor", label: "Red del motor" },
  { id: "carroceria", label: "Red de carrocería y tablero" },
] as const;
const PLACES: ScopePlace[] = [
  { id: "dlc", label: "Conector de diagnóstico", points: ["dlc.6~", "dlc.14~"], bus: "motor" },
  { id: "tablero", label: "Tablero", points: ["tablero.30~", "tablero.29~"], bus: "motor" },
  { id: "abs", label: "ABS", points: ["abs.1~", "abs.17~"], bus: "motor" },
  { id: "eps", label: "Dirección", points: ["eps.5~", "eps.3~"], bus: "motor" },
  { id: "micu", label: "Carrocería", points: ["micu.Q3~"], bus: "carroceria" },
];
/* Se empieza en el conector de diagnóstico: es donde primero se mide. */
const START: NetSelection = { kind: "module", id: "dlc" };
const TOOLS: Tool[] = ["V", "Ω"];
const NO_PROBES: Probes = { red: null, black: null };
const IDLE = 800;
const KEY_NOTE = "Conviene cortar la llave antes de desconectar: los demás módulos guardan códigos por el que falta.";
const practiceNumbers = practiceStore("motorvivo:car-practice");
const bests = bestStore("motorvivo:car-best");
const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
const control = (active: boolean) => `h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${active ? on : "bg-white text-slate-900"}`;

const listCodes = (list: CarCode[]) => list.map((c) => c.code).join(", ") || "ninguno";

function buildReport(fault: CarFault, timeline: Entry[]): Report {
  let left = suspectsFor(fault);
  const total = placesLeft(left);
  const lines = timeline.map((t) => {
    const before = placesLeft(left);
    if (t.kind === "change") {
      left = discard(left, [t.fix]);
      return `${t.text}: ${cures(fault, t.fix) ? "era la falla" : "no era necesario"}`;
    }
    left = narrow(left, fault, t.reading);
    const after = placesLeft(left);
    return before > after ? `${t.text}: descartó ${before - after}, ${after === 1 ? "quedaba 1" : `quedaban ${after}`}` : `${t.text}: no descartó nada`;
  });
  const steps = shortPath(fault);
  const path = steps.length ? steps.map((s) => `${stepText(s)} → ${placesLeft(s.next) === 1 ? "queda 1" : `quedan ${placesLeft(s.next)}`}`) : ["La queja ya alcanzaba: solo una falla se comporta así."];
  const { fix } = carFaultInfo(fault);
  const repair: Item = "module" in fix ? { kind: "modulo", module: fix.module } : { kind: "cable" };
  return { total, lines, path, cost: invoice([...stepItems(steps), repair]).total, lesson: lessonLink(mainLesson("red", /B$|B:|^corto:B|central-H|tablero-masa/.test(fault) ? "9" : "1")) };
}

export function CarSimulator() {
  const progress = useProgress();
  const reduced = useReducedMotion();
  const [free, setFree] = useState(false);
  /* Nada en el banco: práctica libre antes de pedir un auto. */
  const [work, setWork] = useState<Work | null>(carCases[0]);
  const current: Work = work ?? carCases[0];
  const caseId = work?.id;
  const [car, setCar] = useState<CarState>(() => newCar(carCases[0].fault));
  const [section, setSection] = useState<Section>("auto");
  const [selection, setSelection] = useState<NetSelection>(START);
  const [tool, setTool] = useState<Tool>("Ω");
  const [probes, setProbes] = useState<Probes>(NO_PROBES);
  const [active, setActive] = useState<Color>("red");
  const [place, setPlace] = useState(PLACES[0].id);
  const [plugged, setPlugged] = useState(false);
  const [screen, setScreen] = useState<Screen>("inicio");
  const [fuse, setFuse] = useState<string | null>(null);
  const [selfTest, setSelfTest] = useState<string | null>(null);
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
  const timeline = useRef<Entry[]>([]);
  const readKeys = useRef(new Set<string>());
  const repaired = useRef<CarFix[]>([]);
  const practice = useSyncExternalStore(practiceNumbers.subscribe, practiceNumbers.read, () => EMPTY_PRACTICE);
  const bestRaw = useSyncExternalStore(bests.subscribe, bests.read, () => "{}");
  const best = useMemo(() => parseBest(bestRaw), [bestRaw]);

  const signs = useMemo(() => carObserve(car), [car]);
  const scan = useMemo(() => scanShows(car), [car]);
  const mode = tool === "V" ? "V" : "Ω";
  const reading = probes.red && probes.black ? carMeasure(car, mode, probes.red, probes.black) : null;
  const shown = displayFor(reading, mode);
  const bill = useMemo(() => invoice(items), [items]);
  const scopePlace = PLACES.find((p) => p.id === place)!;
  const traces = useMemo(() => scopePlace.points.map((p) => carScope(car, p)), [car, scopePlace]);

  /* Guarda una lectura para las pistas y el informe, sin repetir la misma en las mismas condiciones. */
  const record = (state: CarState, t: CarTool, red: string, black: string, text: string) => {
    if (!state.fault) return;
    const key = JSON.stringify([t, red, black, state.key, state.running, state.unplugged, repaired.current.length]);
    if (readKeys.current.has(key)) return;
    readKeys.current.add(key);
    timeline.current.push({ kind: "reading", text, reading: { tool: t, red, black, car: state, repaired: [...repaired.current] } });
    setHintLevel(-1);
  };
  const without = (state: CarState) => (state.unplugged.length ? `, desconectado: ${state.unplugged.map((m) => carModules[m].name).join(", ")}` : "");
  const recordProbes = (state: CarState, t: Tool = tool, at: Probes = probes) => {
    if (!at.red || !at.black) return;
    /* Tensión sin llave, o resistencia con llave: no aportan. */
    if ((t === "V") !== state.key) return;
    const kind = t === "V" ? "V" : "Ω";
    record(state, kind, at.red, at.black, `${kind === "V" ? "Tensión" : "Resistencia"} entre ${carPointName(at.red)} y ${carPointName(at.black)}${without(state)}: ${displayFor(carMeasure(state, kind, at.red, at.black), kind).main}`);
  };
  const recordScan = (state: CarState, at: Screen) => {
    if (!state.key || (at !== "red" && at !== "codigos")) return;
    const { answers, present, stored } = scanShows(state);
    const silent = (Object.keys(answers) as CarModule[]).filter((m) => !answers[m]).map((m) => carModules[m].name);
    record(state, "escaner", "", "", `Escáner${without(state)}: ${silent.length ? `no contesta ${silent.join(", ")}` : "contestan todos"}; códigos presentes: ${listCodes(present)}; guardados: ${listCodes(stored)}`);
  };
  const recordScope = (state: CarState, p: ScopePlace) => {
    if (!state.key) return;
    const alive = p.points.some((x) => Math.abs(carScope(state, x).talk - carScope(state, x).rest) > 0.3);
    record(state, "osc", p.points[0], p.points[1] ?? "", `Osciloscopio en ${p.label.toLowerCase()}${without(state)}: ${alive ? "hay mensajes" : "líneas planas"}`);
  };

  /* Cada cambio pasa por carSettle: los módulos guardan lo que detectan. */
  const update = (next: CarState) => {
    const settled = carSettle(next);
    setCar(settled);
    setNotice(null);
    setSelfTest(null);
    setDelivery("idle");
    recordProbes(settled);
    if (section === "escaner" && plugged) recordScan(settled, screen);
    if (section === "osciloscopio") recordScope(settled, scopePlace);
  };

  const reset = (next: Work | null) => {
    setWork(next);
    setCar(newCar((next ?? carCases[0]).fault));
    timeline.current = [];
    readKeys.current = new Set();
    repaired.current = [];
    setSection("auto");
    setSelection(START);
    setProbes(NO_PROBES);
    setActive("red");
    setPlugged(false);
    setScreen("inicio");
    setFuse(null);
    setSelfTest(null);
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
    reset({ id: "libre", fault, complaint: complaintFor(fault) });
  };
  const switchMode = (toFree: boolean) => {
    setFree(toFree);
    reset(toFree ? null : carCases[0]);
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
    setLog((l) => [...l, `Medí entre ${carPointName(next.red!)} y ${carPointName(next.black!)}: ${displayFor(carMeasure(car, mode, next.red!, next.black!), mode).main}`]);
  };
  const unplug = (m: CarModule) => {
    setFeedback([m === "srs" && "Primero se desconectó la batería y se esperaron 3 minutos.", car.key && KEY_NOTE].filter(Boolean).join(" ") || null);
    setLog((l) => [...l, `Desconecté: ${carModules[m].name}`]);
    setItems((i) => [...i, { kind: "desconectar" }]);
    update({ ...car, unplugged: [...car.unplugged, m] });
  };
  const plug = (m: CarModule) => {
    setFeedback(null);
    update({ ...car, unplugged: car.unplugged.filter((x) => x !== m) });
  };
  const change = (fix: CarFix, item: Item, text: string, note: string) => {
    const r = carRepair(car, fix);
    repaired.current = [...repaired.current, fix];
    timeline.current.push({ kind: "change", text, needed: r.needed, fix });
    setHintLevel(-1);
    setFuse(null);
    setItems((i) => [...i, item]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, text]);
    setFeedback([note, car.key && KEY_NOTE].filter(Boolean).join(" "));
    update(r.state);
  };
  const replace = (m: CarModule) => change({ module: m }, { kind: "modulo", module: m }, m === "fusibles" ? "Cambié el fusible Nº 11" : `Cambié por uno nuevo: ${carModules[m].name}`, m === "fusibles" ? "Fusible cambiado." : "Módulo cambiado. En un auto real, además, hay que programarlo.");
  const repairWire = (id: string) => change({ wire: id }, { kind: "cable" }, `Reparé el cable: ${carWires.find((w) => w.id === id)?.name}`, "Cable reparado.");
  const lookFuse = () => {
    const text = `Fusible Nº 11: ${car.blown ? "está cortado" : "está sano"}`;
    setFuse(`${text}.`);
    setItems((i) => [...i, { kind: "medir" }]);
    setLog((l) => [...l, text]);
    record(car, "fusibles", "", "", text);
  };
  const runSelfTest = () => {
    const text = signs.selfTest === null ? "El tablero no prende" : signs.selfTest ? `Err ${signs.selfTest}` : "Sin errores";
    setSelfTest(text);
    setLog((l) => [...l, `Autodiagnóstico del tablero: ${text}`]);
    record(car, "prueba-tablero", "", "", `Autodiagnóstico del tablero: ${text}`);
  };
  const togglePlug = () => {
    if (!plugged && !items.some((i) => i.kind === "escaner")) setItems((i) => [...i, { kind: "escaner" }]);
    setLog((l) => [...l, plugged ? "Desenchufé el escáner" : "Enchufé el escáner"]);
    setScreen("inicio");
    setPlugged(!plugged);
  };
  const openScreen = (next: Screen) => {
    setScreen(next);
    recordScan(car, next);
  };
  const eraseCodes = () => {
    const next = carErase(car);
    setCar(next);
    setDelivery("idle");
    setLog((l) => [...l, "Borré los códigos con el escáner"]);
    if (!next.stored.length) return null;
    return scanShows(next).stored.length ? "Se borró, pero hay códigos que volvieron enseguida: la falla sigue presente." : "Se borraron los módulos que contestan. Los que no contestan siguen con los suyos.";
  };
  const openSection = (next: Section) => {
    setSection(next);
    if (next === "escaner" && plugged) recordScan(car, screen);
    if (next === "osciloscopio") {
      if (!placements.includes("osc")) {
        setPlacements((p) => [...p, "osc"]);
        setItems((i) => [...i, { kind: "medir" }]);
      }
      recordScope(car, scopePlace);
    }
  };
  const choosePlace = (id: string) => {
    setPlace(id);
    recordScope(car, PLACES.find((p) => p.id === id)!);
  };

  const refusal = delivery === "refused" ? carDelivers(car).reason : null;
  const deliver = () => {
    if (!carDelivers(car).ok) {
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
    saveLessonProgress(`car-${current.id}`, { workshop: true });
    if (best[current.id] === undefined || bill.total < best[current.id]) bests.write({ ...best, [current.id]: bill.total });
  };

  const withText = (list: CarCode[]) => list.map((c) => ({ code: c.code, text: CODE_TEXT[c.code], from: carModules[c.module].name }));
  const rpm = car.running ? IDLE : 0;
  const { answers } = signs;
  const readout = shown.hint ?? (probes.red && probes.black ? `${carPointName(probes.red)}  →  ${carPointName(probes.black)}` : probes.red ? `Roja: ${carPointName(probes.red)}` : probes.black ? `Negra: ${carPointName(probes.black)}` : "Tocá un pin para poner la punta elegida.");

  return (
    <div className="space-y-4 xl:-mx-16">
      <header className="space-y-3">
        <BikeSwitch current="auto" />
        <h1 className="text-3xl font-bold tracking-tight">Simulador de red CAN</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">En un auto moderno los módulos comparten sus datos por una red. Averiguá quién dejó de hablar y por qué: puede ser el módulo, un cable o su alimentación.</p>
        <details className="max-w-3xl text-sm leading-relaxed text-slate-800">
          <summary className="cursor-pointer font-semibold">La red en un minuto</summary>
          <p className="mt-2">
            <strong className="font-semibold">Red del motor:</strong> dos cables, CAN-H y CAN-L. El dato es la diferencia entre los dos, y por eso resiste bien las interferencias. En cada punta hay una resistencia de 120 Ω: medidas juntas, con la llave cortada, dan cerca de 60.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">Red de carrocería:</strong> un solo cable, más lenta, para puertas, luces y control remoto.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">El tablero</strong> está en las dos y pasa los datos de una a la otra. Cada módulo guarda un código por cada uno que deja de escuchar: si varios señalan al mismo, ese es el que falta.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">La línea K</strong> es otro cable, por el que el escáner habla con algunos módulos aunque la red esté caída.
          </p>
        </details>
      </header>

      <section aria-labelledby="casos" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="casos" className="sr-only">
          Casos
        </h2>
        <div role="tablist" aria-label="Modo de práctica" className="flex flex-wrap gap-2">
          {[false, true].map((free2) => (
            <Button key={String(free2)} role="tab" aria-selected={free === free2} variant={free === free2 ? "default" : "outline"} onClick={() => (free2 === free ? undefined : busy ? setConfirm(free2 ? "free" : "guided") : switchMode(free2))} className="h-10">
              {free2 ? "Práctica libre" : "Casos guiados"}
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
                {carCases
                  .filter((c) => c.group === g.id)
                  .map((c) => (
                    <Button key={c.id} variant={c.id === caseId ? "default" : "outline"} aria-pressed={c.id === caseId} onClick={() => reset(c)} className="h-auto min-h-10 py-2">
                      Caso {c.id}
                      {progress[`car-${c.id}`]?.workshop && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">Resuelto</span>}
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
        {work && !free && <BeforeYouStart sim="red" id={current.id} />}
        {work && gaveUp && (
          <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
            La falla era: {carFaultInfo(current.fault).explanation}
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
          <div className="sticky top-0 z-30 space-y-2 bg-slate-50 py-1">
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
            <section aria-label="El auto" className="flex gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200">
              <Button variant="outline" aria-pressed={car.key} onClick={() => update({ ...car, key: !car.key, running: false })} className={control(car.key)}>
                Llave: {car.key ? "ON" : "OFF"}
              </Button>
              <Button variant="outline" aria-pressed={car.running} disabled={!car.key} onClick={() => (car.unplugged.includes("central") ? setNotice("Sin la central del motor no arranca.") : update({ ...car, running: !car.running }))} className={control(car.running)}>
                {car.running ? "Apagar el motor" : "Arrancar el motor"}
              </Button>
            </section>
          </div>
          {notice && (
            <p role="alert" className="rounded-lg bg-white p-3 text-sm font-semibold ring-1 ring-slate-300">
              {notice}
            </p>
          )}

          <CarDash on={car.key} running={car.running} signs={signs} reduced={reduced} selfTest={selfTest} onSelfTest={runSelfTest} />

          <div role="tablist" aria-label="Herramienta" className="flex flex-wrap gap-2">
            {SECTIONS.map((s) => (
              <Button key={s.id} role="tab" aria-selected={section === s.id} variant={section === s.id ? "default" : "outline"} onClick={() => openSection(s.id)} className="h-10">
                {s.label}
              </Button>
            ))}
          </div>

          {section === "auto" && (
            <section aria-label="Red" className="space-y-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              {selection?.kind === "module" ? (
                <PinStrip car={car} module={selection.id} probes={probes} active={active} onPick={setActive} onPin={(point) => put(active, point)} onGround={() => put(active, GROUND)} onUnplug={unplug} onPlug={plug} />
              ) : (
                <p className="rounded-lg bg-slate-100 p-3 text-sm">Tocá un módulo del dibujo para ver sus pines acá. El cable elegido se repara más abajo.</p>
              )}
              <div className="overflow-x-auto">
                <NetView car={car} selection={selection} probes={probes} onSelect={setSelection} onPin={(point) => put(active, point)} />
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
              onScreen={openScreen}
              onErase={eraseCodes}
              onTest={() => ""}
              help="Muestra qué módulos contestan y qué guardó cada uno. Que un módulo conteste no quiere decir que los demás lo escuchen."
              silent="Ningún módulo contesta. Poné la llave en ON."
              vehicle={{
                name: "Auto 1.5, cuatro cilindros",
                protocol: "CAN y línea K",
                info: [
                  ["Vehículo", "Auto 1.5, cuatro cilindros"],
                  ["Red del motor", "CAN de dos cables, 500 kbps"],
                  ["Red de carrocería", "CAN de un cable, 33,33 kbps"],
                  ["Conector", "16 vías: 6 CAN-H, 14 CAN-L, 7 línea K"],
                ],
                modules: (Object.keys(answers) as CarModule[]).map((m) => ({ name: carModules[m].name, answers: Boolean(answers[m]), via: VIA[m]! })),
                codes: { present: withText(scan.present), stored: withText(scan.stored) },
                channels: [
                  { id: "central", label: "Régimen, en la central", unit: "rpm", digits: 0, min: 0, max: 6000, value: answers.central ? rpm : null },
                  { id: "tablero", label: "Régimen que recibe el tablero", unit: "rpm", digits: 0, min: 0, max: 6000, value: answers.tablero && signs.engine ? rpm : null },
                  { id: "micu", label: "Régimen que recibe la carrocería", unit: "rpm", digits: 0, min: 0, max: 6000, value: answers.micu && signs.autoLock ? rpm : null },
                  { id: "bateria", label: "Batería", unit: "V", digits: 1, min: 0, max: 16, value: car.running ? 14.1 : 12.4 },
                ],
                tests: [],
              }}
            />
          )}
          {section === "osciloscopio" && <CarScope places={PLACES} place={scopePlace} onPlace={choosePlace} traces={traces} decay={scopePlace.bus === "motor" ? carDecay(car) : 0.08} on={car.key} />}

          <div className="grid gap-6 md:grid-cols-2">
            <CarDetail selection={selection} feedback={feedback} fuse={fuse} onReplace={replace} onRepair={repairWire} onWire={(id) => setSelection({ kind: "wire", id })} onFuse={lookFuse} />
            <div className="space-y-6">
              <InvoicePanel bill={bill} note={costNote} />
              <HintPanel level={hintLevel} history={hintHistory} disabled={delivery === "done" || gaveUp || hintBusy} onAsk={askHint} />
              <DeliveryPanel
                state={delivery}
                vehicle="auto"
                reason={refusal}
                explanation={carFaultInfo(current.fault).explanation}
                measured={placements.length}
                changed={changes.length}
                unnecessary={changes.filter((needed) => !needed).length}
                total={bill.total}
                best={best[current.id]}
                free={free}
                onDeliver={deliver}
                onNext={() => (free ? deal() : reset(carCases[(carCases.findIndex((c) => c.id === caseId) + 1) % carCases.length]))}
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
