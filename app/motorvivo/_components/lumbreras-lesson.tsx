"use client";

import { useState } from "react";
import { challenges, controls, exampleNote, initialPorts, measure, quiz, STEP, theory, warning, workshopCase, type Ports } from "../content-lumbreras";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const WALL_TOP = 10;
const WALL_BOTTOM = 214;

function edgeY(degrees: number, from: number, to: number, top: number) {
  return top + ((degrees - from) / (to - from)) * 60;
}

function UnrolledWall({ ports }: { ports: Ports }) {
  const exhaustY = edgeY(ports.exhaust, 80, 110, 40);
  const transferY = edgeY(ports.transfer, 105, 135, 110);
  return (
    <svg viewBox="0 0 400 236" role="img" aria-label={`Pared del cilindro desenrollada: escape abre a ${ports.exhaust}° y transfer a ${ports.transfer}° después del PMS.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={60} y={WALL_TOP} width={280} height={WALL_BOTTOM - WALL_TOP} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />
      <rect x={80} y={exhaustY} width={100} height={40} fill="#fb923c" stroke="#7c2d12" strokeWidth={2} />
      <rect x={220} y={transferY} width={100} height={40} fill="#93c5fd" stroke="#1e3a8a" strokeWidth={2} strokeDasharray="6 4" />
      <text x={130} y={exhaustY - 6} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Escape: {ports.exhaust}°
      </text>
      <text x={270} y={transferY - 6} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Transfer: {ports.transfer}°
      </text>
      <text x={200} y={230} textAnchor="middle" fontSize={13} fill="#334155">
        Pared del cilindro, desenrollada (arriba = más alto)
      </text>
    </svg>
  );
}

const point = (r: number, theta: number): [number, number] => {
  const a = ((theta - 90) * Math.PI) / 180;
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
};

function arc(r: number, from: number, to: number) {
  const [x1, y1] = point(r, from);
  const [x2, y2] = point(r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function CircleDiagram({ ports }: { ports: Ports }) {
  return (
    <svg viewBox="-20 -20 440 440" role="img" aria-label={`Diagrama circular de 360 grados: escape abierto de ${ports.exhaust}° a ${360 - ports.exhaust}°, transfer de ${ports.transfer}° a ${360 - ports.transfer}°.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <circle cx={200} cy={200} r={110} fill="#f8fafc" stroke="#e2e8f0" />
      <path d={arc(160, ports.exhaust, 360 - ports.exhaust)} fill="none" stroke="#7c2d12" strokeWidth={16} />
      <path d={arc(118, ports.transfer, 360 - ports.transfer)} fill="none" stroke="#1e3a8a" strokeWidth={16} strokeDasharray="14 8" />
      <g fontSize={14} fill="#0f172a" fontWeight={700} textAnchor="middle">
        <text x={200} y={20}>PMS</text>
        <text x={200} y={394}>PMI</text>
      </g>
      <g fontSize={13} fill="#0f172a" fontWeight={600}>
        <text x={372} y={206}>Escape</text>
        <text x={300} y={130}>Transfer</text>
      </g>
    </svg>
  );
}

function LumbrerasLab() {
  const [ports, setPorts] = useState<Ports>(initialPorts);
  const m = measure(ports);
  const warn = warning(ports);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <UnrolledWall ports={ports} />
          </div>
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <CircleDiagram ports={ports} />
          </div>
          <ul className="space-y-1 text-sm leading-relaxed text-slate-700">
            <li>
              <strong className="font-semibold">Naranja y línea sólida:</strong> escape.
            </li>
            <li>
              <strong className="font-semibold">Azul y línea de trazos:</strong> transfer.
            </li>
          </ul>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {controls.map((control) => (
            <label key={control.key} className="grid gap-1 text-sm">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{control.label}</span>
                <span className="tabular-nums">{ports[control.key]}° después del PMS</span>
              </span>
              <span className="text-slate-600">{control.help}</span>
              <input
                type="range"
                min={control.min}
                max={control.max}
                step={STEP}
                value={ports[control.key]}
                onChange={(e) => setPorts({ ...ports, [control.key]: Number(e.target.value) })}
                className="mt-1 w-full accent-slate-800"
              />
            </label>
          ))}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-sm">
            <dt className="text-slate-500">Escape abierto</dt>
            <dd className="font-semibold tabular-nums">{m.exhaustDuration}°</dd>
            <dt className="text-slate-500">Transfer abierto</dt>
            <dd className="font-semibold tabular-nums">{m.transferDuration}°</dd>
            <dt className="text-slate-500">Adelanto del escape</dt>
            <dd className="font-semibold tabular-nums">{m.lead}°</dd>
          </dl>
          {warn && (
            <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
              {warn}
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-600">{exampleNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={ports} />
    </div>
  );
}

export function LumbrerasLesson() {
  return (
    <LessonShell
      lessonSlug="lumbreras"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ajustar lumbreras"
      visual={() => <LumbrerasLab />}
    />
  );
}
