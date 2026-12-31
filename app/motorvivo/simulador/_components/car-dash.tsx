"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CarSigns, Lamp } from "../car.ts";

const LAMPS: { id: Lamp; name: string; short: string }[] = [
  { id: "motor", name: "motor", short: "MOTOR" },
  { id: "abs", name: "ABS", short: "ABS" },
  { id: "eps", name: "dirección", short: "EPS" },
  { id: "srs", name: "airbag", short: "SRS" },
];
/* Con la red al límite las luces van y vienen. */
const FLICKER_MS = 1300;

const Gauge = ({ x, label, turn }: { x: number; label: string; turn: number }) => (
  <g>
    <circle cx={x} cy={84} r={62} fill="#0f172a" stroke="#475569" strokeWidth={4} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1={x} y1={30} x2={x} y2={40} stroke="#cbd5e1" strokeWidth={3} transform={`rotate(${-120 + i * 30} ${x} 84)`} />
    ))}
    <line x1={x} y1={84} x2={x} y2={38} stroke="#f97316" strokeWidth={5} strokeLinecap="round" transform={`rotate(${turn} ${x} 84)`} />
    <circle cx={x} cy={84} r={8} fill="#cbd5e1" />
    <text x={x} y={126} textAnchor="middle" fontSize={13} fill="#e2e8f0">
      {label}
    </text>
  </g>
);

export function CarDash({ on, running, signs, reduced, selfTest, onSelfTest }: { on: boolean; running: boolean; signs: CarSigns; reduced: boolean; selfTest: string | null; onSelfTest: () => void }) {
  const flickering = on && signs.degraded;
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!flickering || reduced) return;
    const id = window.setInterval(() => setTick((n) => n + 1), FLICKER_MS);
    return () => window.clearInterval(id);
  }, [flickering, reduced]);
  const lit = (lamp: Lamp, i: number) => on && (signs.lamps[lamp] || (flickering && !reduced && tick % 5 === i + 1));
  const names = LAMPS.filter((l) => on && signs.lamps[l.id]).map((l) => l.name);
  const facts: [string, string][] = [
    ["Agujas", signs.engine ? "Funcionan" : "No se mueven"],
    ["Dirección", signs.assist ? "Liviana" : "Dura"],
    ["Control remoto", signs.remote ? "Abre y cierra" : "No responde"],
    ["Aviso de puerta abierta", signs.doorWarning ? "Funciona" : "No avisa"],
    ["Traba automática al andar", signs.autoLock ? "Funciona" : "No traba"],
  ];
  return (
    <section aria-labelledby="tablero-auto" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 id="tablero-auto" className="text-base font-semibold">
        Lo que se nota
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 420 170" role="img" aria-label={!on ? "Tablero apagado" : !signs.dash ? "Tablero sin encender" : names.length ? `Luces prendidas: ${names.join(", ")}` : "Tablero sin luces de aviso"} className="block h-auto w-full rounded-lg bg-slate-800" opacity={on && signs.dash ? 1 : 0.55}>
          <Gauge x={90} label="rpm" turn={running && signs.engine ? -95 : -120} />
          <Gauge x={330} label="km/h" turn={-120} />
          {LAMPS.map((l, i) => (
            <g key={l.id} transform={`translate(${174 + (i % 2) * 38}, ${52 + Math.floor(i / 2) * 40})`}>
              <rect width={34} height={28} rx={6} fill={lit(l.id, i) ? "#f59e0b" : "#1e293b"} stroke={lit(l.id, i) ? "#fde68a" : "#475569"} strokeWidth={2} />
              <text x={17} y={18} textAnchor="middle" fontSize={l.short.length > 3 ? 9 : 12} fontWeight={700} fill={lit(l.id, i) ? "#1c1917" : "#64748b"}>
                {l.short}
              </text>
            </g>
          ))}
        </svg>
        <div className="space-y-2">
          <p role="status" className="text-sm font-semibold text-slate-900">
            {!on ? "Poné la llave en ON." : !signs.dash ? "El tablero no prende." : flickering ? "Cada tanto se prende alguna luz y se apaga sola." : names.length ? `Luces prendidas: ${names.join(", ")}.` : "Sin luces de aviso."}
          </p>
          {on && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              {facts.map(([name, value]) => (
                <div key={name} className="contents">
                  <dt className="text-slate-700">{name}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3">
        <Button variant="outline" disabled={!on} onClick={onSelfTest} className="h-10 bg-white">
          Autodiagnóstico del tablero
        </Button>
        {selfTest !== null && (
          <p role="status" className="text-sm font-semibold">
            {selfTest}
          </p>
        )}
        <p className="basis-full text-sm leading-relaxed text-slate-700">Err 1: falla en la red del motor. Err 2: falla en la de carrocería. Err 12: en las dos.</p>
      </div>
    </section>
  );
}
