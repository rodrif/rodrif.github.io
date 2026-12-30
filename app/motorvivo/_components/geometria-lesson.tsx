"use client";

import { useState } from "react";
import { challenges, character, controls, initialGeometry, modelNote, quiz, theory, trail, WHEEL_RADIUS, workshopCase, type Geometry } from "../content-geometria";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const K = 0.15;
const R = WHEEL_RADIUS * K;
const GROUND = 220;
const AXLE_Y = GROUND - R;
const XR = 56;
const fmt = (n: number) => n.toLocaleString("es-AR");

function Arrow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const dir = Math.sign(x2 - x1) || 1;
  return (
    <g stroke="#0f172a" strokeWidth={1.5} fill="#0f172a">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <polygon points={`${x1},${y} ${x1 + dir * 7},${y - 3.5} ${x1 + dir * 7},${y + 3.5}`} />
      <polygon points={`${x2},${y} ${x2 - dir * 7},${y - 3.5} ${x2 - dir * 7},${y + 3.5}`} />
    </g>
  );
}

function GeometryDrawing({ g }: { g: Geometry }) {
  const tanA = Math.tan((g.rake * Math.PI) / 180);
  const xf = XR + g.wheelbase * K;
  const xg = xf + trail(g) * K;
  const xHead = xg - (GROUND - 112) * tanA;
  const xAt100 = xg - (GROUND - 100) * tanA;
  const pivot = { x: XR + 36, y: 186 };
  const engine = { x: XR + 58, y: 176, w: 70, h: 36 };
  return (
    <svg viewBox="0 0 360 296" role="img" aria-label={`Moto de perfil: distancia entre ejes ${fmt(g.wheelbase)} milímetros, ángulo de dirección ${g.rake} grados, avance ${trail(g)} milímetros.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <line x1={0} y1={GROUND} x2={360} y2={GROUND} stroke="#94a3b8" strokeWidth={2} />

      <line x1={xg} y1={GROUND} x2={xg - (GROUND - 18) * tanA} y2={18} stroke="#dc2626" strokeWidth={1.5} strokeDasharray="6 4" />
      <line x1={120} y1={60} x2={xAt100 + 40 * tanA - 4} y2={60} stroke="#334155" strokeWidth={1} />
      <text x={8} y={64} fontSize={13} fill="#0f172a" fontWeight={700}>
        Eje de dirección
      </text>

      <circle cx={XR} cy={AXLE_Y} r={R} fill="#f8fafc" stroke="#0f172a" strokeWidth={7} />
      <circle cx={xf} cy={AXLE_Y} r={R} fill="#f8fafc" stroke="#0f172a" strokeWidth={7} />

      <path d={`M ${xHead} 112 L ${pivot.x + 4} 142 L ${pivot.x} ${pivot.y} L ${engine.x} ${engine.y + engine.h - 4} M ${xHead} 112 L ${engine.x + engine.w} ${engine.y + 6} M ${pivot.x + 4} 142 L ${XR - 8} 130`} fill="none" stroke="#475569" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={pivot.x} y1={pivot.y} x2={XR} y2={AXLE_Y} stroke="#334155" strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${XR - 10} 129 L ${pivot.x + 30} 138`} stroke="#0f172a" strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${pivot.x + 30} 138 Q ${(pivot.x + xHead) / 2 + 10} 102 ${xHead - 4} 112 L ${xHead - 14} 140 Z`} fill="#93c5fd" stroke="#334155" strokeWidth={2} strokeLinejoin="round" />
      <rect x={engine.x} y={engine.y} width={engine.w} height={engine.h} rx={8} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
      <text x={engine.x + engine.w / 2} y={engine.y + 22} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Motor
      </text>

      <line x1={xHead - 6 * tanA} y1={106} x2={xf} y2={AXLE_Y} stroke="#1e293b" strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${xHead - 6 * tanA} 106 L ${xHead - 20} 96`} stroke="#0f172a" strokeWidth={5} strokeLinecap="round" />
      <circle cx={XR} cy={AXLE_Y} r={5} fill="#0f172a" />
      <circle cx={xf} cy={AXLE_Y} r={5} fill="#0f172a" />

      <line x1={292} y1={76} x2={xHead + (xf - xHead) * 0.35 + 4} y2={112 + (AXLE_Y - 112) * 0.35} stroke="#334155" strokeWidth={1} />
      <text x={352} y={70} textAnchor="end" fontSize={13} fill="#0f172a" fontWeight={700}>
        Horquilla
      </text>

      <Arrow x1={XR} x2={xf} y={240} />
      <text x={(XR + xf) / 2} y={256} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Entre ejes {fmt(g.wheelbase)} mm
      </text>

      <line x1={xg} y1={GROUND} x2={xg} y2={274} stroke="#dc2626" strokeWidth={1} strokeDasharray="3 3" />
      <Arrow x1={xf} x2={xg} y={274} />
      <text x={352} y={290} textAnchor="end" fontSize={13} fill="#b91c1c" fontWeight={700}>
        Avance {trail(g)} mm
      </text>
    </svg>
  );
}

function GeometriaLab() {
  const [g, setG] = useState<Geometry>(initialGeometry);
  const result = character(g);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <GeometryDrawing g={g} />
          </div>
          <div className="space-y-1 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-lg font-semibold">{result.name}</p>
            <p className="text-sm leading-relaxed text-slate-700">{result.text}</p>
            <p className="text-sm font-semibold text-slate-800">Avance: {trail(g)} mm</p>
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
                    {g[key]} {control.unit}
                  </span>
                </span>
                <input type="range" min={control.min} max={control.max} step={control.step} value={g[key]} onChange={(e) => setG({ ...g, [key]: Number(e.target.value) })} className="w-full accent-slate-800" />
              </label>
            );
          })}
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={g} />
    </div>
  );
}

export function GeometriaLesson() {
  return (
    <LessonShell
      lessonSlug="geometria"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Cambiar la geometría"
      visual={() => <GeometriaLab />}
    />
  );
}
