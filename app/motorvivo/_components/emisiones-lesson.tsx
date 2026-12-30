"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, controls, exhaust, gases, initialExhaust, LIGHT_OFF, modelNote, quiz, theory, workshopCase, type ExhaustState, type Level } from "../content-emisiones";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const GAS_NAMES: Record<(typeof gases)[number], string> = { CO: "CO (monóxido)", HC: "HC (sin quemar)", NOx: "NOx (óxidos de nitrógeno)" };
const LEVEL_WORD: Record<Level, string> = { bajo: "bajo", medio: "medio", alto: "alto" };
const fmt = (n: number, digits = 1) => n.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const CELLS = Array.from({ length: 18 }, (_, i) => ({ x: 206 + (i % 6) * 12, y: 90 + Math.floor(i / 6) * 11 }));

function ExhaustDrawing({ state }: { state: ExhaustState }) {
  const hot = state.catalystTemp >= LIGHT_OFF;
  const housing = state.catalystTemp >= LIGHT_OFF ? "#fb923c" : "#cbd5e1";
  return (
    <svg viewBox="0 0 360 160" role="img" aria-label={`Escape: motor, sonda lambda, ${state.catalyst ? `catalizador ${hot ? "caliente" : "frío"}` : "sin catalizador"}, salida.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={8} y={80} width={68} height={50} rx={6} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
      <text x={42} y={110} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Motor
      </text>

      <rect x={76} y={97} width={276} height={16} fill="#94a3b8" stroke="#334155" strokeWidth={2} />

      <line x1={140} y1={82} x2={140} y2={97} stroke="#334155" strokeWidth={3} />
      <rect x={128} y={60} width={24} height={22} rx={3} fill="#fde68a" stroke="#334155" strokeWidth={2} />
      <text x={140} y={46} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Sonda λ
      </text>

      {state.catalyst ? (
        <g>
          <rect x={200} y={84} width={80} height={42} rx={4} fill={housing} stroke="#334155" strokeWidth={2} />
          {CELLS.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={10} height={9} rx={1} fill="#f8fafc" stroke="#475569" strokeWidth={0.8} />
          ))}
          <text x={240} y={74} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
            Catalizador
          </text>
          <text x={240} y={144} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
            {hot ? "Caliente" : "Frío"}
          </text>
        </g>
      ) : (
        <text x={240} y={74} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
          Sin catalizador
        </text>
      )}

      <text x={330} y={144} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Salida
      </text>
    </svg>
  );
}

function EmisionesLab() {
  const [state, setState] = useState<ExhaustState>(initialExhaust);
  const result = exhaust(state);
  const hot = state.catalystTemp >= LIGHT_OFF;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ExhaustDrawing state={state} />
          </div>
          <Button variant={state.catalyst ? "default" : "outline"} aria-pressed={state.catalyst} onClick={() => setState({ ...state, catalyst: !state.catalyst })}>
            Con catalizador
          </Button>
          <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed">
            {!state.catalyst ? "Sin catalizador: el escape sale sin tratamiento." : hot ? "Catalizador caliente: convierte los gases." : "Catalizador frío: casi no convierte todavía."}
          </p>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => {
            const control = controls[key];
            const value = state[key];
            const shown = key === "ratio" ? `${fmt(value)} : 1` : `${value} °C`;
            return (
              <label key={key} className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{control.label}</span>
                  <span className="tabular-nums">{shown}</span>
                </span>
                <input type="range" min={control.min} max={control.max} step={control.step} value={value} onChange={(e) => setState({ ...state, [key]: Number(e.target.value) })} className="w-full accent-slate-800" />
              </label>
            );
          })}
          <p className="text-sm font-semibold">
            {result.window ? "La mezcla está en la ventana del catalizador (14,5 a 14,9)." : "La mezcla está fuera de la ventana del catalizador (14,5 a 14,9)."}
          </p>
        </div>
      </div>

      <section aria-labelledby="gases" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="gases" className="text-lg font-semibold">
          Gases en el escape
        </h3>
        {gases.map((gas) => {
          const v = result.values[gas];
          return (
            <div key={gas} className="space-y-1">
              <p className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold">{GAS_NAMES[gas]}</span>
                <span className="tabular-nums">
                  {v.value} de 100 · {LEVEL_WORD[v.level]}
                </span>
              </p>
              <div className="h-3 overflow-hidden rounded bg-slate-200" aria-hidden>
                <div className="h-full bg-slate-700" style={{ width: `${v.value}%` }} />
              </div>
            </div>
          );
        })}
        <p className="pt-2 text-sm leading-relaxed text-slate-600">{modelNote}</p>
      </section>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function EmisionesLesson() {
  return (
    <LessonShell
      lessonSlug="emisiones"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Probar el escape"
      visual={() => <EmisionesLab />}
    />
  );
}
