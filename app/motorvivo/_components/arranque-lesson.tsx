"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { challenges, faults, initialStart, quiz, starting, theory, workshopCase, type StartFault, type StartState } from "../content-arranque";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";

type Part = { x: number; y: number; w: number; h: number; name: string; status: string; on: boolean; warn?: boolean };

function parts(s: StartState): Part[] {
  const r = starting(s);
  const allowed = s.neutral || s.clutch;
  return [
    { x: 8, y: 14, w: 100, h: 54, name: "Botón", status: s.pressed ? "Pulsado" : "Suelto", on: s.pressed },
    { x: 132, y: 14, w: 100, h: 54, name: "Seguridad", status: allowed ? "Permite" : "Bloquea", on: allowed, warn: !allowed },
    { x: 8, y: 96, w: 100, h: 54, name: "Batería", status: s.fault === "bateria" ? "Baja" : "OK", on: s.fault !== "bateria", warn: s.fault === "bateria" },
    { x: 132, y: 96, w: 100, h: 54, name: "Relé", status: s.fault === "rele" ? "Quemado" : r.relay ? "Cerrado" : "Abierto", on: r.relay, warn: s.fault === "rele" },
    { x: 252, y: 96, w: 100, h: 54, name: "Motor de|arranque", status: r.motor ? "Gira" : "Quieto", on: r.motor },
    { x: 252, y: 178, w: 100, h: 54, name: "Rueda libre", status: s.fault === "rueda-libre" ? "Patina" : r.crank ? "Arrastra" : "Libre", on: r.crank, warn: s.fault === "rueda-libre" },
    { x: 132, y: 178, w: 100, h: 54, name: "Cigüeñal", status: r.crank ? "Gira" : "Quieto", on: r.crank },
  ];
}

function ArranqueDrawing({ s }: { s: StartState }) {
  const list = parts(s);
  const r = starting(s);
  const allowed = s.neutral || s.clutch;
  const wire = (on: boolean, x1: number, y1: number, x2: number, y2: number) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? "#16a34a" : "#334155"} strokeWidth={4} strokeDasharray={on ? undefined : "6 4"} />
  );
  return (
    <svg viewBox="0 0 360 244" role="img" aria-label={`Circuito de arranque: ${r.text}`} className="mx-auto block h-auto w-full max-w-[400px]">
      {wire(s.pressed, 108, 41, 132, 41)}
      {wire(s.pressed && allowed, 182, 68, 182, 96)}
      {wire(s.fault !== "bateria", 108, 123, 132, 123)}
      {wire(r.motor, 232, 123, 252, 123)}
      {wire(r.motor, 302, 150, 302, 178)}
      {wire(r.crank, 252, 205, 232, 205)}

      {list.map((p) => (
        <g key={p.name}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={6} fill={p.warn ? "#fecaca" : p.on ? "#dcfce7" : "#f1f5f9"} stroke={p.warn ? "#b91c1c" : p.on ? "#15803d" : "#334155"} strokeWidth={p.on || p.warn ? 3 : 2} />
          {p.name.split("|").map((line, i) => (
            <text key={line} x={p.x + p.w / 2} y={p.y + (p.name.includes("|") ? 17 : 22) + i * 14} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
              {line}
            </text>
          ))}
          <text x={p.x + p.w / 2} y={p.y + (p.name.includes("|") ? 47 : 42)} textAnchor="middle" fontSize={12} fill={p.warn ? "#7f1d1d" : "#0f172a"} fontWeight={700}>
            {p.status}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ArranqueLab() {
  const [state, setState] = useState<StartState>(initialStart);
  const r = starting(state);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <ArranqueDrawing s={state} />
          </div>
          <p role="status" className="rounded-xl bg-white p-4 text-base leading-relaxed shadow-sm ring-1 ring-slate-200">
            {r.text}
          </p>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <Button variant={state.pressed ? "default" : "outline"} aria-pressed={state.pressed} onClick={() => setState({ ...state, pressed: !state.pressed })} className="h-auto min-h-12 w-full py-3">
            Botón de arranque
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant={state.neutral ? "default" : "outline"} aria-pressed={state.neutral} onClick={() => setState({ ...state, neutral: !state.neutral })} className="h-auto min-h-10 py-2">
              Punto muerto
            </Button>
            <Button variant={state.clutch ? "default" : "outline"} aria-pressed={state.clutch} onClick={() => setState({ ...state, clutch: !state.clutch })} className="h-auto min-h-10 py-2">
              Embrague apretado
            </Button>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2">
              {faults.map((f) => (
                <Button key={f.id} variant={state.fault === f.id ? "default" : "outline"} aria-pressed={state.fault === f.id} onClick={() => setState({ ...state, fault: f.id as StartFault })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <Challenges challenges={challenges} state={state} />
    </div>
  );
}

export function ArranqueLesson() {
  return (
    <LessonShell
      lessonSlug="arranque"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Pulsar el arranque"
      visual={() => <ArranqueLab />}
    />
  );
}
