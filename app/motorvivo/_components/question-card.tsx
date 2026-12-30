"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { Question } from "../content";

/* Orden mezclado pero estable, igual en el servidor y en el navegador. */
const hash = (text: string) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

export function QuestionCard({
  question,
  label,
  onAnswer,
}: {
  question: Question;
  label: string;
  onAnswer?: (correct: boolean, firstAttempt: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const options = [...question.options].sort((a, b) => hash(a.text + question.prompt) - hash(b.text + question.prompt));
  const picked = selected === null ? null : options[selected];

  const choose = (index: number) => {
    const firstAttempt = selected === null;
    setSelected(index);
    onAnswer?.(Boolean(options[index].correct), firstAttempt);
  };

  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
      <legend className="space-y-1">
        <span className="block text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</span>
        <span className="block text-base font-semibold leading-snug">{question.prompt}</span>
      </legend>
      {question.data && <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">{question.data}</p>}
      <div className="grid gap-2">
        {options.map((option, index) => (
          <button
            key={option.text}
            type="button"
            aria-pressed={selected === index}
            onClick={() => choose(index)}
            className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none ${
              selected === index
                ? "border-slate-800 bg-slate-100 font-medium"
                : "border-slate-300 bg-white hover:bg-slate-50"
            }`}
          >
            {option.text}
          </button>
        ))}
      </div>
      {picked && (
        <p role="status" className="flex items-start gap-2 text-sm leading-relaxed">
          {picked.correct ? (
            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          ) : (
            <X aria-hidden className="mt-0.5 size-4 shrink-0 text-rose-700" />
          )}
          <span>
            <strong className="font-semibold">{picked.correct ? "Correcto." : "Incorrecto."}</strong>{" "}
            {picked.feedback}
            {!picked.correct && " Probá otra opción."}
          </span>
        </p>
      )}
    </fieldset>
  );
}
