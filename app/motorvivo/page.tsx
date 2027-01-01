import Link from "next/link";
import { sections, tracks } from "./content";

export default function MotorVivoHome() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Motos y autos, por dentro</h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
          Lecciones cortas con dibujos animados, controles para probar y preguntas con explicación. ¿No sabés nada? Empezá por la base común: con eso ya podés medir y buscar tu primera falla.
        </p>
      </section>

      <Link
        href="/motorvivo/simulador"
        className="block rounded-xl border border-slate-900 bg-slate-900 p-6 text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none"
      >
        <span className="text-sm font-semibold tracking-wide text-slate-300 uppercase">Práctica nueva</span>
        <span className="mt-1 block text-2xl font-bold tracking-tight">Simulador de diagnóstico</span>
        <span className="mt-2 block max-w-2xl text-base leading-relaxed text-slate-200">Dos motos en 3D y un auto con red CAN, ABS y motor de cuatro cilindros: medí, desconectá y repará, con casos guiados o fallas al azar.</span>
      </Link>

      {tracks.map((track) => (
      <section key={track.id} aria-labelledby={`pista-${track.id}`} className="space-y-4">
        <div className="space-y-1">
          <h2 id={`pista-${track.id}`} className="text-2xl font-bold tracking-tight">
            {track.title}
          </h2>
          <p className="max-w-2xl text-base leading-relaxed text-slate-700">{track.text}</p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.filter((s) => (s.track ?? "moto") === track.id).map((section, index) => {
            const number = String(index + 1).padStart(2, "0");
            const card = (
              <>
                <span className="text-sm font-semibold text-slate-500 tabular-nums">{number}</span>
                <span className="mt-1 block text-lg font-semibold leading-snug">{section.title}</span>
                <span className="mt-2 block text-sm leading-relaxed text-slate-600">{section.summary}</span>
              </>
            );

            if (!section.lessons) {
              return (
                <li
                  key={section.slug}
                  className="flex flex-col rounded-xl border border-dashed border-slate-300 bg-white/60 p-5"
                >
                  {card}
                  <span className="mt-auto pt-4 text-sm font-medium text-slate-500">Próximamente</span>
                </li>
              );
            }

            const available = section.lessons.filter((lesson) => lesson.available).length;
            return (
              <li key={section.slug}>
                <Link
                  href={`/motorvivo/${section.slug}`}
                  className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-slate-400 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none"
                >
                  {card}
                  <span className="mt-auto pt-4 text-sm font-medium text-slate-800 underline underline-offset-4">
                    {section.lessons.length} lecciones
                    {available < section.lessons.length && ` · ${available} disponible${available === 1 ? "" : "s"}`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
      ))}

      <Link href="/motorvivo/libro" className="block rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-slate-400 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none">
        <span className="block text-xl font-bold tracking-tight">El libro</span>
        <span className="mt-2 block max-w-2xl text-base leading-relaxed text-slate-700">Para profundizar: los porqués, las cuentas y diagnósticos completos. Diez capítulos, de la electricidad básica a las redes del auto.</span>
      </Link>
    </div>
  );
}
