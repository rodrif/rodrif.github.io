"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, faults, initialCircuit, lamps, quiz, solve, theory, VOLTS, workshopCase, type CircuitState } from "../content-circuito";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const fmt = (n: number, digits = 1) => n.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const DOTS: [number, number][] = [
  [38, 80],
  [90, 60],
  [250, 60],
  [300, 92],
  [300, 210],
  [250, 240],
  [120, 240],
  [38, 220],
];

function CircuitDrawing({ state }: { state: CircuitState }) {
  const result = solve(state);
  const lampOn = result.lit;
  const bottomGap = state.fault === "masa";
  const shorted = state.fault === "corto";
  return (
    <svg viewBox="0 0 360 280" role="img" aria-label={`Circuito: lámpara de ${state.watts} W, llave ${state.closed ? "cerrada" : "abierta"}, ${lampOn ? "lámpara encendida" : "lámpara apagada"}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={8} y={96} width={60} height={100} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <text x={38} y={118} textAnchor="middle" fontSize={14} fill="#b91c1c" fontWeight={700}>
        +
      </text>
      <text x={38} y={140} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Batería
      </text>
      <text x={38} y={158} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        {VOLTS} V
      </text>
      <text x={38} y={182} textAnchor="middle" fontSize={14} fill="#111827" fontWeight={700}>
        −
      </text>

      <polyline points="38,96 38,60 116,60" fill="none" stroke="#334155" strokeWidth={4} strokeLinejoin="round" />
      <rect x={116} y={51} width={40} height={18} rx={3} fill="#fef3c7" stroke="#334155" strokeWidth={2} />
      {result.blown ? (
        <g>
          <line x1={118} y1={60} x2={130} y2={60} stroke="#334155" strokeWidth={2.5} />
          <line x1={142} y1={60} x2={154} y2={60} stroke="#334155" strokeWidth={2.5} />
          <text x={136} y={40} textAnchor="middle" fontSize={13} fill="#b91c1c" fontWeight={700}>
            Fundido
          </text>
        </g>
      ) : (
        <g>
          <line x1={118} y1={60} x2={154} y2={60} stroke="#334155" strokeWidth={2.5} />
          <text x={136} y={40} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
            Fusible
          </text>
        </g>
      )}
      <line x1={156} y1={60} x2={196} y2={60} stroke="#334155" strokeWidth={4} />

      <rect x={196} y={50} width={40} height={20} rx={3} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
      {state.closed ? (
        <line x1={202} y1={60} x2={230} y2={60} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
      ) : (
        <line x1={202} y1={60} x2={224} y2={46} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
      )}
      <text x={216} y={40} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Llave
      </text>
      <line x1={236} y1={60} x2={300} y2={60} stroke="#334155" strokeWidth={4} />
      <polyline points="300,60 300,114" fill="none" stroke="#334155" strokeWidth={4} />

      <circle cx={300} cy={140} r={34} fill={lampOn ? "#fef08a" : "#f1f5f9"} opacity={lampOn ? 0.55 : 1} />
      <circle cx={300} cy={140} r={26} fill={lampOn ? "#fde047" : "#e2e8f0"} stroke="#334155" strokeWidth={2} />
      <text x={300} y={145} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        {state.watts} W
      </text>
      <text x={254} y={146} textAnchor="end" fontSize={13} fill="#0f172a" fontWeight={700}>
        Lámpara
      </text>

      <polyline points="300,166 300,240 250,240" fill="none" stroke="#334155" strokeWidth={4} strokeLinejoin="round" />
      {bottomGap ? (
        <g>
          <line x1={180} y1={240} x2={250} y2={240} stroke="#334155" strokeWidth={4} />
          <line x1={38} y1={240} x2={150} y2={240} stroke="#334155" strokeWidth={4} />
          <text x={165} y={262} textAnchor="middle" fontSize={13} fill="#b91c1c" fontWeight={700}>
            Masa suelta
          </text>
        </g>
      ) : (
        <line x1={38} y1={240} x2={250} y2={240} stroke="#334155" strokeWidth={4} />
      )}
      <polyline points="38,240 38,196" fill="none" stroke="#334155" strokeWidth={4} />

      {shorted && (
        <g>
          <line x1={96} y1={60} x2={96} y2={240} stroke="#dc2626" strokeWidth={3} strokeDasharray="6 4" />
          <text x={104} y={150} fontSize={13} fill="#b91c1c" fontWeight={700}>
            Corto
          </text>
        </g>
      )}

      {result.amps > 0 && DOTS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4} fill="#0ea5e9" stroke="#0c4a6e" strokeWidth={1} />)}
    </svg>
  );
}

function CircuitoLab() {
  const [state, setState] = useState<CircuitState>(initialCircuit);
  const result = solve(state);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <CircuitDrawing state={state} />
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200">
            <div>
              <dt className="text-slate-500">Corriente</dt>
              <dd className="text-lg font-semibold tabular-nums">{fmt(result.amps)} A</dd>
            </div>
            <div>
              <dt className="text-slate-500">Resistencia</dt>
              <dd className="text-lg font-semibold tabular-nums">{fmt(result.resistance)} Ω</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Lámpara</legend>
            <div className="grid grid-cols-4 gap-2">
              {lamps.map((w) => (
                <Button key={w} variant={state.watts === w ? "default" : "outline"} aria-pressed={state.watts === w} onClick={() => setState({ ...state, watts: w })} className="h-auto min-h-10 px-1 py-2">
                  {w} W
                </Button>
              ))}
            </div>
          </fieldset>
          <Button variant={state.closed ? "default" : "outline"} aria-pressed={state.closed} onClick={() => setState({ ...state, closed: !state.closed })} className="w-full">
            {state.closed ? "Llave cerrada" : "Llave abierta"}
          </Button>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2">
              {faults.map((f) => (
                <Button key={f.id} variant={state.fault === f.id ? "default" : "outline"} aria-pressed={state.fault === f.id} onClick={() => setState({ ...state, fault: f.id })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <p role="status" className="rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
            {result.text}
          </p>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function CircuitoLesson() {
  return (
    <LessonShell
      lessonSlug="circuito"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Armar el circuito"
      visual={() => <CircuitoLab />}
    />
  );
}
