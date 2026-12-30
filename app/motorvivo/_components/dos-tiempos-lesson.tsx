"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { phase, portTiming, quiz, theory, workshopCase } from "../content-dos-tiempos";
import { LessonShell } from "./lesson-shell";
import { TwoStrokeDrawing } from "./two-stroke-drawing";
import { useReducedMotion } from "./use-reduced-motion";

const DEGREES_PER_RPM_SECOND = 6;

function TimelineCompare() {
  const scale = (a: number) => 16 + (a / 720) * 368;
  return (
    <svg viewBox="0 0 400 130" role="img" aria-label="Línea de tiempo de 720 grados: en el 2 tiempos hay combustión en 0 y en 360; en el 4 tiempos solo en 0." className="mx-auto block h-auto w-full max-w-[400px]">
      <text x={16} y={18} fontSize={14} fill="#0f172a" fontWeight={700}>
        2 tiempos
      </text>
      <rect x={16} y={26} width={368} height={18} fill="#f1f5f9" stroke="#cbd5e1" />
      <rect x={scale(0)} y={26} width={scale(100) - scale(0)} height={18} fill="#fb923c" stroke="#7c2d12" />
      <rect x={scale(360)} y={26} width={scale(460) - scale(360)} height={18} fill="#fb923c" stroke="#7c2d12" />
      <text x={16} y={70} fontSize={14} fill="#0f172a" fontWeight={700}>
        4 tiempos
      </text>
      <rect x={16} y={78} width={368} height={18} fill="#f1f5f9" stroke="#cbd5e1" />
      <rect x={scale(0)} y={78} width={scale(100) - scale(0)} height={18} fill="#fb923c" stroke="#7c2d12" />
      <g fontSize={12} fill="#334155">
        <text x={16} y={124}>0°</text>
        <text x={scale(360)} y={124} textAnchor="middle">360°</text>
        <text x={384} y={124} textAnchor="end">720°</text>
      </g>
    </svg>
  );
}

function DosTiemposLab({ active }: { active: boolean }) {
  const [angle, setAngle] = useState(0);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [rpm, setRpm] = useState(20);
  const reducedMotion = useReducedMotion();
  const playing = userPlaying ?? !reducedMotion;

  useEffect(() => {
    if (!playing || !active) return;
    let frame = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - (last ?? now), 100)) / 1000;
      last = now;
      setAngle((a) => (a + elapsed * rpm * DEGREES_PER_RPM_SECOND) % 360);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active, rpm]);

  const shown = Math.round(angle) % 360;
  const state = phase(shown);
  const inWindow = (a: number, [from, to]: number[]) => a >= from && a < to;
  const exhaustOpen = inWindow(shown, portTiming.exhaust);
  const transferOpen = inWindow(shown, portTiming.transfer);
  const reedsOpen = inWindow(shown, portTiming.intake);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <TwoStrokeDrawing theta={shown} label={`Corte de un 2 tiempos con el cigüeñal a ${shown} grados. Escape ${exhaustOpen ? "abierto" : "cerrado"}, transfer ${transferOpen ? "abierto" : "cerrado"}, láminas ${reedsOpen ? "abiertas" : "cerradas"}.`} />
          </div>
          <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setUserPlaying(!playing)} className="min-w-28">
                {playing ? <Pause /> : <Play />}
                {playing ? "Pausar" : "Reproducir"}
              </Button>
              <span className="text-sm tabular-nums text-slate-600">Cigüeñal: {shown}°</span>
            </div>
            <label className="grid gap-2 text-sm">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-medium">Velocidad (cámara lenta)</span>
                <span className="tabular-nums">{rpm} rpm</span>
              </span>
              <input type="range" min={5} max={60} step={1} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} className="w-full accent-slate-800" />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-medium">Ángulo del cigüeñal</span>
                <span className="tabular-nums">{shown}° de 360°</span>
              </span>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={shown}
                onChange={(e) => {
                  setUserPlaying(false);
                  setAngle(Number(e.target.value));
                }}
                className="w-full accent-slate-800"
              />
            </label>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div>
              <p className="text-sm font-semibold text-slate-500">Arriba del pistón</p>
              <p className="text-base leading-relaxed">{state.top}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500">Abajo (cárter)</p>
              <p className="text-base leading-relaxed">{state.bottom}</p>
            </div>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200">
            <dt className="text-slate-500">Escape</dt>
            <dd className="font-semibold">{exhaustOpen ? "Abierto" : "Cerrado"}</dd>
            <dt className="text-slate-500">Transfer</dt>
            <dd className="font-semibold">{transferOpen ? "Abierto" : "Cerrado"}</dd>
            <dt className="text-slate-500">Láminas</dt>
            <dd className="font-semibold">{reedsOpen ? "Abiertas" : "Cerradas"}</dd>
          </dl>
        </div>
      </div>

      <section aria-labelledby="comparacion" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="comparacion" className="text-lg font-semibold">
          2 tiempos contra 4 tiempos
        </h3>
        <TimelineCompare />
        <p className="text-sm leading-relaxed text-slate-700">
          En 720° de cigüeñal, el 2 tiempos quema dos veces (en 0° y en 360°). El 4 tiempos, una sola vez (en 0°).
        </p>
      </section>
    </div>
  );
}

export function DosTiemposLesson() {
  return (
    <LessonShell
      lessonSlug="dos-tiempos"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ver el ciclo"
      visual={(active) => <DosTiemposLab active={active} />}
    />
  );
}
