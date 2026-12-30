"use client";

import { quiz, theory, workshopCase } from "../content";
import { CycleAnimation } from "./cycle-animation";
import { LessonShell } from "./lesson-shell";

export function CycleLesson() {
  return (
    <LessonShell
      lessonSlug="ciclo"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ver la animación"
      visual={(active) => <CycleAnimation active={active} />}
    />
  );
}
