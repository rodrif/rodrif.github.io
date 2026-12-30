"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { due, planNote, quiz, scenarios, tasks, theory, workshopCase } from "../content-plan";
import { LessonShell } from "./lesson-shell";

const nameOf = (id: string) => tasks.find((t) => t.id === id)?.name ?? id;
const fmt = (n: number) => n.toLocaleString("es-AR");

function Odometer({ km }: { km: number }) {
  const digits = String(km).padStart(5, "0").split("");
  return (
    <svg viewBox="0 0 180 56" role="img" aria-label={`Odómetro: ${fmt(km)} kilómetros desde el último servicio.`} className="mx-auto block h-auto w-full max-w-[260px]">
      {digits.map((d, i) => (
        <g key={i}>
          <rect x={4 + i * 35} y={6} width={30} height={44} rx={4} fill="#0f172a" stroke="#334155" strokeWidth={2} />
          <text x={19 + i * 35} y={38} textAnchor="middle" fontSize={22} fill="#f8fafc" fontWeight={700}>
            {d}
          </text>
        </g>
      ))}
    </svg>
  );
}

function PlanLab() {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [checked, setChecked] = useState<string[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];

  const pickScenario = (id: string) => {
    setScenarioId(id);
    setChecked([]);
    setMessage(null);
  };
  const toggle = (id: string) => {
    setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
    setMessage(null);
  };
  const check = () => {
    const expected = due(scenario);
    const missing = expected.filter((id) => !checked.includes(id));
    const extra = checked.filter((id) => !expected.includes(id));
    if (missing.length === 0 && extra.length === 0) {
      setMessage({ ok: true, text: "Plan correcto: hacés exactamente lo que toca." });
      return;
    }
    const parts: string[] = [];
    if (missing.length) parts.push(`Te faltan: ${missing.map(nameOf).join(", ")}.`);
    if (extra.length) parts.push(`Sobran: ${extra.map(nameOf).join(", ")}.`);
    setMessage({ ok: false, text: parts.join(" ") });
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="escenario" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="escenario" className="text-lg font-semibold">
          Escenario
        </h3>
        <div className="grid gap-2">
          {scenarios.map((s) => (
            <Button key={s.id} variant={scenarioId === s.id ? "default" : "outline"} aria-pressed={scenarioId === s.id} onClick={() => pickScenario(s.id)} className="h-auto min-h-10 whitespace-normal py-2 text-left">
              {s.name}
            </Button>
          ))}
        </div>
        <Odometer km={scenario.km} />
      </section>

      <section aria-labelledby="tareas" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="tareas" className="text-lg font-semibold">
          Tareas del servicio
        </h3>
        <div className="grid gap-2">
          {tasks.map((t) => (
            <label key={t.id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-slate-300 p-3 text-sm has-[:checked]:border-slate-800 has-[:checked]:bg-slate-100">
              <input type="checkbox" checked={checked.includes(t.id)} onChange={() => toggle(t.id)} className="mt-1 size-4 shrink-0 accent-slate-800" />
              <span>
                <span className="block font-semibold">{t.name}</span>
                <span className="block text-slate-600">
                  cada {fmt(t.km)} km o {t.months} meses
                </span>
              </span>
            </label>
          ))}
        </div>
        <Button onClick={check} variant="outline">
          Comprobar
        </Button>
        <div role="status" aria-live="polite" className="min-h-6 text-sm">
          {message && (
            <p className={`rounded-lg p-3 leading-relaxed ring-1 ${message.ok ? "bg-emerald-50 font-semibold text-emerald-900 ring-emerald-200" : "bg-rose-50 text-rose-900 ring-rose-200"}`}>
              {message.text}
            </p>
          )}
        </div>
      </section>

      <p className="text-sm leading-relaxed text-slate-600">{planNote}</p>
    </div>
  );
}

export function PlanLesson() {
  return (
    <LessonShell
      lessonSlug="plan"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Armar el servicio"
      visual={() => <PlanLab />}
    />
  );
}
