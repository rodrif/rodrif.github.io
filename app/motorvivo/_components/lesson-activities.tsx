"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Question } from "../content";
import { QuestionCard } from "./question-card";
import { saveLessonProgress, useProgress } from "./progress";

export function Quiz({ lessonSlug, questions }: { lessonSlug: string; questions: Question[] }) {
  const saved = useProgress()[lessonSlug]?.quiz;
  const [results, setResults] = useState<(boolean | null)[]>(() => questions.map(() => null));
  const [round, setRound] = useState(0);
  const answered = results.filter((r) => r !== null).length;
  const hits = results.filter((r) => r === true).length;

  const recordFirstAttempt = (index: number, correct: boolean) => {
    const next = results.map((r, i) => (i === index ? correct : r));
    setResults(next);
    if (next.every((r) => r !== null)) {
      saveLessonProgress(lessonSlug, { quiz: { hits: next.filter((r) => r === true).length, total: questions.length } });
    }
  };

  const restart = () => {
    setResults(questions.map(() => null));
    setRound((n) => n + 1);
  };

  return (
    <div className="space-y-6">
      {questions.map((question, index) => (
        <QuestionCard
          key={`${round}-${index}`}
          question={question}
          label={`Pregunta ${index + 1} de ${questions.length}`}
          onAnswer={(correct, firstAttempt) => {
            if (firstAttempt) recordFirstAttempt(index, correct);
          }}
        />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="space-y-1 text-sm">
          <p>
            Respondiste {answered} de {questions.length}.
          </p>
          {answered === questions.length && (
            <p className="text-base font-semibold">
              Puntaje: {hits} de {questions.length} a la primera.
            </p>
          )}
          {saved && (
            <p className="text-slate-600">
              Tu último puntaje: {saved.hits} de {saved.total}.
            </p>
          )}
        </div>
        <Button variant="outline" onClick={restart}>
          <RotateCcw />
          Reiniciar
        </Button>
      </div>
    </div>
  );
}

export function Workshop({
  lessonSlug,
  workshop,
}: {
  lessonSlug: string;
  workshop: { story: string; steps: Question[] };
}) {
  const solvedBefore = useProgress()[lessonSlug]?.workshop === true;
  const [solved, setSolved] = useState(0);
  const { steps } = workshop;
  const finished = solved === steps.length;

  return (
    <div className="space-y-6">
      {solvedBefore && (
        <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-200">
          <Check aria-hidden className="size-4" />
          Caso resuelto
        </p>
      )}
      <p className="rounded-xl bg-slate-100 p-4 text-base leading-relaxed">{workshop.story}</p>
      {steps.slice(0, solved + 1).map((step, index) => (
        <QuestionCard
          key={index}
          question={step}
          label={`Paso ${index + 1} de ${steps.length}`}
          onAnswer={(correct) => {
            if (!correct || index !== solved) return;
            const next = solved + 1;
            setSolved(next);
            if (next === steps.length) saveLessonProgress(lessonSlug, { workshop: true });
          }}
        />
      ))}
      {finished && (
        <p role="status" className="rounded-xl bg-white p-4 text-sm font-medium ring-1 ring-slate-200">
          Resolviste el caso en los {steps.length} pasos.
        </p>
      )}
    </div>
  );
}
