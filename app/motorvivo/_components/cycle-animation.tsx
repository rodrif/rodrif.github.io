"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { simplification, strokes } from "../content";
import { EngineDiagram } from "./engine-diagram";
import { cycleState } from "./cycle-kinematics";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const STROKE_JUMPS = [90, 270, 450, 630];
const DEGREES_PER_RPM_SECOND = 6;

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

export function CycleAnimation({ active }: { active: boolean }) {
  const [theta, setTheta] = useState(0);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [rpm, setRpm] = useState(20);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const playing = userPlaying ?? !reducedMotion;

  useEffect(() => {
    if (!playing || !active) return;
    let frame = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      const elapsed = Math.min(now - (last ?? now), 100) / 1000;
      last = now;
      setTheta((t) => (t + elapsed * rpm * DEGREES_PER_RPM_SECOND) % 720);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active, rpm]);

  const state = cycleState(theta);
  const current = state.strokeIndex;

  const jumpTo = (angle: number) => {
    setUserPlaying(false);
    setTheta(angle);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className="min-w-0 space-y-4">
        <p className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white md:hidden">
          {state.stroke.name} · tiempo {current + 1} de 4
        </p>
        <EngineDiagram
          theta={theta}
          label={`Corte de un motor de 4 tiempos en el tiempo de ${state.stroke.name.toLowerCase()}, con el cigüeñal a ${Math.round(theta)} grados`}
        />
        <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <div className="space-y-3">
            <Button onClick={() => setUserPlaying(!playing)} className="min-w-28">
              {playing ? <Pause /> : <Play />}
              {playing ? "Pausar" : "Reproducir"}
            </Button>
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
                onChange={(e) => setRpm(Number(e.target.value))}
                className="w-full accent-slate-800"
              />
            </label>
          </div>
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
              <span className="tabular-nums">{Math.round(theta)}° de 720°</span>
            </span>
            <input
              type="range"
              min={0}
              max={720}
              step={1}
              value={Math.round(theta)}
              onChange={(e) => jumpTo(Number(e.target.value))}
              className="w-full accent-slate-800"
            />
          </label>
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Tiempo {current + 1} de 4
          </p>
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
        </div>
      </div>
    </div>
  );
}
