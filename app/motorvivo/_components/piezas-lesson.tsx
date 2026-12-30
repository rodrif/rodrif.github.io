"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assembly, assemblyNote, parts, quiz, theory, workshopCase, type PartId } from "../content-piezas";
import { ExplodedEngine } from "./exploded-engine";
import { LessonShell } from "./lesson-shell";

const SHUFFLED_STEPS = [4, 1, 6, 0, 7, 3, 5, 2];

function SelectedPanel({ selected }: { selected: PartId | null }) {
  const part = parts.find((p) => p.id === selected);
  if (!part) {
    return <p className="rounded-xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">Elegí una pieza del dibujo o de la lista.</p>;
  }
  return (
    <div className="space-y-2 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-xl font-semibold">{part.name}</h3>
      <p className="text-base leading-relaxed text-slate-700">{part.role}</p>
      <p className="text-sm leading-relaxed">
        <strong className="font-semibold">Cuando falla:</strong> {part.symptom}
      </p>
    </div>
  );
}

function AssemblyGame() {
  const [placed, setPlaced] = useState<number[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const finished = placed.length === assembly.length;
  const remaining = SHUFFLED_STEPS.filter((index) => !placed.includes(index));

  const pick = (index: number) => {
    if (index === placed.length) {
      setPlaced([...placed, index]);
      setHint(null);
      return;
    }
    setHint(`No es el paso que sigue. Pista: ${assembly[placed.length].hint}`);
  };

  const restart = () => {
    setPlaced([]);
    setHint(null);
  };

  return (
    <section aria-labelledby="armado" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="space-y-2">
        <h3 id="armado" className="text-xl font-semibold">
          Armá el motor
        </h3>
        <p className="text-sm leading-relaxed text-slate-600">{assemblyNote}</p>
      </div>

      {finished ? (
        <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-200">
          Motor armado en orden.
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-medium">Elegí la pieza que va ahora:</p>
          <div className="grid grid-cols-2 gap-2">
            {remaining.map((index) => (
              <Button key={assembly[index].name} variant="outline" onClick={() => pick(index)} className="h-auto min-h-9 whitespace-normal py-2">
                {assembly[index].name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <p role="status" className="min-h-5 text-sm font-medium text-rose-800">
        {hint}
      </p>

      {placed.length > 0 && (
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          {placed.map((index) => (
            <li key={assembly[index].name}>
              <span className="font-semibold">{assembly[index].name}.</span> {assembly[index].done}
            </li>
          ))}
        </ol>
      )}

      <Button variant="outline" onClick={restart}>
        <RotateCcw />
        Reiniciar
      </Button>
    </section>
  );
}

function PartsView() {
  const [selected, setSelected] = useState<PartId | null>(null);
  const [focused, setFocused] = useState<PartId | null>(null);

  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className="min-w-0 space-y-4">
        <ExplodedEngine selected={selected} focused={focused} onSelect={setSelected} onFocusChange={setFocused} />
        <div className="md:hidden">
          <SelectedPanel selected={selected} />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {parts.map((part) => (
            <Button
              key={part.id}
              variant={selected === part.id ? "default" : "outline"}
              aria-pressed={selected === part.id}
              onClick={() => setSelected(part.id)}
              className="h-auto min-h-9 whitespace-normal py-2"
            >
              {part.name}
            </Button>
          ))}
        </div>
      </div>
      <div className="min-w-0 space-y-6">
        <div className="hidden md:block">
          <SelectedPanel selected={selected} />
        </div>
        <AssemblyGame />
      </div>
    </div>
  );
}

export function PiezasLesson() {
  return (
    <LessonShell
      lessonSlug="piezas"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ver las piezas"
      visual={() => <PartsView />}
    />
  );
}
