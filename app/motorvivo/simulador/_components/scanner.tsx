"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* Escáner de taller. No sabe de motos: recibe los códigos, los datos y las pruebas de la que esté conectada. */
export type ScanCode = { code: string; text: string; /* Módulo que lo guardó, si hay más de uno. */ from?: string };
export type ScanModule = { name: string; answers: boolean; via: string };
export type ScanChannel = { id: string; label: string; unit: string; digits: number; /* Nulo: el dato no llega. */ value: number | null; min: number; max: number };
export type ScanTest = { id: string; label: string; result: string };
export type ScanVehicle = { name: string; protocol: string; info: [string, string][]; codes: { present: ScanCode[]; stored: ScanCode[] }; channels: ScanChannel[]; tests: { id: string; label: string }[]; modules?: ScanModule[] };
export type Screen = "inicio" | "red" | "codigos" | "datos" | "pruebas" | "central";

const TILES: { id: Exclude<Screen, "inicio">; label: string; color: string; icon: ReactNode }[] = [
  { id: "red", label: "Red", color: "from-violet-500 to-violet-700", icon: <path d="M18 6H30V16H18Z M5 32H17V42H5Z M31 32H43V42H31Z M24 16V24 M11 32V24H37V32" /> },
  { id: "codigos", label: "Códigos", color: "from-rose-500 to-rose-700", icon: <path d="M24 8L42 40H6Z M24 19V29 M24 34V35" /> },
  { id: "datos", label: "Datos en vivo", color: "from-sky-500 to-sky-700", icon: <path d="M5 26H14L19 11L28 38L33 26H43" /> },
  { id: "pruebas", label: "Pruebas activas", color: "from-amber-500 to-amber-700", icon: <path d="M24 6V20 M13 12A17 17 0 1 0 35 12" /> },
  { id: "central", label: "Central", color: "from-emerald-500 to-emerald-700", icon: <path d="M13 13H35V35H13Z M19 6V13 M29 6V13 M19 35V42 M29 35V42 M6 19H13 M6 29H13 M35 19H42 M35 29H42" /> },
];
const TITLES: Record<Screen, string> = { inicio: "Menú", red: "Módulos en la red", codigos: "Códigos de falla", datos: "Datos en vivo", pruebas: "Pruebas activas", central: "Datos de la central" };
const format = (v: number | null, digits: number) => (v === null ? "Sin dato" : (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits }));
const SAMPLE_MS = 250;
const SAMPLES = 80;
const action = "min-h-10 rounded-md bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-40";

/* Últimos 20 segundos de un dato. */
function Trace({ channel }: { channel: ScanChannel }) {
  const now = useRef(channel.value);
  const [points, setPoints] = useState<number[]>([]);
  useEffect(() => {
    now.current = channel.value;
  });
  useEffect(() => {
    const id = window.setInterval(() => setPoints((p) => [...p.slice(1 - SAMPLES), now.current ?? channel.min]), SAMPLE_MS);
    return () => window.clearInterval(id);
  }, [channel.min]);
  const y = (v: number) => 92 - (Math.min(channel.max, Math.max(channel.min, v)) - channel.min) * (84 / (channel.max - channel.min));
  return (
    <figure className="space-y-1 rounded-md bg-slate-900 p-2">
      <figcaption className="flex justify-between gap-2 text-sm">
        <span>{channel.label}</span>
        <span className="tabular-nums">
          {format(channel.min, 0)} a {format(channel.max, 0)} {channel.unit}
        </span>
      </figcaption>
      <svg viewBox="0 0 400 100" role="img" aria-label={`Gráfico de ${channel.label}`} preserveAspectRatio="none" className="h-24 w-full">
        {[8, 50, 92].map((line) => (
          <line key={line} x1={0} y1={line} x2={400} y2={line} stroke="#334155" />
        ))}
        <polyline points={points.map((v, i) => `${(i + SAMPLES - points.length) * (400 / (SAMPLES - 1))},${y(v)}`).join(" ")} fill="none" stroke="#38bdf8" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  );
}

