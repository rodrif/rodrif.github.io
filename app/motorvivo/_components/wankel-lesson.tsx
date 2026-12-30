"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chamberPhase, quiz, theory, workshopCase } from "../content-wankel";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

const R = 70;
const E = 10;
const DEGREES_PER_RPM_SECOND = 6;
const PHASE_FILL: Record<string, string> = {
  Admisión: "#86efac",
  Compresión: "#c4b5fd",
  Combustión: "#fb923c",
  Escape: "#9ca3af",
};

type Pt = [number, number];
const deg = (d: number) => (d * Math.PI) / 180;
const unit = (d: number): Pt => [Math.cos(deg(d)), Math.sin(deg(d))];
const svgPt = ([x, y]: Pt) => `${x.toFixed(2)},${(-y).toFixed(2)}`;

function housing(): Pt[] {
  const pts: Pt[] = [];
  for (let t = 0; t < 360; t += 1) {
    pts.push([E * Math.cos(deg(3 * t)) + R * Math.cos(deg(t)), E * Math.sin(deg(3 * t)) + R * Math.sin(deg(t))]);
  }
  return pts;
}
const HOUSING = housing();
const HOUSING_POLAR = HOUSING.map(([x, y]) => ({ a: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, r: Math.hypot(x, y) }));

function housingRadius(alpha: number) {
  const a = ((alpha % 360) + 360) % 360;
  let best = HOUSING_POLAR[0];
  let bestDiff = 360;
  for (const p of HOUSING_POLAR) {
    const diff = Math.min(Math.abs(p.a - a), 360 - Math.abs(p.a - a));
    if (diff < bestDiff) {
      bestDiff = diff;
      best = p;
    }
  }
  return best.r;
}

function rotorGeometry(phi: number) {
  const center: Pt = [E * Math.cos(deg(3 * phi)), E * Math.sin(deg(3 * phi))];
  const vertices: Pt[] = [0, 1, 2].map((k) => {
    const u = unit(phi + 120 * k);
    return [center[0] + R * u[0], center[1] + R * u[1]];
  });
  const faces: { points: Pt[]; psi: number }[] = [];
  for (let k = 0; k < 3; k++) {
    const v0 = vertices[k];
    const v1 = vertices[(k + 1) % 3];
    const psi = phi + 120 * k + 60;
    const out = unit(psi);
    const points: Pt[] = [];
    for (let s = 0; s <= 1.0001; s += 0.05) {
      const bulge = 9 * Math.sin(Math.PI * s);
      points.push([v0[0] + (v1[0] - v0[0]) * s + out[0] * bulge, v0[1] + (v1[1] - v0[1]) * s + out[1] * bulge]);
    }
    faces.push({ points, psi });
  }
  return { center, vertices, faces };
}

