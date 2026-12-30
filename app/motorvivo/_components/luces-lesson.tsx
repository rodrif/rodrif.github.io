"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, faults, initialLights, lightState, quiz, theory, workshopCase, type Lights, type Turn } from "../content-luces";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const TURNS: { id: Turn; label: string }[] = [
  { id: "izquierda", label: "Giro izquierdo" },
  { id: "apagado", label: "Apagado" },
  { id: "derecha", label: "Giro derecho" },
];

type Flags = ReturnType<typeof lightState>;

const lampFill = (on: boolean, color: string) => (on ? color : "#e2e8f0");

function FrontView({ flags, blinkOn }: { flags: Flags; blinkOn: boolean }) {
  const headOn = flags.low || flags.high;
  return (
    <svg viewBox="0 0 180 180" role="img" aria-label={`Vista de frente: ${flags.high ? "luz alta" : flags.low ? "luz baja" : "faro apagado"}, giro delantero del piloto izquierdo ${flags.frontLeft && blinkOn ? "encendido" : "apagado"}, del derecho ${flags.frontRight && blinkOn ? "encendido" : "apagado"}.`} className="block h-auto w-full">
      {flags.high && <ellipse cx={90} cy={100} rx={56} ry={40} fill="#fef08a" opacity={0.5} />}
      {flags.low && !flags.high && <ellipse cx={90} cy={110} rx={40} ry={20} fill="#fef08a" opacity={0.5} />}
      <circle cx={90} cy={58} r={24} fill={headOn ? "#fde047" : "#e2e8f0"} stroke="#334155" strokeWidth={2} />
      <circle cx={90} cy={58} r={10} fill="none" stroke="#334155" strokeWidth={1.5} />
      <circle cx={16} cy={58} r={10} fill={lampFill(flags.frontRight && blinkOn, "#f59e0b")} stroke="#334155" strokeWidth={2} />
      <circle cx={164} cy={58} r={10} fill={lampFill(flags.frontLeft && blinkOn, "#f59e0b")} stroke="#334155" strokeWidth={2} />
      <text x={16} y={86} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Der.
      </text>
      <text x={164} y={86} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Izq.
      </text>
      <text x={90} y={170} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Frente
      </text>
    </svg>
  );
}

function RearView({ flags, blinkOn }: { flags: Flags; blinkOn: boolean }) {
  const tail = flags.stop ? "#ef4444" : flags.position ? "#fca5a5" : "#e2e8f0";
  return (
    <svg viewBox="0 0 180 180" role="img" aria-label={`Vista de atrás: ${flags.stop ? "freno encendido" : flags.position ? "posición encendida" : "luz trasera apagada"}, giro trasero izquierdo ${flags.rearLeft && blinkOn ? "encendido" : "apagado"}, derecho ${flags.rearRight && blinkOn ? "encendido" : "apagado"}.`} className="block h-auto w-full">
      <circle cx={90} cy={58} r={22} fill={tail} stroke="#334155" strokeWidth={2} />
      <rect x={76} y={80} width={28} height={8} rx={2} fill="#334155" />
      <circle cx={16} cy={58} r={10} fill={lampFill(flags.rearLeft && blinkOn, "#f59e0b")} stroke="#334155" strokeWidth={2} />
      <circle cx={164} cy={58} r={10} fill={lampFill(flags.rearRight && blinkOn, "#f59e0b")} stroke="#334155" strokeWidth={2} />
      <text x={16} y={86} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Izq.
      </text>
      <text x={164} y={86} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Der.
      </text>
      <text x={90} y={170} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Atrás
      </text>
    </svg>
  );
}

function LucesLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [lights, setLights] = useState<Lights>(initialLights);
  const [blinkOn, setBlinkOn] = useState(true);
  const flags = lightState(lights);
  const blinking = flags.blinksPerMinute > 0;
  const halfPeriodMs = blinking ? 30000 / flags.blinksPerMinute : 0;

  useEffect(() => {
    if (!blinking || reduced || !active) return;
    let frame = 0;
    let lastOn: boolean | null = null;
    const tick = (now: number) => {
      const on = Math.floor(now / halfPeriodMs) % 2 === 0;
      if (on !== lastOn) {
        lastOn = on;
        setBlinkOn(on);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [blinking, reduced, active, halfPeriodMs]);

  const steady = blinking && reduced;
  const effectiveBlink = steady ? true : blinkOn;
  const status: { label: string; on: boolean; detail: string }[] = [
    { label: "Luz baja", on: flags.low, detail: flags.low ? "encendida" : "apagada" },
    { label: "Luz alta", on: flags.high, detail: flags.high ? "encendida" : "apagada" },
    { label: "Posición trasera", on: flags.position, detail: flags.position ? "encendida" : "apagada" },
    { label: "Freno", on: flags.stop, detail: flags.stop ? "encendido" : "apagado" },
    { label: "Giro delantero Izq.", on: flags.frontLeft, detail: flags.frontLeft ? (blinking ? `parpadea ${flags.blinksPerMinute} por minuto` : "encendido") : "apagado" },
    { label: "Giro trasero Izq.", on: flags.rearLeft, detail: flags.rearLeft ? (blinking ? `parpadea ${flags.blinksPerMinute} por minuto` : "encendido") : "apagado" },
    { label: "Giro delantero Der.", on: flags.frontRight, detail: flags.frontRight ? (blinking ? `parpadea ${flags.blinksPerMinute} por minuto` : "encendido") : "apagado" },
    { label: "Giro trasero Der.", on: flags.rearRight, detail: flags.rearRight ? (blinking ? `parpadea ${flags.blinksPerMinute} por minuto` : "encendido") : "apagado" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <FrontView flags={flags} blinkOn={effectiveBlink} />
        </div>
        <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <RearView flags={flags} blinkOn={effectiveBlink} />
        </div>
      </div>
      <p className="text-sm leading-relaxed text-slate-700">
        Izq. y Der. son del piloto en las dos vistas. En la vista de frente, el Izq. del piloto aparece a la derecha de la imagen; en la de atrás, a la izquierda.
      </p>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <Button variant={lights.key ? "default" : "outline"} aria-pressed={lights.key} onClick={() => setLights({ ...lights, key: !lights.key })} className="w-full">
            {lights.key ? "Contacto puesto" : "Contacto apagado"}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant={lights.high ? "default" : "outline"} aria-pressed={lights.high} onClick={() => setLights({ ...lights, high: !lights.high })} className="h-auto min-h-10 py-2">
              Luz alta
            </Button>
            <Button variant={lights.brake ? "default" : "outline"} aria-pressed={lights.brake} onClick={() => setLights({ ...lights, brake: !lights.brake })} className="h-auto min-h-10 py-2">
              Freno accionado
            </Button>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Giros</legend>
            <div className="grid grid-cols-3 gap-2">
              {TURNS.map((t) => (
                <Button key={t.id} variant={lights.turn === t.id ? "default" : "outline"} aria-pressed={lights.turn === t.id} onClick={() => setLights({ ...lights, turn: t.id })} className="h-auto min-h-10 whitespace-normal px-1 py-2 text-xs sm:text-sm">
                  {t.label}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2">
              {faults.map((f) => (
                <Button key={f.id} variant={lights.fault === f.id ? "default" : "outline"} aria-pressed={lights.fault === f.id} onClick={() => setLights({ ...lights, fault: f.id })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
        </div>

        <ul className="min-w-0 space-y-2 rounded-xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200" aria-label="Qué está encendido">
          {status.map((s) => (
            <li key={s.label} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2 last:border-0">
              <span className="font-semibold">{s.label}</span>
              <span className={s.on ? "font-semibold text-slate-900" : "text-slate-500"}>{s.detail}</span>
            </li>
          ))}
          {steady && <li className="text-sm text-slate-700">Movimiento reducido: los giros quedan encendidos fijos, sin parpadeo.</li>}
        </ul>
      </div>

      <Challenges challenges={challenges} state={lights} />
    </div>
  );
}

export function LucesLesson() {
  return (
    <LessonShell
      lessonSlug="luces"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Usar las luces"
      visual={(active) => <LucesLab active={active} />}
    />
  );
}