const CodeList = ({ title, list, empty }: { title: string; list: ScanCode[]; empty: string }) => (
  <div className="space-y-2">
    <h4 className="text-sm font-semibold text-sky-200">{title}</h4>
    {list.length === 0 ? (
      <p className="text-sm">{empty}</p>
    ) : (
      <ul className="space-y-1">
        {list.map((c) => (
          <li key={c.code} className="flex items-baseline gap-3 rounded-md bg-slate-900 px-3 py-2 text-sm">
            <strong className="min-w-12 text-base font-semibold tabular-nums text-amber-300">{c.code}</strong>
            <span>
              {c.from && <span className="font-semibold">{c.from}: </span>}
              {c.text}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export function Scanner({
  plugged,
  on,
  link,
  vehicle,
  screen,
  onPlug,
  onScreen,
  onErase,
  onTest,
  help = "Muestra lo que la central cree. Comparalo con el tester: si no coinciden, ahí está la pista.",
  silent = "La central no contesta. El escáner recibe energía, así que revisá la línea de comunicación y la alimentación de la central.",
}: {
  plugged: boolean;
  /* Recibe energía del conector de diagnóstico. */
  on: boolean;
  link: boolean;
  vehicle: ScanVehicle;
  screen: Screen;
  onPlug: () => void;
  onScreen: (screen: Screen) => void;
  /* Devuelve un aviso si no se puede borrar. */
  onErase: () => string | null;
  onTest: (id: string) => string;
  help?: string;
  /* Qué decir cuando nadie contesta. */
  silent?: string;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [tests, setTests] = useState<ScanTest[]>([]);
  const go = (next: Screen) => {
    setMessage(null);
    setTests([]);
    onScreen(next);
  };
  const lit = plugged && on;
  const charted = vehicle.channels.find((c) => c.id === chosen);

  return (
    <section aria-label="Escáner" className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" aria-pressed={plugged} onClick={onPlug} className={`min-h-10 rounded-md border px-4 text-sm font-semibold ${plugged ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-slate-100"}`}>
          {plugged ? "Desenchufar el escáner" : "Enchufar el escáner"}
        </button>
        <p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-slate-700">{help}</p>
      </div>
      {/* Carcasa de goma con esquinas reforzadas. */}
      <div className="relative mx-auto max-w-4xl rounded-[2rem] bg-slate-800 p-3 shadow-md sm:p-5">
        {["-left-1.5 -top-1.5", "-right-1.5 -top-1.5", "-bottom-1.5 -left-1.5", "-bottom-1.5 -right-1.5"].map((corner) => (
          <span key={corner} aria-hidden className={`absolute ${corner} size-14 rounded-3xl bg-slate-950 sm:size-20`} />
        ))}
        <div className="relative overflow-hidden rounded-xl border-4 border-slate-600 bg-slate-950 text-slate-50">
          {!lit ? (
            <div className="flex min-h-80 items-center justify-center p-8 text-center text-sm text-slate-300">
              <p role="status">{plugged ? "Sin energía: la pantalla no prende. El escáner se alimenta del conector de diagnóstico." : "Desenchufado"}</p>
            </div>
          ) : (
            <>
              <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-sky-950 px-4 py-2 text-sm">
                <h3 className="font-semibold">{TITLES[screen]}</h3>
                <p role="status" className="flex items-center gap-2">
                  <span aria-hidden className={`size-2.5 rounded-full ${link ? "bg-emerald-400" : "bg-rose-500"}`} />
                  {link ? `Conectado por ${vehicle.protocol}` : "Sin comunicación"}
                </p>
              </header>
              <div className="min-h-80 space-y-4 bg-linear-to-b from-slate-800 to-slate-950 p-4">
                {screen === "inicio" ? (
                  <>
                    <p className="text-sm">{vehicle.name}</p>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {TILES.filter((t) => (t.id === "red" ? vehicle.modules : t.id === "pruebas" ? vehicle.tests.length : true)).map((t) => (
                        <button key={t.id} type="button" onClick={() => go(t.id)} className="group flex flex-col items-center gap-2 rounded-lg p-2 text-sm font-semibold">
                          <span className={`flex size-20 items-center justify-center rounded-2xl bg-linear-to-br ${t.color} group-hover:brightness-110`}>
                            <svg viewBox="0 0 48 48" aria-hidden className="size-12" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                              {t.icon}
                            </svg>
                          </span>
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : !link ? (
                  <p role="alert" className="rounded-md bg-rose-950 p-4 text-sm leading-relaxed">
                    {silent}
                  </p>
                ) : screen === "red" ? (
                  <ul className="space-y-1">
                    {vehicle.modules?.map((m) => (
                      <li key={m.name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md bg-slate-900 px-3 py-2 text-sm">
                        <span className="font-semibold">{m.name}</span>
                        <span className="flex items-center gap-4">
                          <span className="text-slate-300">por {m.via}</span>
                          <span className={`w-28 font-semibold ${m.answers ? "text-emerald-300" : "text-rose-300"}`}>{m.answers ? "Contesta" : "No contesta"}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : screen === "codigos" ? (
                  <>
                    <CodeList title="Presentes ahora" list={vehicle.codes.present} empty="Ninguno." />
                    <CodeList title="Guardados en la memoria" list={vehicle.codes.stored} empty="Ninguno." />
                    <button type="button" className={action} disabled={vehicle.codes.stored.length === 0} onClick={() => setMessage(onErase() ?? "Memoria borrada. Si el código vuelve, la falla sigue ahí.")}>
                      Borrar códigos
                    </button>
                    {message && (
                      <p role="status" className="rounded-md bg-slate-900 p-3 text-sm">
                        {message}
                      </p>
                    )}
                  </>
                ) : screen === "datos" ? (
                  <>
                    {charted && <Trace key={charted.id} channel={charted} />}
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {vehicle.channels.map((c) => (
                        <li key={c.id}>
                          <button type="button" aria-pressed={chosen === c.id} aria-label={`${c.label}: ${format(c.value, c.digits)} ${c.unit}`} onClick={() => setChosen(chosen === c.id ? null : c.id)} className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm ${chosen === c.id ? "bg-sky-800" : "bg-slate-900 hover:bg-slate-700"}`}>
                            <span>{c.label}</span>
                            <span className="whitespace-nowrap font-semibold tabular-nums">
                              {format(c.value, c.digits)} {c.value !== null && c.unit}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className="text-sm text-slate-300">Tocá un dato para ver su gráfico. Si hay un código, la central puede estar usando un valor de reemplazo.</p>
                  </>
                ) : screen === "pruebas" ? (
                  <>
                    <p className="text-sm text-slate-300">La central acciona la pieza un momento. Con el motor apagado, escuchá o mirá si responde.</p>
                    <ul className="space-y-2">
                      {vehicle.tests.map((t) => {
                        const done = tests.find((x) => x.id === t.id);
                        return (
                          <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-md bg-slate-900 p-3 text-sm">
                            <button type="button" className={action} onClick={() => {
                                const result = onTest(t.id);
                                setTests((list) => [...list.filter((x) => x.id !== t.id), { ...t, result }]);
                              }}>
                              {t.label}
                            </button>
                            {done && <span role="status">{done.result}</span>}
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <dl className="grid gap-1 text-sm">
                    {vehicle.info.map(([name, value]) => (
                      <div key={name} className="flex justify-between gap-4 rounded-md bg-slate-900 px-3 py-2">
                        <dt>{name}</dt>
                        <dd className="text-right font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              <nav aria-label="Escáner" className="flex justify-center gap-3 bg-black p-2">
                <button type="button" disabled={screen === "inicio"} onClick={() => go("inicio")} className="flex min-h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold hover:bg-slate-800 disabled:opacity-40">
                  <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round">
                    <path d="M4 11L12 4L20 11V20H4Z" />
                  </svg>
                  Volver al menú
                </button>
              </nav>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
