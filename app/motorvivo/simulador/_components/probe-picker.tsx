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
