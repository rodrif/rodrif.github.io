"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { waveform, type BikeState } from "../bike.ts";

const TIMES = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
const VOLTS = [0.2, 0.5, 1, 2, 5, 10, 20, 50];
const COLS = 10;
const ROWS = 8;
const CELL = 48;
const W = COLS * CELL;
const H = ROWS * CELL;
/* El instante de la descarga queda en la tercera división. */
const TRIGGER_COL = 2;
const SAMPLES = 8;

const num = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 1 });

function Knob({ label, unit, values, value, onChange }: { label: string; unit: string; values: number[]; value: number; onChange: (v: number) => void }) {
  const i = values.indexOf(value);
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <Button variant="outline" aria-label={`${label}: menos`} disabled={i <= 0} onClick={() => onChange(values[i - 1])} className="size-10 bg-white text-lg">
        −
      </Button>
      <span className="min-w-28 text-center text-sm font-semibold tabular-nums">
        {num(value)} {unit}/div
      </span>
      <Button variant="outline" aria-label={`${label}: más`} disabled={i >= values.length - 1} onClick={() => onChange(values[i + 1])} className="size-10 bg-white text-lg">
        +
      </Button>
    </div>
  );
}

export function Scope({ bike, red, black }: { bike: BikeState; red: string | null; black: string | null }) {
  const [time, setTime] = useState(5);
  const [volt, setVolt] = useState(5);
  const signal = useMemo(() => (red && black && red !== black ? waveform(bike, red, black) : null), [bike, red, black]);

  const trace = useMemo(() => {
    if (!signal) return null;
    const y = (v: number) => Math.min(H, Math.max(0, H / 2 - (v / volt) * CELL));
    const step = (time * COLS) / W;
    let d = "";
    let low = Infinity;
    let high = -Infinity;
    /* En cada columna se dibuja del mínimo al máximo: así no se pierde un pulso angosto. */
    for (let x = 0; x < W; x++) {
      let min = Infinity;
      let max = -Infinity;
      for (let k = 0; k <= SAMPLES; k++) {
        const v = signal.at((x + k / SAMPLES) * step - TRIGGER_COL * time);
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
      low = Math.min(low, min);
      high = Math.max(high, max);
      d += `${x ? "L" : "M"}${x} ${y(min).toFixed(1)}L${x} ${y(max).toFixed(1)}`;
    }
    return { d, flat: high - low < 0.02, clipped: high > volt * (ROWS / 2) || low < -volt * (ROWS / 2) };
  }, [signal, time, volt]);

  /* Escalas donde la señal ocupa buena parte de la pantalla. */
  const auto = () => {
    if (!signal) return;
    setVolt(VOLTS.find((v) => v * 3.5 >= Math.abs(signal.peak)) ?? VOLTS[VOLTS.length - 1]);
    const wanted = signal.rpm <= 0 ? 5 : signal.peak > 40 ? 0.2 : signal.turn / 90;
    setTime(TIMES.find((t) => t >= wanted) ?? TIMES[TIMES.length - 1]);
  };

  return (
    <section aria-labelledby="osciloscopio" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 id="osciloscopio" className="text-lg font-semibold">
        Osciloscopio
      </h2>
      <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={signal ? `Señal con pico de ${num(signal.peak)} voltios` : "Pantalla sin señal"} className="block h-auto w-full rounded-lg bg-slate-950">
          {Array.from({ length: COLS + 1 }, (_, i) => (
            <line key={`c${i}`} x1={i * CELL} y1={0} x2={i * CELL} y2={H} stroke="#334155" strokeWidth={1} />
          ))}
          {Array.from({ length: ROWS + 1 }, (_, i) => (
            <line key={`f${i}`} x1={0} y1={i * CELL} x2={W} y2={i * CELL} stroke={i === ROWS / 2 ? "#94a3b8" : "#334155"} strokeWidth={i === ROWS / 2 ? 1.5 : 1} />
          ))}
          <path d={`M${TRIGGER_COL * CELL - 6} 0h12l-6 9z`} fill="#fbbf24" />
          <text x={6} y={H / 2 - 5} fontSize={13} fill="#cbd5e1">
            0 V
          </text>
          {trace && <path d={trace.d} fill="none" stroke="#4ade80" strokeWidth={2} strokeLinejoin="round" />}
        </svg>
        <div className="space-y-3">
          <Knob label="Tensión" unit="V" values={VOLTS} value={volt} onChange={setVolt} />
          <Knob label="Tiempo" unit="ms" values={TIMES} value={time} onChange={setTime} />
          <Button onClick={auto} disabled={!signal} className="h-10">
            Ajustar a la señal
          </Button>
          <p role="status" className="text-sm leading-relaxed text-slate-700">
            {!signal || !trace
              ? "Poné las dos puntas para ver la señal."
              : signal.rpm <= 0
                ? "El motor no gira: solo se ve la tensión continua."
                : trace.flat
                  ? `Línea plana en esta escala. El motor gira a ${num(Math.round(signal.rpm))} rpm.`
                  : `Pico: ${num(signal.peak)} V. Una vuelta dura ${num(signal.turn)} ms, a ${num(Math.round(signal.rpm))} rpm.${trace.clipped ? " La señal se sale de la pantalla: subí los voltios por división." : ""}`}
          </p>
        </div>
      </div>
    </section>
  );
}
