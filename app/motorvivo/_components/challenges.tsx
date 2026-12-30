"use client";

import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Challenges<T>({
  challenges,
  state,
}: {
  challenges: { text: string; done: (state: T) => boolean }[];
  state: T;
}) {
  const [met, setMet] = useState(() => challenges.map(() => false));
  const [failed, setFailed] = useState<(T | null)[]>(() => challenges.map(() => null));

  const check = (index: number) => {
    if (challenges[index].done(state)) {
      setMet((prev) => prev.map((m, i) => (i === index ? true : m)));
      setFailed((prev) => prev.map((f, i) => (i === index ? null : f)));
      return;
    }
    setFailed((prev) => prev.map((f, i) => (i === index ? state : f)));
  };

  return (
    <div className="min-w-0 space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-lg font-semibold">Desafíos</h3>
      <ol className="space-y-3 text-sm">
        {challenges.map((challenge, index) => {
          const isMet = met[index];
          const showFailed = !isMet && failed[index] !== null && failed[index] === state;
          return (
            <li key={challenge.text} className="space-y-2">
              <div className="flex items-start gap-2">
                {isMet ? (
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                ) : (
                  <Circle aria-hidden className="mt-0.5 size-4 shrink-0 text-slate-400" />
                )}
                <span>
                  <strong className="font-semibold">{isMet ? "Logrado: " : "Pendiente: "}</strong>
                  {challenge.text}
                </span>
              </div>
              {!isMet && (
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Comprobar desafío ${index + 1}`}
                  onClick={() => check(index)}
                >
                  Comprobar
                </Button>
              )}
              <p role="status" className="text-sm font-medium text-rose-800">
                {showFailed ? "Todavía no. Ajustá los controles y volvé a comprobar." : ""}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
