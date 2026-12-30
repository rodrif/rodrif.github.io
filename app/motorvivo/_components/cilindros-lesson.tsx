"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { layoutNote, layouts, quiz, theory, workshopCase } from "../content-cilindros";
import { FiringAnimation } from "./firing-animation";
import { LessonShell } from "./lesson-shell";

function CylindersLab({ active }: { active: boolean }) {
  const [layoutId, setLayoutId] = useState(layouts[0].id);
  const layout = layouts.find((l) => l.id === layoutId) ?? layouts[0];

  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Disposición del motor</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {layouts.map((item) => (
            <Button
              key={item.id}
              variant={item.id === layout.id ? "default" : "outline"}
              aria-pressed={item.id === layout.id}
              onClick={() => setLayoutId(item.id)}
              className="h-auto min-h-9 whitespace-normal py-2"
            >
              {item.name}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <FiringAnimation fires={layout.fires} active={active} name={layout.name} />
        <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-xl font-semibold">{layout.name}</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-slate-500">Encendido</dt>
            <dd className="font-medium">{layout.firing}</dd>
            <dt className="text-slate-500">Balanceo</dt>
            <dd className="font-medium">{layout.rocking}</dd>
            <dt className="text-slate-500">Vibración de primer orden</dt>
            <dd className="font-medium">{layout.first}</dd>
            <dt className="text-slate-500">Vibración de segundo orden</dt>
            <dd className="font-medium">{layout.second}</dd>
          </dl>
          <p className="text-base leading-relaxed text-slate-700">{layout.text}</p>
          <p className="text-sm leading-relaxed text-slate-600">{layoutNote}</p>
        </div>
      </div>
    </div>
  );
}

export function CilindrosLesson() {
  return (
    <LessonShell
      lessonSlug="cilindros"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Comparar motores"
      visual={(active) => <CylindersLab active={active} />}
    />
  );
}
