"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { faults, quiz, sumps, theory, workshopCase, type OilFault, type Sump } from "../content-engrase";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const OIL = "#b45309";

/* Cada tramo va en el sentido del flujo y sus extremos tocan un componente. */
const PIPES: [number, number, number, number][] = [
  [75, 340, 75, 292],
  [75, 244, 75, 188],
  [120, 164, 170, 164],
  [210, 136, 210, 74],
  [250, 192, 250, 340],
  [325, 74, 325, 340],
];
const SCAVENGE: [number, number, number, number][] = [
  [190, 372, 171, 372],
  [139, 372, 120, 372],
];

function Label({ x, y, children, small }: { x: number; y: number; children: string; small?: boolean }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={small ? 13 : 15} fontWeight={small ? 600 : 700} fill="#0f172a">
      {children}
    </text>
  );
}

function EngraseDrawing({ sump, fault, tick }: { sump: Sump; fault: OilFault; tick: number }) {
  const flowing = fault !== "bomba" && fault !== "sin-aceite";
  const dry = sump === "seco";
  const pipes = dry ? [...PIPES, ...SCAVENGE] : PIPES;
  const oilHeight = fault === "sin-aceite" ? 5 : 22;
  const reservoir = dry ? { x: 20, width: 100 } : { x: 20, width: 320 };
  return (
    <svg viewBox="0 0 360 410" role="img" aria-label={`Circuito de engrase, ${dry ? "cárter seco" : "cárter húmedo"}, ${faults.find((f) => f.id === fault)?.name}.`} className="mx-auto block h-auto w-full max-w-[380px]">
      {pipes.map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={flowing ? OIL : "#94a3b8"} strokeWidth={8} strokeDasharray={flowing ? undefined : "4 5"} />
      ))}
      {flowing &&
        pipes.map(([x1, y1, x2, y2]) => {
          const f = (tick * 0.7 + 0.5) % 1;
          return <circle key={`d${x1}-${y1}`} cx={x1 + (x2 - x1) * f} cy={y1 + (y2 - y1) * f} r={5} fill="#fde047" stroke="#713f12" strokeWidth={1.5} />;
        })}

      <rect x={160} y={24} width={180} height={50} rx={8} fill="#e2e8f0" stroke="#334155" strokeWidth={2} />
      <Label x={250} y={46}>Culata</Label>
      <Label x={250} y={64} small>árbol de levas</Label>

      <rect x={170} y={136} width={120} height={56} rx={8} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
      <Label x={230} y={160}>Motor</Label>
      <Label x={230} y={179} small>cigüeñal</Label>

      <rect x={30} y={140} width={90} height={48} rx={8} fill="#f1f5f9" stroke="#334155" strokeWidth={2} />
      <Label x={75} y={fault === "filtro-tapado" ? 160 : 169}>Filtro</Label>
      {fault === "filtro-tapado" && (
        <text x={75} y={179} textAnchor="middle" fontSize={13} fontWeight={700} fill="#b91c1c">Tapado</text>
      )}

      <rect x={30} y={244} width={90} height={48} rx={8} fill={fault === "bomba" ? "#fecaca" : "#fde68a"} stroke="#334155" strokeWidth={2} />
      <Label x={75} y={fault === "bomba" ? 264 : 273}>Bomba</Label>
      {fault === "bomba" && (
        <text x={75} y={283} textAnchor="middle" fontSize={13} fontWeight={700} fill="#b91c1c">Rota</text>
      )}

      <rect x={reservoir.x} y={340} width={reservoir.width} height={60} rx={8} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
      <rect x={reservoir.x + 2} y={398 - oilHeight} width={reservoir.width - 4} height={oilHeight} fill="#f59e0b" />
      <Label x={dry ? 70 : 180} y={365}>{dry ? "Depósito" : "Cárter"}</Label>
      {dry && (
        <>
          <rect x={190} y={340} width={150} height={60} rx={8} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
          <Label x={265} y={375}>Cárter</Label>
          <circle cx={155} cy={372} r={16} fill="#fde68a" stroke="#334155" strokeWidth={2} />
          <Label x={155} y={330} small>2.ª bomba</Label>
        </>
      )}
    </svg>
  );
}

function EngraseLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [sump, setSump] = useState<Sump>("humedo");
  const [fault, setFault] = useState<OilFault>("ninguna");
  const [tick, setTick] = useState(0);
  const animate = active && !reduced;

  useEffect(() => {
    if (!animate) return;
    let frame = 0;
    let last: number | undefined;
    const loop = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - (last ?? now), 100));
      last = now;
      setTick((t) => t + elapsed / 1000);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  const current = faults.find((f) => f.id === fault) ?? faults[0];
  const currentSump = sumps.find((s) => s.id === sump) ?? sumps[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <EngraseDrawing sump={sump} fault={fault} tick={tick} />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Tipo de cárter</legend>
            <div className="grid grid-cols-2 gap-2">
              {sumps.map((s) => (
                <Button key={s.id} variant={sump === s.id ? "default" : "outline"} aria-pressed={sump === s.id} onClick={() => setSump(s.id)} className="h-auto min-h-10 whitespace-normal py-2">
                  {s.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <p className="rounded-xl bg-white p-4 text-base leading-relaxed shadow-sm ring-1 ring-slate-200">{currentSump.text}</p>
        </div>

        <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2">
              {faults.map((f) => (
                <Button key={f.id} variant={fault === f.id ? "default" : "outline"} aria-pressed={fault === f.id} onClick={() => setFault(f.id)} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
            <span className={`inline-block size-4 shrink-0 rounded-full ${current.lamp ? "bg-rose-600" : "bg-slate-300"}`} aria-hidden />
            <div className="space-y-1">
              <p className="font-semibold">Luz de presión: {current.lamp ? "encendida" : "apagada"}</p>
              <p className="text-sm leading-relaxed text-slate-700">{current.effect}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EngraseLesson() {
  return (
    <LessonShell
      lessonSlug="engrase"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Seguir el circuito"
      visual={(active) => <EngraseLab active={active} />}
    />
  );
}
