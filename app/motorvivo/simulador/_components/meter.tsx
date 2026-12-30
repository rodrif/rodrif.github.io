import { Button } from "@/components/ui/button";
import type { Mode, Reading } from "../bike.ts";
import type { Color } from "./board.tsx";

const number = (value: number, min: number, max: number) => value.toLocaleString("es-AR", { minimumFractionDigits: min, maximumFractionDigits: max });

export function formatOhms(value: number) {
  if (value >= 1e6) return `${number(value / 1e6, 1, 1)} MΩ`;
  if (value >= 1000) return `${number(value / 1000, 1, 1)} kΩ`;
  return value < 10 ? `${number(value, 1, 1)} Ω` : `${number(value, 0, 0)} Ω`;
}

export function formatVolts(value: number) {
  return `${number(value, 2, 2)} V`;
}

/* Texto de la pantalla. `hint` aparece en la barra cuando el valor no es una medida. */
export function displayFor(reading: Reading | null, mode: Mode): { main: string; hint?: string } {
  if (!reading) return { main: "----" };
  if (mode === "V") return { main: formatVolts(reading.value ?? 0) };
  if (reading.value === null) {
    return reading.reason === "tension" ? { main: "Hay tensión", hint: "Cortá la llave o desconectá antes de medir Ω." } : { main: "OL" };
  }
  return { main: formatOhms(reading.value) };
}

export function Toolbar({
  mode,
  onMode,
  probes,
  armed,
  onArm,
  onRetire,
  reading,
  readout,
}: {
  mode: Mode;
  onMode: (mode: Mode) => void;
  probes: Record<Color, string | null>;
  armed: Color | null;
  onArm: (color: Color) => void;
  onRetire: () => void;
  reading: Reading | null;
  readout: string;
}) {
  const shown = displayFor(reading, mode);
  return (
    <section aria-label="Multímetro" className="flex flex-col justify-center gap-1 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 md:h-[104px]">
      <div className="flex flex-wrap items-center gap-2">
        <output aria-live="polite" className="inline-flex h-12 min-w-36 items-center justify-end rounded-lg bg-emerald-950 px-3 font-mono text-2xl font-bold tabular-nums text-emerald-300">
          {shown.main}
        </output>
        <div className="flex gap-1">
          {(["V", "Ω"] as Mode[]).map((m) => (
            <Button key={m} variant="outline" aria-pressed={mode === m} onClick={() => onMode(m)} className={`h-10 min-w-12 ${mode === m ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white text-slate-900"}`}>
              {m}
            </Button>
          ))}
        </div>
        {(["red", "black"] as Color[]).map((color) => (
          <Button key={color} variant="outline" aria-pressed={armed === color} onClick={() => onArm(color)} className={`h-10 whitespace-nowrap ${armed === color ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white text-slate-900"}`}>
            {color === "red" ? "Punta roja" : "Punta negra"}
          </Button>
        ))}
        <Button variant="outline" onClick={onRetire} className="h-10 whitespace-nowrap bg-white">
          Retirar puntas
        </Button>
      </div>
      <p role="status" aria-live="polite" className="truncate text-sm leading-6 text-slate-800">
        {readout}
      </p>
    </section>
  );
}
