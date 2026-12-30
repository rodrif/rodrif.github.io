"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { initialOil, modelNote, quiz, route, temperatures, theory, workshopCase, type OilSetup } from "../content-aceite";
import { LessonShell } from "./lesson-shell";

function OilDrawing({ setup, selected }: { setup: OilSetup; selected: string }) {
  const levelY = setup.level === "bajo" ? 282 : 262;
  const OIL = "#b45309";
  const PIPE = { fill: "none" as const, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 420 346" role="img" aria-label={`Motor en corte con el aceite: nivel ${setup.level}, ${setup.radiator ? "con" : "sin"} radiador de aceite, ${setup.jet ? "con" : "sin"} chorro al pistón.`} className="mx-auto block h-auto w-full max-w-[420px]">
      <rect x={140} y={254} width={140} height={60} rx={8} fill="#94a3b8" stroke="#334155" strokeWidth={2} />
      <clipPath id="oil-sump">
        <rect x={140} y={254} width={140} height={60} rx={8} />
      </clipPath>
      <rect x={140} y={levelY} width={140} height={60} fill="#f59e0b" opacity={0.85} clipPath="url(#oil-sump)" />
      {selected === "carter" && <rect x={134} y={248} width={152} height={72} rx={10} fill="none" stroke="#0f172a" strokeWidth={4} />}
      <text x={210} y={338} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Cárter</text>

      <rect x={160} y={110} width={100} height={130} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
      <rect x={164} y={178} width={92} height={18} rx={2} fill="#94a3b8" stroke="#334155" strokeWidth={2} />
      <rect x={176} y={112} width={68} height={68} rx={4} fill="#f59e0b" opacity={0.25} />

      <rect x={150} y={56} width={120} height={56} rx={6} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
      <text x={210} y={90} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Culata</text>
      {selected === "culata" && <rect x={144} y={50} width={132} height={68} rx={8} fill="none" stroke="#0f172a" strokeWidth={4} />}

      <line x1={210} y1={196} x2={210} y2={228} stroke="#64748b" strokeWidth={6} strokeLinecap="round" />
      <line x1={210} y1={228} x2={240} y2={266} stroke="#64748b" strokeWidth={6} strokeLinecap="round" />
      <circle cx={210} cy={228} r={9} fill="#334155" />
      <circle cx={240} cy={266} r={7} fill="#1e293b" />
      <circle cx={210} cy={278} r={3} fill="#1e293b" />

      <path d="M 96 282 L 96 80 L 150 80" stroke={OIL} {...PIPE} />
      <circle cx={96} cy={282} r={14} fill="#fde68a" stroke="#334155" strokeWidth={2.5} />
      <text x={96} y={316} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Bomba</text>
      {selected === "bomba" && <circle cx={96} cy={282} r={24} fill="none" stroke="#0f172a" strokeWidth={4} />}

      {setup.radiator && (
        <g>
          <path d="M 270 80 L 330 80 L 330 118" stroke={OIL} {...PIPE} />
          <rect x={310} y={118} width={40} height={96} rx={4} fill="#bae6fd" stroke="#0369a1" strokeWidth={2} />
          {[128, 142, 156, 170, 184, 198].map((y) => (
            <line key={y} x1={314} y1={y} x2={346} y2={y} stroke="#0369a1" strokeWidth={1.5} opacity={0.6} />
          ))}
          <path d="M 330 214 L 330 262 L 280 262" stroke={OIL} {...PIPE} />
          <text x={330} y={302} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Radiador</text>
          {selected === "radiador" && <rect x={306} y={114} width={48} height={104} rx={6} fill="none" stroke="#0f172a" strokeWidth={4} />}
        </g>
      )}

      {!setup.radiator && <path d="M 96 80 L 150 80" stroke={OIL} {...PIPE} />}

      {setup.jet && (
        <g>
          <path d="M 110 282 L 176 282 L 176 236" stroke={OIL} {...PIPE} strokeWidth={5} />
          <rect x={170} y={228} width={12} height={10} fill="#334155" />
          <polygon points="176,228 180,197 206,197" fill="#f59e0b" opacity={0.75} />
          <text x={150} y={232} textAnchor="end" fontSize={14} fill="#0f172a" fontWeight={700}>Chorro</text>
          {selected === "piston" && <rect x={164} y={172} width={88} height={72} rx={6} fill="none" stroke="#0f172a" strokeWidth={4} />}
        </g>
      )}
    </svg>
  );
}

function OilLab() {
  const [setup, setSetup] = useState<OilSetup>(initialOil);
  const [selected, setSelected] = useState("carter");
  const temps = temperatures(setup);
  const current = route.find((r) => r.id === selected) ?? route[0];
  const available = route.filter((r) => r.id !== "radiador" || setup.radiator);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <OilDrawing setup={setup} selected={selected} />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Recorrido del aceite</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {available.map((r) => (
                <Button key={r.id} variant={selected === r.id ? "default" : "outline"} aria-pressed={selected === r.id} onClick={() => setSelected(r.id)} className="h-auto min-h-10 whitespace-normal py-2">
                  {r.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <p className="rounded-xl bg-white p-4 text-base leading-relaxed shadow-sm ring-1 ring-slate-200">
            <strong className="font-semibold">{current.name}:</strong> {current.text}
          </p>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Nivel de aceite</legend>
            <div className="grid grid-cols-2 gap-2">
              <Button variant={setup.level === "normal" ? "default" : "outline"} aria-pressed={setup.level === "normal"} onClick={() => setSetup({ ...setup, level: "normal" })}>
                Normal
              </Button>
              <Button variant={setup.level === "bajo" ? "default" : "outline"} aria-pressed={setup.level === "bajo"} onClick={() => setSetup({ ...setup, level: "bajo" })}>
                Bajo
              </Button>
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-2">
            <Button variant={setup.radiator ? "default" : "outline"} aria-pressed={setup.radiator} onClick={() => setSetup({ ...setup, radiator: !setup.radiator })}>
              Radiador de aceite
            </Button>
            <Button variant={setup.jet ? "default" : "outline"} aria-pressed={setup.jet} onClick={() => setSetup({ ...setup, jet: !setup.jet })}>
              Chorro al pistón
            </Button>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-sm">
            <dt className="text-slate-500">Aceite</dt>
            <dd className="text-lg font-semibold tabular-nums">{temps.oil} °C</dd>
            <dt className="text-slate-500">Pistón</dt>
            <dd className="text-lg font-semibold tabular-nums">{temps.piston} °C</dd>
          </dl>
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>
    </div>
  );
}

export function AceiteLesson() {
  return (
    <LessonShell
      lessonSlug="aceite"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Seguir el aceite"
      visual={() => <OilLab />}
    />
  );
}
