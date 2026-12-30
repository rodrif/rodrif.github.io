"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { saveLessonProgress, useProgress } from "../../_components/progress";
import { useReducedMotion } from "../../_components/use-reduced-motion";
import { applyFuses, delivers, measure, newBike, observe, pointName, repairWire, replacePart, type BikeState, type Mode } from "../bike.ts";
import { cases } from "../cases.ts";
import { connectors, faults, GROUND, parts, wires, type PartId, type System } from "../circuit.ts";
import { boards } from "../board-layout.ts";
import { costNote, invoice, type Item } from "../costs.ts";
import { modelCredit, spots } from "../bike-view.ts";
import { Board, type Color, type Selection } from "./board.tsx";
import { nearestPoint, pointPositions, type Pt } from "./geometry.ts";
import { Toolbar, displayFor } from "./meter.tsx";
import { ControlRow, DeliveryPanel, InvoicePanel, LightsRow, LightsStatus, LogPanel, SelectionPanel, StatusStrip } from "./panels.tsx";

const BikeScene = dynamic(() => import("./bike-scene.tsx"), { ssr: false, loading: () => <p className="flex h-full items-center justify-center text-sm text-slate-600">Cargando la moto…</p> });

type Case = (typeof cases)[number];
type Drag = { color: Color; x: number; y: number; snap: string | null };
type Probes = Record<Color, string | null>;
type View = "moto" | "circuito";

