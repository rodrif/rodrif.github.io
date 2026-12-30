"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { initialRear, challenges, loads, modelNote, quiz, rear, theory, workshopCase, type RearState } from "../content-trasera";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const PIVOT = { x: 236, y: 176 };
const SHOCK_TOP = { x: 196, y: 84 };
const WHEEL_R = 56;
const AXLE_X = 92;

function RearDrawing({ s }: { s: RearState }) {
  const r = rear(s);
  const axle = { x: AXLE_X, y: 212 - r.sag * 0.75 };
  const mount = { x: PIVOT.x + (axle.x - PIVOT.x) * 0.45, y: PIVOT.y + (axle.y - PIVOT.y) * 0.45 };
  const dx = mount.x - SHOCK_TOP.x;
  const dy = mount.y - SHOCK_TOP.y;
  const len = Math.hypot(dx, dy);
  const at = (t: number, side = 0) => `${SHOCK_TOP.x + dx * t - (dy / len) * side},${SHOCK_TOP.y + dy * t + (dx / len) * side}`;
  const coils = Array.from({ length: 11 }, (_, i) => at(0.2 + i * 0.06, i === 0 || i === 10 ? 0 : i % 2 ? 11 : -11)).join(" ");
  const blocks = [
    { show: true, x: 152, name: "Piloto", fill: "#93c5fd" },
    { show: s.load !== "piloto", x: 84, name: "Acomp.", fill: "#c4b5fd" },
    { show: s.load === "equipaje", x: 16, name: "Equipaje", fill: "#fcd34d" },
  ];
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label={`Trasera: hundimiento ${r.sag} milímetros, altura ${r.height.toLowerCase()}, ${r.motion.toLowerCase()}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <circle cx={axle.x} cy={axle.y} r={WHEEL_R} fill="#f8fafc" stroke="#0f172a" strokeWidth={10} />

      {blocks.filter((b) => b.show).map((b) => (
        <g key={b.name}>
          <rect x={b.x} y={33} width={62} height={38} rx={5} fill={b.fill} stroke="#334155" strokeWidth={2} />
          <text x={b.x + 31} y={57} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>{b.name}</text>
        </g>
      ))}
      <path d={`M 20 76 L 250 76 L ${PIVOT.x} ${PIVOT.y} L ${SHOCK_TOP.x} ${SHOCK_TOP.y}`} fill="none" stroke="#475569" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />

      <line x1={PIVOT.x} y1={PIVOT.y} x2={axle.x} y2={axle.y} stroke="#334155" strokeWidth={13} strokeLinecap="round" />
      <line x1={SHOCK_TOP.x} y1={SHOCK_TOP.y} x2={mount.x} y2={mount.y} stroke="#64748b" strokeWidth={6} />
      <polyline points={coils} fill="none" stroke="#ea580c" strokeWidth={4} strokeLinejoin="round" />
      {[SHOCK_TOP, mount, PIVOT, axle].map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={6} fill="#f8fafc" stroke="#0f172a" strokeWidth={3} />
      ))}

      <g fontSize={13} fill="#0f172a" fontWeight={700}>
        <text x={266} y={126}>Amorti-</text>
        <text x={266} y={142}>guador</text>
        <text x={266} y={182}>Pivote</text>
        <text x={266} y={246}>Basculante</text>
      </g>
      <g stroke="#334155" strokeWidth={1}>
        <line x1={262} y1={130} x2={(SHOCK_TOP.x + mount.x) / 2 + 12} y2={(SHOCK_TOP.y + mount.y) / 2} />
        <line x1={262} y1={178} x2={PIVOT.x + 8} y2={PIVOT.y} />
        <line x1={262} y1={240} x2={PIVOT.x + (axle.x - PIVOT.x) * 0.2} y2={PIVOT.y + (axle.y - PIVOT.y) * 0.2 + 7} />
      </g>
      <text x={AXLE_X} y={294} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>Rueda trasera</text>
    </svg>
  );
}

function TraseraLab() {
  const [s, setS] = useState<RearState>(initialRear);
  const r = rear(s);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <RearDrawing s={s} />
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200">
            <div>
              <dt className="text-slate-500">Hundimiento (SAG)</dt>
              <dd className="text-lg font-semibold tabular-nums">{r.sag} mm</dd>
            </div>
            <div>
              <dt className="text-slate-500">Altura</dt>
              <dd className="text-lg font-semibold">{r.height}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Movimiento al bachear</dt>
              <dd className="text-lg font-semibold">{r.motion}</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Carga</legend>
            <div className="grid gap-2">
              {loads.map((l) => (
                <Button key={l.id} variant={s.load === l.id ? "default" : "outline"} aria-pressed={s.load === l.id} onClick={() => setS({ ...s, load: l.id })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {l.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Precarga</span>
              <span className="tabular-nums">{s.preload} de 5</span>
            </span>
            <input type="range" min={1} max={5} step={1} value={s.preload} onChange={(e) => setS({ ...s, preload: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Rebote</span>
              <span className="tabular-nums">{s.rebound} de 6</span>
            </span>
            <input type="range" min={1} max={6} step={1} value={s.rebound} onChange={(e) => setS({ ...s, rebound: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={s} />
    </div>
  );
}

export function TraseraLesson() {
  return (
    <LessonShell
      lessonSlug="trasera"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Regular la trasera"
      visual={() => <TraseraLab />}
    />
  );
}
