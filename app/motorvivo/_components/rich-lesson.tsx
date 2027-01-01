"use client";

import type { ComponentType } from "react";
import { richLessons } from "../rich-lessons";
import { BodyLab, CanLab, CentralLab, ScannerLab } from "./labs-auto";
import { CircuitPathLab, ElectricLab, FaultLab, ScopeLab, SearchLab, TesterLab } from "./labs-base";
import { BlinkLab, ChargeLab, CylinderLab, HiddenCaseLab, PedalLab, SensorLab, SteerLab, TrimLab, WheelLab } from "./labs-more";
import { LessonShell } from "./lesson-shell";

const labs: Partial<Record<string, ComponentType>> = {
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
  "acelerador-electronico": PedalLab,
  "abs-ruedas": WheelLab,
  "direccion-electrica": SteerLab,
  "cuatro-cilindros": CylinderLab,
  "mezcla-sensores": TrimLab,
  "medir-carga": ChargeLab,
  "luz-de-falla": BlinkLab,
  "sensores-moto": SensorLab,
};
/* Lección con teoría enriquecida y laboratorio. */
export function RichLessonView({ slug }: { slug: string }) {
  const { theory, quiz, workshop, visualLabel } = richLessons[slug];
  /* Las demás esconden una causa entre varias: ver `hiddenCases`. */
  const Lab = labs[slug];
  return <LessonShell lessonSlug={slug} theory={theory} quiz={quiz} workshop={workshop} visualLabel={visualLabel} visual={() => (Lab ? <Lab /> : <HiddenCaseLab slug={slug} />)} />;
}
