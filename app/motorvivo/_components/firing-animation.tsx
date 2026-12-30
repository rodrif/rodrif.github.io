"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FiringCylinders, FiringTimeline, isBurning } from "./firing-diagram";
import { useReducedMotion } from "./use-reduced-motion";

const DEGREES_PER_RPM_SECOND = 6;

export function FiringAnimation({ fires, active, name }: { fires: number[]; active: boolean; name: string }) {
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
  const burning = fires.map((fire) => isBurning(shown, fire));

  return (
    <div className="min-w-0 space-y-3">
      <FiringCylinders
        fires={fires}
        angle={shown}
        label={`Motor ${name} visto como esquema, con el cigüeñal a ${shown} grados. ${burning.filter(Boolean).length} de ${fires.length} cilindros en combustión.`}
      />
      <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setUserPlaying(!playing)} className="min-w-28">
            {playing ? <Pause /> : <Play />}
            {playing ? "Pausar" : "Reproducir"}
          </Button>
          <span className="text-sm text-slate-600">Cigüeñal: {shown}°</span>
        </div>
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
      <FiringTimeline
        fires={fires}
        angle={shown}
        label={`Línea de tiempo de 0 a 720 grados con la combustión de cada cilindro. Cigüeñal en ${shown} grados.`}
      />
      <p className="text-sm leading-relaxed text-slate-700">
        {fires.map((fire, i) => (
          <span key={fire + "-" + i} className="block">
            Cilindro {i + 1}: {burning[i] ? "en combustión" : "en otro tiempo"}.
          </span>
        ))}
      </p>
    </div>
  );
}
