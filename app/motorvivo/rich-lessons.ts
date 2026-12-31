import { autoLessons } from "./content-auto.ts";
import { baseLessons } from "./content-base.ts";
import type { RichLesson } from "./theory.ts";

export const richLessons: Record<string, RichLesson> = { ...baseLessons, ...autoLessons };
