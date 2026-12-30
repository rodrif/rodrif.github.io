"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parts, quiz, theory, workshopCase } from "../content-partes";
import { BikeSideView } from "./bike-side-view";
import { LessonShell } from "./lesson-shell";

const FIND_ORDER = [7, 2, 10, 0, 5, 9, 1, 11, 4, 8, 3, 6];
const ZONE_ORDER = ["rueda-delantera", "freno-delantero", "rueda-trasera", "freno-trasero", "chasis", "horquilla", "manillar", "faro", "tanque", "asiento", "motor", "escape"];

type Mode = "explorar" | "encontrar";

function PartesLab() {
  const [mode, setMode] = useState<Mode>("explorar");
  const [selected, setSelected] = useState<string | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [wrongFor, setWrongFor] = useState<string | null>(null);
  const [correctMsg, setCorrectMsg] = useState<string | null>(null);

  const target = step < FIND_ORDER.length ? parts[FIND_ORDER[step]] : null;
  const explored = parts.find((p) => p.id === selected);
  const showWrong = wrongFor !== null && wrongFor === pick;

  const labelOf = (id: string) =>
    mode === "explorar" ? (parts.find((p) => p.id === id)?.name ?? id) : `Zona ${ZONE_ORDER.indexOf(id) + 1}`;

  const onSelect = (id: string) => {
    if (mode === "explorar") setSelected(id);
    else setPick(id);
  };

  const check = () => {
    if (!target || pick === null) return;
    if (pick === target.id) {
      setStep(step + 1);
      setPick(null);
      setWrongFor(null);
      setCorrectMsg(`Correcto: ${target.name}.`);
      return;
    }
    setWrongFor(pick);
  };

  const restart = () => {
    setStep(0);
    setPick(null);
    setWrongFor(null);
    setCorrectMsg(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button variant={mode === "explorar" ? "default" : "outline"} aria-pressed={mode === "explorar"} onClick={() => setMode("explorar")}>
          Explorar
        </Button>
        <Button variant={mode === "encontrar" ? "default" : "outline"} aria-pressed={mode === "encontrar"} onClick={() => setMode("encontrar")}>
          Encontrá la pieza
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <BikeSideView
            pressed={mode === "explorar" ? selected : pick}
            focused={focused}
            onSelect={onSelect}
            onFocusChange={(id, on) => setFocused(on ? id : null)}
            labelOf={labelOf}
          />
        </div>

        <div className="min-w-0 space-y-4">
          {mode === "explorar" ? (
            <div className="space-y-2 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              {explored ? (
                <>
                  <h3 className="text-xl font-semibold">{explored.name}</h3>
                  <p className="text-base leading-relaxed text-slate-700">{explored.role}</p>
                  <p className="text-sm leading-relaxed">
                    <strong className="font-semibold">Qué revisar:</strong> {explored.check}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-600">Tocá una parte de la moto para ver qué es y qué revisar.</p>
              )}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-600">
                Encontradas: {step} de {FIND_ORDER.length}
              </p>
              {target ? (
                <>
                  <p className="text-xl font-semibold">Señalá: {target.name}</p>
                  <p className="text-sm text-slate-600">Tocá la zona en el dibujo y después presioná Comprobar.</p>
                  <Button onClick={check} disabled={pick === null}>
                    Comprobar
                  </Button>
                </>
              ) : (
                <p className="text-lg font-semibold">¡Encontraste las {FIND_ORDER.length} piezas!</p>
              )}
              <p role="status" className="min-h-5 text-sm font-medium text-rose-800">
                {showWrong ? "Todavía no… Probá otra zona." : (correctMsg ?? "")}
              </p>
              <Button variant="outline" onClick={restart}>
                <RotateCcw />
                Reiniciar
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PartesLesson() {
  return (
    <LessonShell
      lessonSlug="partes"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Explorar la moto"
      visual={() => <PartesLab />}
    />
  );
}
