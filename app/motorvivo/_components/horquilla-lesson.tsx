"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, fork, initialFork, modelNote, quiz, theory, TRAVEL, workshopCase, type ForkState } from "../content-horquilla";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const OIL_FILL: Record<ForkState["oil"], string> = { fino: "#bae6fd", normal: "#7dd3fc", grueso: "#1e40af" };
const OIL_NAME: Record<ForkState["oil"], string> = { fino: "Aceite fino", normal: "Aceite normal", grueso: "Aceite grueso" };
const RATE: Record<string, number> = { rápido: 6, controlado: 3, lento: 1 };
const PX_PER_MM = 0.5;
const TOP_DIVE_Y = 170;
const AXLE_Y = 282;

const outerTop = (dive: number) => TOP_DIVE_Y - dive * PX_PER_MM;

function ForkDrawing({ state, dive }: { state: ForkState; dive: number }) {
  const top = outerTop(dive);
  const tope = outerTop(TRAVEL);
  return (
    <svg viewBox="0 0 360 340" role="img" aria-label={`Horquilla con ${Math.round(dive)} milímetros de recorrido usado${state.leaking ? ", retén con fuga" : ""}${state.braking ? ", frenando" : ""}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={100} y={14} width={130} height={26} rx={4} fill="#475569" stroke="#0f172a" strokeWidth={2} />
      <text x={165} y={31} textAnchor="middle" fontSize={13} fill="#f8fafc" fontWeight={700}>
        Triple puente
      </text>

      <rect x={150} y={40} width={20} height={160} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.5} />
      <rect x={147} y={52} width={26} height={8} rx={2} fill="#475569" />
      <path d="M 160 60 L 152 66 L 168 72 L 152 78 L 168 84 L 152 90 L 168 96 L 152 102 L 168 108 L 160 114 L 160 120" fill="none" stroke="#334155" strokeWidth={2} />

      <rect x={142} y={top} width={36} height={AXLE_Y - top} fill={OIL_FILL[state.oil]} fillOpacity={0.55} stroke="#334155" strokeWidth={2} />
      <rect x={142} y={top - 4} width={36} height={6} rx={1} fill="#0f172a" />
      <line x1={136} y1={tope} x2={186} y2={tope} stroke="#dc2626" strokeWidth={2} strokeDasharray="5 3" />
      <text x={8} y={tope + 4} fontSize={13} fill="#b91c1c" fontWeight={700}>
        Tope
      </text>
      <line x1={36} y1={tope} x2={134} y2={tope} stroke="#dc2626" strokeWidth={1} />

      <circle cx={160} cy={AXLE_Y} r={46} fill="#e2e8f0" stroke="#475569" strokeWidth={3} />
      <circle cx={160} cy={AXLE_Y} r={30} fill="none" stroke="#94a3b8" strokeWidth={3} strokeDasharray="6 8" />
      <circle cx={160} cy={AXLE_Y} r={13} fill="#475569" stroke="#0f172a" strokeWidth={2} />
      <circle cx={160} cy={AXLE_Y} r={4} fill="#f8fafc" />
      <rect x={188} y={AXLE_Y - 22} width={22} height={44} rx={5} fill={state.braking ? "#dc2626" : "#94a3b8"} stroke="#334155" strokeWidth={2} />
      <text x={100} y={AXLE_Y + 4} textAnchor="end" fontSize={13} fill="#0f172a" fontWeight={700}>Disco</text>
      <line x1={104} y1={AXLE_Y} x2={116} y2={AXLE_Y} stroke="#334155" strokeWidth={1} />

      <line x1={212} y1={70} x2={170} y2={70} stroke="#334155" strokeWidth={1} />
      <text x={216} y={74} fontSize={13} fill="#0f172a" fontWeight={700}>
        Resorte
      </text>
      <line x1={212} y1={96} x2={170} y2={96} stroke="#334155" strokeWidth={1} />
      <text x={216} y={100} fontSize={13} fill="#0f172a" fontWeight={700}>
        Tubo
      </text>
      <line x1={212} y1={top - 2} x2={180} y2={top - 2} stroke="#334155" strokeWidth={1} />
      <text x={216} y={top + 2} fontSize={13} fill="#0f172a" fontWeight={700}>
        {state.leaking ? "Retén con fuga" : "Retén"}
      </text>
      {state.leaking && [0, 1, 2].map((i) => <circle key={i} cx={182} cy={top + 14 + i * 14} r={2.5} fill="#0ea5e9" stroke="#0c4a6e" />)}
      <text x={222} y={AXLE_Y + 4} fontSize={13} fill="#0f172a" fontWeight={700}>
        Pinza
      </text>
      <line x1={218} y1={AXLE_Y} x2={210} y2={AXLE_Y} stroke="#334155" strokeWidth={1} />
    </svg>
  );
}

function HorquillaLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<ForkState>(initialFork);
  const result = fork(state);
  const target = result.dive;
  const rate = RATE[result.speed];
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);

  useEffect(() => {
    if (reduced || !active) return;
    let frame = 0;
    let last: number | undefined;
    let current = shownRef.current;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(now - (last ?? now), 100)) / 1000;
      last = now;
      current = current + (target - current) * (1 - Math.exp(-rate * dt));
      if (Math.abs(target - current) < 0.05) current = target;
      shownRef.current = current;
      setShown(current);
      if (current !== target) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, rate, reduced, active]);

  const dive = reduced ? target : shown;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ForkDrawing state={state} dive={dive} />
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200">
            <div>
              <dt className="text-slate-500">Recorrido usado</dt>
              <dd className="text-lg font-semibold tabular-nums">
                {Math.round(dive)} mm de {TRAVEL}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Movimiento</dt>
              <dd className="text-lg font-semibold">{result.speed}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Tope</dt>
              <dd className="font-semibold">{result.bottomed ? "Llega al tope" : "Lejos del tope"}</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <Button variant={state.braking ? "default" : "outline"} aria-pressed={state.braking} onClick={() => setState({ ...state, braking: !state.braking })} className="h-auto min-h-12 w-full py-3">
            Frenando
          </Button>
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Precarga del resorte</span>
              <span className="tabular-nums">{state.preload} de 5</span>
            </span>
            <input type="range" min={1} max={5} step={1} value={state.preload} onChange={(e) => setState({ ...state, preload: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Aceite</legend>
            <div className="grid grid-cols-3 gap-2">
              {(["fino", "normal", "grueso"] as const).map((oil) => (
                <Button key={oil} variant={state.oil === oil ? "default" : "outline"} aria-pressed={state.oil === oil} onClick={() => setState({ ...state, oil })} className="h-auto min-h-10 whitespace-normal px-1 py-2 text-xs sm:text-sm">
                  {OIL_NAME[oil]}
                </Button>
              ))}
            </div>
          </fieldset>
          <Button variant={state.leaking ? "default" : "outline"} aria-pressed={state.leaking} onClick={() => setState({ ...state, leaking: !state.leaking })} className="h-auto min-h-10 w-full py-2">
            Retén con fuga
          </Button>
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function HorquillaLesson() {
  return (
    <LessonShell
      lessonSlug="horquilla"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Frenar y ajustar"
      visual={(active) => <HorquillaLab active={active} />}
    />
  );
}
