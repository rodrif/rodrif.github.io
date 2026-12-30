"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { points, quiz, theory, verdicts, workshopCase } from "../content-usada";
import { LessonShell } from "./lesson-shell";

type Mark = "problem" | "ok";

function UsadaLab() {
  const [revealed, setRevealed] = useState<string[]>([]);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [verdict, setVerdict] = useState<number | null>(null);
  const marked = Object.keys(marks).length;
  const allMarked = marked === points.length;

  const reveal = (id: string) => {
    if (!revealed.includes(id)) setRevealed([...revealed, id]);
  };
  const mark = (id: string, value: Mark) => setMarks({ ...marks, [id]: value });
  const restart = () => {
    setRevealed([]);
    setMarks({});
    setVerdict(null);
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="puntos" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="puntos" className="text-lg font-semibold">
            Puntos a revisar
          </h3>
          <p className="text-sm font-semibold tabular-nums" aria-live="polite">
            Revisados {marked} de {points.length}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {points.map((p) => {
            const isRevealed = revealed.includes(p.id);
            const isMarked = marks[p.id] !== undefined;
            return (
              <Button key={p.id} variant={isMarked ? "default" : "outline"} onClick={() => reveal(p.id)} className="h-auto min-h-11 whitespace-normal py-2 text-left text-sm">
                {isMarked ? "✓ " : ""}
                {p.name}
                {isRevealed && !isMarked ? " (visto)" : ""}
              </Button>
            );
          })}
        </div>
      </section>

      {revealed.length > 0 && (
        <section aria-label="Hallazgos" className="space-y-3">
          {points
            .filter((p) => revealed.includes(p.id))
            .map((p) => {
              const value = marks[p.id];
              const matches = value !== undefined && (value === "problem") === p.problem;
              return (
                <article key={p.id} className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <h4 className="font-semibold">{p.name}</h4>
                  <p className="text-sm leading-relaxed text-slate-700">{p.finding}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant={value === "problem" ? "default" : "outline"} aria-pressed={value === "problem"} onClick={() => mark(p.id, "problem")} className="h-auto min-h-10 py-2">
                      Es un problema
                    </Button>
                    <Button variant={value === "ok" ? "default" : "outline"} aria-pressed={value === "ok"} onClick={() => mark(p.id, "ok")} className="h-auto min-h-10 py-2">
                      Está bien
                    </Button>
                  </div>
                  {value !== undefined && (
                    <p role="status" className={`rounded-lg p-3 text-sm leading-relaxed ring-1 ${matches ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-rose-50 text-rose-900 ring-rose-200"}`}>
                      {matches
                        ? `Correcto: ${p.problem ? "es un problema" : "está bien"}.`
                        : `No coincide: ${p.problem ? "sí es un problema" : "está bien"}.`}
                    </p>
                  )}
                </article>
              );
            })}
        </section>
      )}

      {allMarked && (
        <section aria-labelledby="veredicto" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h3 id="veredicto" className="text-lg font-semibold">
            ¿Qué hacés?
          </h3>
          <div className="grid gap-2">
            {verdicts.map((v, i) => (
              <Button key={v.text} variant={verdict === i ? "default" : "outline"} aria-pressed={verdict === i} onClick={() => setVerdict(i)} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                {v.text}
              </Button>
            ))}
          </div>
          <div role="status" aria-live="polite" className="min-h-6 text-sm">
            {verdict !== null && (
              <p className={`rounded-lg p-3 leading-relaxed ring-1 ${verdicts[verdict].correct ? "bg-emerald-50 font-semibold text-emerald-900 ring-emerald-200" : "bg-rose-50 text-rose-900 ring-rose-200"}`}>
                {verdicts[verdict].correct ? "Correcto. " : "No conviene. "}
                {verdicts[verdict].feedback}
              </p>
            )}
          </div>
        </section>
      )}

      <Button variant="outline" onClick={restart} className="w-full">
        Empezar de nuevo
      </Button>
    </div>
  );
}

export function UsadaLesson() {
  return (
    <LessonShell
      lessonSlug="usada"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Inspeccionar"
      visual={() => <UsadaLab />}
    />
  );
}
