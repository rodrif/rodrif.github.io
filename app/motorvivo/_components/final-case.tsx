"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checks, diagnoses, hasEvidence, manualData, missingEvidence, repair, story } from "../content-caso";
import { saveLessonProgress, useProgress } from "./progress";
import { QuestionCard } from "./question-card";

const SLUG = "caso-final";

const checkById = (id: string) => checks.find((c) => c.id === id);

export function FinalCase() {
  const solvedBefore = useProgress()[SLUG]?.workshop === true;
  const [done, setDone] = useState<string[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [repairSolved, setRepairSolved] = useState(false);
  const [round, setRound] = useState(0);

  const total = done.reduce((sum, id) => sum + (checkById(id)?.minutes ?? 0), 0);
  const chosen = picked === null ? null : diagnoses[picked];
  const evidence = hasEvidence(done);
  const accepted = Boolean(chosen?.correct) && evidence;
  const pending = Boolean(chosen?.correct) && !evidence;

  const perform = (id: string) => {
    if (done.includes(id)) return;
    setDone([...done, id]);
  };

  const restart = () => {
    setDone([]);
    setPicked(null);
    setRepairSolved(false);
    setRound((n) => n + 1);
  };

  return (
    <div className="space-y-8">
      {solvedBefore && (
        <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-200">
          <Check aria-hidden className="size-4" />
          Caso resuelto
        </p>
      )}

      <div className="space-y-3">
        <p className="rounded-xl bg-slate-100 p-4 text-base leading-relaxed">{story}</p>
        <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">{manualData}</p>
      </div>

      <section aria-labelledby="pruebas" className="space-y-3">
        <h3 id="pruebas" className="text-xl font-semibold">
          Elegí qué revisar
        </h3>
        <p className="text-sm text-slate-600">Cada prueba cuesta minutos de taller. Hacé solo las que necesitás.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {checks.map((check) => {
            const isDone = done.includes(check.id);
            const blocked = check.requires !== undefined && !done.includes(check.requires);
            const hintId = `hint-${check.id}`;
            const requiredLabel = check.requires ? (checkById(check.requires)?.label ?? "") : "";
            return (
              <div key={check.id} className="min-w-0 space-y-1">
                <Button
                  variant="outline"
                  disabled={isDone || blocked}
                  aria-describedby={blocked ? hintId : undefined}
                  onClick={() => perform(check.id)}
                  className="h-auto min-h-10 w-full justify-between gap-3 whitespace-normal py-2 text-left"
                >
                  <span>{check.label}</span>
                  <span className="shrink-0 tabular-nums">{isDone ? "Hecha" : `${check.minutes} min`}</span>
                </Button>
                {blocked && (
                  <p id={hintId} className="text-xs leading-relaxed text-slate-600">
                    Disponible después de: {requiredLabel}.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="resultados" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="resultados" className="text-lg font-semibold">
          Resultados
        </h3>
        {done.length === 0 && <p className="text-sm text-slate-600">Todavía no hiciste ninguna prueba.</p>}
        <ol aria-live="polite" className="space-y-2 text-sm">
          {done.map((id, index) => {
            const check = checkById(id);
            if (!check) return null;
            return (
              <li key={id} className="leading-relaxed">
                {index + 1}. <strong className="font-semibold">{check.label}:</strong> {check.result} ({check.minutes} min)
              </li>
            );
          })}
        </ol>
        <p className="text-base font-semibold tabular-nums">Tiempo de taller usado: {total} min</p>
      </section>

      <section aria-labelledby="diagnostico" className="space-y-3">
        <h3 id="diagnostico" className="text-xl font-semibold">
          Tu diagnóstico
        </h3>
        <div className="grid gap-2">
          {diagnoses.map((option, index) => (
            <Button
              key={option.text}
              variant={picked === index ? "default" : "outline"}
              aria-pressed={picked === index}
              disabled={accepted}
              onClick={() => setPicked(index)}
              className="h-auto min-h-10 w-full whitespace-normal py-2 text-left"
            >
              {option.text}
            </Button>
          ))}
        </div>
        <div role="status" className="min-h-6 space-y-1 text-sm leading-relaxed">
          {chosen && accepted && (
            <p>
              <strong className="font-semibold">Correcto.</strong> {chosen.feedback}
            </p>
          )}
          {chosen && pending && (
            <p>
              <strong className="font-semibold">Aún no aceptado.</strong> {missingEvidence}
            </p>
          )}
          {chosen && !chosen.correct && (
            <p>
              <strong className="font-semibold">Incorrecto.</strong> {chosen.feedback}
            </p>
          )}
        </div>
      </section>

      {accepted && (
        <section aria-labelledby="reparacion" className="space-y-3">
          <h3 id="reparacion" className="text-xl font-semibold">
            Reparación
          </h3>
          <QuestionCard
            key={`repair-${round}`}
            question={repair}
            label="Paso final"
            onAnswer={(correct) => {
              if (!correct) return;
              setRepairSolved(true);
              saveLessonProgress(SLUG, { workshop: true });
            }}
          />
        </section>
      )}

      {repairSolved && (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold leading-relaxed text-emerald-950 ring-1 ring-emerald-200">
          Caso resuelto. Tiempo de taller usado: {total} min. La forma más corta de demostrarlo lleva 20 minutos: medir la compresión y repetirla con aceite.
        </p>
      )}

      <div>
        <Button variant="outline" onClick={restart}>
          <RotateCcw />
          Volver a empezar
        </Button>
      </div>
    </div>
  );
}
