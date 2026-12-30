"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { batteryVolts, challenges, faults, quiz, rpmRange, theory, verdict, workshopCase, type ChargeFault } from "../content-carga";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

const fmt = (n: number) => n.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const RESTING = 12.7;
const BROKEN_LABEL: Record<Exclude<ChargeFault, "ninguna">, string> = {
  estator: "Cortado",
  rectificador: "Diodos rotos",
  regulador: "Sin regular",
};

function ChargeDrawing({ rpm, fault }: { rpm: number; fault: ChargeFault }) {
  const volts = batteryVolts(rpm, fault);
  const charging = volts > RESTING;
  const broken = (id: ChargeFault) => fault === id;
  const boxStroke = (id: ChargeFault) => (broken(id) ? "#b91c1c" : "#334155");
  const boxFill = (id: ChargeFault) => (broken(id) ? "#fecaca" : "#e2e8f0");
  return (
    <svg viewBox="0 0 360 230" role="img" aria-label={`Sistema de carga a ${rpm} rpm: batería a ${fmt(volts)} voltios. ${fault === "ninguna" ? "Sin fallas." : `Falla: ${faults.find((f) => f.id === fault)?.name}.`}`} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={8} y={80} width={88} height={80} rx={6} fill={boxFill("estator")} stroke={boxStroke("estator")} strokeWidth={broken("estator") ? 4 : 2} />
      <text x={52} y={112} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Alternador
      </text>
      {broken("estator") && (
        <text x={52} y={138} textAnchor="middle" fontSize={12} fill="#b91c1c" fontWeight={700}>
          {BROKEN_LABEL.estator}
        </text>
      )}

      <rect x={136} y={80} width={88} height={80} rx={6} fill={boxFill(fault === "rectificador" ? "rectificador" : fault === "regulador" ? "regulador" : "ninguna")} stroke={boxStroke(fault === "rectificador" ? "rectificador" : fault === "regulador" ? "regulador" : "ninguna")} strokeWidth={broken("rectificador") || broken("regulador") ? 4 : 2} />
      <text x={180} y={108} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Regulador
      </text>
      <text x={180} y={124} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        y rectif.
      </text>
      {(broken("rectificador") || broken("regulador")) && (
        <text x={180} y={146} textAnchor="middle" fontSize={12} fill="#b91c1c" fontWeight={700}>
          {BROKEN_LABEL[fault as "rectificador" | "regulador"]}
        </text>
      )}

      <rect x={264} y={80} width={88} height={80} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <text x={308} y={108} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Batería
      </text>
      <text x={308} y={130} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        {fmt(volts)} V
      </text>

      <line x1={96} y1={120} x2={136} y2={120} stroke={charging ? "#16a34a" : "#334155"} strokeWidth={4} />
      <line x1={224} y1={120} x2={264} y2={120} stroke={charging ? "#16a34a" : "#334155"} strokeWidth={4} />
      <polyline points="52,160 52,196 308,196 308,160" fill="none" stroke="#334155" strokeWidth={4} strokeLinejoin="round" />
      <text x={180} y={218} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        Masa (chasis)
      </text>

      {charging && (
        <g fill="#0ea5e9" stroke="#0c4a6e" strokeWidth={1}>
          <circle cx={116} cy={120} r={4} />
          <circle cx={244} cy={120} r={4} />
          <circle cx={180} cy={196} r={4} />
        </g>
      )}
    </svg>
  );
}

function CargaLab() {
  const [rpm, setRpm] = useState(0);
  const [fault, setFault] = useState<ChargeFault>("ninguna");
  const volts = batteryVolts(rpm, fault);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ChargeDrawing rpm={rpm} fault={fault} />
          </div>
          <div className="space-y-2 rounded-xl bg-white p-5 text-center shadow-sm ring-1 ring-slate-200">
            <p className="text-4xl font-bold tabular-nums">{fmt(volts)} V</p>
            <p className="text-base font-semibold">{verdict(volts, rpm)}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Régimen del motor</span>
              <span className="tabular-nums">{rpm} rpm</span>
            </span>
            <input type="range" min={rpmRange.min} max={rpmRange.max} step={rpmRange.step} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} className="w-full accent-slate-800" />
          </label>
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
        </div>
      </div>

      <Challenges challenges={challenges} state={{ rpm, fault }} />
    </div>
  );
}

export function CargaLesson() {
  return (
    <LessonShell
      lessonSlug="carga"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Acelerar"
      visual={() => <CargaLab />}
    />
  );
}