function Wankel({ phi, label }: { phi: number; label: string }) {
  const { center, faces } = rotorGeometry(phi);
  const chambers = faces.map((f) => ({ ...f, phase: chamberPhase(f.psi) }));
  const sectorPoints = (psi: number): Pt[] => {
    const pts: Pt[] = [[0, 0]];
    for (let a = psi - 58; a <= psi + 58; a += 4) {
      const r = housingRadius(a);
      const u = unit(a);
      pts.push([r * u[0], r * u[1]]);
    }
    return pts;
  };
  const intakeDir = 135;
  const exhaustDir = 45;
  const sparkDir = 270;
  const portAt = (dir: number) => {
    const r = housingRadius(dir);
    return unit(dir).map((v) => v * r) as Pt;
  };
  return (
    <svg viewBox="-100 -86 200 200" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[380px]">
      <polygon points={HOUSING.map(svgPt).join(" ")} fill="#e2e8f0" stroke="#334155" strokeWidth={1.5} />
      {chambers.map((c) => (
        <polygon key={`s${c.psi}`} points={sectorPoints(c.psi).map(svgPt).join(" ")} fill={PHASE_FILL[c.phase]} opacity={0.85} />
      ))}
      <polygon points={HOUSING.map(svgPt).join(" ")} fill="none" stroke="#334155" strokeWidth={1.5} />
      <polygon points={faces.flatMap((f) => f.points).map(svgPt).join(" ")} fill="#475569" stroke="#0f172a" strokeWidth={1.5} />
      <line x1={0} y1={0} x2={center[0]} y2={-center[1]} stroke="#fbbf24" strokeWidth={4} strokeLinecap="round" />
      <circle cx={0} cy={0} r={5} fill="#0f172a" />
      <circle cx={center[0]} cy={-center[1]} r={4} fill="#fbbf24" stroke="#78350f" strokeWidth={1} />

      {chambers.map((c, i) => {
        const p = unit(c.psi).map((v) => v * 40) as Pt;
        return (
          <text key={`t${i}`} x={p[0]} y={-p[1] + 5} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
            {"ABC"[i]}
          </text>
        );
      })}

      <rect x={portAt(intakeDir)[0] - 6} y={-portAt(intakeDir)[1] - 9} width={16} height={18} fill="#16a34a" stroke="#14532d" />
      <rect x={portAt(exhaustDir)[0] - 10} y={-portAt(exhaustDir)[1] - 9} width={16} height={18} fill="#6b7280" stroke="#111827" />
      <circle cx={portAt(sparkDir)[0]} cy={-portAt(sparkDir)[1] - 2} r={6} fill="#facc15" stroke="#854d0e" />
      <g fontSize={11} fill="#0f172a" fontWeight={700}>
        <text x={portAt(intakeDir)[0] - 6} y={-portAt(intakeDir)[1] - 14} textAnchor="middle">Admisión</text>
        <text x={portAt(exhaustDir)[0] + 2} y={-portAt(exhaustDir)[1] - 14} textAnchor="middle">Escape</text>
        <text x={portAt(sparkDir)[0]} y={-portAt(sparkDir)[1] + 26} textAnchor="middle">Bujía</text>
      </g>
    </svg>
  );
}

function WankelLab({ active }: { active: boolean }) {
  const [phi, setPhi] = useState(0);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [rpm, setRpm] = useState(10);
  const reducedMotion = useReducedMotion();
  const playing = userPlaying ?? !reducedMotion;

  useEffect(() => {
    if (!playing || !active) return;
    let frame = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - (last ?? now), 100)) / 1000;
      last = now;
      setPhi((a) => (a + elapsed * rpm * DEGREES_PER_RPM_SECOND) % 360);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active, rpm]);

  const shown = Math.round(phi) % 360;
  const shaft = (3 * shown) % 1080;
  const { faces } = rotorGeometry(shown);
  const phases = faces.map((f, i) => ({ letter: "ABC"[i], phase: chamberPhase(f.psi) }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <Wankel phi={shown} label={`Rotor del Wankel en ${shown} grados, eje excéntrico en ${shaft} grados.`} />
          </div>
          <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setUserPlaying(!playing)} className="min-w-28">
                {playing ? <Pause /> : <Play />}
                {playing ? "Pausar" : "Reproducir"}
              </Button>
              <span className="text-sm tabular-nums text-slate-600">Rotor: {shown}°</span>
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
                <span className="font-medium">Ángulo del rotor</span>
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
                  setPhi(Number(e.target.value));
                }}
                className="w-full accent-slate-800"
              />
            </label>
          </div>
        </div>

        <div className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm">
            <strong className="font-semibold">Eje excéntrico:</strong> {shaft}° de 1080° (da tres vueltas por cada vuelta del rotor).
          </p>
          <div>
            <h3 className="text-lg font-semibold">Cámaras</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {phases.map((p) => (
                <li key={p.letter} className="flex items-center gap-3">
                  <span className="inline-block size-4 rounded-sm ring-1 ring-slate-400" style={{ background: PHASE_FILL[p.phase] }} aria-hidden />
                  <span>
                    <strong className="font-semibold">Cámara {p.letter}:</strong> {p.phase}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Cada cámara pasa por las cuatro fases en una vuelta del eje. Verde: admisión. Violeta: compresión. Naranja: combustión. Gris: escape.
          </p>
        </div>
      </div>
    </div>
  );
}

export function WankelLesson() {
  return (
    <LessonShell
      lessonSlug="rotativo"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Girar el rotor"
      visual={(active) => <WankelLab active={active} />}
    />
  );
}
