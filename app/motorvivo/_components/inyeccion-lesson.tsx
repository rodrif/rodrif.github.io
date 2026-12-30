"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, controls, initialState, modelNote, pulse, quiz, sensors, theory, workshopCase, type InjectionState, type SensorId } from "../content-inyeccion";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const SENSORS: { id: SensorId; label: string; x: number }[] = [
  { id: "tps", label: "Acelerador", x: 8 },
  { id: "rpm", label: "Régimen", x: 132 },
  { id: "temp", label: "Temp.", x: 256 },
];
const MAX_PULSE = 14;
const fmt = (n: number) => n.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function InjectionDrawing({ state }: { state: InjectionState }) {
  const ms = pulse(state);
  const lamp = state.unplugged !== null;
  const spray = ms > 0 ? 10 + (ms / MAX_PULSE) * 50 : 0;
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={`Diagrama de inyección: ${lamp ? "un sensor desconectado, luz de falla encendida" : "todos los sensores conectados"}, pulso ${fmt(ms)} milisegundos.`} className="mx-auto block h-auto w-full max-w-[400px]">
      {SENSORS.map((s) => {
        const cx = s.x + 48;
        const off = state.unplugged === s.id;
        return (
          <g key={s.id}>
            <rect x={s.x} y={12} width={96} height={60} rx={6} fill={off ? "#fee2e2" : "#e0f2fe"} stroke={off ? "#b91c1c" : "#0369a1"} strokeWidth={2} />
            <text x={cx} y={36} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
              {s.label}
            </text>
            <text x={cx} y={58} textAnchor="middle" fontSize={12} fill={off ? "#b91c1c" : "#166534"} fontWeight={600}>
              {off ? "Desconectado" : "Conectado"}
            </text>
            {off ? (
              <line x1={cx} y1={72} x2={cx} y2={88} stroke="#b91c1c" strokeWidth={3} strokeDasharray="6 4" />
            ) : (
              <line x1={cx} y1={72} x2={cx} y2={92} stroke="#334155" strokeWidth={3} />
            )}
          </g>
        );
      })}
      <line x1={56} y1={92} x2={304} y2={92} stroke="#334155" strokeWidth={3} />
      <line x1={180} y1={92} x2={180} y2={120} stroke="#334155" strokeWidth={3} />

      <rect x={120} y={120} width={120} height={56} rx={6} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
      <text x={180} y={144} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Central
      </text>
      <text x={180} y={162} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        (ECU)
      </text>

      <rect x={256} y={116} width={96} height={52} rx={6} fill={lamp ? "#fecaca" : "#e2e8f0"} stroke={lamp ? "#b91c1c" : "#64748b"} strokeWidth={2} />
      <text x={304} y={136} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Luz de falla
      </text>
      <text x={304} y={156} textAnchor="middle" fontSize={13} fill={lamp ? "#7f1d1d" : "#334155"} fontWeight={700}>
        {lamp ? "Encendida" : "Apagada"}
      </text>

      <line x1={180} y1={176} x2={180} y2={200} stroke="#334155" strokeWidth={3} />
      <rect x={120} y={200} width={120} height={40} rx={6} fill="#fde68a" stroke="#334155" strokeWidth={2} />
      <text x={180} y={225} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Inyector
      </text>

      <rect x={8} y={196} width={92} height={40} rx={6} fill="#e5e7eb" stroke="#334155" strokeWidth={2} />
      <text x={54} y={221} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Filtro
      </text>
      <rect x={8} y={270} width={92} height={42} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <text x={54} y={288} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Tanque y
      </text>
      <text x={54} y={305} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        bomba
      </text>
      <line x1={54} y1={270} x2={54} y2={236} stroke="#b45309" strokeWidth={6} strokeLinecap="round" />
      <line x1={100} y1={216} x2={120} y2={216} stroke="#b45309" strokeWidth={6} strokeLinecap="round" />

      {spray > 0 && (
        <g>
          <polygon points={`172,240 188,240 180,${240 + spray}`} fill="#7dd3fc" stroke="#0c4a6e" strokeWidth={1.5} strokeLinejoin="round" />
          <text x={196} y={240 + spray / 2 + 5} fontSize={13} fill="#0f172a" fontWeight={600}>
            Chorro
          </text>
        </g>
      )}
    </svg>
  );
}

function InyeccionLab() {
  const [state, setState] = useState<InjectionState>(initialState);
  const ms = pulse(state);
  const sensorName = state.unplugged ? sensors.find((s) => s.id === state.unplugged) : null;
  const unplugOptions: { id: SensorId | null; label: string }[] = [
    { id: null, label: "Todos conectados" },
    { id: "tps", label: "Sin acelerador" },
    { id: "rpm", label: "Sin régimen" },
    { id: "temp", label: "Sin temperatura" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <InjectionDrawing state={state} />
          </div>
          <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-base font-semibold tabular-nums">Pulso del inyector: {fmt(ms)} ms</p>
            <div className="h-3 overflow-hidden rounded bg-slate-200" aria-hidden>
              <div className="h-full bg-sky-600" style={{ width: `${Math.min(100, (ms / MAX_PULSE) * 100)}%` }} />
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => {
            const control = controls[key];
            return (
              <label key={key} className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{control.label}</span>
                  <span className="tabular-nums">
                    {state[key]} {control.unit}
                  </span>
                </span>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={state[key]}
                  onChange={(e) => setState({ ...state, [key]: Number(e.target.value) })}
                  className="w-full accent-slate-800"
                />
              </label>
            );
          })}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Sensores</legend>
            <div className="grid grid-cols-2 gap-2">
              {unplugOptions.map((o) => (
                <Button
                  key={o.label}
                  variant={state.unplugged === o.id ? "default" : "outline"}
                  aria-pressed={state.unplugged === o.id}
                  onClick={() => setState({ ...state, unplugged: o.id })}
                  className="h-auto min-h-10 whitespace-normal py-2"
                >
                  {o.label}
                </Button>
              ))}
            </div>
          </fieldset>
          {sensorName && (
            <div role="status" className="space-y-1 rounded-lg bg-rose-50 p-4 ring-1 ring-rose-200">
              <p className="font-semibold text-rose-900">Luz de falla encendida: {sensorName.name} sin señal.</p>
              <p className="text-sm leading-relaxed text-rose-900">Valor de reemplazo: {sensorName.fallback}</p>
            </div>
          )}
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function InyeccionLesson() {
  return (
    <LessonShell
      lessonSlug="inyeccion"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ver la central"
      visual={() => <InyeccionLab />}
    />
  );
}
