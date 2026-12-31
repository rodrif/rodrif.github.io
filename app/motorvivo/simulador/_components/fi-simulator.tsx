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
import { fiCases } from "../fi-cases.ts";
import type { FiPartId } from "../fi-circuit.ts";
import { FI_IDLE, fiDelivers, fiFaultInfo, fiMeasure, fiObserve, fiPeak, fiPointName, fiRepairWire, fiReplace, fiSettle, fiTestLamp, newFi, setJumper, type FiState } from "../fi.ts";
import { BikeSwitch } from "./bike-switch.tsx";
import { Board, type BoardStatus, type Color, type Selection } from "./board.tsx";
import { FaultLight } from "./fault-light.tsx";
import { nearestPoint, pointPositions, type Pt } from "./geometry.ts";
import { Toolbar, displayFor, type Tool } from "./meter.tsx";
import { DeliveryPanel, InvoicePanel, LogPanel, SelectionPanel } from "./panels.tsx";
import { PinBox } from "./pin-box.tsx";

const BikeScene = dynamic(() => import("./bike-scene.tsx"), { ssr: false, loading: () => <p className="flex h-full items-center justify-center text-sm text-slate-600">Cargando la moto…</p> });

type Probes = Record<Color, string | null>;
type Drag = { color: Color; x: number; y: number; snap: string | null };
type System = "fi-sensores" | "fi-alimentacion";
const SYSTEMS: { id: System; label: string }[] = [
  { id: "fi-sensores", label: "Sensores" },
  { id: "fi-alimentacion", label: "Alimentación" },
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
  const [caseId, setCaseId] = useState(fiCases[0].id);
  const current = fiCases.find((c) => c.id === caseId) ?? fiCases[0];
  const [bike, setBike] = useState<FiState>(() => newFi(fiCases[0].fault));
  const [system, setSystem] = useState<System>("fi-sensores");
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
  const [confirming, setConfirming] = useState(false);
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
  const bill = useMemo(() => invoice(items), [items]);
  const selectedPart = selection?.kind === "part" ? selection.id : null;
  const cold = seen.hardCold && !bike.hot;
  const lit = bulbCheck || (seen.light !== "apagada" && bike.key);

  /* Cada cambio pasa por fiSettle: el motor se para solo y la central guarda lo que detecta. */
  const update = (next: FiState) => {
    setBike(fiSettle(next));
    setNotice(null);
    setDelivery("idle");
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

  const reset = (id: string) => {
    const c = fiCases.find((x) => x.id === id) ?? fiCases[0];
    setCaseId(c.id);
    setBike(newFi(c.fault));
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
    setConfirming(false);
    setGaveUp(false);
    setBulbCheck(false);
    setDrag(null);
    setResetKey((k) => k + 1);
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
    setBike({ ...bike, start: !bike.start });
  };
  const toggleJumper = () => {
    setErasing(ERASE_SECONDS);
    setBulbCheck(false);
    setBike(setJumper(bike, !bike.jumper));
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
  const changed = (r: { state: FiState; needed: boolean }, item: Item, text: string, note: string) => {
    setItems((i) => [...i, item]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, text]);
    setFeedback([note, bike.key && KEY_NOTE].filter(Boolean).join(" "));
    update(r.state);
  };
  const replace = (part: PartId) => {
    const r = fiReplace(bike, part as FiPartId);
    changed(r, { kind: "pieza", part }, `Cambié por una nueva: ${parts[part].name}`, `Pieza cambiada.${part === "fiCentral" && !r.needed ? " Era la pieza más cara: conviene descartar antes cables y sensores." : ""}`);
  };
  const repair = (wire: string) => changed(fiRepairWire(bike, wire), { kind: "cable" }, `Reparé el cable: ${allWires.find((w) => w.id === wire)?.name}`, "Cable reparado.");

  const result = delivery === "refused" ? fiDelivers(bike) : null;
  const deliver = () => {
    if (!fiDelivers(bike).ok) {
      setDelivery("refused");
      return;
    }
    setDelivery("done");
    if (gaveUp) return;
    saveLessonProgress(`fi-${current.id}`, { workshop: true });
    if (best[current.id] === undefined || bill.total < best[current.id]) writeBest({ ...best, [current.id]: bill.total });
  };

  const switchSystem = (next: System) => {
    setSystem(next);
    if (selection?.kind === "part" && !boards[next].boxes[selection.id]) setSelection(null);
    if (selection?.kind === "wire" && !boards[next].paths[selection.id]) setSelection(null);
  };
  /* Desde la moto se puede elegir una pieza que está en el otro tablero. */
  const selectPart = (id: PartId) => {
    setSelection({ kind: "part", id });
    if (!layout.boxes[id]) setSystem(system === "fi-sensores" ? "fi-alimentacion" : "fi-sensores");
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
  const symptom = bike.running ? (seen.lag ? "Responde mal al acelerar" : "No se nota nada raro") : bike.start && cold ? "Le cuesta arrancar en frío" : null;

  return (
    <div className="space-y-4 xl:-mx-16">
      <header className="space-y-3">
        <BikeSwitch current="inyeccion" />
        <h1 className="text-3xl font-bold tracking-tight">Simulador de inyección</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">Leé la luz de falla, medí en los pines de la central y encontrá qué cable o qué sensor falla. Antes de entregar, borrá la memoria.</p>
      </header>

      <section aria-labelledby="casos" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="casos" className="text-base font-semibold">
          Casos
        </h2>
        <div className="flex flex-wrap gap-2">
          {fiCases.map((c) => (
            <Button key={c.id} variant={c.id === caseId ? "default" : "outline"} aria-pressed={c.id === caseId} onClick={() => reset(c.id)} className="h-auto min-h-10 py-2">
              Caso {c.id}
              {progress[`fi-${c.id}`]?.workshop && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">Resuelto</span>}
              {best[c.id] !== undefined && <span className="ml-2 text-xs font-semibold">Mejor: {best[c.id]} créditos</span>}
            </Button>
          ))}
        </div>
        <div className="rounded-lg bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">Orden de trabajo</p>
          <p className="mt-1 text-base leading-relaxed text-amber-950">{current.complaint}</p>
        </div>
        {gaveUp ? (
          <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
            La falla era: {fiFaultInfo(current.fault).explanation}
          </p>
        ) : confirming ? (
          <div role="group" aria-label="Confirmar" className="flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 p-3">
            <p className="text-sm font-semibold text-amber-950">¿Rendirse y ver la falla?</p>
            <Button
              onClick={() => {
                setGaveUp(true);
                setConfirming(false);
              }}
              className="h-9"
            >
              Sí
            </Button>
            <Button variant="outline" onClick={() => setConfirming(false)} className="h-9 bg-white">
              No
            </Button>
          </div>
        ) : (
          delivery !== "done" && (
            <Button variant="outline" onClick={() => setConfirming(true)} className="h-10">
              Rendirse y ver la falla
            </Button>
          )
        )}
      </section>

      <div className="sticky top-0 z-30 bg-slate-50 pt-1">
        <Toolbar tools={TOOLS} peak={peak === null ? null : peakText(peak)} mode={tool} onMode={setTool} armed={armed} onArm={(c) => { setArmed(c); setHint(null); }} onRetire={() => { setProbes(NO_PROBES); setArmed(null); setTurn("red"); setHint(null); }} reading={reading} lamp={lamp} readout={readout} probesSet={Boolean(probes.red || probes.black)} />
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
              <input type="range" min={FI_IDLE} max={8000} step={200} value={bike.rpm} aria-label="Acelerador" onChange={(e) => update({ ...bike, rpm: Number(e.target.value) })} className="min-w-0 flex-1 accent-slate-900" />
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
        {symptom && <li>{symptom}</li>}
      </ul>

      <div className="grid gap-4 md:grid-cols-2">
        <FaultLight light={bike.key ? seen.light : "apagada"} shown={seen.shown} bulbCheck={bulbCheck} reduced={reduced} jumper={bike.jumper} erasing={bike.eraseReady ? erasing : null} onJumper={toggleJumper} />
        <PinBox connected={boxed} onConnect={toggleBox} probes={probes} onPin={(point) => place(armed ?? turn, point)} />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div role="tablist" aria-label="Sistema" className="flex flex-wrap gap-2">
          {SYSTEMS.map((s) => (
            <Button key={s.id} role="tab" aria-selected={system === s.id} variant={system === s.id ? "default" : "outline"} onClick={() => switchSystem(s.id)} className="h-10">
              {s.label}
            </Button>
          ))}
        </div>
        <div role="tablist" aria-label="Vista" className="flex gap-2">
          {(["circuito", "moto"] as const).map((v) => (
            <Button key={v} role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} onClick={() => setView(v)} className="h-10">
              {v === "moto" ? "Moto" : "Circuito"}
            </Button>
          ))}
        </div>
      </div>

      {view === "circuito" ? (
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
            {selectedPart ? (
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
          <DeliveryPanel
            state={delivery}
            reason={result?.reason}
            lesson={LESSON}
            explanation={fiFaultInfo(current.fault).explanation}
            measured={placements.length}
            changed={changes.length}
            unnecessary={changes.filter((needed) => !needed).length}
            total={bill.total}
            best={best[current.id]}
            free={false}
            onDeliver={deliver}
            onNext={() => reset(fiCases[(fiCases.indexOf(current) + 1) % fiCases.length].id)}
            onRepeat={() => reset(current.id)}
          />
        </div>
      </div>
      <LogPanel entries={log} />
    </div>
  );
}
