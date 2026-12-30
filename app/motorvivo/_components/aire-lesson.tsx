"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, controls, headTemperature, initialAir, modelNote, quiz, status, theory, workshopCase, type AirState } from "../content-aire";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const STOPS: [number, string][] = [
  [20, "#60a5fa"],
  [100, "#fbbf24"],
  [160, "#f97316"],
  [230, "#b91c1c"],
];

function heatColor(t: number) {
  const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [t0, c0] = STOPS[i];
    const [t1, c1] = STOPS[i + 1];
    if (t <= t1) {
      const f = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
      const a = parse(c0);
      const b = parse(c1);
      return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(",")})`;
    }
  }
  return STOPS[STOPS.length - 1][1];
}

function AirDrawing({ air, temperature, animate }: { air: AirState; temperature: number; animate: boolean }) {
  const CX = 170;
  const BARREL_HALF = 46;
  const HEAD_HALF = 58;
  const fins = air.dirty ? "#78350f" : "#94a3b8";
  const streakDuration = Math.max(0.6, 120 / Math.max(air.speed, 1));
  const streaking = animate && air.speed > 0;
  const gap = Math.max(20, 140 - air.speed);
  const barrelFins = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 150 + i * 11);
  const headFins = [0, 1, 2, 3, 4].map((i) => 60 + i * 12);
  const arrows = [100, 136, 172, 208, 244];
  return (
    <svg viewBox="0 0 400 340" role="img" aria-label={`Cilindro refrigerado por aire a ${temperature} grados. ${air.dirty ? "Aletas sucias." : "Aletas limpias."} ${air.fan ? "Turbina encendida." : "Sin turbina."}`} className="mx-auto block h-auto w-full max-w-[400px]">
      <style>{`@keyframes mvAirFlow { to { stroke-dashoffset: -${gap * 2}; } } @keyframes mvSpin { to { transform: rotate(360deg); } }`}</style>
      <g fill="none" stroke="#38bdf8" strokeWidth={3} strokeLinecap="round" strokeDasharray={`30 ${gap}`} opacity={0.85} style={streaking ? { animation: `mvAirFlow ${streakDuration}s linear infinite` } : undefined}>
        {arrows.map((y) => (
          <line key={y} x1={0} y1={y} x2={CX - HEAD_HALF - 40} y2={y} />
        ))}
      </g>
      {arrows.map((y) => (
        <polygon key={`a${y}`} points={`${CX - HEAD_HALF - 40},${y - 5} ${CX - HEAD_HALF - 30},${y} ${CX - HEAD_HALF - 40},${y + 5}`} fill="#38bdf8" opacity={0.85} />
      ))}

      {headFins.map((y) => (
        <g key={`h${y}`}>
          <rect x={CX - HEAD_HALF - 26} y={y} width={HEAD_HALF * 2 + 52} height={6} rx={3} fill={fins} stroke="#334155" strokeWidth={1} />
          {air.dirty && <rect x={CX - HEAD_HALF - 26} y={y + 1} width={HEAD_HALF * 2 + 52} height={2} fill="#451a03" opacity={0.7} />}
        </g>
      ))}

      <path d={`M ${CX - HEAD_HALF} 118 L ${CX - HEAD_HALF} 96 Q ${CX - HEAD_HALF} 56 ${CX} 56 Q ${CX + HEAD_HALF} 56 ${CX + HEAD_HALF} 96 L ${CX + HEAD_HALF} 118 Z`} fill={heatColor(temperature)} stroke="#334155" strokeWidth={2} />
      <rect x={CX - 10} y={36} width={20} height={22} rx={3} fill="#334155" />
      <line x1={CX} y1={58} x2={CX} y2={36} stroke="#0f172a" strokeWidth={2} />

      {barrelFins.map((y) => (
        <g key={`b${y}`}>
          <rect x={CX - BARREL_HALF - 30} y={y} width={BARREL_HALF * 2 + 60} height={5} rx={2.5} fill={fins} stroke="#334155" strokeWidth={1} />
          {air.dirty && <rect x={CX - BARREL_HALF - 30} y={y + 1} width={BARREL_HALF * 2 + 60} height={1.5} fill="#451a03" opacity={0.7} />}
        </g>
      ))}
      <rect x={CX - BARREL_HALF} y={118} width={BARREL_HALF * 2} height={96} fill={heatColor(temperature)} stroke="#334155" strokeWidth={2} />

      <rect x={CX - 60} y={214} width={120} height={66} rx={8} fill="#94a3b8" stroke="#334155" strokeWidth={2} />
      <circle cx={CX} cy={247} r={14} fill="#475569" stroke="#0f172a" strokeWidth={1.5} />
      <text x={CX} y={300} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Cárter</text>

      {air.fan && (
        <g>
          <circle cx={340} cy={286} r={24} fill="#e2e8f0" stroke="#334155" strokeWidth={2} />
          <g style={animate ? { animation: "mvSpin 1s linear infinite", transformOrigin: "340px 286px" } : undefined}>
            {[0, 60, 120].map((a) => (
              <line key={a} x1={340} y1={286} x2={340 + 18 * Math.cos((a * Math.PI) / 180)} y2={286 + 18 * Math.sin((a * Math.PI) / 180)} stroke="#334155" strokeWidth={6} strokeLinecap="round" />
            ))}
          </g>
          <circle cx={340} cy={286} r={4} fill="#334155" />
          <text x={340} y={322} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={600}>Turbina</text>
        </g>
      )}

      <g fontSize={14} fill="#0f172a" fontWeight={600}>
        <text x={300} y={34}>Bujía</text>
        <text x={300} y={90}>Culata</text>
        <text x={300} y={164}>Aletas</text>
        <text x={300} y={216}>Cilindro</text>
        {air.dirty && <text x={300} y={236} fill="#78350f">Barro seco</text>}
      </g>
      <g stroke="#334155" strokeWidth={1} fill="none">
        <line x1={CX + 10} y1={44} x2={292} y2={38} />
        <line x1={CX + HEAD_HALF - 8} y1={88} x2={292} y2={86} />
        <line x1={CX + BARREL_HALF + 24} y1={158} x2={292} y2={160} />
        <line x1={CX + BARREL_HALF} y1={224} x2={292} y2={222} />
      </g>
    </svg>
  );
}

function AireLab({ active }: { active: boolean }) {
  const [air, setAir] = useState<AirState>(initialAir);
  const reduced = useReducedMotion();
  const temperature = headTemperature(air);
  const state = status(temperature);
  const animate = active && !reduced;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <AirDrawing air={air} temperature={temperature} animate={animate} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant={air.dirty ? "default" : "outline"} aria-pressed={air.dirty} onClick={() => setAir({ ...air, dirty: !air.dirty })}>
              Aletas sucias
            </Button>
            <Button variant={air.fan ? "default" : "outline"} aria-pressed={air.fan} onClick={() => setAir({ ...air, fan: !air.fan })}>
              Con turbina
            </Button>
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => {
            const control = controls[key];
            const value = air[key === "speed" ? "speed" : "ambient"];
            return (
              <label key={key} className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{control.label}</span>
                  <span className="tabular-nums">
                    {value} {control.unit}
                  </span>
                </span>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={value}
                  onChange={(e) => setAir({ ...air, [key === "speed" ? "speed" : "ambient"]: Number(e.target.value) })}
                  className="w-full accent-slate-800"
                />
              </label>
            );
          })}
          <div className="space-y-1 rounded-lg bg-slate-50 p-4">
            <p className="text-lg font-semibold tabular-nums">Culata: {temperature} °C</p>
            <p className="font-semibold">{state.name}</p>
            <p className="text-sm leading-relaxed text-slate-700">{state.text}</p>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={air} />
    </div>
  );
}

export function AireLesson() {
  return (
    <LessonShell
      lessonSlug="aire"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Probar el aire"
      visual={(active) => <AireLab active={active} />}
    />
  );
}
