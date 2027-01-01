import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    default: "MotorVivo",
    template: "%s | MotorVivo",
  },
  description: "Lecciones interactivas de mecánica de motos y autos: dibujos animados, preguntas y casos de taller.",
};

export default function MotorVivoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div lang="es" className="group/wide flex min-h-screen flex-1 flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl group-has-[[data-wide]]/wide:max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
          <Link
            href="/motorvivo"
            className="rounded-md text-lg font-bold tracking-tight focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none"
          >
            MotorVivo
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap gap-x-5 text-sm font-medium print:hidden">
            {[["Lecciones", ""], ["Simulador", "/simulador"], ["Libro", "/libro"], ["Glosario", "/glosario"]].map(([label, path]) => (
              <Link key={label} href={`/motorvivo${path}`} className="rounded-md py-2 underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl group-has-[[data-wide]]/wide:max-w-7xl min-w-0 flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    </div>
  );
}
