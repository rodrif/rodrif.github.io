"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { bikeTypes, clients, quiz, theory, workshopCase, type BikeTypeId } from "../content-tipos";
import { BikeSilhouette } from "./bike-silhouettes";
import { LessonShell } from "./lesson-shell";

function Recommendations() {
  const [answers, setAnswers] = useState<string[]>(() => clients.map(() => ""));
  const [checked, setChecked] = useState<(string | null)[]>(() => clients.map(() => null));

  const setAnswer = (index: number, value: string) => {
    setAnswers((prev) => prev.map((v, i) => (i === index ? value : v)));
  };

  const check = (index: number) => {
    setChecked((prev) => prev.map((v, i) => (i === index ? answers[index] : v)));
  };

  return (
    <section aria-labelledby="recomendar" className="space-y-4">
      <h3 id="recomendar" className="text-xl font-semibold">
        Recomendá una moto
      </h3>
      {clients.map((client, index) => {
        const shown = checked[index] !== null && checked[index] === answers[index] && answers[index] !== "";
        const right = shown && answers[index] === client.answer;
        const selectId = `cliente-${index}`;
        return (
          <div key={client.text} className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-base leading-relaxed">{client.text}</p>
            <div className="flex flex-wrap items-end gap-3">
              <label htmlFor={selectId} className="grid gap-1 text-sm font-medium">
                Tipo de moto
                <select
                  id={selectId}
                  value={answers[index]}
                  onChange={(e) => setAnswer(index, e.target.value)}
                  className="min-h-10 min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                >
                  <option value="">Elegí un tipo</option>
                  {bikeTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant="outline" disabled={answers[index] === ""} onClick={() => check(index)}>
                Comprobar
              </Button>
            </div>
            <p role="status" className="min-h-5 text-sm leading-relaxed">
              {shown && right && (
                <>
                  <strong className="font-semibold">Correcto.</strong> {client.why}
                </>
              )}
              {shown && !right && (
                <>
                  <strong className="font-semibold">Todavía no.</strong> Probá otro tipo.
                </>
              )}
            </p>
          </div>
        );
      })}
    </section>
  );
}

function TiposLab() {
  const [selected, setSelected] = useState<BikeTypeId | null>(null);
  const current = bikeTypes.find((t) => t.id === selected);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {bikeTypes.map((type) => (
          <Button
            key={type.id}
            variant={selected === type.id ? "default" : "outline"}
            aria-pressed={selected === type.id}
            onClick={() => setSelected(type.id)}
            className="h-auto min-h-10 flex-col gap-2 whitespace-normal py-3"
          >
            <span className="w-full max-w-36">
              <BikeSilhouette type={type.id} />
            </span>
            <span>{type.name}</span>
          </Button>
        ))}
      </div>

      <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        {current ? (
          <>
            <h3 className="text-xl font-semibold">{current.name}</h3>
            <p className="text-base leading-relaxed text-slate-700">{current.text}</p>
            <p className="text-sm leading-relaxed">
              <strong className="font-semibold">Fuerte:</strong> {current.strong}
            </p>
            <p className="text-sm leading-relaxed">
              <strong className="font-semibold">Débil:</strong> {current.weak}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-600">Tocá un tipo para ver para qué sirve y qué resigna.</p>
        )}
      </div>

      <Recommendations />
    </div>
  );
}

export function TiposLesson() {
  return (
    <LessonShell
      lessonSlug="tipos"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Comparar tipos"
      visual={() => <TiposLab />}
    />
  );
}
