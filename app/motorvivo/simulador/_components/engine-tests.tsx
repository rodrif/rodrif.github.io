"use client";

import { Button } from "@/components/ui/button";
import { CYLS, type AuPartId, type Cyl } from "../au-circuit.ts";
import { FUEL, type AuState, type Pair, type Swap } from "../au.ts";

const SWAPS: { id: Swap; label: string; note: string }[] = [
  { id: "bobina", label: "Bobinas", note: "5 minutos" },
  { id: "bujia", label: "Bujías", note: "10 minutos" },
  { id: "inyector", label: "Inyectores", note: "30 minutos" },
];
const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";

/* Pruebas que no son del tester: cruzar piezas, compresión, presión de nafta y humo. */
export function EngineTests({
  car,
  missing,
  results,
  gauge,
  pressure,
  smoke,
  onSwap,
  onCompression,
  onGauge,
  onSmoke,
  onReplace,
}: {
  car: AuState;
  /* Cilindros que fallan ahora. */
  missing: Cyl[];
  results: Partial<Record<Cyl, number>>;
  gauge: boolean;
  pressure: number;
  smoke: string | null;
  onSwap: (what: Swap, pair: Pair) => void;
  onCompression: (cyl: Cyl) => void;
  onGauge: () => void;
  onSmoke: () => void;
  onReplace: (part: AuPartId) => void;
}) {
  return (
    <section aria-label="Pruebas del motor" className="space-y-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="space-y-3">
        <h2 className="text-base font-semibold">Los cuatro cilindros</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CYLS.map((n) => {
            const bad = car.running && missing.includes(n);
            return (
              <li key={n} className={`space-y-1 rounded-lg p-3 text-sm ring-1 ${bad ? "bg-rose-50 ring-rose-300" : "bg-slate-50 ring-slate-200"}`}>
                <p className="font-semibold">Cilindro {n}</p>
                <p>{!car.running ? "Motor apagado" : bad ? "Falla" : "Explota bien"}</p>
                <p className="tabular-nums">Compresión: {results[n] ? `${results[n]} kPa` : "sin medir"}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="space-y-3">
        <h2 className="text-base font-semibold">Cruzar piezas con el cilindro de al lado</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-700">Si la falla se muda al otro cilindro, la culpable es la pieza que cruzaste. Se hace con el motor apagado, empezando por lo más fácil.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {SWAPS.map((s) => (
            <div key={s.id} className="space-y-2 rounded-lg p-3 ring-1 ring-slate-200">
              <p className="text-sm font-semibold">
                {s.label} <span className="font-normal text-slate-600">({s.note})</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {(["12", "34"] as Pair[]).map((pair) => {
                  const crossed = car.swaps.includes(`${s.id}:${pair}`);
                  return (
                    <Button key={pair} variant="outline" aria-pressed={crossed} aria-label={`${s.label}: cruzar ${pair[0]} y ${pair[1]}`} onClick={() => onSwap(s.id, pair)} className={`h-10 ${crossed ? on : "bg-white"}`}>
                      {pair[0]} y {pair[1]}
                      {crossed && (s.id === "inyector" ? ": cruzados" : ": cruzadas")}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <h2 className="text-base font-semibold">Compresión</h2>
          <div className="flex flex-wrap gap-2">
            {CYLS.map((n) => (
              <Button key={n} variant="outline" aria-label={`Medir la compresión del cilindro ${n}`} onClick={() => onCompression(n)} className="h-10 bg-white">
                Cil. {n}
              </Button>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-slate-700">Manual: 980 kPa como mínimo.</p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-semibold">Presión de nafta</h2>
          <Button variant="outline" aria-pressed={gauge} onClick={onGauge} className={`h-10 ${gauge ? on : "bg-white"}`}>
            {gauge ? "Sacar el manómetro" : "Conectar el manómetro"}
          </Button>
          {gauge && (
            <p role="status" className="text-sm font-semibold tabular-nums">
              Presión: {pressure} kPa
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-700">
            Manual: {FUEL.min} a {FUEL.max} kPa. Se conecta con la llave cortada.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-semibold">Entradas de aire</h2>
          <Button variant="outline" onClick={onSmoke} className="h-10 bg-white">
            Probar con humo
          </Button>
          {smoke && (
            <p role="status" className="text-sm font-semibold">
              {smoke}
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-700">Se llena la admisión de humo: si hay una rajadura, sale por ahí.</p>
        </div>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold">Cambiar piezas que no están en los tableros</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {([...CYLS.map((n) => [`auBujia${n}`, `Bujía ${n}`]), ...CYLS.map((n) => [`auValvulas${n}`, `Reparar válvulas, cilindro ${n}`]), ["auVacio", "Manguera de vacío"], ["auBomba", "Bomba de nafta"], ["auRegulador", "Regulador de presión"]] as [AuPartId, string][]).map(([id, label]) => (
            <Button key={id} variant="outline" onClick={() => onReplace(id)} className="h-10 bg-white">
              {label}
            </Button>
          ))}
        </div>
      </details>
    </section>
  );
}
