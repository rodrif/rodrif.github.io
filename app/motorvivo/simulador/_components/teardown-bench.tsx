"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { BikeState } from "../bike.ts";
import { parts, type PartId } from "../circuit.ts";
import { canClose, canOpen, CHECK_IDS, checkOf, checkText, GAUGES, PIECES, specText, STEP_IDS, STEPS, wrongGauge, type CheckId, type Gauge, type OpenStep, type Piece } from "../teardown.ts";
import { PieceDrawing } from "./piece-drawings.tsx";

export type PieceReading = { check: CheckId; gauge: Gauge; text: string; warning: string | null };

const JOBS: Record<Piece, PartId[]> = {
  levas: ["levas"],
  tensor: ["tensor"],
  culata: ["culata", "camara"],
  junta: ["juntaCulata"],
  "valvula-adm": ["valvulaAdm"],
  "valvula-esc": ["valvulaEsc"],
  guias: ["guias", "retenes"],
  cilindro: ["cilindro"],
  piston: ["piston"],
  segmentos: ["segmentos"],
};
const PIECE_IDS = Object.keys(PIECES) as Piece[];
const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
const off = "bg-white text-slate-900";
const card = "space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200";

/* Toma la medida y la redacta, sin decir si la pieza sirve. */
export function takeReading(bike: BikeState, check: CheckId, gauge: Gauge): PieceReading {
  const warning = wrongGauge(check, gauge);
  const { name } = checkOf(check);
  return { check, gauge, warning, text: warning ? `${name}, con ${GAUGES[gauge].name.toLowerCase()}: no sirve` : `${name}: ${checkText(bike.fault, check, bike.oversize)}` };
}

export function StepList({ open, blocked, onOpen, onClose }: { open: OpenStep[]; blocked: boolean; onOpen: (step: OpenStep) => void; onClose: (step: OpenStep) => void }) {
  return (
    <section aria-labelledby="desarme" className={card}>
      <h3 id="desarme" className="text-base font-semibold">
        Desarmar y armar
      </h3>
      <p className="text-sm leading-relaxed text-slate-700">Cada pieza se saca cuando ya salió la de arriba, y se arma al revés.</p>
      <ol className="space-y-2">
        {STEP_IDS.map((id) => {
          const out = open.includes(id);
          const ready = out ? canClose(open, id) : canOpen(open, id);
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-2 pl-3 text-sm">
              <span>
                <strong className="font-semibold">{STEPS[id].name}</strong>
                <span className="block text-slate-600">{out ? "En la mesa" : "En el motor"}</span>
              </span>
              <Button variant="outline" disabled={blocked || !ready} aria-label={`${out ? "Poner" : "Sacar"}: ${STEPS[id].name}`} onClick={() => (out ? onClose(id) : onOpen(id))} className="h-10 bg-white">
                {out ? "Poner" : "Sacar"}
              </Button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function PieceBench({
  bike,
  results,
  onCheck,
  onJob,
  feedback,
}: {
  bike: BikeState;
  results: Partial<Record<CheckId, PieceReading>>;
  onCheck: (reading: PieceReading) => void;
  onJob: (part: PartId) => void;
  feedback: string | null;
}) {
  const [chosen, setChosen] = useState<Piece | null>(null);
  const [check, setCheck] = useState<CheckId | null>(null);
  const [gauge, setGauge] = useState<Gauge>("vista");
  const available = PIECE_IDS.filter((p) => bike.open.includes(PIECES[p].step));
  const piece = chosen && available.includes(chosen) ? chosen : (available[0] ?? null);
  if (!piece) {
    return (
      <section aria-labelledby="mesa" className={card}>
        <h3 id="mesa" className="text-base font-semibold">
          Mesa de trabajo
        </h3>
        <p className="text-sm leading-relaxed text-slate-700">Todavía no hay piezas para medir. Abrí el motor hasta donde necesites: cada paso suma tiempo y juntas nuevas.</p>
      </section>
    );
  }
  const checks = CHECK_IDS.filter((id) => checkOf(id).piece === piece);
  const active = check && checks.includes(check) ? check : checks[0];
  const seen = Object.fromEntries(Object.values(results).filter((r) => !r.warning).map((r) => [r.check, r.text])) as Partial<Record<CheckId, string>>;
  const spec = specText(active, bike.oversize);
  const latest = results[active];

  return (
    <section aria-labelledby="mesa" className={card}>
      <h3 id="mesa" className="text-base font-semibold">
        Mesa de trabajo
      </h3>
      <div role="group" aria-label="Piezas en la mesa" className="flex flex-wrap gap-2">
        {available.map((p) => (
          <Button key={p} variant="outline" aria-pressed={p === piece} onClick={() => setChosen(p)} className={`h-10 ${p === piece ? on : off}`}>
            {PIECES[p].name}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <PieceDrawing piece={piece} name={PIECES[piece].name} active={active} seen={seen} />
        <div className="min-w-0 space-y-4">
          <div role="group" aria-label="Qué revisar" className="space-y-2">
            <p className="text-sm font-semibold">1. Qué revisar</p>
            {checks.map((id) => (
              <Button key={id} variant="outline" aria-pressed={id === active} onClick={() => setCheck(id)} className={`h-auto min-h-10 w-full justify-start whitespace-normal py-2 text-left leading-tight ${id === active ? on : off}`}>
                {checkOf(id).name}
              </Button>
            ))}
          </div>
          <div role="group" aria-label="Con qué" className="space-y-2">
            <p className="text-sm font-semibold">2. Con qué</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(GAUGES) as Gauge[]).map((g) => (
                <Button key={g} variant="outline" aria-pressed={g === gauge} onClick={() => setGauge(g)} className={`h-10 ${g === gauge ? on : off}`}>
                  {GAUGES[g].name}
                </Button>
              ))}
            </div>
            <p className="text-sm text-slate-700">{GAUGES[gauge].note}</p>
          </div>
          <Button onClick={() => onCheck(takeReading(bike, active, gauge))} className="h-10 w-full">
            {gauge === "vista" ? "Mirar la pieza" : "Medir la pieza"}
          </Button>
          {latest && (
            <div role="status" className="space-y-1 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed">
              <p className="font-semibold tabular-nums">{latest.text}.</p>
              {latest.warning && <p className="text-amber-900">{latest.warning}</p>}
            </div>
          )}
          {spec && <p className="text-sm leading-relaxed text-slate-700">Manual. {spec}.</p>}
        </div>
      </div>
      <div className="space-y-2 border-t border-slate-200 pt-3">
        <p className="text-sm font-semibold">Si la pieza no sirve</p>
        <div className="flex flex-wrap gap-2">
          {JOBS[piece].map((part) => (
            <Button key={part} variant="outline" onClick={() => onJob(part)} className="h-auto min-h-10 whitespace-normal bg-white py-2">
              {parts[part].action}
            </Button>
          ))}
        </div>
        {feedback && (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
            {feedback}
          </p>
        )}
      </div>
    </section>
  );
}
