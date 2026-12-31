"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { compressionTest, type BikeState } from "../bike.ts";
import type { EngineTest } from "../costs.ts";
import { kPa, resultText } from "../diagnosis.ts";
import { BLADES, COMPRESSION, feel, mechanics, type LeakPath, type Marks, type Valve } from "../mech.ts";

export type EngineReading = { test: EngineTest; text: string; warning?: string; valve?: Valve; blade?: number; value?: number | null; leak?: LeakPath; marks?: Marks };

const NOT_TOP = "El pistón no está arriba en compresión y hay una válvula abierta: esta prueba no sirve así.";
const VALVES: { id: Valve; label: string }[] = [
  { id: "adm", label: "Admisión" },
  { id: "esc", label: "Escape" },
];
const mm = (v: number) => `${v.toLocaleString("es-AR", { minimumFractionDigits: 2 })} mm`;

/* Hace la prueba en el estado actual y redacta el resultado, sin decir si está bien o mal. */
export function runTest(bike: BikeState, test: EngineTest, valve: Valve = "adm", blade = 0.08): EngineReading {
  const mech = mechanics(bike.fault);
  if (test === "C") {
    const value = compressionTest(bike);
    const how = [bike.throttleOpen ? "acelerador a fondo" : "acelerador cerrado", bike.oil && "aceite en el cilindro"].filter(Boolean).join(", ");
    return {
      test,
      value,
      text: `Compresión, ${how}: ${value === null ? "el motor de arranque no lo hace girar" : kPa(value)}`,
      warning: value !== null && !bike.throttleOpen ? "Con el acelerador cerrado entra poco aire y la medida da baja." : undefined,
    };
  }
  const warning = bike.tdc ? undefined : NOT_TOP;
  if (test === "F") {
    if (!bike.tdc) return { test, warning, text: "Fugas con el pistón fuera de lugar: se va casi todo el aire" };
    return { test, leak: mech.leak.path, text: `Fugas: pierde ${mech.leak.percent} %, ${resultText("F", mech.leak.path)}` };
  }
  if (test === "M") {
    if (!bike.tdc) return { test, warning, text: "Marcas con el pistón fuera de lugar: no se pueden comparar" };
    return { test, marks: mech.marks, text: `Distribución: ${resultText("M", mech.marks)}` };
  }
  const name = valve === "adm" ? "admisión" : "escape";
  if (!bike.tdc) return { test, valve, blade, warning, text: `Holgura de ${name} con el pistón fuera de lugar: la medida no vale` };
  return { test, valve, blade, text: `Holgura de ${name}, lámina de ${mm(blade)}: ${feel(bike.fault, valve, blade)}` };
}

function Gauge({ value }: { value: number | null }) {
  const MAX = 2000;
  const angle = -120 + (240 * Math.min(MAX, value ?? 0)) / MAX;
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label={value === null ? "Manómetro en cero" : `Manómetro: ${kPa(value)}`} className="h-32 w-36 shrink-0">
      <circle cx={80} cy={76} r={60} fill="#f8fafc" stroke="#334155" strokeWidth={5} />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i} transform={`rotate(${-120 + i * 24} 80 76)`}>
          <line x1={80} y1={21} x2={80} y2={i % 5 ? 27 : 32} stroke="#0f172a" strokeWidth={2} />
        </g>
      ))}
      <text x={40} y={112} textAnchor="middle" fontSize={11} fill="#0f172a">
        0
      </text>
      <text x={80} y={46} textAnchor="middle" fontSize={11} fill="#0f172a">
        1.000
      </text>
      <text x={117} y={112} textAnchor="middle" fontSize={11} fill="#0f172a">
        2.000
      </text>
      <line x1={80} y1={76} x2={80} y2={34} stroke="#dc2626" strokeWidth={4} strokeLinecap="round" transform={`rotate(${angle} 80 76)`} />
      <circle cx={80} cy={76} r={6} fill="#334155" />
      <text x={80} y={100} textAnchor="middle" fontSize={12} fontWeight={600} fill="#0f172a">
        kPa
      </text>
    </svg>
  );
}