const KEY_NOTE = "Conviene cortar la llave antes de desconectar.";
const EMPTY_PROBES: Probes = { red: null, black: null };
const IDLE_HINT = "Pasá el cursor o usá Tab sobre un punto para ver su nombre.";
const ARMED_HINT: Record<Color, string> = { red: "Elegí el punto para la punta roja.", black: "Elegí el punto para la punta negra." };
const BEST_KEY = "motorvivo:sim-best";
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
  const current = cases.find((c) => c.id === caseId) ?? cases[0];
  const [bike, setBike] = useState<BikeState>(() => freshBike(cases[0]));
  const [probes, setProbes] = useState<Probes>(EMPTY_PROBES);
  const [armed, setArmed] = useState<Color | null>(null);
  const [mode, setMode] = useState<Mode>("V");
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
  const [system, setSystem] = useState<System>("arranque");
  const layout = boards[system];
  const [seeInside, setSeeInside] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const best = useSyncExternalStore(subscribeBest, readBestSnapshot, () => EMPTY_BEST);

  const pos = useMemo(() => pointPositions(bike.unplugged, layout), [bike.unplugged, layout]);
  const stable = useMemo(() => observe({ ...bike, flash: true }), [bike]);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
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
      audioRef.current = { ctx, gain };
    }
    setSoundOn((v) => !v);
  };
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const level = !bike.horn ? 0 : stable.horn === "suena" ? 0.08 : stable.horn === "suena apenas" ? 0.012 : 0;
    audio.gain.gain.value = soundOn ? level : 0;
  }, [soundOn, bike.horn, stable.horn]);
  useEffect(() => {
    return () => {
      audioRef.current?.ctx.close();
      audioRef.current = null;
    };
  }, []);
  const bikeRef = useRef(bike);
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
  const shown = displayFor(reading, mode);
  const bill = useMemo(() => invoice(items), [items]);
  const sceneStatus = useMemo(() => ({ ...status, key: bike.key, start: bike.start, clutch: bike.clutch, neutral: bike.neutral, blown: bike.blown, flash: bike.flash, turn: bike.turn, brakeFront: bike.brakeFront, brakeRear: bike.brakeRear }), [status, bike]);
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
    setSystem(c.system);
    resetAll(c);
  };

  /* Los controles momentáneos del sistema que se deja se sueltan; la llave se conserva. */
  const switchSystem = (next: System) => {
    if (next === system) return;
    const released: Partial<BikeState> = system === "arranque" ? { start: false } : { horn: false, brakeFront: false, brakeRear: false };
    setSystem(next);
    if (selection?.kind === "part" && !boards[next].boxes[selection.id]) setSelection(null);
    if (selection?.kind === "wire" && !boards[next].paths[selection.id]) setSelection(null);
    update({ ...bike, ...released });
  };
  const toggleFront = () => update({ ...bike, brakeFront: !bike.brakeFront });
  const toggleRear = () => update({ ...bike, brakeRear: !bike.brakeRear });
  const setTurn = (turn: BikeState["turn"]) => update({ ...bike, turn, flash: true });
  const toggleHorn = () => update({ ...bike, horn: !bike.horn });

  const pickRandom = () => {
    const others = cases.filter((c) => c.id !== caseId);
    pick(others[Math.floor(Math.random() * others.length)].id);
  };

  const nextCase = () => pick(cases[(cases.findIndex((c) => c.id === caseId) + 1) % cases.length].id);

  /* Cada acción pasa por applyFuses: un fusible sobrecargado se quema al instante. */
  const update = (next: BikeState) => {
    const fixed = applyFuses(next);
    setNotice(fixed.blown.length > bike.blown.length ? "Se quemó un fusible." : null);
    setBike(fixed);
    setDelivery("idle");
  };

  const toggleKey = () => update({ ...bike, key: !bike.key, flash: true });
  const toggleStart = () => update({ ...bike, start: !bike.start });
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
    const r = replacePart(bike, part);
    setItems((i) => [...i, { kind: "pieza", part }]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, `Cambié por una nueva: ${parts[part].name}`]);
    setFeedback(bike.key ? `Pieza cambiada. ${KEY_NOTE}` : "Pieza cambiada.");
    update(r.state);
  };
  const repair = (id: string) => {
    const r = repairWire(bike, id);
    setItems((i) => [...i, { kind: "cable" }]);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, `Reparé el cable: ${wires.find((w) => w.id === id)?.name}`]);
    setFeedback(bike.key ? `Cable reparado. ${KEY_NOTE}` : "Cable reparado.");
    update(r.state);
  };

  const place = (color: Color, point: string) => {
    const next = { ...probes, [color]: point };
    setProbes(next);
    setArmed(color === "red" && !next.black ? "black" : null);
    setReadoutHint(null);
    if (next.red && next.black) {
      const key = `${next.red}|${next.black}`;
      if (!placements.includes(key)) {
        setPlacements((p) => [...p, key]);
        setItems((i) => [...i, { kind: "medir" }]);
      }
      const value = displayFor(measure({ ...bike, flash: true }, mode, next.red, next.black), mode).main;
      setLog((l) => [...l, `Medí entre ${pointName(next.red!)} y ${pointName(next.black!)}: ${value}`]);
    }
  };

  const onPin = (point: string) => {
    if (armed) place(armed, point);
    else setReadoutHint("Armá primero una punta, roja o negra, y después elegí el punto.");
  };

  const arm = (color: Color) => setArmed((a) => (a === color ? null : color));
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
    saveLessonProgress(`sim-${current.id}`, { workshop: true });
    const total = bill.total;
    if (best[current.id] === undefined || total < best[current.id]) writeBest({ ...best, [current.id]: total });
  };

  const namesLine = probes.red && probes.black ? `${pointName(probes.red)}  →  ${pointName(probes.black)}` : probes.red ? `Roja: ${pointName(probes.red)}` : probes.black ? `Negra: ${pointName(probes.black)}` : null;
  const readout = hover ? pointName(hover) : (shown.hint ?? (armed ? ARMED_HINT[armed] : (readoutHint ?? namesLine ?? IDLE_HINT)));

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

  return (
    <div className="space-y-4 xl:-mx-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Simulador de diagnóstico</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Medí, desconectá y repará el circuito de arranque. Cada caso tiene una falla distinta; cuando creas haberla resuelto, entregá la moto.
        </p>
      </header>

      <section aria-labelledby="casos" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 id="casos" className="text-lg font-semibold">
          Casos
        </h2>
        <div className="flex flex-wrap gap-2">
        </div>
        {(["arranque", "luces"] as System[]).map((sys) => (
          <div key={sys} className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">{sys === "arranque" ? "Arranque (1–8)" : "Luces y bocina (9–16)"}</p>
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
        <div>
          <Button variant="outline" onClick={pickRandom} className="h-auto min-h-10 py-2">
            Caso al azar
          </Button>
        </div>
        <div className="rounded-lg bg-amber-50 p-4">
          <p className="text-xs font-semibold tracking-wide text-amber-900 uppercase">Orden de trabajo</p>
          <p className="mt-1 text-base leading-relaxed text-amber-950">{current.complaint}</p>
        </div>
      </section>

      <div className="sticky top-0 z-30 bg-slate-50 pt-1">
        <Toolbar mode={mode} onMode={setMode} armed={armed} onArm={arm} onRetire={retire} reading={reading} readout={readout} />
      </div>
      <div className="z-20 bg-slate-50 pb-2 md:sticky md:top-[108px]">
        {system === "arranque" ? (
          <ControlRow bike={bike} onKey={toggleKey} onStart={toggleStart} onClutch={toggleClutch} onNeutral={toggleNeutral} />
        ) : (
          <LightsRow bike={bike} onKey={toggleKey} onBrakeFront={toggleFront} onBrakeRear={toggleRear} onTurn={setTurn} onHorn={toggleHorn} />
        )}
      </div>

      <div role="tablist" aria-label="Sistema" className="flex gap-2">
        {(["arranque", "luces"] as System[]).map((sys) => (
          <Button key={sys} role="tab" aria-selected={system === sys} variant={system === sys ? "default" : "outline"} onClick={() => switchSystem(sys)} className="h-10">
            {sys === "arranque" ? "Arranque" : "Luces y bocina"}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" aria-pressed={soundOn} onClick={toggleSound} className="h-10 bg-white">
          Sonido: {soundOn ? "encendido" : "apagado"}
        </Button>
      </div>
      <div role="tablist" aria-label="Vista" className="flex gap-2">
        {(["moto", "circuito"] as View[]).map((v) => (
          <Button key={v} role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} onClick={() => setView(v)} className="h-10">
            {v === "moto" ? "Moto" : "Circuito"}
          </Button>
        ))}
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
            {selectedPart ? (
              <>
                <div className="overflow-x-auto">
                  <Board {...boardProps} focus={selectedPart} />
                </div>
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
      ) : (
        <section aria-label="Tablero" className="overflow-x-auto rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <Board {...boardProps} />
        </section>
      )}

      {system === "arranque" ? (
        <StatusStrip status={status} notice={notice} />
      ) : (
        <LightsStatus stable={{ stop: stable.stop, turns: stable.turns, horn: stable.horn, fastBlink: stable.fastBlink, turn: bike.turn }} notice={notice} />
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <SelectionPanel bike={bike} selection={selection} feedback={feedback} onUnplug={unplug} onPlug={plug} onReplace={replace} onRepairWire={repair} />
        <div className="space-y-6">
          <InvoicePanel bill={bill} note={costNote} />
          <DeliveryPanel
            state={delivery}
            explanation={faults[current.fault].explanation}
            measured={placements.length}
            changed={changes.length}
            unnecessary={changes.filter((needed) => !needed).length}
            total={bill.total}
            best={best[current.id]}
            onDeliver={deliver}
            onNext={nextCase}
            onRepeat={() => resetAll(current)}
          />
        </div>
      </div>

      <LogPanel entries={log} />
    </div>
  );
}
