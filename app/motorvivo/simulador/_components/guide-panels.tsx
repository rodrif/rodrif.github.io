"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HINT_PRICES } from "../costs.ts";
import type { Practice } from "../practice-store.ts";

const HINT_LABELS = ["Pedir una pista", "Qué medir", "Qué significa"];

export function HintPanel({ level, history, disabled, again = false, onAsk }: { level: number; history: string[]; disabled: boolean; /* Tras la última pista se puede empezar otra ronda. */ again?: boolean; onAsk: () => void }) {
  const last = history[history.length - 1];
  return (
    <section aria-labelledby="pistas" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 id="pistas" className="text-lg font-semibold">
        Pistas
      </h3>
      {history.length > 1 && (
        <details className="text-sm text-slate-700">
          <summary className="cursor-pointer">Pistas anteriores ({history.length - 1})</summary>
          <ul className="mt-2 space-y-1">
            {history.slice(0, -1).map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
        </details>
      )}
      {last && <p className="text-base leading-relaxed text-slate-900">{last}</p>}
      {(level < 2 || again) && (
        <Button variant="outline" disabled={disabled} onClick={onAsk} className="h-10">
          {level < 0 || level >= 2 ? `Pedir una pista (${HINT_PRICES[0]} créditos)` : `${HINT_LABELS[level + 1]} (${HINT_PRICES[level + 1]} créditos)`}
        </Button>
      )}
      <p className="text-xs leading-5 text-slate-600">Se calculan con lo que ya mediste.</p>
    </section>
  );
}

export type Report = { total: number; lines: string[]; path: string[]; cost: number; lesson?: { href: string; title: string } };
export const placesText = (n: number) => (n === 1 ? "un solo lugar posible" : `${n} lugares posibles`);

const reportText = (r: Report) =>
  [`Al recibirla había ${placesText(r.total)}.`, ...r.lines, "Un camino corto:", ...r.path, `Costo aproximado: ${r.cost} créditos`, ...(r.lesson ? [`Para repasar: ${r.lesson.title}`] : [])].join("\n");

export function ReportPanel({ report }: { report: Report }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportText(report));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <section aria-labelledby="recorrido" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 id="recorrido" className="text-lg font-semibold">
        Tu recorrido
      </h2>
      <p className="text-base font-semibold text-slate-900">Al recibirla había {placesText(report.total)}.</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-800">
        {report.lines.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ol>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-slate-900">Un camino corto</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-800">
          {report.path.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ol>
      </div>
      <p className="text-sm font-semibold text-slate-900">Costo aproximado: {report.cost} créditos</p>
      <div className="flex flex-wrap items-center gap-3">
        {report.lesson && (
          <Link href={report.lesson.href} className="text-sm font-semibold underline">
            Para repasar: {report.lesson.title}
          </Link>
        )}
        <Button variant="outline" onClick={copy} className="h-9">
          Copiar informe
        </Button>
        {copied && <span className="text-sm text-slate-700">Copiado.</span>}
      </div>
    </section>
  );
}

export const PracticeNumbers = ({ practice, noun = "Motos entregadas" }: { practice: Practice; noun?: string }) => (
  <p className="text-sm font-semibold text-slate-700">
    {noun}: {practice.solved} · Promedio: {practice.solved ? Math.round(practice.credits / practice.solved) : 0} créditos · Cambios sin necesidad: {practice.unnecessary}
  </p>
);