const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
const off = "bg-white text-slate-900";

function Result({ reading }: { reading?: EngineReading }) {
  if (!reading) return null;
  return (
    <div role="status" className="space-y-1 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed">
      <p className="font-semibold text-slate-900">{reading.text}.</p>
      {reading.warning && <p className="text-amber-900">{reading.warning}</p>}
    </div>
  );
}

export function EngineBench({
  bike,
  results,
  onSet,
  onTest,
}: {
  bike: BikeState;
  results: Partial<Record<EngineTest, EngineReading>>;
  onSet: (change: Partial<Pick<BikeState, "throttleOpen" | "oil" | "tdc">>) => void;
  onTest: (reading: EngineReading) => void;
}) {
  const [valve, setValve] = useState<Valve>("adm");
  const [blade, setBlade] = useState(BLADES[2]);
  const blocked = bike.running || bike.start;
  const toggle = (label: string, value: boolean, change: Partial<Pick<BikeState, "throttleOpen" | "oil" | "tdc">>) => (
    <Button variant="outline" aria-pressed={value} disabled={blocked} onClick={() => onSet(change)} className={`h-auto min-h-10 whitespace-normal px-3 py-1 leading-tight ${value ? on : off}`}>
      {label}: {value ? "sí" : "no"}
    </Button>
  );
  const run = (test: EngineTest) => onTest(runTest(bike, test, valve, blade));
  const card = "space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200";

  return (
    <section aria-label="Pruebas de motor" className="space-y-4">
      {blocked && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-950">Apagá el motor para hacer estas pruebas.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={card}>
          <h3 className="text-base font-semibold">Compresión</h3>
          <div className="flex flex-wrap items-center gap-4">
            <Gauge value={results.C?.value ?? null} />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {toggle("Acelerador a fondo", bike.throttleOpen, { throttleOpen: !bike.throttleOpen })}
              {toggle("Aceite en el cilindro", bike.oil, { oil: !bike.oil })}
              <Button disabled={blocked} onClick={() => run("C")} className="h-10">
                Medir compresión
              </Button>
            </div>
          </div>
          <p className="text-sm text-slate-700">Manual: {kPa(COMPRESSION)}, sin la bujía y con el acelerador a fondo.</p>
          <Result reading={results.C} />
        </div>

        <div className={card}>
          <h3 className="text-base font-semibold">Con el pistón arriba</h3>
          <p className="text-sm text-slate-700">Las tres pruebas que siguen necesitan el pistón arriba y las dos válvulas cerradas.</p>
          {toggle("Pistón arriba, en compresión", bike.tdc, { tdc: !bike.tdc })}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={blocked} onClick={() => run("F")} className="h-10 bg-white">
              Medir fugas con aire
            </Button>
            <Button variant="outline" disabled={blocked} onClick={() => run("M")} className="h-10 bg-white">
              Mirar las marcas
            </Button>
          </div>
          <Result reading={results.F} />
          <Result reading={results.M} />
        </div>
      </div>

      <div className={card}>
        <h3 className="text-base font-semibold">Holgura de válvulas</h3>
        <p className="text-sm text-slate-700">Manual, con motor frío: admisión 0,08 mm y escape 0,12 mm. La lámina correcta entra rozando apenas.</p>
        <div role="group" aria-label="Válvula" className="flex gap-2">
          {VALVES.map((v) => (
            <Button key={v.id} variant="outline" aria-pressed={valve === v.id} onClick={() => setValve(v.id)} className={`h-10 ${valve === v.id ? on : off}`}>
              {v.label}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="Lámina del calibre" className="flex flex-wrap gap-2">
          {BLADES.map((b) => (
            <Button key={b} variant="outline" aria-pressed={blade === b} onClick={() => setBlade(b)} className={`h-10 tabular-nums ${blade === b ? on : off}`}>
              {b.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
            </Button>
          ))}
        </div>
        <Button disabled={blocked} onClick={() => run("G")} className="h-10">
          Probar la lámina
        </Button>
        <Result reading={results.G} />
      </div>
    </section>
  );
}
