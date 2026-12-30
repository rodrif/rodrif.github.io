"use client";

import { useState } from "react";
import { Check, Circle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  challenges,
  controls,
  cylinderOptions,
  highRatioWarning,
  HIGH_RATIO,
  initialEngine,
  measure,
  quiz,
  ratioNote,
  shape,
  theory,
  workshopCase,
  type Engine,
} from "../content-cilindrada";
import { CylinderDrawing } from "./cylinder-drawing";
import { LessonShell } from "./lesson-shell";

const numberFormat = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });
const measureFormat = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

type ControlKey = "bore" | "stroke" | "chamber";
const controlKeys: ControlKey[] = ["bore", "stroke", "chamber"];

function CylinderLab() {
  const [engine, setEngine] = useState<Engine>(initialEngine);
  const [pistonUp, setPistonUp] = useState(true);
  const [met, setMet] = useState(() => challenges.map(() => false));
  const { unit, total, ratio } = measure(engine);
  const form = shape(engine);

  const update = (next: Engine) => {
    setEngine(next);
    setMet((prev) => prev.map((m, i) => m || challenges[i].done(next)));
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className="min-w-0 space-y-3">
        <CylinderDrawing
          engine={engine}
          pistonUp={pistonUp}
          label={`Corte de un cilindro con diámetro ${numberFormat.format(engine.bore)} mm, carrera ${numberFormat.format(engine.stroke)} mm y cámara de ${numberFormat.format(engine.chamber)} cm³, pistón ${pistonUp ? "arriba" : "abajo"}`}
        />
        <div className="grid grid-cols-2 gap-2">
          <Button variant={pistonUp ? "default" : "outline"} aria-pressed={pistonUp} onClick={() => setPistonUp(true)}>
            Pistón arriba (PMS)
          </Button>
          <Button variant={pistonUp ? "outline" : "default"} aria-pressed={!pistonUp} onClick={() => setPistonUp(false)}>
            Pistón abajo (PMI)
          </Button>
        </div>
        <p className="text-sm leading-relaxed text-slate-600">
          Violeta: cámara de combustión (V&apos;). Rayado: volumen que barre el pistón (V). Un cilindro; la cilindrada total suma todos.
        </p>
      </div>

      <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        {controlKeys.map((key) => {
          const control = controls[key];
          return (
            <label key={key} className="grid gap-2 text-sm">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{control.label}</span>
                <span className="tabular-nums">
                  {numberFormat.format(engine[key])} {control.unit}
                </span>
              </span>
              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={engine[key]}
                onChange={(e) => update({ ...engine, [key]: Number(e.target.value) })}
                className="w-full accent-slate-800"
              />
            </label>
          );
        })}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Cantidad de cilindros</legend>
          <div className="grid grid-cols-3 gap-2">
            {cylinderOptions.map((n) => (
              <Button
                key={n}
                variant={engine.cylinders === n ? "default" : "outline"}
                aria-pressed={engine.cylinders === n}
                onClick={() => update({ ...engine, cylinders: n })}
              >
                {n === 1 ? "1 cilindro" : `${n} cilindros`}
              </Button>
            ))}
          </div>
        </fieldset>
        <Button variant="outline" onClick={() => update(initialEngine)}>
          <RotateCcw />
          Restablecer medidas
        </Button>
      </div>

      <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-slate-500">Cilindrada unitaria</dt>
          <dd className="font-semibold tabular-nums">{measureFormat.format(unit)} cm³</dd>
          <dt className="text-slate-500">Cilindrada total</dt>
          <dd className="font-semibold tabular-nums">{measureFormat.format(total)} cm³</dd>
          <dt className="text-slate-500">Relación de compresión</dt>
          <dd className="font-semibold tabular-nums">{measureFormat.format(ratio)} a 1</dd>
        </dl>
        <div>
          <h3 className="text-lg font-semibold">{form.name}</h3>
          <p className="text-sm leading-relaxed text-slate-700">{form.text}</p>
        </div>
        {ratio > HIGH_RATIO && (
          <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
            {highRatioWarning}
          </p>
        )}
        <p className="text-sm leading-relaxed text-slate-600">{ratioNote}</p>
      </div>

      <div className="min-w-0 space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold">Desafíos</h3>
        <ol className="space-y-3 text-sm">
          {challenges.map((challenge, index) => (
            <li key={challenge.text} className="flex items-start gap-2">
              {met[index] ? (
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-700" />
              ) : (
                <Circle aria-hidden className="mt-0.5 size-4 shrink-0 text-slate-400" />
              )}
              <span>
                <strong className="font-semibold">{met[index] ? "Logrado: " : "Pendiente: "}</strong>
                {challenge.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function CilindradaLesson() {
  return (
    <LessonShell
      lessonSlug="cilindrada"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Probar las medidas"
      visual={() => <CylinderLab />}
    />
  );
}
