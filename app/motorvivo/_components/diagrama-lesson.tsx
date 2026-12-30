"use client";

import { useState } from "react";
import { challenges, controls, durations, exampleNote, initialTiming, quiz, STEP, theory, workshopCase, type Timing } from "../content-diagrama";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const C = 160;
const R_INTAKE = 122;
const R_EXHAUST = 96;
const R_OVERLAP = 109;

const point = (r: number, theta: number): [number, number] => {
  const a = ((theta - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

function arc(r: number, from: number, to: number) {
  const [x1, y1] = point(r, from);
  const [x2, y2] = point(r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function TimingCircle({ timing }: { timing: Timing }) {
  const { aaa, rca, aae, rce } = timing;
  const { intake, exhaust, overlap } = durations(timing);
  const intakeArc = arc(R_INTAKE, -aaa, 180 + rca);
  const exhaustArc = arc(R_EXHAUST, 540 - aae, 720 + rce);
  const overlapArc = overlap > 0 ? arc(R_OVERLAP, -aaa, rce) : null;
  const [pmsX, pmsY] = point(R_INTAKE + 22, 0);
  const [pmiX, pmiY] = point(R_INTAKE + 22, 180);

  return (
    <svg viewBox="-24 -10 368 350" role="img" aria-label={`Diagrama circular: admisión ${intake}°, escape ${exhaust}°, cruce ${overlap}°.`} className="mx-auto block h-auto w-full max-w-[360px]">
      <circle cx={C} cy={C} r={R_EXHAUST - 14} fill="#f8fafc" stroke="#e2e8f0" />
      <path d={intakeArc} fill="none" stroke="#1e3a8a" strokeWidth={12} strokeLinecap="butt" />
      <path d={exhaustArc} fill="none" stroke="#7c2d12" strokeWidth={12} strokeDasharray="10 6" strokeLinecap="butt" />
      {overlapArc && <path d={overlapArc} fill="none" stroke="#0f172a" strokeWidth={6} strokeLinecap="round" />}
      <line x1={C} y1={C - 150} x2={C} y2={C - 90} stroke="#94a3b8" strokeWidth={1} />
      <line x1={C} y1={C + 90} x2={C} y2={C + 150} stroke="#94a3b8" strokeWidth={1} />
      <g fontSize={14} fill="#0f172a" fontWeight={700} textAnchor="middle">
        <text x={pmsX} y={pmsY - 4}>PMS</text>
        <text x={pmiX} y={pmiY + 18}>PMI</text>
      </g>
      <text x={C + R_INTAKE + 8} y={C + 4} fontSize={13} fill="#334155" fontWeight={600}>
        90°
      </text>
      <text x={C - R_INTAKE - 8} y={C + 4} fontSize={13} fill="#334155" fontWeight={600} textAnchor="end">
        270°
      </text>
    </svg>
  );
}

function DiagramaLab() {
  const [timing, setTiming] = useState<Timing>(initialTiming);
  const { intake, exhaust, overlap } = durations(timing);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <TimingCircle timing={timing} />
          </div>
          <ul className="space-y-1 text-sm leading-relaxed text-slate-700">
            <li>
              <strong className="font-semibold">Línea sólida gruesa:</strong> admisión, de −AAA a 180° + RCA.
            </li>
            <li>
              <strong className="font-semibold">Línea de trazos:</strong> escape, de 540° − AAE a 720° + RCE.
            </li>
            <li>
              <strong className="font-semibold">Marca oscura entre las dos:</strong> cruce, con las dos válvulas abiertas a la vez.
            </li>
          </ul>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {controls.map((control) => (
            <label key={control.key} className="grid gap-1 text-sm">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{control.label}</span>
                <span className="tabular-nums">{timing[control.key]}°</span>
              </span>
              <span className="text-slate-600">{control.help}</span>
              <input
                type="range"
                min={control.min}
                max={control.max}
                step={STEP}
                value={timing[control.key]}
                onChange={(e) => setTiming({ ...timing, [control.key]: Number(e.target.value) })}
                className="mt-1 w-full accent-slate-800"
              />
            </label>
          ))}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-sm">
            <dt className="text-slate-500">Admisión</dt>
            <dd className="font-semibold tabular-nums">{intake}°</dd>
            <dt className="text-slate-500">Escape</dt>
            <dd className="font-semibold tabular-nums">{exhaust}°</dd>
            <dt className="text-slate-500">Cruce</dt>
            <dd className="font-semibold tabular-nums">{overlap}°</dd>
          </dl>
          <p className="text-sm leading-relaxed text-slate-600">{exampleNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={timing} />
    </div>
  );
}

export function DiagramaLesson() {
  return (
    <LessonShell
      lessonSlug="diagrama"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ajustar el diagrama"
      visual={() => <DiagramaLab />}
    />
  );
}
