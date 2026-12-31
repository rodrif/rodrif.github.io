"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { parts, type PartId } from "../circuit.ts";
import { FUEL } from "../fi.ts";

const LINE = "#334155";
const FUEL_COLOR = "#f59e0b";
const MAX = 600;
const FILL_MS = 2500;
const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";

function Zone({ part, x, y, w, h, selected, onSelect }: { part: PartId; x: number; y: number; w: number; h: number; selected: boolean; onSelect: (part: PartId) => void }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={10}
      role="button"
      tabIndex={0}
      aria-label={parts[part].name}
      aria-pressed={selected}
      fill={selected ? "#2563eb" : "transparent"}
      fillOpacity={0.12}
      stroke={selected ? "#2563eb" : "transparent"}
      strokeWidth={3}
      className="cursor-pointer outline-none hover:stroke-blue-400 focus-visible:stroke-blue-700"
      onClick={() => onSelect(part)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onSelect(part);
      }}
    />
  );
}

/* Línea de nafta: tanque con la bomba adentro, manguera, manómetro e inyector. */
export function FuelPanel({
  gauge,
  pressure,
  flow,
  pumping,
  injecting,
  reduced,
  selected,
  onGauge,
  onFlow,
  onSelect,
}: {
  gauge: boolean;
  pressure: number;
  /* Último caudal medido, en cm³ en 10 segundos. */
  flow: number | null;
  pumping: boolean;
  injecting: boolean;
  reduced: boolean;
  selected: PartId | null;
  onGauge: () => void;
  /* Devuelve lo juntado, o nada si todavía no se puede medir. */
  onFlow: () => number | null;
  onSelect: (part: PartId) => void;
}) {
  const [filling, setFilling] = useState<number | null>(null);
  useEffect(() => {
    if (filling === null) return;
    const id = window.setTimeout(() => setFilling(null), reduced ? 0 : FILL_MS);
    return () => window.clearTimeout(id);
  }, [filling, reduced]);
  const collected = filling ?? flow ?? 0;
  const level = Math.min(1, collected / 200) * 84;
  const angle = -120 + (240 * Math.min(MAX, gauge ? pressure : 0)) / MAX;
  const moving = pumping && !reduced ? "animate-pulse" : undefined;

  return (
    <section aria-label="Línea de nafta" className="space-y-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="overflow-x-auto">
        <svg viewBox="0 0 900 400" role="group" aria-label="Dibujo de la línea de nafta" className="block h-auto w-full min-w-[640px]">
          <rect width={900} height={400} rx={16} fill="#f8fafc" />
          {/* Tanque y nafta. */}
          <path d="M60 250V130Q60 60 150 60H330Q400 60 410 130L430 250Z" fill="#e2e8f0" stroke={LINE} strokeWidth={3} />
          <path d="M66 246V160H415L426 246Z" fill="#fde68a" />
          <path d="M175 60V44H235V60" fill="#94a3b8" stroke={LINE} strokeWidth={2} />
          <text x={110} y={120} fontSize={17} fontWeight={600} fill="#0f172a">
            Tanque
          </text>
          {/* Bomba con filtro abajo. */}
          <rect x={250} y={140} width={64} height={104} rx={8} fill={pumping ? "#bbf7d0" : "#cbd5e1"} stroke={LINE} strokeWidth={2.5} />
          <path d="M256 214H308M256 222H308M256 230H308" stroke="#64748b" strokeWidth={3} />
          <path d="M232 250H332V266H232Z" fill="#94a3b8" stroke={LINE} strokeWidth={2} />
          <text x={282} y={184} textAnchor="middle" fontSize={16} fontWeight={600} fill="#0f172a">
            Bomba
          </text>
          {/* Manguera. */}
          <path d="M282 266V320Q282 344 306 344H700Q724 344 724 320V262" fill="none" stroke={LINE} strokeWidth={20} />
          <path d="M282 266V320Q282 344 306 344H700Q724 344 724 320V262" fill="none" stroke={pumping ? FUEL_COLOR : "#e2e8f0"} strokeWidth={13} className={moving} />
          <text x={400} y={380} textAnchor="middle" fontSize={16} fontWeight={600} fill="#0f172a">
            Manguera
          </text>
          {/* Manómetro. */}
          {gauge && (
            <>
              <path d="M600 334V238" stroke={LINE} strokeWidth={9} />
              <circle cx={600} cy={176} r={64} fill="#ffffff" stroke={LINE} strokeWidth={5} />
              {Array.from({ length: 13 }, (_, i) => (
                <line key={i} x1={600} y1={118} x2={600} y2={i % 2 ? 125 : 131} stroke="#0f172a" strokeWidth={2.5} transform={`rotate(${-120 + i * 20} 600 176)`} />
              ))}
              {[[0, 562, 214], [300, 600, 146], [600, 640, 214]].map(([v, x, y]) => (
                <text key={v} x={x} y={y} textAnchor="middle" fontSize={14} fontWeight={600} fill="#0f172a">
                  {v}
                </text>
              ))}
              <line x1={600} y1={176} x2={600} y2={132} stroke="#dc2626" strokeWidth={5} strokeLinecap="round" transform={`rotate(${angle} 600 176)`} />
              <circle cx={600} cy={176} r={7} fill={LINE} />
              <text x={600} y={204} textAnchor="middle" fontSize={14} fontWeight={600} fill="#0f172a">
                kPa
              </text>
            </>
          )}
          {/* Inyector y conducto de admisión. */}
          <path d="M668 118H850V166H668Z" fill="#dbeafe" stroke={LINE} strokeWidth={2.5} />
          <text x={786} y={108} textAnchor="middle" fontSize={16} fontWeight={600} fill="#0f172a">
            Admisión
          </text>
          <rect x={712} y={196} width={24} height={66} rx={4} fill="#475569" stroke={LINE} strokeWidth={2} />
          <rect x={718} y={166} width={12} height={32} fill="#cbd5e1" stroke={LINE} strokeWidth={2} />
          {injecting && <path d="M720 160L704 132M724 160V128M728 160L744 132" stroke={FUEL_COLOR} strokeWidth={5} strokeLinecap="round" className={moving} />}
          <text x={750} y={236} fontSize={16} fontWeight={600} fill="#0f172a">
            Inyector
          </text>
          {/* Probeta del caudal: se llena a la salida de la bomba. */}
          {(filling !== null || flow !== null) && (
            <>
              <rect x={456} y={226} width={52} height={90} rx={4} fill="#ffffff" stroke={LINE} strokeWidth={2.5} />
              <g transform={`translate(0 ${312 - level})`}>
                <rect x={459} y={0} width={46} height={level} fill={FUEL_COLOR} />
              </g>
              {[60, 120, 180].map((v) => (
                <g key={v}>
                  <line x1={490} y1={312 - (v / 200) * 84} x2={508} y2={312 - (v / 200) * 84} stroke="#0f172a" strokeWidth={2} />
                  <text x={516} y={317 - (v / 200) * 84} fontSize={13} fontWeight={600} fill="#0f172a">
                    {v}
                  </text>
                </g>
              ))}
              <text x={482} y={218} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0f172a">
                cm³
              </text>
            </>
          )}
          <Zone part="fiBomba" x={226} y={134} w={112} h={138} selected={selected === "fiBomba"} onSelect={onSelect} />
          <Zone part="fiManguera" x={300} y={326} w={250} h={62} selected={selected === "fiManguera"} onSelect={onSelect} />
          <Zone part="fiInyector" x={700} y={168} w={120} h={98} selected={selected === "fiInyector"} onSelect={onSelect} />
        </svg>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-base font-semibold">Presión</h3>
          <Button variant="outline" aria-pressed={gauge} onClick={onGauge} className={`h-10 ${gauge ? on : "bg-white"}`}>
            {gauge ? "Sacar el manómetro" : "Conectar el manómetro"}
          </Button>
          {gauge && (
            <p role="status" className="text-sm font-semibold tabular-nums">
              Presión: {pressure} kPa
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-700">Manual: {FUEL.pressure} kPa en ralentí. Se conecta después de la manguera, con la llave cortada y la línea sin presión.</p>
        </div>
        <div className="space-y-2">
          <h3 className="text-base font-semibold">Caudal</h3>
          <Button
            variant="outline"
            disabled={filling !== null}
            onClick={() => {
              const got = onFlow();
              if (got !== null) setFilling(got);
            }}
            className="h-10 bg-white"
          >
            Medir el caudal en 10 segundos
          </Button>
          {(flow !== null || filling !== null) && (
            <p role="status" className="text-sm font-semibold tabular-nums">
              {filling !== null ? "Juntando nafta…" : `Caudal: ${flow} cm³ en 10 segundos`}
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-700">Manual: {FUEL.flow} cm³ como mínimo, a la salida de la bomba. Se hace con la caja de pines, poniendo el pin 8 a masa.</p>
        </div>
      </div>
    </section>
  );
}
