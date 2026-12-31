"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fiParts, fiPinUse } from "../fi-circuit.ts";
import type { Color } from "./board.tsx";
import { ProbePicker } from "./probe-picker.tsx";

const ROWS = [0, 11, 22].map((from) => Array.from({ length: 11 }, (_, i) => String(from + i + 1)));

/* Caja de pines: los 33 terminales de la central, para medir sin pinchar cables. */
export function PinBox({ connected, onConnect, probes, active, onPick, onPin }: { connected: boolean; onConnect: () => void; probes: Record<Color, string | null>; active: Color; onPick: (color: Color) => void; onPin: (point: string) => void }) {
  const [over, setOver] = useState<string | null>(null);
  const ring = (point: string) => (probes.red === point ? "border-red-600 bg-red-600 text-white" : probes.black === point ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900 enabled:hover:bg-slate-100");
  const describe = (pin: string) => `Pin ${pin}: ${fiPinUse[pin]}`;

  return (
    <section aria-labelledby="caja" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="caja" className="text-base font-semibold">
          Caja de pines
        </h2>
        <Button variant="outline" aria-pressed={connected} onClick={onConnect} className={`h-10 ${connected ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white"}`}>
          {connected ? "Desconectar la caja" : "Conectar la caja"}
        </Button>
      </div>
      {connected ? (
        <>
          <ProbePicker active={active} onPick={onPick} />
          <div role="group" aria-label="Pines de la central" className="space-y-1">
            {ROWS.map((row) => (
              <div key={row[0]} className="grid grid-cols-11 gap-1">
                {row.map((pin) => {
                  const point = `fiCentral.${pin}~`;
                  return (
                    <button
                      key={pin}
                      type="button"
                      disabled={!fiPinUse[pin]}
                      aria-label={fiPinUse[pin] ? describe(pin) : `Pin ${pin}: sin uso`}
                      aria-pressed={probes.red === point || probes.black === point}
                      onClick={() => onPin(point)}
                      onMouseEnter={() => setOver(pin)}
                      onMouseLeave={() => setOver(null)}
                      onFocus={() => setOver(pin)}
                      onBlur={() => setOver(null)}
                      className={`h-9 min-w-0 rounded border text-xs font-semibold tabular-nums disabled:opacity-35 sm:text-sm ${ring(point)}`}
                    >
                      {pin}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" aria-pressed={probes.red === "masa" || probes.black === "masa"} onClick={() => onPin("masa")} className={`h-9 rounded border px-4 text-sm font-semibold ${ring("masa")}`}>
              Masa
            </button>
            <p className="min-w-0 flex-1 text-sm text-slate-800">{over && fiPinUse[over] ? `${describe(over)} (${fiParts.fiCentral.pins[over]})` : "Tocá un pin para poner la punta elegida."}</p>
          </div>
        </>
      ) : (
        <p className="text-sm leading-relaxed text-slate-700">Se intercala entre la central y el cableado. Se conecta con la llave cortada y deja medir cada pin por su número.</p>
      )}
    </section>
  );
}
