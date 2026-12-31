"use client";

import type { Color } from "./board.tsx";

/* Punta que se mueve con el próximo toque. La primera vez se ponen las dos seguidas; después queda la elegida, así una puede quedarse fija. */
export const nextProbe = (moved: Color, before: Record<Color, string | null>): Color => {
  const other = moved === "red" ? "black" : "red";
  if (!before[other]) return other;
  return before[moved] ? moved : "red";
};

export function ProbePicker({ active, onPick }: { active: Color; onPick: (color: Color) => void }) {
  return (
    <div role="group" aria-label="Punta que movés" className="flex flex-wrap items-center gap-2 text-sm">
      <span>Movés la punta:</span>
      {(["red", "black"] as Color[]).map((color) => (
        <button
          key={color}
          type="button"
          aria-pressed={active === color}
          onClick={() => onPick(color)}
          className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-3 font-semibold ${active !== color ? "border-slate-300 bg-white text-slate-900 hover:bg-slate-50" : color === "red" ? "border-red-600 bg-red-600 text-white" : "border-slate-900 bg-slate-900 text-white"}`}
        >
          <span aria-hidden className={`size-3 rounded-full ring-1 ring-white ${color === "red" ? "bg-red-600" : "bg-slate-900"}`} />
          {color === "red" ? "Roja" : "Negra"}
        </button>
      ))}
    </div>
  );
}

export type PinButton = { point: string; name: string; detail: string };
/* Pines de una pieza como botones, con la punta que se mueve arriba. `sides`: uno, o dos si el conector está suelto. */
export function PinPad({ title, sides, probes, active, action, onPick, onPin }: { title: string; sides: { label?: string; pins: PinButton[] }[]; probes: Record<Color, string | null>; active: Color; action?: React.ReactNode; onPick: (color: Color) => void; onPin: (point: string) => void }) {
  const tone = (point: string) => (probes.red === point ? "border-red-600 bg-red-600 text-white" : probes.black === point ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-slate-50");
  const button = (p: PinButton, side?: string) => (
    <button key={p.point} type="button" aria-pressed={probes.red === p.point || probes.black === p.point} aria-label={`Medir en ${p.name}, ${p.detail}${side ? `, ${side.toLowerCase()}` : ""}`} onClick={() => onPin(p.point)} className={`min-h-11 rounded-md border px-3 py-1 text-left text-sm leading-tight ${tone(p.point)}`}>
      <span className="font-semibold">{p.name}</span>
      <span className="block text-xs">{p.detail}</span>
    </button>
  );
  return (
    <section aria-labelledby="pines-pieza" className="space-y-3 rounded-lg bg-slate-100 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pines-pieza" className="text-base font-semibold">
          Pines: {title}
        </h2>
        {action}
      </div>
      <ProbePicker active={active} onPick={onPick} />
      {sides.map((side, i) => (
        <div key={side.label ?? i} className="space-y-2">
          {side.label && <h3 className="text-sm font-semibold">{side.label}</h3>}
          <div className="flex flex-wrap gap-2">
            {side.pins.map((p) => button(p, side.label))}
            {i === 0 && button({ point: "masa", name: "Masa", detail: "Chapa del auto" })}
          </div>
        </div>
      ))}
    </section>
  );
}
