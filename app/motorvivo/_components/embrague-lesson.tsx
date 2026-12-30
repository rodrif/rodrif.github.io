"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, clutch, faults, initialClutch, quiz, theory, workshopCase, type ClutchFault, type ClutchState } from "../content-embrague";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const DEGREES_PER_SECOND = 120;

const explain: Record<string, string> = {
  Acoplado: "Los discos aprietan y el giro pasa completo a la caja.",
  "Punto de fricción": "Los discos patinan un poco: el giro pasa, pero no completo.",
  Patina: "El motor sube de vueltas y la caja casi no sigue: el embrague patina.",
  Desacoplado: "Los discos están separados: el motor gira libre de la caja.",
};

function ClutchDrawing({ state, motorAngle, cajaAngle }: { state: ClutchState; motorAngle: number; cajaAngle: number }) {
  const { grip } = clutch(state);
  /* Los discos se separan cuando el plato de presión retrocede y comprime el resorte. */
  const gap = (1 - grip) * 5;
  const plates = Array.from({ length: 7 }, (_, i) => ({ x: 112 + i * (10 + gap), basket: i % 2 === 0 }));
  const plateX = plates[6].x + 10 + gap;
  const coils = Array.from({ length: 9 }, (_, i) => `${plateX + 12 + (i * (268 - plateX - 12)) / 8},${i === 0 || i === 8 ? 115 : i % 2 ? 103 : 127}`).join(" ");
  const hand = (cx: number, angle: number, color: string) => (
    <>
      <circle cx={cx} cy={96} r={18} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
      <line x1={cx} y1={96} x2={cx + 14 * Math.cos(angle)} y2={96 + 14 * Math.sin(angle)} stroke={color} strokeWidth={3} strokeLinecap="round" />
    </>
  );
  return (
    <svg viewBox="0 0 360 250" role="img" aria-label={`Embrague: ${clutch(state).state}. ${grip === 0 ? "Discos separados." : grip === 1 ? "Discos apretados." : "Discos parcialmente apretados."}`} className="mx-auto block h-auto w-full max-w-[400px]">
      <line x1={66} y1={48} x2={plates[6].x + 5} y2={48} stroke="#334155" strokeWidth={5} />
      <line x1={66} y1={46} x2={66} y2={96} stroke="#334155" strokeWidth={5} />
      <line x1={plates[1].x + 5} y1={182} x2={310} y2={182} stroke="#334155" strokeWidth={5} />
      <line x1={310} y1={166} x2={310} y2={184} stroke="#334155" strokeWidth={5} />
      {plates.map((p, i) => (
        <rect key={i} x={p.x} y={p.basket ? 48 : 70} width={9} height={112} fill={p.basket ? "#64748b" : "#e2e8f0"} stroke="#334155" strokeWidth={1.5} />
      ))}
      <rect x={plateX} y={62} width={12} height={106} rx={2} fill="#f59e0b" stroke="#334155" strokeWidth={2} />
      <polyline points={coils} fill="none" stroke="#334155" strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={268} y={94} width={8} height={42} fill="#475569" />

      <rect x={8} y={70} width={60} height={96} rx={6} fill="#e2e8f0" stroke="#334155" strokeWidth={2} />
      {hand(38, motorAngle, "#dc2626")}
      <text x={38} y={150} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Motor</text>
      <rect x={292} y={70} width={60} height={96} rx={6} fill="#e2e8f0" stroke="#334155" strokeWidth={2} />
      {hand(322, cajaAngle, "#2563eb")}
      <text x={322} y={150} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>Caja</text>

      <text x={140} y={24} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>Discos</text>
      <line x1={140} y1={30} x2={140} y2={46} stroke="#334155" strokeWidth={1} />
      <text x={262} y={24} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>Resorte</text>
      <line x1={256} y1={30} x2={244} y2={100} stroke="#334155" strokeWidth={1} />
      <text x={180} y={212} textAnchor="middle" fontSize={13} fill="#92400e" fontWeight={700}>Naranja: plato de presión</text>
      <text x={8} y={238} fontSize={13} fill="#dc2626" fontWeight={700}>Aguja roja: motor</text>
      <text x={352} y={238} textAnchor="end" fontSize={13} fill="#2563eb" fontWeight={700}>Azul: caja</text>
    </svg>
  );
}

function EmbragueLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<ClutchState>(initialClutch);
  const [motorAngle, setMotorAngle] = useState(0);
  const [cajaAngle, setCajaAngle] = useState(0);
  const result = clutch(state);
  const capacity = state.fault === "gastado" ? result.grip * 0.6 : result.grip;
  const demand = state.load === "fondo" ? 0.9 : 0.4;
  const cajaFactor = result.grip === 0 ? 0 : Math.min(1, capacity / demand);
  const spinning = active && !reduced;

  useEffect(() => {
    if (!spinning) return;
    let frame = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - (last ?? now), 100)) / 1000;
      last = now;
      setMotorAngle((a) => (a + elapsed * DEGREES_PER_SECOND * (Math.PI / 180)) % (Math.PI * 2));
      setCajaAngle((a) => (a + elapsed * DEGREES_PER_SECOND * cajaFactor * (Math.PI / 180)) % (Math.PI * 2));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [spinning, cajaFactor]);

  const cajaSpeed = cajaFactor === 0 ? "Caja parada" : cajaFactor >= 1 ? "Caja a la misma velocidad que el motor" : "Caja lenta";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ClutchDrawing state={state} motorAngle={motorAngle} cajaAngle={cajaAngle} />
          </div>
          <div className="space-y-1 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-lg font-semibold">{result.state}</p>
            <p className="text-sm leading-relaxed text-slate-700">{explain[result.state]}</p>
            <p className="text-sm font-semibold text-slate-800">{cajaSpeed}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Maneta del embrague</span>
              <span className="tabular-nums">{state.lever} %</span>
            </span>
            <input type="range" min={0} max={100} step={5} value={state.lever} onChange={(e) => setState({ ...state, lever: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Carga</legend>
            <div className="grid grid-cols-2 gap-2">
              <Button variant={state.load === "suave" ? "default" : "outline"} aria-pressed={state.load === "suave"} onClick={() => setState({ ...state, load: "suave" })} className="h-auto min-h-10 py-2">
                Carga suave
              </Button>
              <Button variant={state.load === "fondo" ? "default" : "outline"} aria-pressed={state.load === "fondo"} onClick={() => setState({ ...state, load: "fondo" })} className="h-auto min-h-10 py-2">
                A fondo
              </Button>
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2">
              {faults.map((f) => (
                <Button key={f.id} variant={state.fault === f.id ? "default" : "outline"} aria-pressed={state.fault === f.id} onClick={() => setState({ ...state, fault: f.id as ClutchFault })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function EmbragueLesson() {
  return (
    <LessonShell
      lessonSlug="embrague"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Accionar el embrague"
      visual={(active) => <EmbragueLab active={active} />}
    />
  );
}
