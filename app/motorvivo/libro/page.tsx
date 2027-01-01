import type { Metadata } from "next";
import Link from "next/link";
import { chapters, parts } from "../book";

export const metadata: Metadata = { title: "El libro", description: "Capítulos para profundizar en la mecánica y la electrónica de motos y autos." };

export default function LibroPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">El libro</h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-700">Para quien quiera entender a fondo. Las lecciones alcanzan para resolver los casos; acá están los porqués, las cuentas y los ejemplos completos. Los capítulos van en orden, de lo más básico a lo más avanzado, pero podés leer solo el que te interese.</p>
      </header>
      {parts.map((part, p) => (
        <section key={part.title} aria-labelledby={`parte-${p}`} className="space-y-4">
          <div className="space-y-1">
            <h2 id={`parte-${p}`} className="text-xl font-bold tracking-tight">
              Parte {p + 1}. {part.title}
            </h2>
            <p className="text-base text-slate-700">{part.text}</p>
          </div>
      <ol className="grid gap-4 sm:grid-cols-2">
        {part.chapters.map((c) => {
          const body = (
            <>
              <span className="text-sm font-semibold text-slate-500 tabular-nums">Capítulo {chapters.indexOf(c) + 1}</span>
              <span className="mt-1 block text-lg font-semibold leading-snug">{c.title}</span>
              <span className="mt-2 block text-sm leading-relaxed text-slate-600">{c.summary}</span>
            </>
          );
          return (
            <li key={c.slug}>
              {c.sections ? (
                <Link href={`/motorvivo/libro/${c.slug}`} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-slate-400 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none">
                  {body}
                  <span className="mt-auto pt-4 text-sm font-medium underline underline-offset-4">Leer el capítulo</span>
                </Link>
              ) : (
                <div className="flex h-full flex-col rounded-xl border border-dashed border-slate-300 bg-white/60 p-5">
                  {body}
                  <span className="mt-auto pt-4 text-sm font-medium text-slate-500">Próximamente</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
        </section>
      ))}
    </div>
  );
}
