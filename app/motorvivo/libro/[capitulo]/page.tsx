import Link from "next/link";
import { notFound } from "next/navigation";
import { chapters } from "../../book";
import { lessonLink } from "../../_components/lesson-links";
import { BlockBody, RichText } from "../../_components/rich";

export const dynamicParams = false;
const ready = chapters.filter((c) => c.sections);
export const generateStaticParams = () => ready.map((c) => ({ capitulo: c.slug }));

type Props = { params: Promise<{ capitulo: string }> };
export async function generateMetadata({ params }: Props) {
  const { capitulo } = await params;
  const chapter = ready.find((c) => c.slug === capitulo);
  return { title: chapter?.title ?? "Capítulo", description: chapter?.summary };
}

export default async function CapituloPage({ params }: Props) {
  const { capitulo } = await params;
  const chapter = ready.find((c) => c.slug === capitulo);
  if (!chapter?.sections) notFound();
  return (
    <article className="space-y-10">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-600 print:hidden">
        <Link href="/motorvivo/libro" className="underline underline-offset-4 hover:text-slate-900">
          El libro
        </Link>{" "}
        / <span aria-current="page">{chapter.title}</span>
      </nav>
      <header className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold text-slate-600">Capítulo {chapters.indexOf(chapter) + 1}</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{chapter.title}</h1>
        {chapter.intro?.map((p) => (
          <p key={p} className="text-base leading-relaxed text-slate-700">
            <RichText text={p} />
          </p>
        ))}
        {chapter.lessons && (
          <p className="text-sm">
            Si es tu primera vez, empezá por las lecciones:{" "}
            {chapter.lessons.map((slug, i) => (
              <span key={slug}>
                {i > 0 && (i === chapter.lessons!.length - 1 ? " y " : ", ")}
                <Link href={lessonLink(slug).href} className="font-semibold underline underline-offset-4">
                  {lessonLink(slug).title}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
      </header>
      <nav aria-label="Contenido del capítulo" className="max-w-3xl rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold">Contenido</h2>
        <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {chapter.sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="inline-block py-1 underline underline-offset-4 hover:text-sky-800">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {chapter.sections.map((s) => (
        <section key={s.id} id={s.id} className="max-w-3xl scroll-mt-6 space-y-4 print:break-inside-avoid">
          <h2 className="text-2xl font-bold tracking-tight">{s.title}</h2>
          <BlockBody block={s} />
        </section>
      ))}
      {chapter.sources && (
        <section className="max-w-3xl space-y-3 border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold">Fuentes consultadas</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
            {chapter.sources.map((s) => (
              <li key={s.text}>
                {s.url ? (
                  <a href={s.url} rel="noreferrer" className="underline underline-offset-4">
                    {s.text}
                  </a>
                ) : (
                  s.text
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
