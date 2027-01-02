"use client";

import dynamic from "next/dynamic";
import { challenges, dataNote, effect, growth, MAX_CLEARANCE, quiz, theory, valves, workshopCase } from "../content-reglaje";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { gaugeFit } from "./reglaje-model.ts";
import { reglajeStore, useReglaje } from "./reglaje-store.ts";
import { ValveGap } from "./valve-gap";

const ReglajeStage = dynamic(() => import("./reglaje-stage.tsx").then((m) => m.ReglajeStage), { ssr: false, loading: () => <ReglajeLoading /> });

function ReglajeLoading() {
  const valve = useReglaje((s) => s.valve);
  const value = useReglaje((s) => s.clearances[s.valve]);
  return <ValveGap value={value} spec={valves.find((v) => v.key === valve)!.spec} label="Primer plano de la holgura." />;
}

const mmFormat = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mm = (centi: number) => `${mmFormat.format(centi / 100)} mm`;

/* Opciones que se excluyen entre sí. */
function Choice<T extends string>({ label, options, value, onPick }: { label: string; options: [T, string][]; value: T; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg bg-slate-200 p-1">
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)} className={`rounded-md px-4 py-1.5 text-sm font-medium focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none ${value === id ? "bg-white shadow-sm" : "text-slate-600"}`}>
          {text}
        </button>
      ))}
    </div>
  );
}

function ReglajeLab() {
  const key = useReglaje((s) => s.valve);
  const clearances = useReglaje((s) => s.clearances);
  const gauge = useReglaje((s) => s.gauge);
  const hot = useReglaje((s) => s.hot);
  const valve = valves.find((v) => v.key === key)!;
  const value = clearances[key];
  const result = effect(value, valve.spec);
  const open = growth[key] - value;
  const reading = hot
    ? open > 0
      ? `Caliente, se alargó ${mm(growth[key])} y ya no le queda lugar: la válvula quedó abierta ${mm(open)}.`
      : `Caliente, se alargó ${mm(growth[key])}. Quedan ${mm(-open)} y la válvula cierra.`
    : gauge
      ? `La galga de ${mm(valve.spec)} ${gaugeFit(value, valve.spec)}.`
      : "Motor frío, en el PMS de compresión. Pasá la galga para comprobar la holgura.";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Choice label="Válvula" options={valves.map((v) => [v.key, v.name])} value={key} onPick={(v) => reglajeStore.set({ valve: v })} />
        <Choice label="Temperatura del motor" options={[["frio", "Motor frío"], ["caliente", "Caliente"]]} value={hot ? "caliente" : "frio"} onPick={(v) => reglajeStore.set({ hot: v === "caliente", gauge: false })} />
      </div>

      <section aria-labelledby="valvula" className="min-w-0 space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="valvula" className="text-xl font-semibold">
          {valve.name}
        </h3>
        <label className="grid gap-2 text-sm">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">Girar el tornillo: holgura en frío</span>
            <span className="text-lg font-semibold tabular-nums">{mm(value)}</span>
          </span>
          <input type="range" min={0} max={MAX_CLEARANCE} step={1} value={value} onChange={(e) => reglajeStore.set({ clearances: { ...clearances, [key]: Number(e.target.value) } })} className="w-full accent-slate-800" />
        </label>
        <p className="text-sm text-slate-600">Referencia del manual: {mm(valve.spec)}.</p>
        <p role="status" className={`rounded-lg p-3 text-sm leading-relaxed font-medium ${hot && open > 0 ? "bg-rose-50 text-rose-900" : "bg-slate-100"}`}>
          {reading}
        </p>
        <div className="space-y-1 rounded-lg bg-slate-50 p-3">
          <p className="font-semibold">{result.name}</p>
          <p className="text-sm leading-relaxed text-slate-700">{result.text}</p>
        </div>
      </section>

      <p className="text-sm leading-relaxed text-slate-600">{dataNote}</p>
      <Challenges challenges={challenges} state={clearances} />
      <div className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 ring-1 ring-amber-200">
        <p className="font-semibold">Simplificación</p>
        <p className="mt-1">La holgura, la galga y el alargamiento se dibujan muy agrandados: en la realidad casi no se ven. Cuánto se alarga cada válvula es un valor de ejemplo. Se pinta de naranja la válvula caliente y de rojo el asiento cuando no cierra. Se quitó la tapa, como en el taller, y no se dibuja la bujía.</p>
      </div>
    </div>
  );
}

export function ReglajeLesson() {
  return (
    <LessonShell
      lessonSlug="reglaje"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Reglar"
      visual={() => <ReglajeLab />}
      stage={<ReglajeStage />}
    />
  );
}
