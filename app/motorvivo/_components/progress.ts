import { useSyncExternalStore } from "react";

export type LessonProgress = { quiz?: { hits: number; total: number }; workshop?: boolean };
export type Progress = Record<string, LessonProgress>;

const STORAGE_KEY = "motorvivo:progress";
const CHANGE_EVENT = "motorvivo:progress-change";
const EMPTY: Progress = {};

let cachedRaw: string | null | undefined;
let cachedProgress: Progress = EMPTY;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parse(raw: string | null): Progress {
  if (!raw) return EMPTY;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY;
  }
  if (!isRecord(data)) return EMPTY;
  const result: Progress = {};
  for (const [slug, entry] of Object.entries(data)) {
    if (!isRecord(entry)) continue;
    const item: LessonProgress = {};
    const quiz = entry.quiz;
    if (isRecord(quiz) && typeof quiz.hits === "number" && typeof quiz.total === "number") {
      item.quiz = { hits: quiz.hits, total: quiz.total };
    }
    if (entry.workshop === true) item.workshop = true;
    result[slug] = item;
  }
  return result;
}

function getSnapshot(): Progress {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProgress = parse(raw);
  }
  return cachedProgress;
}

function getServerSnapshot(): Progress {
  return EMPTY;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function saveLessonProgress(slug: string, patch: LessonProgress) {
  const current = getSnapshot();
  const next: Progress = { ...current, [slug]: { ...current[slug], ...patch } };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
