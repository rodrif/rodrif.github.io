"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { circuit, quiz, theory, workshopCase } from "../content-carburador";
import { LessonShell } from "./lesson-shell";

const DUCT_TOP = 110;
const DUCT_BOT = 190;
const FUEL_Y = 262;
const BOWL_TOP = 250;
const TUBE_X = 180;
const TUBE_TOP = 170;
const TUBE_BOT = 250;
const IDLE_X = 232;
const FUEL = "#f59e0b";
const SKY = "#e0f2fe";

const arrow = (x1: number, x2: number, y: number) => (
  <g key={`${x1}-${y}`} stroke="#0369a1" strokeWidth={2.5} fill="none" strokeLinecap="round">
    <line x1={x1} y1={y} x2={x2} y2={y} />
    <polygon points={`${x2},${y} ${x2 - 8},${y - 5} ${x2 - 8},${y + 5}`} fill="#0369a1" stroke="none" />
  </g>
);

function CarburadorDrawing({ throttle, starter }: { throttle: number; starter: boolean }) {
  const active = circuit(throttle).id;
  const slideBottom = 164 - throttle * 0.6;
  const slideTop = slideBottom - 60;
  const tip = slideBottom + 70;
  const needle = `${TUBE_X - 3},${slideBottom} ${TUBE_X + 3},${slideBottom} ${TUBE_X + 1},${tip} ${TUBE_X - 1},${tip}`;
  const highlight = "#0f172a";

  return (
    <svg viewBox="0 0 360 370" role="img" aria-label={`Carburador en corte, acelerador ${throttle} %, circuito activo: ${circuit(throttle).name}${starter ? ", starter encendido" : ""}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={0} y={DUCT_TOP} width={360} height={DUCT_BOT - DUCT_TOP} fill={SKY} />
      <path d={`M0 ${DUCT_TOP} L146 ${DUCT_TOP} M214 ${DUCT_TOP} L360 ${DUCT_TOP}`} fill="none" stroke="#334155" strokeWidth={4} />
      <path d={`M0 ${DUCT_BOT} L140 ${DUCT_BOT} L180 170 L220 ${DUCT_BOT} L360 ${DUCT_BOT}`} fill="none" stroke="#334155" strokeWidth={4} />

      <path d={`M146 16 L146 ${DUCT_TOP + 2} M214 16 L214 ${DUCT_TOP + 2} M146 16 L214 16`} fill="none" stroke="#334155" strokeWidth={3} />
      <rect x={150} y={slideTop} width={60} height={60} rx={4} fill="#64748b" stroke="#0f172a" strokeWidth={1.5} />

      <rect x={TUBE_X - 4} y={TUBE_TOP} width={8} height={TUBE_BOT - TUBE_TOP} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      {active === "aguja" && <rect x={TUBE_X - 7} y={TUBE_TOP - 3} width={14} height={TUBE_BOT - TUBE_TOP + 6} fill="none" stroke={highlight} strokeWidth={2.5} strokeDasharray="5 3" />}

      <polygon points={needle} fill="#0f172a" />

      <rect x={120} y={BOWL_TOP} width={120} height={80} rx={6} fill="#e5e7eb" stroke="#334155" strokeWidth={2} />
      <rect x={122} y={FUEL_Y} width={116} height={66} fill={FUEL} opacity={0.35} />
      <line x1={122} y1={FUEL_Y} x2={238} y2={FUEL_Y} stroke="#b45309" strokeWidth={1.5} />
      <rect x={TUBE_X - 3} y={TUBE_BOT} width={6} height={12} fill="#334155" />
      {active === "alta" && <rect x={TUBE_X - 6} y={TUBE_BOT - 2} width={12} height={18} fill="none" stroke={highlight} strokeWidth={2.5} strokeDasharray="5 3" />}

      <rect x={138} y={254} width={20} height={10} rx={2} fill="#fef3c7" stroke="#334155" strokeWidth={1.5} />
      <rect x={122} y={256} width={12} height={10} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <line x1={134} y1={261} x2={138} y2={259} stroke="#334155" strokeWidth={2} />
      <line x1={20} y1={FUEL_Y + 2} x2={122} y2={FUEL_Y + 2} stroke="#b45309" strokeWidth={6} strokeLinecap="round" />

      <path d={`M${IDLE_X} ${FUEL_Y} L${IDLE_X} ${DUCT_BOT}`} fill="none" stroke="#b45309" strokeWidth={5} />
      <rect x={IDLE_X - 4} y={222} width={8} height={6} fill="#334155" />
      {active === "baja" && <path d={`M${IDLE_X} ${FUEL_Y} L${IDLE_X} ${DUCT_BOT}`} fill="none" stroke={highlight} strokeWidth={9} opacity={0.25} />}

      {starter && (
        <g>
          <line x1={92} y1={DUCT_TOP} x2={92} y2={166} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
          <path d={`M122 296 L96 296 L96 ${DUCT_BOT}`} fill="none" stroke="#b45309" strokeWidth={5} />
        </g>
      )}

      {active === "aguja" || active === "alta" ? (
        [0, 1, 2].map((i) => <circle key={`d${i}`} cx={190 + i * 9} cy={150 + (i % 2) * 8} r={3} fill={FUEL} stroke="#92400e" />)
      ) : (
        [0, 1, 2].map((i) => <circle key={`d${i}`} cx={238 + i * 8} cy={184 + (i % 2) * 4} r={3} fill={FUEL} stroke="#92400e" />)
      )}

      {arrow(16, 118, 128)}
      {arrow(16, 118, 172)}
      {arrow(244, 350, 128)}
      {arrow(244, 350, 172)}

      <g stroke="#334155" strokeWidth={1} fill="none">
        <line x1={68} y1={36} x2={146} y2={slideTop + 14} />
        <line x1={56} y1={68} x2={TUBE_X - 3} y2={slideBottom + 3} />
        <line x1={262} y1={204} x2={204} y2={182} />
        <line x1={50} y1={206} x2={TUBE_X - 4} y2={206} />
        <line x1={250} y1={286} x2={TUBE_X + 4} y2={262} />
        <line x1={250} y1={244} x2={IDLE_X + 4} y2={226} />
        <line x1={60} y1={306} x2={138} y2={266} />
        <line x1={50} y1={346} x2={126} y2={330} />
        {starter && <line x1={60} y1={104} x2={92} y2={120} />}
      </g>
      <g fontSize={14} fill="#0f172a" fontWeight={600}>
        <text x={8} y={40}>Campana</text>
        <text x={8} y={72}>Aguja</text>
        <text x={8} y={210}>Tubo</text>
        <text x={8} y={244}>Nafta</text>
        <text x={8} y={310}>Flotador</text>
        <text x={8} y={350}>Cuba</text>
        <text x={250} y={290}>Surtidor</text>
        <text x={250} y={252}>Baja</text>
        <text x={266} y={214}>Venturi</text>
        {starter && <text x={8} y={100}>Starter</text>}
      </g>
    </svg>
  );
}

function CarburadorLab() {
  const [throttle, setThrottle] = useState(40);
  const [starter, setStarter] = useState(false);
  const current = circuit(throttle);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <CarburadorDrawing throttle={throttle} starter={starter} />
          </div>
          <Button variant={starter ? "default" : "outline"} aria-pressed={starter} onClick={() => setStarter(!starter)}>
            Starter {starter ? "encendido" : "apagado"}
          </Button>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Acelerador</span>
              <span className="text-lg font-semibold tabular-nums">{throttle} %</span>
            </span>
            <input type="range" min={0} max={100} step={5} value={throttle} onChange={(e) => setThrottle(Number(e.target.value))} className="w-full accent-slate-800" />
          </label>
          <div className="space-y-1 rounded-lg bg-slate-50 p-4">
            <p className="font-semibold">{current.name}</p>
            <p className="text-sm leading-relaxed text-slate-700">{current.text}</p>
          </div>
          {starter && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-200">
              Starter encendido: cierra el paso de aire y agrega nafta por su conducto. Quitarlo apenas el motor se sostiene.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CarburadorLesson() {
  return (
    <LessonShell
      lessonSlug="carburador"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Abrir el acelerador"
      visual={() => <CarburadorLab />}
    />
  );
}
