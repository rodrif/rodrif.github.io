"use client";

import type { ComponentType } from "react";
import { richLessons } from "../rich-lessons";
import { BodyLab, CanLab, CentralLab, ScannerLab } from "./labs-auto";
import { CircuitPathLab, ElectricLab, FaultLab, ScopeLab, SearchLab, TesterLab } from "./labs-base";
import { LessonShell } from "./lesson-shell";

const labs: Record<string, ComponentType> = {
  "buscar-fallas": SearchLab,
  "electricidad-basica": ElectricLab,
  tester: TesterLab,
  "leer-circuitos": CircuitPathLab,
  "tipos-de-falla": FaultLab,
  osciloscopio: ScopeLab,
  "centrales-y-sensores": CentralLab,
  escaner: ScannerLab,
  can: CanLab,
  carroceria: BodyLab,
};
/* Lección con teoría enriquecida y laboratorio. */
export function RichLessonView({ slug }: { slug: string }) {
  const { theory, quiz, workshop, visualLabel } = richLessons[slug];
  const Lab = labs[slug];
  return <LessonShell lessonSlug={slug} theory={theory} quiz={quiz} workshop={workshop} visualLabel={visualLabel} visual={() => <Lab />} />;
}
