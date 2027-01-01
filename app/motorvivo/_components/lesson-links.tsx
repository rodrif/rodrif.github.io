import Link from "next/link";
import { chaptersOf } from "../book";
import { sections } from "../content";
import { lessonsFor, practice, simLinks, type Sim } from "../lesson-links";

export function lessonLink(slug: string) {
  const section = sections.find((s) => s.lessons?.some((l) => l.slug === slug))!;
  const lesson = section.lessons!.find((l) => l.slug === slug)!;
  return { href: `/motorvivo/${section.slug}/${slug}`, title: lesson.title };
}
const link = "font-semibold text-slate-900 underline underline-offset-4 hover:text-sky-800";

/* Al final de la lección: dónde practicar, qué sigue y dónde profundizar. */
export function LessonFooter({ slug }: { slug: string }) {
  const cases = practice[slug];
  const found = chaptersOf(slug);
  const all = sections.flatMap((s) => (s.lessons ?? []).filter((l) => l.available).map((l) => ({ ...l, track: s.track ?? "moto" })));
  const at = all.findIndex((l) => l.slug === slug);
  const next = all[at + 1]?.track === all[at].track ? lessonLink(all[at + 1].slug) : null;
  if (!cases && !found.length && !next) return null;
  return (
    <footer className="grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-3">
      {cases && (
        <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-base font-semibold">Practicá</h2>
          <ul className="space-y-1 text-sm">
            {cases.map((c) => (
              <li key={c.sim}>
                <Link href={simLinks[c.sim].href} className={link}>
                  {simLinks[c.sim].name}
                </Link>
                : {c.text.toLowerCase()}
              </li>
            ))}
          </ul>
        </div>
      )}
      {found.length > 0 && (
        <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-base font-semibold">Para saber más</h2>
          <p className="text-sm leading-relaxed">
            En el libro:{" "}
            {found.map((c, i) => (
              <span key={c.slug}>
                {i > 0 && (i === found.length - 1 ? " y " : ", ")}
                <Link href={`/motorvivo/libro/${c.slug}`} className={link}>
                  {c.title}
                </Link>
              </span>
            ))}
            . Es opcional: no hace falta para los casos.
          </p>
        </div>
      )}
      {next && (
        <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-base font-semibold">Seguí con</h2>
          <Link href={next.href} className={`text-sm ${link}`}>
            {next.title}
          </Link>
        </div>
      )}
    </footer>
  );
}

/* En el simulador: qué leer antes de este caso. */
export function BeforeYouStart({ sim, id }: { sim: Sim; id: string }) {
  const lessons = lessonsFor(sim, id);
  return (
    <details className="rounded-lg bg-sky-50 p-4 text-sm leading-relaxed text-sky-950 ring-1 ring-sky-200">
      <summary className="cursor-pointer font-semibold">¿Primera vez? Qué leer antes de este caso</summary>
      <p className="mt-2">Con estas lecciones alcanza para resolverlo. Están en orden: si ya sabés usar el tester, empezá por las últimas.</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {lessons.map((slug) => {
          const { href, title } = lessonLink(slug);
          return (
            <li key={slug}>
              <Link href={href} className="font-semibold underline underline-offset-4">
                {title}
              </Link>
            </li>
          );
        })}
      </ol>
    </details>
  );
}
