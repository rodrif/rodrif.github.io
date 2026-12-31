import type { Metadata } from "next";
import { glossary } from "../glossary";

export const metadata: Metadata = { title: "Glosario" };

export default function GlosarioPage() {
  const words = Object.keys(glossary).sort((a, b) => a.localeCompare(b, "es"));
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Glosario</h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-700">Las palabras técnicas de las lecciones. En el texto aparecen con un subrayado de puntos: tocalas y ves la definición sin salir de la página.</p>
      </header>
      <dl className="grid gap-3 sm:grid-cols-2">
        {words.map((w) => (
          <div key={w} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <dt className="font-semibold">{w[0].toUpperCase() + w.slice(1)}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-slate-700">{glossary[w]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
