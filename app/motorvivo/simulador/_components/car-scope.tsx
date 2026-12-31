"use client";

import { Button } from "@/components/ui/button";
import type { CarTrace } from "../car.ts";

const W = 640;
const HEIGHT = 360;
const PX = 60;
/* 0 V a esta altura; cada división son 1 V en la red del motor y 2 V en la de carrocería. */
const ZERO = 330;
/* Un tramo de mensaje: 1 es reposo, 0 es transmitiendo. */
const BITS = [1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
const STEP = W / BITS.length;
const volts = (v: number) => `${(Math.abs(v) < 0.05 ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} V`;

/* `decay`: parte de un bit que tarda en volver al reposo. Al transmitir, el flanco es rápido. */
function trace({ rest, talk }: CarTrace, decay: number, scale: number) {
  const y = (v: number) => Math.max(4, Math.min(HEIGHT - 4, ZERO - v * scale));
  let level = rest;
  let d = `M0 ${y(rest)}`;
  BITS.forEach((bit, i) => {
    const target = bit ? rest : talk;
    const start = level;
    const tau = bit ? decay : 0.03;
    for (let k = 1; k <= 8; k++) {
      level = target + (start - target) * Math.exp(-(k / 8) / tau);
      d += `L${((i + k / 8) * STEP).toFixed(1)} ${y(level).toFixed(1)}`;
    }
  });
  return d;
}

export type ScopePlace = { id: string; label: string; points: string[]; bus: "motor" | "carroceria" };

export function CarScope({ places, place, onPlace, traces, decay, on }: { places: ScopePlace[]; place: ScopePlace; onPlace: (id: string) => void; traces: CarTrace[]; decay: number; on: boolean }) {
  const motor = place.bus === "motor";
  const scale = motor ? PX : PX / 2;
  const names = motor ? ["CAN-H", "CAN-L"] : ["Red de carrocería"];
  const colors = motor ? ["#facc15", "#f87171"] : ["#a3e635"];
  const alive = on && traces.some((t) => Math.abs(t.talk - t.rest) > 0.3);
  return (
    <section aria-label="Osciloscopio" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div role="group" aria-label="Dónde conectar el osciloscopio" className="flex flex-wrap gap-2">
        {places.map((p) => (
          <Button key={p.id} variant="outline" aria-pressed={p.id === place.id} onClick={() => onPlace(p.id)} className={`h-10 ${p.id === place.id ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white"}`}>
            {p.label}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <svg viewBox={`0 0 ${W} ${HEIGHT}`} role="img" aria-label={alive ? `Señal de ${names.join(" y ")}` : "Líneas planas, sin mensajes"} className="block h-auto w-full rounded-lg bg-slate-950">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`c${i}`} x1={i * 64} y1={0} x2={i * 64} y2={HEIGHT} stroke="#334155" />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={`f${i}`}>
              <line x1={0} y1={ZERO - i * PX} x2={W} y2={ZERO - i * PX} stroke={i ? "#334155" : "#94a3b8"} />
              <text x={6} y={ZERO - i * PX - 5} fontSize={14} fill="#cbd5e1">
                {i * (motor ? 1 : 2)} V
              </text>
            </g>
          ))}
          {on && traces.map((t, i) => <path key={names[i]} d={trace(t, decay, scale)} fill="none" stroke={colors[i]} strokeWidth={2.5} strokeLinejoin="round" />)}
        </svg>
        <div className="space-y-3">
          <dl className="space-y-1 text-sm">
            {traces.map((t, i) => (
              <div key={names[i]} className="flex flex-wrap items-center gap-x-3 rounded-md bg-slate-100 px-3 py-2">
                <dt className="flex items-center gap-2 font-semibold">
                  <span aria-hidden className="size-3 rounded-full ring-1 ring-slate-500" style={{ background: colors[i] }} />
                  {names[i]}
                </dt>
                <dd className="tabular-nums">{on ? `Reposo ${volts(t.rest)}, transmitiendo ${volts(t.talk)}` : "Sin señal"}</dd>
              </div>
            ))}
          </dl>
          <p role="status" className="text-sm font-semibold text-slate-900">
            {!on ? "Poné la llave en ON para ver la red." : alive ? "Hay mensajes." : "Nadie transmite: las líneas quedan planas."}
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            {motor
              ? "Sana: los dos cables descansan cerca de 2,5 V. Al transmitir, uno sube a 3,5 V y el otro baja a 1,5 V, como en un espejo. Cada bit dura 2 microsegundos."
              : "Es un solo cable: descansa cerca de 0 V y sube al transmitir. Cada bit dura 30 microsegundos, quince veces más que en la red del motor."}
          </p>
        </div>
      </div>
    </section>
  );
}
