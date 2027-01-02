"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assembly, assemblyNote, quiz, theory, workshopCase } from "../content-piezas";
import { ExplodedEngine } from "./exploded-engine";
import { LessonShell } from "./lesson-shell";
import { piezasStore, usePiezas } from "./piezas-store.ts";

const PiezasStage = dynamic(() => import("./piezas-stage.tsx").then((m) => m.PiezasStage), {
  ssr: false,
  loading: () => <ExplodedEngine selected={null} focused={null} onSelect={() => {}} onFocusChange={() => {}} />,
});

const SHUFFLED_STEPS = [4, 1, 6, 0, 7, 3, 5, 2];

function AssemblyGame() {
  const placed = usePiezas((s) => s.placed);
  const [hint, setHint] = useState<string | null>(null);
  const finished = placed.length === assembly.length;
  const remaining = SHUFFLED_STEPS.filter((index) => !placed.includes(index));

  const pick = (index: number) => {
    if (index === placed.length) {
      piezasStore.set({ mode: "armar", placed: [...placed, index] });
      setHint(null);
      return;
    }
    setHint(`No es el paso que sigue. Pista: ${assembly[placed.length].hint}`);
  };

  const restart = () => {
    piezasStore.set({ mode: "libre", spread: 1, placed: [] });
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

function PartsLab() {
  const spread = usePiezas((s) => Math.round((s.mode === "libre" ? s.spread : 1 - s.placed.length / assembly.length) * 100));
  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <label className="grid gap-2 text-sm">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">Separación de las piezas</span>
            <span className="tabular-nums">{spread} %</span>
          </span>
          <input type="range" min={0} max={100} step={1} value={spread} onChange={(e) => piezasStore.set({ mode: "libre", placed: [], spread: Number(e.target.value) / 100 })} className="w-full accent-slate-800" />
        </label>
        <p className="text-sm leading-relaxed text-slate-600">A la izquierda queda lo que está fijo, con las válvulas. A la derecha, lo que gira o sube y baja. Tocá una pieza para ver qué hace y qué pasa cuando falla.</p>
      </div>
      <AssemblyGame />
      <div className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 ring-1 ring-amber-200">
        <p className="font-semibold">Simplificación</p>
        <p className="mt-1">El cárter, el cilindro, la junta y la culata están cortados por la mitad, y al cigüeñal le falta la parte de adelante. No se dibujan las levas, los tornillos ni los seguros del bulón.</p>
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
      visual={() => <PartsLab />}
      stage={<PiezasStage />}
    />
  );
}
