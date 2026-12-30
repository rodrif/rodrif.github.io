"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { saveLessonProgress, useProgress } from "../../_components/progress";
import { applyFuses, delivers, measure, newBike, observe, pointName, repairWire, replacePart, type BikeState, type Mode } from "../bike.ts";
import { cases } from "../cases.ts";
import { connectors, faults, parts, wires, type PartId } from "../circuit.ts";
import { Board, type Color, type Selection } from "./board.tsx";
import { nearestPoint, pointPositions, type Pt } from "./geometry.ts";
import { Toolbar, displayFor } from "./meter.tsx";
import { ControlRow, DeliveryPanel, LogPanel, SelectionPanel, StatusStrip } from "./panels.tsx";

type Case = (typeof cases)[number];
type Drag = { color: Color; x: number; y: number; snap: string | null };
type Probes = Record<Color, string | null>;

const KEY_NOTE = "Conviene cortar la llave antes de desconectar.";
const EMPTY_PROBES: Probes = { red: null, black: null };
const IDLE_HINT = "Pasá el cursor o usá Tab sobre un punto para ver su nombre.";
const ARMED_HINT: Record<Color, string> = { red: "Elegí el punto para la punta roja.", black: "Elegí el punto para la punta negra." };

const freshBike = (c: Case) => applyFuses(newBike(c.fault));
const connectorName = (id: string) => connectors.find((c) => c.id === id)?.name ?? id;

export function Simulator() {
  const progress = useProgress();
  const [caseId, setCaseId] = useState(cases[0].id);
  const current = cases.find((c) => c.id === caseId) ?? cases[0];
  const [bike, setBike] = useState<BikeState>(() => freshBike(cases[0]));
  const [probes, setProbes] = useState<Probes>(EMPTY_PROBES);
  const [armed, setArmed] = useState<Color | null>(null);
  const [mode, setMode] = useState<Mode>("V");
  const [selection, setSelection] = useState<Selection>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [readoutHint, setReadoutHint] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [changes, setChanges] = useState<boolean[]>([]);
  const [placements, setPlacements] = useState<string[]>([]);
  const [delivery, setDelivery] = useState<"idle" | "refused" | "done">("idle");
  const [drag, setDrag] = useState<Drag | null>(null);

  const pos = useMemo(() => pointPositions(bike.unplugged), [bike.unplugged]);
  const status = useMemo(() => observe(bike), [bike]);
  const reading = useMemo(() => (probes.red && probes.black ? measure(bike, mode, probes.red, probes.black) : null), [bike, mode, probes]);
  const shown = displayFor(reading, mode);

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
    setNotice(null);
    setFeedback(null);
    setReadoutHint(null);
    setLog([]);
    setChanges([]);
    setPlacements([]);
    setDelivery("idle");
    setDrag(null);
  };

  const pick = (id: string) => {
    const c = cases.find((x) => x.id === id) ?? cases[0];
    setCaseId(c.id);
    resetAll(c);
  };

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

  const toggleKey = () => update({ ...bike, key: !bike.key });
  const toggleStart = () => update({ ...bike, start: !bike.start });
  const toggleClutch = () => update({ ...bike, clutch: !bike.clutch });
  const toggleNeutral = () => update({ ...bike, neutral: !bike.neutral });

  const unplug = (id: string) => {
    setFeedback(bike.key ? KEY_NOTE : null);
    setLog((l) => [...l, `Desconecté: ${connectorName(id)}`]);
    update({ ...bike, unplugged: [...bike.unplugged, id] });
  };
  const plug = (id: string) => {
    setFeedback(null);
    update({ ...bike, unplugged: bike.unplugged.filter((x) => x !== id) });
  };
  const replace = (part: PartId) => {
    const r = replacePart(bike, part);
    setChanges((c) => [...c, r.needed]);
    setLog((l) => [...l, `Cambié por una nueva: ${parts[part].name}`]);
    setFeedback(bike.key ? `Pieza cambiada. ${KEY_NOTE}` : "Pieza cambiada.");
    update(r.state);
  };
  const repair = (id: string) => {
    const r = repairWire(bike, id);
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
      setPlacements((p) => (p.includes(key) ? p : [...p, key]));
      const value = displayFor(measure(bike, mode, next.red, next.black), mode).main;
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

  const deliver = () => {
    if (!delivers(bike)) {
      setDelivery("refused");
      return;
    }
    setDelivery("done");
    saveLessonProgress(`sim-${current.id}`, { workshop: true });
  };

  const namesLine = probes.red && probes.black ? `${pointName(probes.red)}  →  ${pointName(probes.black)}` : probes.red ? `Roja: ${pointName(probes.red)}` : probes.black ? `Negra: ${pointName(probes.black)}` : null;
  const readout = hover ? pointName(hover) : (shown.hint ?? (armed ? ARMED_HINT[armed] : (readoutHint ?? namesLine ?? IDLE_HINT)));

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
          {cases.map((c) => (
            <Button key={c.id} variant={c.id === caseId ? "default" : "outline"} aria-pressed={c.id === caseId} onClick={() => pick(c.id)} className="h-auto min-h-10 py-2">
              Caso {c.id}
              {solved(c.id) && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">Resuelto</span>}
            </Button>
          ))}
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
        <Toolbar
          mode={mode}
          onMode={setMode}
          armed={armed}
          onArm={arm}
          onRetire={retire}
          reading={reading}
          readout={readout}
        />
      </div>
      <div className="z-20 bg-slate-50 pb-2 md:sticky md:top-[108px]">
        <ControlRow bike={bike} onKey={toggleKey} onStart={toggleStart} onClutch={toggleClutch} onNeutral={toggleNeutral} />
      </div>

      <section aria-label="Tablero" className="overflow-x-auto rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
        <Board
          bike={bike}
          status={status}
          pos={pos}
          probes={probes}
          tips={tips}
          selection={selection}
          hover={hover}
          onHover={setHover}
          onPin={onPin}
          onSelectPart={(id) => setSelection({ kind: "part", id })}
          onSelectWire={(id) => setSelection({ kind: "wire", id })}
          onDragStart={dragStart}
          onDragMove={dragMove}
          onDragEnd={dragEnd}
        />
      </section>

      <StatusStrip status={status} notice={notice} />

      <div className="grid gap-6 md:grid-cols-2">
        <SelectionPanel bike={bike} selection={selection} feedback={feedback} onUnplug={unplug} onPlug={plug} onReplace={replace} onRepairWire={repair} />
        <DeliveryPanel
          state={delivery}
          explanation={faults[current.fault].explanation}
          measured={placements.length}
          changed={changes.length}
          unnecessary={changes.filter((needed) => !needed).length}
          onDeliver={deliver}
          onNext={nextCase}
          onRepeat={() => resetAll(current)}
        />
      </div>

      <LogPanel entries={log} />
    </div>
  );
}
