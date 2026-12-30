import Link from "next/link";
import { notFound } from "next/navigation";
import { sections } from "../content";
import { LessonStatus } from "../_components/lesson-status";

export const dynamicParams = false;

export function generateStaticParams() {
  return sections.filter((section) => section.lessons).map((section) => ({ seccion: section.slug }));
}

type Props = { params: Promise<{ seccion: string }> };

function findSection(slug: string) {
  return sections.find((section) => section.slug === slug && section.lessons);
}

export async function generateMetadata({ params }: Props) {
  const { seccion } = await params;
  const section = findSection(seccion);
  return { title: section?.title ?? "Sección" };
}

export default async function SeccionPage({ params }: Props) {
  const { seccion } = await params;
  const section = findSection(seccion);
  if (!section?.lessons) notFound();

  return (
    <div className="space-y-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/motorvivo" className="underline underline-offset-4 hover:text-slate-900">
              Inicio
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-slate-900">
            {section.title}
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">{section.title}</h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-700">{section.summary}</p>
      </header>

      <ol className="grid gap-4 sm:grid-cols-2">
        {section.lessons.map((lesson, index) => {
          const number = `${index + 1}`.padStart(2, "0");
          const content = (
            <>
              <span className="text-sm font-semibold text-slate-500 tabular-nums">Lección {number}</span>
              <span className="mt-1 block text-lg font-semibold leading-snug">{lesson.title}</span>
              <span className="mt-2 block text-sm leading-relaxed text-slate-600">{lesson.summary}</span>
            </>
          );

          if (!lesson.available) {
            return (
              <li
                key={lesson.slug}
                className="flex flex-col rounded-xl border border-dashed border-slate-300 bg-white/60 p-5"
              >
                {content}
                <span className="mt-auto pt-4 text-sm font-medium text-slate-500">Próximamente</span>
              </li>
            );
          }

          return (
            <li key={lesson.slug}>
              <Link
                href={`/motorvivo/${section.slug}/${lesson.slug}`}
                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-slate-400 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none"
              >
                {content}
                <span className="mt-3 block">
                  <LessonStatus slug={lesson.slug} caseOnly={lesson.caseOnly} />
                </span>
                <span className="mt-auto pt-4 text-sm font-medium text-slate-800 underline underline-offset-4">
                  Abrir lección
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
