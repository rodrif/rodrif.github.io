"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { healths, quiz, readings, situations, solutions, theory, workshopCase, type Health, type Situation } from "../content-bateria";
import { LessonShell } from "./lesson-shell";

const fmt = (n: number) => n.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function MeterDrawing({ volts, label }: { volts: string; label: string }) {
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[400px]">
      <path d="M 60 96 L 60 20 L 300 20 L 300 60" fill="none" stroke="#dc2626" strokeWidth={4} strokeLinejoin="round" />
      <path d="M 140 96 L 140 46 L 240 46 L 240 60" fill="none" stroke="#111827" strokeWidth={4} strokeLinejoin="round" />

      <rect x={20} y={110} width={160} height={110} rx={8} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <rect x={54} y={96} width={12} height={14} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <rect x={134} y={96} width={12} height={14} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <text x={40} y={92} textAnchor="middle" fontSize={16} fill="#b91c1c" fontWeight={700}>
        +
      </text>
      <text x={162} y={92} textAnchor="middle" fontSize={16} fill="#111827" fontWeight={700}>
        −
      </text>
      <text x={100} y={172} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Batería
      </text>

      <rect x={230} y={60} width={110} height={160} rx={10} fill="#334155" />
      <rect x={244} y={74} width={82} height={44} rx={4} fill="#0f172a" />
      <text x={285} y={104} textAnchor="middle" fontSize={20} fill="#4ade80" fontWeight={700}>
        {volts}
      </text>
      <text x={285} y={150} textAnchor="middle" fontSize={14} fill="#f8fafc" fontWeight={700}>
        Multímetro
      </text>
      <circle cx={240} cy={60} r={4} fill="#111827" />
      <circle cx={300} cy={60} r={4} fill="#dc2626" />
    </svg>
  );
}

function BateriaLab() {
  const [situation, setSituation] = useState<Situation>("reposo");
  const [health, setHealth] = useState<Health>("buena");
  const [picks, setPicks] = useState<Partial<Record<Health, Health>>>({});
  const [checked, setChecked] = useState<Partial<Record<Health, boolean>>>({});
  const volts = readings[health][situation];
  const pick = picks[health];
  const isChecked = checked[health] ?? false;
  const batteryName = healths.find((h) => h.id === health)?.name ?? "";
  const situationName = situations.find((s) => s.id === situation)?.name ?? "";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <MeterDrawing volts={`${fmt(volts)} V`} label={`Multímetro en los bornes de la ${batteryName}, ${situationName}: ${fmt(volts)} voltios.`} />
          </div>
          <p className="rounded-xl bg-white p-4 text-center text-lg font-semibold tabular-nums shadow-sm ring-1 ring-slate-200">
            {fmt(volts)} V · {situationName}
          </p>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Situación</legend>
            <div className="grid gap-2">
              {situations.map((s) => (
                <Button key={s.id} variant={situation === s.id ? "default" : "outline"} aria-pressed={situation === s.id} onClick={() => setSituation(s.id)} className="h-auto min-h-10 whitespace-normal py-2">
                  {s.name}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Batería</legend>
            <div className="grid grid-cols-3 gap-2">
              {healths.map((h) => (
                <Button key={h.id} variant={health === h.id ? "default" : "outline"} aria-pressed={health === h.id} onClick={() => setHealth(h.id)} className="h-auto min-h-10 whitespace-normal py-2">
                  {h.name}
                </Button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <section aria-labelledby="diagnostico" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="diagnostico" className="text-lg font-semibold">
          ¿Cómo está la {batteryName.replace("Batería", "batería")}?
        </h3>
        <div className="grid gap-2">
          {healths.map((h) => (
            <Button
              key={h.id}
              variant={pick === h.id ? "default" : "outline"}
              aria-pressed={pick === h.id}
              onClick={() => {
                setPicks({ ...picks, [health]: h.id });
                setChecked({ ...checked, [health]: false });
              }}
              className="h-auto min-h-10 whitespace-normal py-2 text-left"
            >
              {solutions[h.id]}
            </Button>
          ))}
        </div>
        {pick && (
          <Button variant="outline" onClick={() => setChecked({ ...checked, [health]: true })}>
            Comprobar
          </Button>
        )}
        <div role="status" aria-live="polite" className="min-h-6 text-sm">
          {isChecked && pick === health && <p className="rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-900 ring-1 ring-emerald-200">Correcto. {solutions[health]}</p>}
          {isChecked && pick !== undefined && pick !== health && (
            <p className="rounded-lg bg-rose-50 p-3 text-rose-900 ring-1 ring-rose-200">Todavía no. Mirá la lectura durante el arranque y en reposo.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export function BateriaLesson() {
  return (
    <LessonShell
      lessonSlug="bateria"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Medir"
      visual={() => <BateriaLab />}
    />
  );
}
