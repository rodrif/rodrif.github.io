"use client";

import { useState } from "react";
import { challenges, mixture, quiz, range, theory, workshopCase } from "../content-mezcla";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const INITIAL_RATIO = 13.5;
const SCALE_X0 = 20;
const SCALE_WIDTH = 320;
const scaleX = (r: number) => SCALE_X0 + ((r - range.min) / (range.max - range.min)) * SCALE_WIDTH;

const ratioText = (r: number) => `${r.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} : 1`;

function MixtureDrawing({ ratio }: { ratio: number }) {
  const blocks = Math.round(ratio);
  const zones = [
    { from: range.min, to: 12, fill: "#fecaca", label: "Muy rica", cx: 63 },
    { from: 12, to: 14.4, fill: "#fde68a", label: "Rica", cx: 142 },
    { from: 14.4, to: 15.4, fill: "#bbf7d0", label: "Ideal", cx: 191 },
    { from: 15.4, to: range.max, fill: "#bae6fd", label: "Pobre", cx: 273 },
  ];
  return (
    <svg viewBox="0 0 360 250" role="img" aria-label={`Relación ${ratioText(ratio)}: ${blocks} kg de aire por 1 kg de nafta. ${mixture(ratio).name}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={6} y={30} width={60} height={96} rx={10} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <rect x={22} y={16} width={28} height={16} rx={3} fill="#334155" />
      <rect x={14} y={70} width={44} height={44} rx={4} fill="#f59e0b" opacity={0.75} />
      <text x={36} y={148} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>1 kg nafta</text>

      {Array.from({ length: blocks }, (_, i) => {
        const col = i % 10;
        const row = Math.floor(i / 10);
        return <rect key={i} x={96 + col * 24} y={34 + row * 26} width={20} height={20} rx={3} fill="#93c5fd" stroke="#1e3a8a" strokeWidth={1} />;
      })}
      <text x={96} y={108} fontSize={14} fill="#0f172a" fontWeight={700}>{ratio.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg de aire</text>

      {zones.map((z) => (
        <rect key={z.label} x={scaleX(z.from)} y={176} width={scaleX(z.to) - scaleX(z.from)} height={22} fill={z.fill} stroke="#334155" strokeWidth={1} />
      ))}
      {zones.map((z) => (
        <text key={`t${z.label}`} x={z.cx} y={216} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={600}>
          {z.label}
        </text>
      ))}
      <polygon points={`${scaleX(ratio) - 7},158 ${scaleX(ratio) + 7},158 ${scaleX(ratio)},172`} fill="#0f172a" />
      <line x1={scaleX(ratio)} y1={172} x2={scaleX(ratio)} y2={176} stroke="#0f172a" strokeWidth={2} />
      <text x={scaleX(ratio)} y={150} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        {ratio.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      </text>
      <text x={SCALE_X0} y={240} fontSize={14} fill="#334155">
        Rica (más nafta)
      </text>
      <text x={SCALE_X0 + SCALE_WIDTH} y={240} textAnchor="end" fontSize={14} fill="#334155">
        Pobre (más aire)
      </text>
    </svg>
  );
}

function MezclaLab() {
  const [ratio, setRatio] = useState(INITIAL_RATIO);
  const current = mixture(ratio);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <MixtureDrawing ratio={ratio} />
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Relación aire : nafta</span>
              <span className="text-lg font-semibold tabular-nums">{ratioText(ratio)}</span>
            </span>
            <input type="range" min={range.min} max={range.max} step={range.step} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} className="w-full accent-slate-800" />
          </label>
          <div className="space-y-1 rounded-lg bg-slate-50 p-4">
            <p className="font-semibold">{current.name}</p>
            <p className="text-sm leading-relaxed text-slate-700">{current.text}</p>
          </div>
        </div>
      </div>

      <Challenges challenges={challenges} state={ratio} />
    </div>
  );
}

export function MezclaLesson() {
  return (
    <LessonShell
      lessonSlug="mezcla"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Probar la mezcla"
      visual={() => <MezclaLab />}
    />
  );
}
