"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, modelNote, oils, quiz, theory, verdict, viscosity, workshopCase } from "../content-viscosidad";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

type Pour = { oil: string; temperature: number };

const FLOW_MS = 1400;

function PourDrawing({ value, animate, phase }: { value: number; animate: boolean; phase: number }) {
  const width = Math.max(3, Math.min(14, 2 + value / 9));
  const streamBottom = 104;
  const dropY = animate ? 40 + phase * (streamBottom - 40) : streamBottom;
  return (
    <svg viewBox="0 0 120 150" role="img" aria-label={`Vaso con chorro de aceite, viscosidad ${value}. ${value > 60 ? "Chorro grueso y lento." : value < 16 ? "Chorro fino y rápido." : "Chorro intermedio."}`} className="block h-auto w-full">
      <g transform="translate(-11 5) rotate(28 40 20)">
        <rect x={16} y={6} width={48} height={28} rx={8} fill="#0ea5e9" stroke="#0c4a6e" strokeWidth={1.5} />
        <rect x={60} y={14} width={18} height={6} rx={2} fill="#0c4a6e" />
      </g>
      <rect x={64 - width / 2} y={40} width={width} height={streamBottom - 40} fill="#b45309" opacity={0.9} />
      <circle cx={64} cy={dropY} r={Math.max(2, width / 2)} fill="#b45309" />
      <rect x={34} y={104} width={60} height={42} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={1.5} />
      <rect x={34} y={122} width={60} height={24} rx={4} fill="#b45309" opacity={0.35} />
    </svg>
  );
}

function AceitesLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<Pour>({ oil: "sae10", temperature: 20 });
  const [phase, setPhase] = useState(0);
  const animate = active && !reduced;

  useEffect(() => {
    if (!animate) return;
    let frame = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - (last ?? now), 100));
      last = now;
      setPhase((p) => (p + elapsed / FLOW_MS) % 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  const current = oils.find((o) => o.id === state.oil) ?? oils[0];
  const value = viscosity(current, state.temperature);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2">
        {oils.map((oil) => {
          const v = viscosity(oil, state.temperature);
          return (
            <div key={oil.id} className="space-y-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200">
              <PourDrawing value={v} animate={animate} phase={phase} />
              <p className="text-center text-xs font-semibold leading-tight">{oil.name}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Aceite</legend>
            <div className="grid gap-2">
              {oils.map((oil) => (
                <Button key={oil.id} variant={state.oil === oil.id ? "default" : "outline"} aria-pressed={state.oil === oil.id} onClick={() => setState({ ...state, oil: oil.id })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {oil.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Temperatura</span>
              <span className="tabular-nums">{state.temperature} °C</span>
            </span>
            <input type="range" min={-10} max={100} step={5} value={state.temperature} onChange={(e) => setState({ ...state, temperature: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
        </div>

        <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-lg font-semibold tabular-nums">Viscosidad: {value}</p>
          <p className="text-base leading-relaxed">{verdict(value, state.temperature)}</p>
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function AceitesLesson() {
  return (
    <LessonShell
      lessonSlug="aceites"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Verter aceite"
      visual={(active) => <AceitesLab active={active} />}
    />
  );
}
