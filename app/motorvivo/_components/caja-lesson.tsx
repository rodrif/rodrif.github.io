"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, controls, drive, initialGear, modelNote, quiz, ratios, theory, workshopCase, type GearState } from "../content-caja";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const fmt = (n: number, digits = 1) => n.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const DRIVER_R = 22;
const DRIVER_CX = 90;
const DRIVER_CY = 66;
const SPROCKET_Y = 162;
const FRONT_X = 60;
const REAR_X = 250;

function gearDrawing(s: GearState, ratio: number, drivenAngle: number, driverAngle: number) {
  const r2 = DRIVER_R * ratio;
  const cx2 = DRIVER_CX + DRIVER_R + r2;
  const rf = 8 + s.front * 0.6;
  const rr = 10 + s.rear * 0.3;
  return { r2, cx2, rf, rr, driverAngle, drivenAngle };
}

function CajaDrawing({ s, ratio, driverAngle, drivenAngle }: { s: GearState; ratio: number; driverAngle: number; drivenAngle: number }) {
  const g = gearDrawing(s, ratio, drivenAngle, driverAngle);
  const dash = "5 4";
  return (
    <svg viewBox="0 0 360 210" role="img" aria-label={`Caja en ${s.gear}.ª marcha, relación ${fmt(ratio, 2)}, cadena con piñón de ${s.front} dientes y corona de ${s.rear}.`} className="mx-auto block h-auto w-full max-w-[400px]">
      <circle cx={DRIVER_CX} cy={DRIVER_CY} r={DRIVER_R} fill="none" stroke="#334155" strokeWidth={8} strokeDasharray={dash} />
      <circle cx={DRIVER_CX} cy={DRIVER_CY} r={DRIVER_R - 6} fill="#e2e8f0" stroke="#334155" strokeWidth={2} />
      <line x1={DRIVER_CX} y1={DRIVER_CY} x2={DRIVER_CX + (DRIVER_R - 8) * Math.cos(driverAngle)} y2={DRIVER_CY + (DRIVER_R - 8) * Math.sin(driverAngle)} stroke="#dc2626" strokeWidth={3} strokeLinecap="round" />

      <circle cx={g.cx2} cy={DRIVER_CY} r={g.r2} fill="none" stroke="#334155" strokeWidth={8} strokeDasharray={dash} />
      <circle cx={g.cx2} cy={DRIVER_CY} r={g.r2 - 6} fill="#e2e8f0" stroke="#334155" strokeWidth={2} />
      <line x1={g.cx2} y1={DRIVER_CY} x2={g.cx2 + (g.r2 - 10) * Math.cos(drivenAngle)} y2={DRIVER_CY + (g.r2 - 10) * Math.sin(drivenAngle)} stroke="#2563eb" strokeWidth={3} strokeLinecap="round" />
      <text x={8} y={70} fontSize={13} fill="#0f172a" fontWeight={700}>
        Caja
      </text>

      <line x1={FRONT_X} y1={SPROCKET_Y - g.rf} x2={REAR_X} y2={SPROCKET_Y - g.rr} stroke="#334155" strokeWidth={3} strokeDasharray="6 4" />
      <line x1={FRONT_X} y1={SPROCKET_Y + g.rf} x2={REAR_X} y2={SPROCKET_Y + g.rr} stroke="#334155" strokeWidth={3} strokeDasharray="6 4" />
      <circle cx={FRONT_X} cy={SPROCKET_Y} r={g.rf} fill="none" stroke="#334155" strokeWidth={6} strokeDasharray={dash} />
      <circle cx={FRONT_X} cy={SPROCKET_Y} r={g.rf - 4} fill="#e2e8f0" stroke="#334155" strokeWidth={1.5} />
      <circle cx={REAR_X} cy={SPROCKET_Y} r={g.rr} fill="none" stroke="#334155" strokeWidth={6} strokeDasharray={dash} />
      <circle cx={REAR_X} cy={SPROCKET_Y} r={g.rr - 4} fill="#e2e8f0" stroke="#334155" strokeWidth={1.5} />
      <text x={FRONT_X} y={198} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Piñón {s.front}
      </text>
      <text x={REAR_X} y={198} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Corona {s.rear}
      </text>
    </svg>
  );
}

function CajaLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [gear, setGear] = useState<GearState>(initialGear);
  const [driverAngle, setDriverAngle] = useState(0);
  const [drivenAngle, setDrivenAngle] = useState(0);
  const { total, wheelRpm, speed, torque } = drive(gear);
  const ratio = ratios[gear.gear - 1];
  const turning = active && !reduced;

  useEffect(() => {
    if (!turning) return;
    let frame = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - (last ?? now), 100)) / 1000;
      last = now;
      const rate = (gear.rpm / 1000) * 30 * (Math.PI / 180);
      setDriverAngle((a) => (a + elapsed * rate) % (Math.PI * 2));
      setDrivenAngle((a) => (a - elapsed * rate * (1 / ratio)) % (Math.PI * 2));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [turning, gear.rpm, ratio]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <CajaDrawing s={gear} ratio={ratio} driverAngle={driverAngle} drivenAngle={drivenAngle} />
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200">
            <div>
              <dt className="text-slate-500">Relación total</dt>
              <dd className="text-lg font-semibold tabular-nums">{fmt(total, 2)} a 1</dd>
            </div>
            <div>
              <dt className="text-slate-500">Rueda</dt>
              <dd className="text-lg font-semibold tabular-nums">{fmt(wheelRpm, 0)} rpm</dd>
            </div>
            <div>
              <dt className="text-slate-500">Velocidad</dt>
              <dd className="text-lg font-semibold tabular-nums">{fmt(speed, 0)} km/h</dd>
            </div>
            <div>
              <dt className="text-slate-500">Par en la rueda</dt>
              <dd className="text-lg font-semibold tabular-nums">{fmt(torque, 0)} N·m</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Marcha</legend>
            <div className="grid grid-cols-5 gap-2">
              {ratios.map((_, i) => (
                <Button key={i} variant={gear.gear === i + 1 ? "default" : "outline"} aria-pressed={gear.gear === i + 1} onClick={() => setGear({ ...gear, gear: i + 1 })} className="h-auto min-h-10 px-1 py-2">
                  {i + 1}
                </Button>
              ))}
            </div>
          </fieldset>
          {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => {
            const control = controls[key];
            return (
              <label key={key} className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{control.label}</span>
                  <span className="tabular-nums">
                    {gear[key]} {control.unit}
                  </span>
                </span>
                <input type="range" min={control.min} max={control.max} step={control.step} value={gear[key]} onChange={(e) => setGear({ ...gear, [key]: Number(e.target.value) })} className="w-full accent-slate-800" />
              </label>
            );
          })}
          <p className="text-sm leading-relaxed text-slate-600">{modelNote}</p>
        </div>
      </div>

      <Challenges challenges={challenges} state={gear} />
    </div>
  );
}

export function CajaLesson() {
  return (
    <LessonShell
      lessonSlug="caja"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Cambiar marchas"
      visual={(active) => <CajaLab active={active} />}
    />
  );
}
