import { Button } from "@/components/ui/button";
import type { Glow, Mode, Reading } from "../bike.ts";

export type Tool = Mode | "Lámpara" | "Pico" | "Osc.";

const LAMP_TEXT: Record<Glow, string> = { encendida: "Encendida", débil: "Débil", apagada: "Apagada" };
export const LAMP_HELP = "La lámpara consume corriente: si no prende donde el tester marca tensión, hay un mal contacto.";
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
  if (mode === "V" || mode === "V~") return { main: formatVolts(Math.abs(reading.value ?? 0) < 0.005 ? 0 : (reading.value ?? 0)) };
  if (reading.value === null) {
    return reading.reason === "tension" ? { main: "Hay tensión", hint: "Cortá la llave o desconectá antes de medir Ω." } : { main: "OL" };
  }
  return { main: formatOhms(reading.value) };
}

export function Toolbar({
  mode,
  onMode,
  armed,
  onArm,
  onRetire,
  reading,
  lamp,
  readout,
  probesSet,
  peak,
  tools = ["V", "V~", "Ω", "Lámpara", "Pico", "Osc."],
}: {
  mode: Tool;
  onMode: (mode: Tool) => void;
  armed: Color | null;
  onArm: (color: Color) => void;
  onRetire: () => void;
  reading: Reading | null;
  lamp: Glow | null;
  readout: string;
  probesSet: boolean;
  peak: string | null;
  tools?: Tool[];
}) {
  const lampMode = mode === "Lámpara";
  const peakMode = mode === "Pico" || mode === "Osc.";
  const shown = lampMode ? { main: lamp ? LAMP_TEXT[lamp] : "----" } : peakMode ? { main: peak ?? "----" } : displayFor(reading, mode);
  const probeNames: Record<Color, string> = lampMode ? { red: "Punta", black: "Pinza" } : { red: "Punta roja", black: "Punta negra" };
  return (
    <section aria-label="Multímetro" className="flex flex-col justify-center gap-1 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 md:h-[104px]">
      <div className="flex flex-wrap items-center gap-2">
        {lampMode && (
          <svg viewBox="0 0 40 40" aria-hidden className="h-12 w-10 shrink-0">
            <rect x={16} y={26} width={8} height={12} rx={3} fill="#475569" />
            <rect x={18} y={16} width={4} height={12} fill="#cbd5e1" />
            <circle cx={20} cy={11} r={9} fill={lamp === "encendida" ? "#facc15" : lamp === "débil" ? "#fde68a" : "#334155"} opacity={lamp === "débil" ? 0.5 : 1} stroke="#e2e8f0" strokeWidth={1.5} />
            {lamp === "encendida" && <circle cx={20} cy={11} r={15} fill="#facc15" opacity={0.25} />}
          </svg>
        )}
        <output aria-live="polite" className="inline-flex h-12 min-w-36 items-center justify-end rounded-lg bg-emerald-950 px-3 font-mono text-2xl font-bold tabular-nums text-emerald-300">
          {shown.main}
        </output>
        <div className="flex flex-wrap gap-1">
          {tools.map((m) => (
            <Button key={m} variant="outline" aria-pressed={mode === m} onClick={() => onMode(m)} className={`h-10 min-w-12 ${mode === m ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white text-slate-900"}`}>
              {m}
            </Button>
          ))}
        </div>
        {(["red", "black"] as Color[]).map((color) => (
          <Button key={color} variant="outline" aria-pressed={armed === color} onClick={() => onArm(color)} className={`h-10 whitespace-nowrap ${armed === color ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white text-slate-900"}`}>
            {probeNames[color]}
          </Button>
        ))}
        <Button variant="outline" onClick={onRetire} className="h-10 whitespace-nowrap bg-white">
          Retirar puntas
        </Button>
      </div>
      <p role="status" aria-live="polite" className="truncate text-sm leading-6 text-slate-800">
        {readout}
      </p>
      {lampMode && !probesSet && <p className="text-xs leading-5 text-slate-600">{LAMP_HELP}</p>}
    </section>
  );
}
