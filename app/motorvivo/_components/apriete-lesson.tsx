"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { bolts, quiz, result, theory, torqueNote, TOLERANCE, workshopCase } from "../content-apriete";
import { LessonShell } from "./lesson-shell";

const EXTRA = 10;
const GAUGE_X = 20;
const GAUGE_W = 320;
const HEAD = { x: 180, y: 200, r: 34 };
const LEVER = 118;
const fmt = (n: number) => n.toLocaleString("es-AR");

function hexPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function WrenchDrawing({ applied, bolt, damaged }: { applied: number; bolt: (typeof bolts)[number]; damaged: boolean }) {
  const angle = -60 + Math.min(applied, 120) * 0.5;
  const rad = (angle * Math.PI) / 180;
  const end = { x: HEAD.x + LEVER * Math.cos(rad), y: HEAD.y + LEVER * Math.sin(rad) };
  return (
    <svg viewBox="0 0 360 270" role="img" aria-label={`Llave dinamométrica sobre ${bolt.name.toLowerCase()}, marcando ${fmt(applied)} Nm${damaged ? ", rosca dañada" : ""}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={60} y={HEAD.y + HEAD.r - 2} width={240} height={14} fill="#94a3b8" stroke="#334155" strokeWidth={2} />
      <polygon points={hexPoints(HEAD.x, HEAD.y, HEAD.r)} fill={damaged ? "#fca5a5" : "#e2e8f0"} stroke="#0f172a" strokeWidth={3} />
      {damaged && <path d="M 150 186 L 168 200 L 158 214 L 186 226" fill="none" stroke="#b91c1c" strokeWidth={3} />}
      <circle cx={HEAD.x} cy={HEAD.y} r={5} fill="#0f172a" />
      <g transform={`rotate(${(Math.atan2(end.y - HEAD.y, end.x - HEAD.x) * 180) / Math.PI} ${HEAD.x} ${HEAD.y})`}>
        <rect x={HEAD.x + 12} y={HEAD.y - 7} width={LEVER - 20} height={14} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
        <rect x={HEAD.x + 52} y={HEAD.y - 9} width={26} height={18} fill="#f8fafc" stroke="#334155" strokeWidth={1.5} />
        {[58, 65, 72].map((d) => (
          <line key={d} x1={HEAD.x + d} y1={HEAD.y - 9} x2={HEAD.x + d} y2={HEAD.y - 2} stroke="#334155" strokeWidth={1.5} />
        ))}
        <rect x={HEAD.x + LEVER - 12} y={HEAD.y - 12} width={52} height={24} rx={8} fill="#1f2937" />
        {[2, 12, 22, 32].map((d) => (
          <line key={d} x1={HEAD.x + LEVER - 4 + d} y1={HEAD.y - 12} x2={HEAD.x + LEVER - 4 + d} y2={HEAD.y + 12} stroke="#64748b" strokeWidth={2} />
        ))}
        <circle cx={HEAD.x} cy={HEAD.y} r={20} fill="#64748b" stroke="#0f172a" strokeWidth={3} />
        <rect x={HEAD.x - 8} y={HEAD.y - 8} width={16} height={16} rx={2} fill="#1f2937" />
      </g>
      <text x={8} y={28} fontSize={14} fill="#0f172a" fontWeight={700}>
        Llave dinamométrica
      </text>
      <text x={HEAD.x} y={264} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        {bolt.name}
      </text>
    </svg>
  );
}

function GaugeDrawing({ applied, bolt }: { applied: number; bolt: (typeof bolts)[number] }) {
  const scale = bolt.strip + EXTRA;
  const x = (v: number) => GAUGE_X + (Math.min(v, scale) / scale) * GAUGE_W;
  const band = { from: x(bolt.torque - TOLERANCE), to: x(bolt.torque + TOLERANCE) };
  return (
    <svg viewBox="0 0 360 78" role="img" aria-label={`Escala de 0 a ${scale} Nm. Par objetivo ${bolt.torque} Nm, rosca dañada desde ${bolt.strip} Nm, marca en ${fmt(applied)} Nm.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={GAUGE_X} y={34} width={GAUGE_W} height={14} rx={3} fill="#e2e8f0" stroke="#334155" strokeWidth={1.5} />
      <rect x={band.from} y={34} width={band.to - band.from} height={14} fill="#86efac" stroke="#166534" strokeWidth={1} />
      <line x1={x(bolt.strip)} y1={28} x2={x(bolt.strip)} y2={54} stroke="#b91c1c" strokeWidth={2.5} />
      <polygon points={`${x(applied) - 6},20 ${x(applied) + 6},20 ${x(applied)},32`} fill="#0f172a" />
      <text x={GAUGE_X} y={72} fontSize={13} fill="#0f172a" fontWeight={700}>
        0
      </text>
      <text x={(band.from + band.to) / 2} y={72} textAnchor="middle" fontSize={13} fill="#166534" fontWeight={700}>
        Par {bolt.torque}
      </text>
      <text x={x(bolt.strip)} y={16} textAnchor="middle" fontSize={13} fill="#b91c1c" fontWeight={700}>
        Rosca {bolt.strip}
      </text>
      <text x={GAUGE_X + GAUGE_W} y={72} textAnchor="end" fontSize={13} fill="#0f172a" fontWeight={700}>
        {scale} Nm
      </text>
    </svg>
  );
}

function ApreteLab() {
  const [boltId, setBoltId] = useState(bolts[0].id);
  const [applied, setApplied] = useState(0);
  const [outcome, setOutcome] = useState<ReturnType<typeof result> | null>(null);
  const bolt = bolts.find((b) => b.id === boltId) ?? bolts[0];
  const damaged = applied >= bolt.strip;
  const inBand = !damaged && applied > 0 && Math.abs(applied - bolt.torque) <= TOLERANCE;

  const pick = (id: string) => {
    setBoltId(id);
    setApplied(0);
    setOutcome(null);
  };
  const add = (n: number) => {
    setApplied((a) => Math.min(a + n, bolt.strip));
    setOutcome(null);
  };
  const reset = () => {
    setApplied(0);
    setOutcome(null);
  };

  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Pieza</legend>
        <div className="grid grid-cols-3 gap-2">
          {bolts.map((b) => (
            <Button key={b.id} variant={boltId === b.id ? "default" : "outline"} aria-pressed={boltId === b.id} onClick={() => pick(b.id)} className="h-auto min-h-10 whitespace-normal px-1 py-2 text-xs sm:text-sm">
              {b.name}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <WrenchDrawing applied={applied} bolt={bolt} damaged={damaged} />
          </div>
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <GaugeDrawing applied={applied} bolt={bolt} />
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-3xl font-bold tabular-nums">{fmt(applied)} Nm</p>
          {inBand && <p className="text-xl font-bold text-emerald-800">¡Clic!</p>}
          {damaged && <p className="rounded-lg bg-rose-50 p-3 font-semibold text-rose-900 ring-1 ring-rose-200">Rosca dañada: la pieza hay que cambiarla.</p>}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" disabled={damaged} onClick={() => add(1)} className="h-auto min-h-11 py-2">
              +1 Nm
            </Button>
            <Button variant="outline" disabled={damaged} onClick={() => add(5)} className="h-auto min-h-11 py-2">
              +5 Nm
            </Button>
            <Button variant="outline" disabled={damaged || applied === 0} onClick={reset} className="h-auto min-h-11 whitespace-normal py-2">
              Aflojar (volver a 0)
            </Button>
            <Button variant="outline" disabled={damaged || applied === 0} onClick={() => setOutcome(result(applied, bolt))} className="h-auto min-h-11 py-2">
              Comprobar
            </Button>
          </div>
          {damaged && (
            <Button variant="default" onClick={reset} className="w-full">
              Cambiar la pieza
            </Button>
          )}
          {outcome && !damaged && (
            <div role="status" className="space-y-1 rounded-lg bg-slate-50 p-4">
              <p className="font-semibold">{outcome.name}</p>
              <p className="text-sm leading-relaxed text-slate-700">{outcome.text}</p>
            </div>
          )}
          <p className="text-sm leading-relaxed text-slate-600">{torqueNote}</p>
        </div>
      </div>
    </div>
  );
}

export function ApreteLesson() {
  return (
    <LessonShell
      lessonSlug="apriete"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Apretar al par"
      visual={() => <ApreteLab />}
    />
  );
}
