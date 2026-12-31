import type { Question } from "./content.ts";
import type { FigureId } from "./figure-ids.ts";

/* Texto con marcas: [[palabra]] o [[palabra|como se escribe]] abre el glosario, y **texto** va en negrita. */
export type TheoryBlock = {
  title: string;
  paragraphs: string[];
  figure?: FigureId;
  steps?: string[];
  table?: { head: string[]; rows: string[][] };
  note?: string;
};
export type RichLesson = { visualLabel: string; theory: TheoryBlock[]; quiz: Question[]; workshop: { story: string; steps: Question[] } };
export const TERM = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
