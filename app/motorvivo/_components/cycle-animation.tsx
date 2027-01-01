"use client";

import { Button } from "@/components/ui/button";
import { simplification, strokes } from "../content";
import { cycleStore, useCycle } from "./cycle-store";
import { cycleState } from "./cycle-kinematics";

const STROKE_JUMPS = [90, 270, 450, 630];

export function CycleAnimation() {
  const theta = useCycle((s) => Math.round(s.theta) % 720);
  const rpm = useCycle((s) => s.rpm);
  const state = cycleState(theta);
  const current = state.strokeIndex;

  const jumpTo = (angle: number) => cycleStore.set({ playing: false, theta: angle });

  return (
    <div className="mx-auto grid max-w-xl gap-4">
      <div className="min-w-0 space-y-4">
        <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium">Velocidad (cámara lenta)</span>
              <span className="tabular-nums">{rpm} rpm</span>
            </span>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={rpm}
              onChange={(e) => cycleStore.set({ rpm: Number(e.target.value) })}
              className="w-full accent-slate-800"
            />
          </label>
          <div className="space-y-2">
            <p className="text-sm font-medium">Ir a la mitad del tiempo</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STROKE_JUMPS.map((angle, i) => (
                <Button
                  key={angle}
                  variant={current === i ? "default" : "outline"}
                  onClick={() => jumpTo(angle)}
                  aria-label={`Ir a la mitad de ${strokes[i].name.toLowerCase()} (${angle}°)`}
                  aria-pressed={current === i}
                >
                  {strokes[i].name}
                </Button>
              ))}
            </div>
          </div>
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium">Ángulo del cigüeñal</span>
              <span className="tabular-nums">{theta}° de 720°</span>
            </span>
            <input
              type="range"
              min={0}
              max={720}
              step={1}
              value={theta}
              onChange={(e) => jumpTo(Number(e.target.value))}
              className="w-full accent-slate-800"
            />
          </label>
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Tiempo {current + 1} de 4</p>
          <h3 className="mt-1 text-2xl font-semibold">{state.stroke.name}</h3>
          <p className="mt-2 text-base leading-relaxed">{state.stroke.text}</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-slate-500">Pistón</dt>
            <dd className="font-medium">{state.stroke.piston}</dd>
            <dt className="text-slate-500">Válvula de admisión</dt>
            <dd className="font-medium">{state.stroke.intake}</dd>
            <dt className="text-slate-500">Válvula de escape</dt>
            <dd className="font-medium">{state.stroke.exhaust}</dd>
          </dl>
        </div>
        <div className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 ring-1 ring-amber-200">
          <p className="font-semibold">Simplificación</p>
          <p className="mt-1">{simplification}</p>
          <p className="mt-2">
            Las medidas son esquemáticas, falta la mitad delantera del cigüeñal para que se vea la biela, y no se dibuja la cadena que mueve las levas.
          </p>
        </div>
      </div>
    </div>
  );
}
