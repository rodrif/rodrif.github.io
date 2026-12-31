import Link from "next/link";

const BIKES = [
  { id: "carburador", href: "/motorvivo/simulador", label: "Moto a carburador" },
  { id: "inyeccion", href: "/motorvivo/simulador/inyeccion", label: "Moto a inyección" },
  { id: "auto", href: "/motorvivo/simulador/auto", label: "Auto: red CAN" },
  { id: "sistemas", href: "/motorvivo/simulador/sistemas", label: "Auto: sistemas" },
] as const;

export function BikeSwitch({ current }: { current: (typeof BIKES)[number]["id"] }) {
  return (
    <nav aria-label="Vehículo" className="flex flex-wrap gap-2">
      {BIKES.map((b) => (
        <Link
          key={b.id}
          href={b.href}
          aria-current={b.id === current ? "page" : undefined}
          className={`inline-flex h-10 items-center rounded-md border px-4 text-sm font-semibold ${b.id === current ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-slate-100"}`}
        >
          {b.label}
        </Link>
      ))}
    </nav>
  );
}
