"use client";

import { useState } from "react";
import { challenges, dataNote, effect, initialClearances, MAX_CLEARANCE, quiz, theory, valves, workshopCase, type Clearances } from "../content-reglaje";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { ValveGap } from "./valve-gap";

const mmFormat = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mm = (centi: number) => `${mmFormat.format(centi / 100)} mm`;

function ReglajeLab() {
  const [clearances, setClearances] = useState<Clearances>(initialClearances);

  return (
    <div className="space-y-8">
      {valves.map((valve) => {
        const value = clearances[valve.key];
        const result = effect(value, valve.spec);
        return (
          <section key={valve.key} aria-labelledby={`valvula-${valve.key}`} className="grid gap-6 md:grid-cols-2 md:items-start">
            <div className="min-w-0 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <ValveGap value={value} spec={valve.spec} label={`Primer plano de la holgura de ${valve.name.toLowerCase()}: ${mm(value)}, referencia ${mm(valve.spec)}.`} />
            </div>
            <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h3 id={`valvula-${valve.key}`} className="text-xl font-semibold">
                {valve.name}
              </h3>
              <label className="grid gap-2 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">Holgura medida</span>
                  <span className="text-lg font-semibold tabular-nums">{mm(value)}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={MAX_CLEARANCE}
                  step={1}
                  value={value}
                  onChange={(e) => setClearances({ ...clearances, [valve.key]: Number(e.target.value) })}
                  className="w-full accent-slate-800"
                />
              </label>
              <p className="text-sm text-slate-600">Referencia del manual: {mm(valve.spec)}.</p>
              <div className="space-y-1 rounded-lg bg-slate-50 p-3">
                <p className="font-semibold">{result.name}</p>
                <p className="text-sm leading-relaxed text-slate-700">{result.text}</p>
              </div>
            </div>
          </section>
        );
      })}
      <p className="text-sm leading-relaxed text-slate-600">{dataNote}</p>
      <Challenges challenges={challenges} state={clearances} />
    </div>
  );
}

export function ReglajeLesson() {
  return (
    <LessonShell
      lessonSlug="reglaje"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Reglar"
      visual={() => <ReglajeLab />}
    />
  );
}
