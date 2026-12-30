"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bikeControls, quiz, startSequence, theory, variationNote, workshopCase } from "../content-mandos";
import { HandlebarView } from "./handlebar-view";
import { LessonShell } from "./lesson-shell";

const START_ORDER = [2, 4, 0, 3, 1];
const START_HINT = "Todavía no es ese paso. Pensá en lo que tiene que estar listo antes de pulsar el botón.";

function MandosLab() {
  const [selected, setSelected] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const control = bikeControls.find((c) => c.id === selected);
  const finished = placed.length === startSequence.length;
  const remaining = START_ORDER.filter((index) => !placed.includes(index));

  const pick = (index: number) => {
    if (placed.includes(index)) return;
    if (index === START_ORDER.find((i) => !placed.includes(i))) {
      setPlaced([...placed, index]);
      setHint(null);
      return;
    }
    setHint(START_HINT);
  };

  const restart = () => {
    setPlaced([]);
    setHint(null);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <HandlebarView
            pressed={selected}
            focused={focused}
            onSelect={setSelected}
            onFocusChange={(id, on) => setFocused(on ? id : null)}
            labelOf={(id) => bikeControls.find((c) => c.id === id)?.name ?? id}
          />
        </div>
        <div className="min-w-0 space-y-4">
          <div className="space-y-2 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            {control ? (
              <>
                <h3 className="text-xl font-semibold">{control.name}</h3>
                <p className="text-sm leading-relaxed">
                  <strong className="font-semibold">Dónde:</strong> {control.where}
                </p>
                <p className="text-base leading-relaxed text-slate-700">{control.role}</p>
              </>
            ) : (
              <p className="text-sm text-slate-600">Tocá un mando del dibujo para ver dónde está y para qué sirve.</p>
            )}
          </div>
          <p className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 ring-1 ring-amber-200">{variationNote}</p>
        </div>
      </div>

      <section aria-labelledby="arranque" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="arranque" className="text-xl font-semibold">
          Ordená el arranque
        </h3>
        {finished ? (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-200">
            Secuencia completa, en orden.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm font-medium">Elegí el paso que sigue:</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {remaining.map((index) => (
                <Button key={startSequence[index].id} variant="outline" onClick={() => pick(index)} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {startSequence[index].text}
                </Button>
              ))}
            </div>
          </div>
        )}
        <p role="status" className="min-h-5 text-sm font-medium text-rose-800">
          {hint ?? ""}
        </p>
        {placed.length > 0 && (
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {placed.map((index) => (
              <li key={startSequence[index].id}>{startSequence[index].text}</li>
            ))}
          </ol>
        )}
        <Button variant="outline" onClick={restart}>
          <RotateCcw />
          Reiniciar
        </Button>
      </section>
    </div>
  );
}

export function MandosLesson() {
  return (
    <LessonShell
      lessonSlug="mandos"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Probar los mandos"
      visual={() => <MandosLab />}
    />
  );
}
