"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { levels, quiz, steps, theory, workshopCase } from "../content-cambio";
import { LessonShell } from "./lesson-shell";

const SHUFFLED = [4, 0, 6, 2, 7, 1, 5, 3].map((i) => steps[i]);

function SightGlass({ level }: { level: string }) {
  const fill = level === "bajo" ? 30 : level === "alto" ? 6 : 18;
  const surfaceY = 40 + fill * 1.7;
  return (
    <svg viewBox="0 0 220 200" role="img" aria-label={`Visor de nivel: ${levels.find((l) => l.id === level)?.label}.`} className="mx-auto block h-auto w-full max-w-[220px]">
      <rect x={70} y={20} width={80} height={160} rx={10} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
      <rect x={76} y={surfaceY} width={68} height={160 - (surfaceY - 20) - 6} rx={6} fill="#f59e0b" opacity={0.85} />
      <line x1={58} y1={40} x2={70} y2={40} stroke="#0f172a" strokeWidth={2} />
      <line x1={58} y1={120} x2={70} y2={120} stroke="#0f172a" strokeWidth={2} />
      <text x={52} y={44} textAnchor="end" fontSize={11} fill="#0f172a" fontWeight={700}>Máx</text>
      <text x={52} y={124} textAnchor="end" fontSize={11} fill="#0f172a" fontWeight={700}>Mín</text>
    </svg>
  );
}

function NivelBlock() {
  const [level, setLevel] = useState("medio");
  const current = levels.find((l) => l.id === level) ?? levels[1];
  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className="min-w-0 space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold">Visor de nivel</h3>
        <SightGlass level={level} />
        <div className="grid gap-2">
          {levels.map((l) => (
            <Button key={l.id} variant={level === l.id ? "default" : "outline"} aria-pressed={level === l.id} onClick={() => setLevel(l.id)} className="h-auto min-h-10 whitespace-normal py-2 text-left">
              {l.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="min-w-0 space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <p className="text-lg font-semibold">{current.label}</p>
        <p className="text-base leading-relaxed">{current.advice}</p>
      </div>
    </div>
  );
}

function OrdenBlock() {
  const [done, setDone] = useState<number[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const expected = done.length < steps.length ? steps[done.length] : null;
  const finished = done.length === steps.length;

  const pick = (index: number) => {
    const item = SHUFFLED[index];
    if (!expected) return;
    if (item.id === expected.id) {
      setDone([...done, steps.indexOf(item)]);
      setWrong(null);
    } else {
      setWrong(expected.hint);
    }
  };
  const restart = () => {
    setDone([]);
    setWrong(null);
  };
  const remaining = SHUFFLED.map((item, i) => ({ item, i })).filter(({ item }) => !done.includes(steps.indexOf(item)));

  return (
    <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-lg font-semibold">Ordená el cambio de aceite</h3>
      <p className="text-sm text-slate-600">Tocá el próximo paso en orden. Si te equivocás, aparece una pista.</p>
      {!finished && (
        <div className="grid gap-2">
          {remaining.map(({ item, i }) => (
            <Button key={item.id} variant="outline" onClick={() => pick(i)} className="h-auto min-h-10 whitespace-normal py-2 text-left">
              {item.text}
            </Button>
          ))}
        </div>
      )}
      <div role="status" aria-live="polite" className="min-h-6 text-sm">
        {wrong && !finished && <p className="rounded-lg bg-rose-50 p-3 text-rose-900 ring-1 ring-rose-200">Pista: {wrong}</p>}
        {finished && <p className="rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-900 ring-1 ring-emerald-200">Cambio completo, en orden.</p>}
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        {done.map((idx) => (
          <li key={steps[idx].id}>{steps[idx].text}</li>
        ))}
      </ol>
      <Button variant="outline" onClick={restart}>
        Reiniciar
      </Button>
    </div>
  );
}

function CambioLab() {
  return (
    <div className="space-y-6">
      <NivelBlock />
      <OrdenBlock />
    </div>
  );
}

export function CambioLesson() {
  return (
    <LessonShell
      lessonSlug="cambio"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Practicar"
      visual={() => <CambioLab />}
    />
  );
}
