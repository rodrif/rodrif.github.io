"use client";

import { useState } from "react";
import { challenges, condition, controls, dimensions, initialTyre, quiz, specNote, theory, workshopCase, type Tyre } from "../content-ruedas";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const fmt = (n: number, digits = 1) => n.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const S = 0.34;
const S2 = 0.8;
const GROUND = 238;

function Dim({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const dir = Math.sign(x2 - x1) || 1;
  return (
    <g stroke="#0f172a" strokeWidth={1.5} fill="#0f172a">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <polygon points={`${x1},${y} ${x1 + dir * 6},${y - 3} ${x1 + dir * 6},${y + 3}`} />
      <polygon points={`${x2},${y} ${x2 - dir * 6},${y - 3} ${x2 - dir * 6},${y + 3}`} />
    </g>
  );
}

function WheelSide({ t }: { t: Tyre }) {
  const { sidewall, diameter } = dimensions(t);
  const rOut = (diameter / 2) * S;
  const rRim = ((t.rim * 25.4) / 2) * S;
  const cx = 180;
  const cy = 170;
  const dimY = cy + rOut + 22;
  return (
    <svg viewBox="0 0 360 380" role="img" aria-label={`Rueda de ${t.rim} pulgadas, diámetro total ${diameter} milímetros, flanco de ${sidewall} milímetros.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <circle cx={cx} cy={cy} r={rOut} fill="#334155" />
      <circle cx={cx} cy={cy} r={rOut - 3} fill="none" stroke="#64748b" strokeWidth={1} strokeDasharray="4 4" />
      <circle cx={cx} cy={cy} r={rRim} fill="#cbd5e1" stroke="#0f172a" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={6} fill="#0f172a" />
      <text x={cx} y={cy - 12} textAnchor="middle" fontSize={16} fill="#0f172a" fontWeight={700}>
        {t.rim}″
      </text>
      <Dim x1={cx - rOut} x2={cx + rOut} y={dimY} />
      <text x={cx} y={dimY + 20} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Diámetro total {diameter} mm
      </text>
    </svg>
  );
}

function CrossSection({ t }: { t: Tyre }) {
  const { sidewall } = dimensions(t);
  const W = t.width * S2;
  const H = sidewall * S2;
  const cx = 180;
  const top = GROUND - (H + 24);
  const left = cx - W / 2;
  const right = cx + W / 2;
  const depth = t.tread * S2 * 3.6;
  const footprintW = W * Math.min(0.95, Math.max(0.45, 0.55 * (2.2 / t.pressure)));
  const grooves = [0, 1, 2, 3, 4].map((i) => left + (W / 6) * (i + 1));
  const dimX = left - 14;
  return (
    <svg viewBox="0 0 360 262" role="img" aria-label={`Corte del neumático: ancho ${t.width} milímetros, flanco ${sidewall} milímetros, dibujo ${fmt(t.tread)} milímetros, huella de ${fmt(footprintW / S2, 0)} milímetros.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={left} y={top} width={W} height={GROUND - top} rx={12} fill="#475569" stroke="#0f172a" strokeWidth={2} />
      <rect x={left} y={top} width={W} height={24} rx={12} fill="#334155" />
      {grooves.map((x, i) => (
        <line key={i} x1={x} y1={top + 2} x2={x} y2={top + 2 + depth} stroke="#e2e8f0" strokeWidth={2} />
      ))}
      <line x1={0} y1={GROUND} x2={360} y2={GROUND} stroke="#94a3b8" strokeWidth={2} />
      <rect x={cx - footprintW / 2} y={GROUND - 4} width={footprintW} height={4} fill="#f59e0b" stroke="#92400e" strokeWidth={1} />
      <text x={cx} y={254} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Huella {fmt(footprintW / S2, 0)} mm
      </text>

      <Dim x1={left} x2={right} y={top - 14} />
      <text x={cx} y={top - 22} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Ancho {t.width} mm
      </text>
      <line x1={dimX} y1={top + 24} x2={dimX} y2={GROUND} stroke="#0f172a" strokeWidth={1.5} />
      <line x1={dimX - 4} y1={top + 24} x2={dimX + 4} y2={top + 24} stroke="#0f172a" strokeWidth={1.5} />
      <line x1={dimX - 4} y1={GROUND} x2={dimX + 4} y2={GROUND} stroke="#0f172a" strokeWidth={1.5} />
      <text x={dimX - 6} y={(top + 24 + GROUND) / 2 - 4} textAnchor="end" fontSize={14} fill="#0f172a" fontWeight={700}>
        Flanco
      </text>
      <text x={dimX - 6} y={(top + 24 + GROUND) / 2 + 14} textAnchor="end" fontSize={14} fill="#0f172a" fontWeight={700}>
        {sidewall} mm
      </text>

      <line x1={right - 8} y1={top + 10} x2={right + 16} y2={top + 10} stroke="#0f172a" strokeWidth={1} />
      <text x={right + 20} y={top + 14} fontSize={14} fill="#0f172a" fontWeight={700}>
        Dibujo
      </text>
      <text x={right + 20} y={top + 30} fontSize={14} fill="#0f172a" fontWeight={700}>
        {fmt(t.tread)} mm
      </text>
    </svg>
  );
}

function RuedasLab() {
  const [t, setT] = useState<Tyre>(initialTyre);
  const cond = condition(t);
  const dims = dimensions(t);

  return (
    <div className="space-y-6">
      <p className="text-center text-3xl font-bold tracking-tight">
        {t.width}/{t.profile}-{t.rim}
      </p>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <WheelSide t={t} />
          </div>
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <CrossSection t={t} />
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => {
            const control = controls[key];
            const value = t[key];
            return (
              <label key={key} className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{control.label}</span>
                  <span className="tabular-nums">
                    {key === "pressure" || key === "tread" ? fmt(value) : value} {control.unit}
                  </span>
                </span>
                <input type="range" min={control.min} max={control.max} step={control.step} value={value} onChange={(e) => setT({ ...t, [key]: Number(e.target.value) })} className="w-full accent-slate-800" />
              </label>
            );
          })}
          <p className="text-sm text-slate-700">
            Diámetro total {dims.diameter} mm · flanco {dims.sidewall} mm
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="font-semibold">Presión: {cond.air.name}</p>
          <p className="text-sm leading-relaxed text-slate-700">{cond.air.text}</p>
        </div>
        <div className="space-y-1 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="font-semibold">Dibujo: {cond.wear.name}</p>
          <p className="text-sm leading-relaxed text-slate-700">{cond.wear.text}</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-slate-600">{specNote}</p>

      <Challenges challenges={challenges} state={t} />
    </div>
  );
}

export function RuedasLesson() {
  return (
    <LessonShell
      lessonSlug="ruedas"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Probar el neumático"
      visual={() => <RuedasLab />}
    />
  );
}
