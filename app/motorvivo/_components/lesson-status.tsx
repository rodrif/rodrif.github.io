"use client";

import { useProgress } from "./progress";

export function LessonStatus({ slug, caseOnly = false }: { slug: string; caseOnly?: boolean }) {
  const lesson = useProgress()[slug];
  const quiz = Boolean(lesson?.quiz);
  const workshop = lesson?.workshop === true;
  const complete = caseOnly ? workshop : quiz && workshop;

  if (complete) {
    return <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200">Completada</span>;
  }
  if (quiz || workshop) {
    return <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-950 ring-1 ring-amber-200">En curso</span>;
  }
  return null;
}
