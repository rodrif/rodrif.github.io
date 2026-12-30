"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { drives, layouts, quiz, theory, workshopCase } from "../content-levas";
import { LessonShell } from "./lesson-shell";
import { exhaustWindow, intakeWindow, liftAt, ValveTrain, type LayoutId } from "./valve-train";
import { useReducedMotion } from "./use-reduced-motion";

const DEGREES_PER_RPM_SECOND = 6;

function LevasLab({ active }: { active: boolean }) {
  const [layoutId, setLayoutId] = useState<LayoutId>("ohc");
  const [driveId, setDriveId] = useState("cadena");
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
      setAngle((a) => (a + elapsed * rpm * DEGREES_PER_RPM_SECOND) % 720);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active, rpm]);

  const shown = Math.round(angle) % 720;
  const camAngle = Math.round(shown / 2) % 360;
  const intake = liftAt(shown, intakeWindow);
  const exhaust = liftAt(shown, exhaustWindow);
  const layout = layouts.find((l) => l.id === layoutId) ?? layouts[0];
  const drive = drives.find((d) => d.id === driveId) ?? drives[0];

  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Disposición de la distribución</legend>
        <div className="grid grid-cols-3 gap-2">
          {layouts.map((item) => (
            <Button
              key={item.id}
              variant={item.id === layout.id ? "default" : "outline"}
              aria-pressed={item.id === layout.id}
              onClick={() => setLayoutId(item.id)}
              className="h-auto min-h-10 whitespace-normal py-2"
            >
              {item.name}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ValveTrain
              layout={layout.id}
              theta={shown}
              label={`Corte de la culata en disposición ${layout.name}, con el cigüeñal a ${shown} grados. Admisión ${intake > 0 ? "abierta" : "cerrada"}, escape ${exhaust > 0 ? "abierto" : "cerrado"}.`}
            />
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
                <span className="tabular-nums">{shown}° de 720°</span>
              </span>
              <input
                type="range"
                min={0}
                max={720}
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
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200">
            <dt className="text-slate-500">Cigüeñal</dt>
            <dd className="font-semibold tabular-nums">{shown}°</dd>
            <dt className="text-slate-500">Árbol de levas</dt>
            <dd className="font-semibold tabular-nums">{camAngle}° (gira a la mitad)</dd>
            <dt className="text-slate-500">Válvula de admisión</dt>
            <dd className="font-semibold">{intake > 0 ? `Abierta (${Math.round(intake * 100)} %)` : "Cerrada"}</dd>
            <dt className="text-slate-500">Válvula de escape</dt>
            <dd className="font-semibold">{exhaust > 0 ? `Abierta (${Math.round(exhaust * 100)} %)` : "Cerrada"}</dd>
          </dl>
          <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold">{layout.name}</h3>
            <p className="text-base leading-relaxed text-slate-700">{layout.text}</p>
            <p className="text-sm leading-relaxed">
              <strong className="font-semibold">Ventaja:</strong> {layout.pros}
            </p>
            <p className="text-sm leading-relaxed">
              <strong className="font-semibold">Desventaja:</strong> {layout.cons}
            </p>
          </div>
        </div>
      </div>

      <section aria-labelledby="mando" className="space-y-3">
        <h3 id="mando" className="text-lg font-semibold">
          Mando del árbol de levas
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {drives.map((item) => (
            <Button
              key={item.id}
              variant={item.id === drive.id ? "default" : "outline"}
              aria-pressed={item.id === drive.id}
              onClick={() => setDriveId(item.id)}
              className="h-auto min-h-10 whitespace-normal py-2"
            >
              {item.name}
            </Button>
          ))}
        </div>
        <p className="rounded-xl bg-white p-4 text-sm leading-relaxed shadow-sm ring-1 ring-slate-200">{drive.text}</p>
      </section>
    </div>
  );
}

export function LevasLesson() {
  return (
    <LessonShell
      lessonSlug="levas"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Girar las levas"
      visual={(active) => <LevasLab active={active} />}
    />
  );
}
