"use client";

import { Button } from "@/components/ui/button";
import { WHEELS, WHEEL_NAME, type Wheel } from "../au-circuit.ts";

const W = 640;
const H = 240;
const ZERO = 210;
const PER_VOLT = 100;
const TEETH = 22;
const volts = (v: number) => `${v.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} V`;

/* Pulsos del sensor de rueda, medidos en el cable de retorno. */
export function WheelScope({ wheel, onWheel, wave, on }: { wheel: Wheel; onWheel: (w: Wheel) => void; wave: { low: number; high: number; gap: boolean; moving: boolean }; on: boolean }) {
  const y = (v: number) => ZERO - v * PER_VOLT;
  const step = W / TEETH;
  let d = `M0 ${y(wave.low)}`;
  for (let i = 0; i < TEETH; i++) {
    const lost = !wave.moving || (wave.gap && [6, 7, 17, 18].includes(i));
    d += lost ? `H${(i + 1) * step}` : `V${y(wave.high)}H${(i + 0.5) * step}V${y(wave.low)}H${(i + 1) * step}`;
  }
  const status = !on ? "Poné la llave en ON." : wave.low < 0.3 ? "No vuelve corriente del sensor: la línea queda en cero." : !wave.moving ? "Rueda quieta: no hay pulsos. Poné el auto a andar." : wave.gap ? "Faltan pulsos, siempre en el mismo lugar de la vuelta." : "Pulsos parejos.";
  return (
    <section aria-label="Osciloscopio" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div role="group" aria-label="Rueda" className="flex flex-wrap gap-2">
        {WHEELS.map((w) => (
          <Button key={w} variant="outline" aria-pressed={w === wheel} onClick={() => onWheel(w)} className={`h-10 ${w === wheel ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white"}`}>
            {WHEEL_NAME[w][0].toUpperCase() + WHEEL_NAME[w].slice(1)}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={status} className="block h-auto w-full rounded-lg bg-slate-950">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`c${i}`} x1={i * 64} y1={0} x2={i * 64} y2={H} stroke="#334155" />
          ))}
          {[0, 1, 2].map((v) => (
            <g key={v}>
              <line x1={0} y1={y(v)} x2={W} y2={y(v)} stroke={v ? "#334155" : "#94a3b8"} />
              <text x={6} y={y(v) - 5} fontSize={14} fill="#cbd5e1">
                {v} V
              </text>
            </g>
          ))}
          {on && <path d={d} fill="none" stroke="#4ade80" strokeWidth={2.5} strokeLinejoin="round" />}
        </svg>
        <div className="space-y-3 text-sm leading-relaxed">
          <p role="status" className="font-semibold text-slate-900">
            {status}
          </p>
          {on && wave.low >= 0.3 && (
            <p className="tabular-nums">
              Entre {volts(wave.low)} y {volts(wave.high)}.
            </p>
          )}
          <p className="text-slate-700">El rulemán lleva una corona con polos magnéticos. Cada vez que pasa uno, el sensor consume el doble de corriente, y la central lo ve como un pulso. Contando pulsos sabe a qué velocidad gira la rueda.</p>
        </div>
      </div>
    </section>
  );
}
