"use client";

import dynamic from "next/dynamic";
import { quiz, theory, workshopCase } from "../content";
import { CycleAnimation } from "./cycle-animation";
import { useCycle } from "./cycle-store";
import { EngineDiagram } from "./engine-diagram";
import { LessonShell } from "./lesson-shell";

const CycleStage = dynamic(() => import("./cycle-stage").then((m) => m.CycleStage), {
  ssr: false,
  loading: () => <StageFallback />,
});

function StageFallback() {
  const theta = useCycle((s) => Math.round(s.theta) % 720);
  return <EngineDiagram theta={theta} label={`Corte de un motor de 4 tiempos, con el cigüeñal a ${theta} grados`} />;
}

export function CycleLesson() {
  return (
    <LessonShell
      lessonSlug="ciclo"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ver la animación"
      visual={() => <CycleAnimation />}
      stage={<CycleStage />}
    />
  );
}
