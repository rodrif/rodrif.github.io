"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { blinks, LONG, type FiLight } from "../fi.ts";

const CODES: [number, string][] = [
  [1, "Presión de admisión"],
  [7, "Temperatura del aceite"],
  [8, "Posición del acelerador"],
  [9, "Temperatura del aire"],
  [12, "Inyector"],
  [21, "Oxígeno"],
  [29, "Válvula de ralentí"],
  [54, "Inclinación"],
];
const ERASED = [
  { on: true, ms: 250 },
  { on: false, ms: 250 },
];
const TEXT: Record<FiLight, string> = {
  apagada: "Apagada",
  fija: "Encendida",
  códigos: "Parpadea: contá los largos y los cortos",
  borrada: "Parpadea parejo: memoria borrada",
};

/* Sigue la secuencia y vuelve a empezar. Se monta de nuevo cada vez que cambia lo que muestra la luz. */
function Blinking({ sequence, children }: { sequence: { on: boolean; ms: number }[]; children: (lit: boolean) => React.ReactNode }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = window.setTimeout(() => setStep((n) => (n + 1) % sequence.length), sequence[step].ms);
    return () => window.clearTimeout(id);
  }, [step, sequence]);
  return children(sequence[step].on);
}

function Lamp({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden className="h-14 w-20 shrink-0 rounded-lg bg-slate-900">
      {lit && <ellipse cx={32} cy={24} rx={30} ry={22} fill="#f59e0b" opacity={0.35} />}
      <path d="M20 15H27V11H24V8H38V11H35V15H42L47 20H50V17H54V34H50V31H47L42 37H26L20 31H16V35H12V18H16V21H20Z" fill={lit ? "#fbbf24" : "none"} stroke={lit ? "#fde68a" : "#64748b"} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

/* Un código escrito como parpadeos: raya, largo; punto, corto. */
function Written({ codes }: { codes: number[] }) {
  return (
    <ol aria-label="Parpadeos anotados" className="flex flex-wrap gap-2">
      {codes.map((code) => {
        const sequence = blinks([code]).filter((b) => b.on);
        const long = sequence.filter((b) => b.ms === LONG).length;
        const short = sequence.length - long;
        return (
          <li key={code} className="flex h-8 items-center gap-1.5 rounded-md bg-slate-100 px-3">
            <span className="sr-only">{[long && `${long} ${long === 1 ? "largo" : "largos"}`, short && `${short} ${short === 1 ? "corto" : "cortos"}`].filter(Boolean).join(" y ")}</span>
            {sequence.map((b, i) => (
              <span key={i} aria-hidden className={`h-2.5 rounded-full bg-amber-600 ${b.ms === LONG ? "w-7" : "w-2.5"}`} />
            ))}
          </li>
        );
      })}
    </ol>
  );
}

export function FaultLight({
  light,
  shown,
  bulbCheck,
  reduced,
  jumper,
  erasing,
  onJumper,
}: {
  light: FiLight;
  shown: number[];
  /* Los segundos en que se prende al poner la llave. */
  bulbCheck: boolean;
  reduced: boolean;
  jumper: boolean;
  /* Segundos que quedan para volver a poner el puente y borrar. */
  erasing: number | null;
  onJumper: () => void;
}) {
  const [written, setWritten] = useState(false);
  const key = `${light}|${shown.join()}`;
  const sequence = useMemo(() => {
    const [kind, list] = key.split("|");
    return kind === "códigos" ? blinks(list.split(",").map(Number)) : ERASED;
  }, [key]);
  const moving = !bulbCheck && !reduced && (light === "códigos" || light === "borrada");
  const reading = !bulbCheck && light === "códigos";

  return (
    <section aria-labelledby="luz-falla" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 id="luz-falla" className="text-base font-semibold">
        Luz de falla
      </h2>
      <div className="flex flex-wrap items-center gap-4">
        {moving ? (
          <Blinking key={key} sequence={sequence}>
            {(lit) => <Lamp lit={lit} />}
          </Blinking>
        ) : (
          <Lamp lit={bulbCheck || light !== "apagada"} />
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <p role="status" className="text-sm font-semibold text-slate-900">
            {bulbCheck ? "Encendida: control al poner la llave" : TEXT[light]}
          </p>
          {reading && (written || reduced ? <Written codes={shown} /> : null)}
          {reading && !reduced && (
            <Button variant="outline" aria-pressed={written} onClick={() => setWritten((w) => !w)} className="h-9 bg-white">
              {written ? "Ocultar los parpadeos anotados" : "Ver los parpadeos anotados"}
            </Button>
          )}
        </div>
      </div>
      <p className="text-sm leading-relaxed text-slate-700">Un largo vale 10 y un corto vale 1. El código dice qué circuito mirar, no qué pieza cambiar.</p>
      <details className="text-sm text-slate-800">
        <summary className="cursor-pointer font-semibold">Tabla de códigos</summary>
        <dl className="mt-2 grid max-w-xs grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {CODES.map(([code, name]) => (
            <div key={code} className="contents">
              <dt className="text-right font-semibold tabular-nums">{code}</dt>
              <dd>{name}</dd>
            </div>
          ))}
        </dl>
      </details>
      <div className="space-y-2 border-t border-slate-200 pt-3">
        <Button variant="outline" aria-pressed={jumper} onClick={onJumper} className={`h-10 ${jumper ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white"}`}>
          {jumper ? "Sacar el puente" : "Poner el puente"}
        </Button>
        {erasing !== null && (
          <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-950">
            Volvé a poner el puente ahora para borrar: quedan {erasing} s.
          </p>
        )}
        <details className="text-sm leading-relaxed text-slate-800">
          <summary className="cursor-pointer font-semibold">Leer y borrar la memoria</summary>
          <p className="mt-2">
            <strong className="font-semibold">Leer:</strong> poné el puente en el conector de diagnóstico y dale contacto. Si hay códigos guardados, la luz los muestra.
          </p>
          <p className="mt-2">
            <strong className="font-semibold">Borrar:</strong> con el puente puesto y la llave en ON, sacalo. La luz queda encendida unos 5 segundos: volvé a ponerlo en ese momento. Si parpadea parejo, se borró.
          </p>
        </details>
      </div>
    </section>
  );
}
