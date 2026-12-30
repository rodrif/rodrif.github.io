"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faults, FAN_ON, OVERHEAT, quiz, modelNote, step, theory, workshopCase, type Fault } from "../content-liquido";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

type Sim = { temp: number; fan: boolean; open: boolean; pumping: boolean };

const START: Sim = { temp: 20, fan: false, open: false, pumping: true };
const STEP_MS = 400;
const BYPASS: [number, number][] = [
  [85, 160],
  [85, 125],
  [165, 125],
  [165, 330],
  [85, 330],
  [85, 300],
];
const RADIATOR: [number, number][] = [
  [85, 160],
  [85, 125],
  [270, 125],
  [270, 330],
  [85, 330],
  [85, 300],
];

function pointAt(path: [number, number][], f: number): [number, number] {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const d = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
    segs.push(d);
    total += d;
  }
  let target = f * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const t = segs[i] === 0 ? 0 : Math.min(1, target / segs[i]);
      const [x0, y0] = path[i];
      const [x1, y1] = path[i + 1];
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    }
    target -= segs[i];
  }
  return path[path.length - 1];
}

function CoolantDrawing({ sim, tick, moving, running }: { sim: Sim; tick: number; moving: boolean; running: boolean }) {
  const path = sim.open ? RADIATOR : BYPASS;
  const dots = [0, 1, 2, 3, 4, 5].map((i) => {
    const f = sim.pumping && running ? (i / 6 + tick * 0.08) % 1 : i / 6;
    return pointAt(path, f);
  });
  const hot = sim.temp > OVERHEAT;
  const PIPE = { stroke: "#334155", strokeWidth: 7, fill: "none" as const, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 400 390" role="img" aria-label={`Circuito de refrigeración: motor a ${Math.round(sim.temp)} grados, termostato ${sim.open ? "abierto" : "cerrado"}, ventilador ${sim.fan ? "encendido" : "apagado"}, bomba ${sim.pumping ? "funcionando" : "parada"}.`} className="mx-auto block h-auto w-full max-w-[420px]">
      <polyline points="285,103 366,103 366,80" {...PIPE} strokeWidth={4} />
      <rect x={338} y={34} width={56} height={46} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <text x={366} y={62} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Vaso</text>

      <polyline points="85,160 85,125 250,125" {...PIPE} />
      <polyline points="270,260 270,330 85,330 85,300" {...PIPE} />
      <polyline points="165,125 165,330" fill="none" stroke="#334155" strokeWidth={7} strokeDasharray={sim.open ? "5 6" : undefined} />
      <text x={175} y={232} fontSize={14} fill="#0f172a" fontWeight={700}>Bypass</text>

      <path d="M 45 200 L 45 184 Q 45 160 85 160 Q 125 160 125 184 L 125 200 Z" fill={hot ? "#fca5a5" : "#cbd5e1"} stroke="#334155" strokeWidth={2} />
      <rect x={52} y={200} width={66} height={100} fill={hot ? "#fca5a5" : "#cbd5e1"} stroke="#334155" strokeWidth={2} />
      <rect x={58} y={214} width={54} height={18} rx={2} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <text x={85} y={272} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Motor</text>

      <rect x={70} y={110} width={30} height={30} rx={4} fill={sim.open ? "#86efac" : "#fecaca"} stroke="#334155" strokeWidth={2} />
      <text x={85} y={98} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Termostato</text>

      <rect x={230} y={110} width={80} height={150} rx={5} fill="#bae6fd" stroke="#0369a1" strokeWidth={2} />
      {[126, 140, 154, 168, 210, 224, 238, 250].map((y) => (
        <line key={y} x1={234} y1={y} x2={306} y2={y} stroke="#0369a1" strokeWidth={2} opacity={0.6} />
      ))}
      <rect x={236} y={178} width={68} height={20} rx={3} fill="#fff" />
      <text x={270} y={193} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Radiador</text>
      <rect x={255} y={96} width={30} height={14} rx={3} fill="#475569" stroke="#0f172a" strokeWidth={2} />
      <text x={270} y={86} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Tapón</text>

      <circle cx={85} cy={330} r={18} fill="#fde68a" stroke="#334155" strokeWidth={2.5} />
      <text x={85} y={368} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Bomba</text>

      <circle cx={350} cy={185} r={24} fill={sim.fan ? "#e2e8f0" : "#f8fafc"} stroke="#334155" strokeWidth={2} strokeDasharray={sim.fan ? undefined : "4 3"} />
      {sim.fan && [0, 120, 240].map((a) => (
        <line key={a} x1={350} y1={185} x2={350 + 18 * Math.cos((a * Math.PI) / 180)} y2={185 + 18 * Math.sin((a * Math.PI) / 180)} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
      ))}
      <text x={350} y={228} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Ventilador</text>
      <text x={350} y={246} textAnchor="middle" fontSize={13} fill="#334155">{sim.fan ? "encendido" : "apagado"}</text>

      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6} fill="#0ea5e9" stroke="#0c4a6e" strokeWidth={1.5} />
      ))}
      {!moving && <text x={392} y={382} textAnchor="end" fontSize={14} fill="#334155">Moto detenida</text>}
    </svg>
  );
}

function LiquidoLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [sim, setSim] = useState<Sim>(START);
  const [running, setRunning] = useState<boolean | null>(null);
  const [moving, setMoving] = useState(true);
  const [fault, setFault] = useState<Fault>("ninguna");
  const [tick, setTick] = useState(0);
  const isRunning = running ?? !reduced;

  useEffect(() => {
    if (!isRunning || !active) return;
    const id = window.setInterval(() => {
      setSim((s) => {
        const next = step(s, moving, fault);
        return { temp: next.temp, fan: next.fan, open: next.open, pumping: next.pumping };
      });
      setTick((t) => t + 1);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [isRunning, active, moving, fault]);

  const advance = () => {
    setSim((s) => {
      const next = step(s, moving, fault);
      return { temp: next.temp, fan: next.fan, open: next.open, pumping: next.pumping };
    });
    setTick((t) => t + 1);
  };
  const restart = () => {
    setSim(START);
    setTick(0);
  };
  const temp = Math.round(sim.temp);
  const overheat = sim.temp > OVERHEAT;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <CoolantDrawing sim={sim} tick={tick} moving={moving} running={isRunning} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setRunning(!isRunning)} className="min-w-28">
              {isRunning ? <Pause /> : <Play />}
              {isRunning ? "Pausar" : "Reproducir"}
            </Button>
            {!isRunning && (
              <Button variant="outline" onClick={advance}>
                Avanzar 1 paso
              </Button>
            )}
            <Button variant="outline" onClick={restart}>
              Reiniciar (motor frío)
            </Button>
            <Button variant={moving ? "default" : "outline"} aria-pressed={moving} onClick={() => setMoving(!moving)}>
              {moving ? "Moto en marcha" : "Detenida"}
            </Button>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {faults.map((f) => (
                <Button key={f.id} variant={fault === f.id ? "default" : "outline"} aria-pressed={fault === f.id} onClick={() => setFault(f.id)} className="h-auto min-h-10 whitespace-normal py-2">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-lg font-semibold tabular-nums">Temperatura del motor: {temp} °C</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-slate-500">Termostato</dt>
            <dd className="font-semibold">{sim.open ? "Abierto" : "Cerrado"}</dd>
            <dt className="text-slate-500">Ventilador</dt>
            <dd className="font-semibold">{sim.fan ? `Encendido (desde ${FAN_ON} °C o con el motor caliente)` : "Apagado"}</dd>
            <dt className="text-slate-500">Bomba</dt>
            <dd className="font-semibold">{sim.pumping ? "Funciona" : "Parada"}</dd>
          </dl>
          {overheat && (
            <p role="status" className="rounded-lg bg-rose-50 p-3 font-semibold text-rose-900 ring-1 ring-rose-200">
              Recalentando: el líquido no logra sacar el calor.
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>
    </div>
  );
}

export function LiquidoLesson() {
  return (
    <LessonShell
      lessonSlug="liquido"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Armar el circuito"
      visual={(active) => <LiquidoLab active={active} />}
    />
  );
}
