"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  challenges,
  curvesNote,
  initialDyno,
  motors,
  powerAt,
  quiz,
  rpmRange,
  theory,
  torqueAt,
  workshopCase,
  zone,
  type DynoState,
  type MotorKey,
} from "../content-par";
import { Challenges } from "./challenges";
import { DynoGraph } from "./dyno-graph";
import { LessonShell } from "./lesson-shell";

const rpmFormat = new Intl.NumberFormat("es-AR");
const measureFormat = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const motorKeys: MotorKey[] = ["tranquila", "deportiva"];

function DynoLab() {
  const [dyno, setDyno] = useState<DynoState>(initialDyno);
  const torque = torqueAt(dyno.motor, dyno.rpm);
  const kw = powerAt(dyno.motor, dyno.rpm);
  const current = zone(dyno);

  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className="min-w-0 space-y-3">
        <DynoGraph motor={dyno.motor} rpm={dyno.rpm} />
        <ul className="space-y-1 text-sm text-slate-700">
          <li>
            <strong className="font-semibold">Línea continua:</strong> par en Nm (eje izquierdo).
          </li>
          <li>
            <strong className="font-semibold">Línea de trazos:</strong> potencia en kW (eje derecho).
          </li>
          <li>
            <strong className="font-semibold">Franja verde:</strong> zona útil, entre el par máximo y la potencia máxima.
          </li>
        </ul>
      </div>

      <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Motor</legend>
          <div className="grid grid-cols-2 gap-2">
            {motorKeys.map((key) => (
              <Button
                key={key}
                variant={dyno.motor === key ? "default" : "outline"}
                aria-pressed={dyno.motor === key}
                onClick={() => setDyno({ ...dyno, motor: key })}
              >
                {motors[key].name}
              </Button>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-slate-600">{motors[dyno.motor].description}</p>
        </fieldset>
        <label className="grid gap-2 text-sm">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">Régimen del motor</span>
            <span className="tabular-nums">{rpmFormat.format(dyno.rpm)} rpm</span>
          </span>
          <input
            type="range"
            min={rpmRange.min}
            max={rpmRange.max}
            step={rpmRange.step}
            value={dyno.rpm}
            onChange={(e) => setDyno({ ...dyno, rpm: Number(e.target.value) })}
            className="w-full accent-slate-800"
          />
        </label>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-slate-500">Par</dt>
          <dd className="font-semibold tabular-nums">{measureFormat.format(torque)} Nm</dd>
          <dt className="text-slate-500">Potencia</dt>
          <dd className="font-semibold tabular-nums">{measureFormat.format(kw)} kW</dd>
          <dt className="text-slate-500">Potencia en CV</dt>
          <dd className="font-semibold tabular-nums">{measureFormat.format(kw * 1.36)} CV</dd>
        </dl>
      </div>

      <div className="min-w-0 space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold">{current.name}</h3>
        <p className="text-sm leading-relaxed text-slate-700">{current.text}</p>
        <p className="text-sm leading-relaxed text-slate-600">{curvesNote}</p>
      </div>

      <Challenges challenges={challenges} state={dyno} />
    </div>
  );
}

export function ParLesson() {
  return (
    <LessonShell
      lessonSlug="par-potencia"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Leer las curvas"
      visual={() => <DynoLab />}
    />
  );
}
