import { autoLessons } from "./content-auto.ts";
import { baseLessons } from "./content-base.ts";
import { motoLessons } from "./content-moto.ts";
import { systemLessons } from "./content-sistemas.ts";
import type { RichLesson } from "./theory.ts";

export const richLessons: Record<string, RichLesson> = { ...baseLessons, ...autoLessons, ...systemLessons, ...motoLessons };
