"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { brake, challenges, controls, initialBraking, modelNote, quiz, theory, workshopCase, type Braking } from "../content-frenos";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const fmt = (n: number) => n.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const ROAD_M = 60;
const START_X = 40;
const K = 280 / ROAD_M;
const GROUND = 100;
const ANIM_MS = 2200;
const OIL = "#b45309";

function wheelState(w: { locked: boolean; regulating: boolean }) {
  return w.locked ? "Bloqueada" : w.regulating ? "ABS actuando" : "Rueda con giro";
}

function BikeRoad({ pos, b }: { pos: number; b: Braking }) {
  const r = brake(b);
  const x = START_X + pos * K;
  const wheel = (cx: number, locked: boolean) => (
    <>
      <circle cx={cx} cy={GROUND - 11} r={10} fill="#f8fafc" stroke={locked ? "#dc2626" : "#0f172a"} strokeWidth={locked ? 5 : 4} />
      <circle cx={cx} cy={GROUND - 11} r={2.5} fill="#0f172a" />
    </>
  );
  return (
    <svg viewBox="0 0 360 170" role="img" aria-label={`Moto en la ruta a ${fmt(pos)} metros. Rueda delantera: ${wheelState(r.front).toLowerCase()}. Rueda trasera: ${wheelState(r.rear).toLowerCase()}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <line x1={0} y1={GROUND} x2={360} y2={GROUND} stroke="#64748b" strokeWidth={2} />
      {(r.front.locked || r.rear.locked) && pos > 0 && <line x1={START_X} y1={GROUND + 3} x2={x} y2={GROUND + 3} stroke="#111827" strokeWidth={5} />}

      <line x1={x} y1={22} x2={x} y2={GROUND} stroke="#2563eb" strokeWidth={1.5} strokeDasharray="4 4" />
      <text x={Math.min(Math.max(x, 40), 320)} y={16} textAnchor="middle" fontSize={14} fill="#1e3a8a" fontWeight={700}>
        {fmt(pos)} m
      </text>

      <path d={`M ${x - 17} ${GROUND - 11} L ${x - 4} ${GROUND - 28} L ${x + 17} ${GROUND - 11}`} fill="none" stroke="#334155" strokeWidth={4} strokeLinejoin="round" />
      {wheel(x - 17, r.rear.locked)}
      {wheel(x + 17, r.front.locked)}
      <path d={`M ${x - 18} ${GROUND - 31} L ${x - 3} ${GROUND - 31} Q ${x + 8} ${GROUND - 42} ${x + 13} ${GROUND - 30} L ${x} ${GROUND - 23} Z`} fill="#2563eb" stroke="#1e3a8a" strokeWidth={1.5} />
      <path d={`M ${x + 17} ${GROUND - 11} L ${x + 9} ${GROUND - 38} L ${x + 3} ${GROUND - 40}`} fill="none" stroke="#0f172a" strokeWidth={3} strokeLinecap="round" />

      {[0, 10, 20, 30, 40, 50, 60].map((m) => (
        <g key={m}>
          <line x1={START_X + m * K} y1={GROUND} x2={START_X + m * K} y2={GROUND + 12} stroke="#0f172a" strokeWidth={1.5} />
          <text x={START_X + m * K} y={GROUND + 28} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
            {m}
          </text>
        </g>
      ))}
      <text x={180} y={GROUND + 48} textAnchor="middle" fontSize={13} fill="#334155" fontWeight={700}>
        metros recorridos desde que frena
      </text>
    </svg>
  );
}

function HydraulicDiagram() {
  const label = { fontSize: 14, fill: "#0f172a", fontWeight: 700 };
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label="Circuito hidráulico: la maneta empuja la bomba, la bomba manda líquido por el latiguillo a la pinza, y los pistones aprietan las pastillas contra el disco." className="mx-auto block h-auto w-full max-w-[400px]">
      <circle cx={240} cy={210} r={70} fill="#e2e8f0" stroke="#475569" strokeWidth={3} />
      <circle cx={240} cy={210} r={48} fill="none" stroke="#94a3b8" strokeWidth={4} strokeDasharray="5 9" />
      <circle cx={240} cy={210} r={18} fill="#475569" stroke="#0f172a" strokeWidth={2} />

      <path d="M 156 66 C 200 66 180 120 180 154" fill="none" stroke="#334155" strokeWidth={11} strokeLinecap="round" />
      <path d="M 156 66 C 200 66 180 120 180 154" fill="none" stroke={OIL} strokeWidth={5} />

      <rect x={82} y={26} width={60} height={32} rx={5} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <rect x={106} y={58} width={12} height={8} fill="#0369a1" />
      <rect x={76} y={66} width={80} height={26} rx={5} fill="#fde68a" stroke="#334155" strokeWidth={2} />
      <path d="M 76 80 L 62 80 L 24 134" fill="none" stroke="#334155" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />

      <g transform="rotate(-45 190 164)">
        <rect x={160} y={146} width={60} height={38} rx={8} fill="#dc2626" stroke="#7f1d1d" strokeWidth={2.5} />
        <circle cx={176} cy={165} r={8} fill="#fecaca" stroke="#7f1d1d" strokeWidth={2} />
        <circle cx={204} cy={165} r={8} fill="#fecaca" stroke="#7f1d1d" strokeWidth={2} />
      </g>

      <text x={150} y={22} {...label}>Depósito</text>
      <line x1={146} y1={20} x2={132} y2={30} stroke="#334155" />
      <text x={76} y={112} {...label}>Bomba</text>
      <text x={8} y={158} {...label}>Maneta</text>
      <text x={204} y={102} {...label} fill={OIL}>Latiguillo</text>
      <text x={8} y={204} {...label}>Pinza con</text>
      <text x={8} y={222} {...label}>pistones</text>
      <line x1={88} y1={200} x2={166} y2={174} stroke="#334155" />
      <text x={352} y={294} textAnchor="end" {...label}>Disco</text>
    </svg>
  );
}

function FrenosLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [b, setB] = useState<Braking>(initialBraking);
  const [pos, setPos] = useState(0);
  const [moving, setMoving] = useState(false);
  const result = brake(b);
  const finite = Number.isFinite(result.distance);
  const endM = finite ? Math.min(result.distance, ROAD_M) : 0;
  const beyond = finite && result.distance > ROAD_M;

  useEffect(() => {
    if (!moving || !active) return;
    let frame = 0;
    let start: number | undefined;
    const tick = (now: number) => {
      if (start === undefined) start = now;
      const t = Math.min(1, (now - start) / ANIM_MS);
      setPos(endM * (1 - (1 - t) * (1 - t)));
      if (t < 1) frame = requestAnimationFrame(tick);
      else setMoving(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [moving, endM, active]);

  const update = (next: Braking) => {
    setB(next);
    setPos(0);
    setMoving(false);
  };
  const frenar = () => {
    if (reduced) {
      setPos(endM);
      return;
    }
    setPos(0);
    setMoving(true);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <BikeRoad pos={pos} b={b} />
          </div>
          <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-lg font-semibold">
              {finite ? (beyond ? "Más de 60 m" : `${fmt(result.distance)} m`) : "No frena"}
            </p>
            <p className="text-sm text-slate-700">Rueda delantera: {wheelState(result.front)}</p>
            <p className="text-sm text-slate-700">Rueda trasera: {wheelState(result.rear)}</p>
          </div>
          <Button onClick={frenar} disabled={!finite || moving} className="w-full">
            Frenar
          </Button>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => {
            const control = controls[key];
            return (
              <label key={key} className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{control.label}</span>
                  <span className="tabular-nums">
                    {b[key]} {control.unit}
                  </span>
                </span>
                <input type="range" min={control.min} max={control.max} step={control.step} value={b[key]} onChange={(e) => update({ ...b, [key]: Number(e.target.value) })} className="w-full accent-slate-800" />
              </label>
            );
          })}
          <div className="grid grid-cols-2 gap-2">
            <Button variant={b.surface === "seco" ? "default" : "outline"} aria-pressed={b.surface === "seco"} onClick={() => update({ ...b, surface: "seco" })} className="h-auto min-h-10 py-2">
              Piso seco
            </Button>
            <Button variant={b.surface === "mojado" ? "default" : "outline"} aria-pressed={b.surface === "mojado"} onClick={() => update({ ...b, surface: "mojado" })} className="h-auto min-h-10 py-2">
              Piso mojado
            </Button>
          </div>
          <Button variant={b.abs ? "default" : "outline"} aria-pressed={b.abs} onClick={() => update({ ...b, abs: !b.abs })} className="h-auto min-h-10 w-full py-2">
            ABS
          </Button>
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <section aria-labelledby="hidraulico" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="hidraulico" className="text-lg font-semibold">
          Circuito hidráulico
        </h3>
        <HydraulicDiagram />
      </section>

      <Challenges challenges={challenges} state={b} />
    </div>
  );
}

export function FrenosLesson() {
  return (
    <LessonShell
      lessonSlug="frenos"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Frenar"
      visual={(active) => <FrenosLab active={active} />}
    />
  );
}
