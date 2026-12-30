"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, chainState, initialChain, quiz, slackRange, specNote, theory, workshopCase, type ChainState } from "../content-cadena";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const FRONT = { x: 70, y: 96, r: 26 };
const REAR = { x: 290, y: 96, r: 40 };
const PX_PER_MM = 1;

function sprocketPath(cx: number, cy: number, r: number, teeth: number, worn: boolean) {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI / teeth) * i;
    const outer = worn ? r + 6 : r + 3;
    const rad = i % 2 === 0 ? outer : r - 3;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

function ChainDrawing({ s }: { s: ChainState }) {
  const sag = s.slack * PX_PER_MM;
  const topY = FRONT.y - FRONT.r;
  const topYRear = REAR.y - REAR.r;
  const bottomY = FRONT.y + FRONT.r;
  const bottomYRear = REAR.y + REAR.r;
  const midX = (FRONT.x + REAR.x) / 2;
  const lowerY = (bottomY + bottomYRear) / 2 + sag;
  const dimX = midX;
  const straightMid = (bottomY + bottomYRear) / 2;
  return (
    <svg viewBox="0 0 360 230" role="img" aria-label={`Cadena con ${s.slack} milímetros de holgura, ${s.worn ? "gastada" : "en buen estado"}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <path d={sprocketPath(FRONT.x, FRONT.y, FRONT.r, 14, s.worn)} fill="#e2e8f0" stroke="#334155" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={FRONT.x} cy={FRONT.y} r={6} fill="#334155" />
      <path d={sprocketPath(REAR.x, REAR.y, REAR.r, 40, s.worn)} fill="#e2e8f0" stroke="#334155" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={REAR.x} cy={REAR.y} r={8} fill="#334155" />

      <line x1={FRONT.x} y1={topY} x2={REAR.x} y2={topYRear} stroke={s.worn ? "#b45309" : "#334155"} strokeWidth={4} strokeDasharray="8 4" />
      <path d={`M ${FRONT.x} ${bottomY} Q ${midX} ${lowerY + (lowerY - straightMid)} ${REAR.x} ${bottomYRear}`} fill="none" stroke={s.worn ? "#b45309" : "#334155"} strokeWidth={4} strokeDasharray="8 4" />

      <line x1={dimX} y1={straightMid} x2={dimX} y2={lowerY} stroke="#0f172a" strokeWidth={1.5} />
      <line x1={dimX - 5} y1={straightMid} x2={dimX + 5} y2={straightMid} stroke="#0f172a" strokeWidth={1.5} />
      <line x1={dimX - 5} y1={lowerY} x2={dimX + 5} y2={lowerY} stroke="#0f172a" strokeWidth={1.5} />
      <text x={dimX - 8} y={straightMid + 6} textAnchor="end" fontSize={14} fill="#0f172a" fontWeight={700}>
        {s.slack} mm
      </text>

      <text x={FRONT.x} y={214} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Piñón
      </text>
      <text x={REAR.x} y={214} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Corona
      </text>
      {s.worn && (
        <text x={180} y={34} textAnchor="middle" fontSize={13} fill="#b45309" fontWeight={700}>
          Dientes en punta
        </text>
      )}
    </svg>
  );
}

function CadenaLab() {
  const [state, setState] = useState<ChainState>(initialChain);
  const result = chainState(state);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ChainDrawing s={state} />
          </div>
          <div className="space-y-1 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-lg font-semibold">{result.name}</p>
            <p className="text-sm leading-relaxed text-slate-700">{result.text}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Holgura de la cadena</span>
              <span className="tabular-nums">{state.slack} mm</span>
            </span>
            <input type="range" min={slackRange.min} max={slackRange.max} step={slackRange.step} value={state.slack} onChange={(e) => setState({ ...state, slack: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
          <Button variant={state.worn ? "default" : "outline"} aria-pressed={state.worn} onClick={() => setState({ ...state, worn: !state.worn })} className="w-full">
            Cadena gastada
          </Button>
          <p className="text-sm leading-relaxed text-slate-600">{specNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function CadenaLesson() {
  return (
    <LessonShell
      lessonSlug="cadena"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Regular la cadena"
      visual={() => <CadenaLab />}
    />
  );
}
