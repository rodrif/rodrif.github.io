"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { sensorView, type WireState } from "../bench";
import { carModules, type CarModule } from "../simulador/car-net";
import { CODE_TEXT, carCodes, carDecay, carMeasure, carObserve, carScope, newCar, type CarFault, type CarState } from "../simulador/car";
import { CarScope, type ScopePlace } from "../simulador/_components/car-scope";
import { formatOhms } from "../simulador/_components/meter";
import { Challenges } from "./challenges";
import { card, chosen, num, Status } from "./labs-base";

/* 7. Una central, un sensor y un ventilador. */
const WIRES: { id: WireState; name: string }[] = [
  { id: "sano", name: "Todo sano" },
  { id: "cortado", name: "Cable cortado" },
  { id: "masa", name: "Cable a masa" },
  { id: "miente", name: "Sensor que miente" },
];
export function CentralLab() {
  const [state, setState] = useState<{ real: number; wire: WireState }>({ real: 60, wire: "sano" });
  const v = sensorView(state.real, state.wire);
  const hot = state.real >= 95;
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <label className="block space-y-2 text-sm font-semibold">
            Temperatura real del motor: {state.real} °C
            <input type="range" min={0} max={120} step={5} value={state.real} onChange={(e) => setState({ ...state, real: Number(e.target.value) })} className="block w-full accent-slate-900" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {WIRES.map((w) => (
              <Button key={w.id} variant="outline" aria-pressed={state.wire === w.id} onClick={() => setState({ ...state, wire: w.id })} className={chosen(state.wire === w.id)}>
                {w.name}
              </Button>
            ))}
          </div>
        </div>
        <div className={`${card} space-y-4`}>
          <div>
            <p className="text-sm font-semibold">Lo que mide la central: {num(v.volts, 2)} V</p>
            <svg viewBox="0 0 400 44" role="img" aria-label={`Señal de ${num(v.volts, 2)} voltios en una escala de 0 a 5`} className="mt-2 block h-auto w-full">
              <rect x={10} y={8} width={380} height={18} rx={4} fill="#bbf7d0" />
              <rect x={10} y={8} width={12} height={18} fill="#fca5a5" />
              <rect x={376} y={8} width={14} height={18} fill="#fca5a5" />
              <rect x={7 + v.volts * 76} y={2} width={6} height={30} rx={3} fill="#0f172a" />
              <text x={10} y={42} fontSize={13}>
                0 V
              </text>
              <text x={390} y={42} textAnchor="end" fontSize={13}>
                5 V
              </text>
            </svg>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt>Cree que el motor está a</dt>
            <dd className="font-semibold">{num(v.believes, 0)} °C</dd>
            <dt>Ventilador</dt>
            <dd className="font-semibold">{v.fan ? "Encendido" : "Apagado"}</dd>
            <dt>Código</dt>
            <dd className="font-semibold">{v.code ? `Temperatura, señal ${v.code}` : "Ninguno"}</dd>
          </dl>
          <Status tone={v.code ? "amber" : hot && !v.fan ? "rose" : "slate"}>{v.code ? "El valor es imposible: la central guarda un código y, por las dudas, prende el ventilador." : hot && !v.fan ? "El motor se recalienta y la central no hace nada: le cree al sensor. No hay código ni luz." : "La central le cree a la señal y decide con ella."}</Status>
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Hacé que la central prenda el ventilador porque corresponde.", done: (s) => s.wire === "sano" && s.real >= 95 },
          { text: "Conseguí el código de señal alta.", done: (s) => sensorView(s.real, s.wire).code === "alta" },
          { text: "Lográ que el motor pase los 100 °C sin ventilador y sin código.", done: (s) => s.real >= 100 && !sensorView(s.real, s.wire).fan },
        ]}
      />
    </div>
  );
}

/* 8. El mismo código, tres causas. */
const CAUSES = [
  { id: "sensor", name: "Sensor roto por dentro" },
  { id: "cable", name: "Cable de señal cortado" },
  { id: "ficha", name: "Ficha desenchufada" },
] as const;
type Cause = (typeof CAUSES)[number]["id"];
const SCAN_TESTS: { id: string; name: string; result: (c: Cause) => string }[] = [
  { id: "mirar", name: "Mirar la ficha del sensor", result: (c) => (c === "ficha" ? "Está suelta." : "Está bien puesta.") },
  { id: "sensor", name: "Medir el sensor, desconectado", result: (c) => (c === "sensor" ? "OL. El manual pide unos 2.000 Ω." : "2.100 Ω. El manual pide unos 2.000 Ω.") },
  { id: "cable", name: "Medir el cable de punta a punta", result: (c) => (c === "cable" ? "OL: no hay continuidad." : "0,2 Ω.") },
];
export function ScannerLab() {
  const [cause, setCause] = useState<Cause>("cable");
  const [fixed, setFixed] = useState(false);
  const [stored, setStored] = useState(true);
  const [view, setView] = useState<"codigos" | "datos" | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const repair = (c: Cause) => {
    if (c === cause) {
      setFixed(true);
      setMessage("Hecho. Ahora comprobalo: borrá el código y volvé a leer.");
    } else setMessage("Lo cambiaste, pero el código vuelve: no era eso.");
  };
  const erase = () => {
    setStored(!fixed);
    setMessage(fixed ? "Borrado, y no volvió. Ahora sí se puede entregar." : "Borrado… y volvió enseguida: la falla sigue presente.");
  };
  const next = () => {
    const others = CAUSES.filter((c) => c.id !== cause);
    setCause(others[Math.floor(Math.random() * others.length)].id);
    setFixed(false);
    setStored(true);
    setView(null);
    setDone([]);
    setMessage(null);
  };
  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className="space-y-4 rounded-3xl bg-slate-800 p-4 text-slate-50">
        <h3 className="font-semibold">Escáner</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" aria-pressed={view === "codigos"} onClick={() => setView("codigos")} className="h-10 bg-white text-slate-900">
            Códigos
          </Button>
          <Button variant="outline" aria-pressed={view === "datos"} onClick={() => setView("datos")} className="h-10 bg-white text-slate-900">
            Datos en vivo
          </Button>
          <Button variant="outline" disabled={!stored} onClick={erase} className="h-10 bg-white text-slate-900">
            Borrar códigos
          </Button>
        </div>
        <div role="status" className="min-h-28 rounded-xl bg-slate-950 p-4 text-sm leading-relaxed">
          {!view && "Elegí qué querés ver."}
          {view === "codigos" && (stored ? `${fixed ? "Guardado" : "Presente"}: temperatura del aire, señal alta.` : "Sin códigos.")}
          {view === "datos" && `Temperatura del aire: ${fixed ? "24" : "−40"} °C. Afuera hay 24 °C.`}
        </div>
        <p className="text-sm text-slate-200">El código es siempre el mismo. La causa cambia de un auto a otro.</p>
      </div>
      <div className={`${card} space-y-4`}>
        <h3 className="font-semibold">En el auto</h3>
        {SCAN_TESTS.map((t) => (
          <div key={t.id} className="space-y-1">
            <Button variant="outline" disabled={done.includes(t.id)} onClick={() => setDone([...done, t.id])} className={`${chosen(false)} w-full justify-start`}>
              {t.name}
            </Button>
            {done.includes(t.id) && <p className="px-1 text-sm">{t.result(cause)}</p>}
          </div>
        ))}
        <div className="space-y-2 border-t border-slate-200 pt-4">
          <p className="text-sm font-semibold">¿Qué reparás?</p>
          <div className="grid gap-2">
            {CAUSES.map((c) => (
              <Button key={c.id} variant="outline" disabled={fixed} onClick={() => repair(c.id)} className={chosen(false)}>
                {c.name}
              </Button>
            ))}
          </div>
        </div>
        {message && <Status tone={fixed ? "green" : "amber"}>{message}</Status>}
        <Button variant="outline" onClick={next}>
          Otro auto, mismo código
        </Button>
      </div>
    </div>
  );
}

/* 9 y 10. Las redes, calculadas igual que en el simulador. */
const codesText = (s: CarState) => {
  const by = new Map<CarModule, string[]>();
  for (const c of carCodes(s)) by.set(c.module, [...(by.get(c.module) ?? []), CODE_TEXT[c.code].toLowerCase()]);
  return [...by].map(([m, list]) => ({ name: carModules[m].name, text: [...new Set(list)].slice(0, 3).join("; ") + (new Set(list).size > 3 ? "…" : "") }));
};
type NetState = { fault: CarFault | "sana"; unplugged: CarModule[] };
const toCar = (s: NetState): CarState => ({ ...newCar(s.fault === "sana" ? null : s.fault), stored: [], unplugged: s.unplugged });
const SAMPLES: { id: NetState["fault"]; name: string }[] = [
  { id: "sana", name: "Red sana" },
  { id: "corte:eps-L", name: "CAN-L cortado, hacia la dirección" },
  { id: "final:central", name: "Falta la resistencia final del motor" },
  { id: "corto:HL:habitáculo", name: "Los dos cables se tocan" },
  { id: "interno:tablero", name: "Un módulo en corto por dentro" },
];
const LOOSE: CarModule[] = ["central", "tablero", "abs", "eps", "srs"];
const DLC: ScopePlace = { id: "dlc", label: "Conector de diagnóstico", points: ["dlc.6~", "dlc.14~"], bus: "motor" };
const dlcOhms = (s: NetState) => carMeasure(toCar(s), "Ω", "dlc.6~", "dlc.14~").value;

export function CanLab() {
  const [state, setState] = useState<NetState>({ fault: "sana", unplugged: [] });
  const car = useMemo(() => toCar(state), [state]);
  const on = useMemo(() => ({ ...car, key: true }), [car]);
  const seen = carObserve(on);
  const ohms = dlcOhms(state);
  const traces = DLC.points.map((p) => carScope(on, p));
  const alone = codesText(on);
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-4`}>
          <h3 className="font-semibold">Elegí cómo está la red</h3>
          <div className="grid gap-2">
            {SAMPLES.map((f) => (
              <Button key={f.id} variant="outline" aria-pressed={state.fault === f.id} onClick={() => setState({ fault: f.id, unplugged: [] })} className={chosen(state.fault === f.id)}>
                {f.name}
              </Button>
            ))}
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Desconectar un módulo</legend>
            <div className="flex flex-wrap gap-2">
              {LOOSE.map((m) => {
                const off = state.unplugged.includes(m);
                return (
                  <Button key={m} variant="outline" aria-pressed={off} onClick={() => setState({ ...state, unplugged: off ? state.unplugged.filter((x) => x !== m) : [...state.unplugged, m] })} className={`h-10 ${off ? "border-amber-700 bg-amber-100 text-amber-950" : "bg-white"}`}>
                    {carModules[m].name}
                    {off && ": suelto"}
                  </Button>
                );
              })}
            </div>
          </fieldset>
        </div>
        <div className={`${card} space-y-4`}>
          <div className="flex flex-wrap items-center gap-3">
            <output aria-live="polite" className="inline-flex h-12 min-w-32 items-center justify-end rounded-lg bg-emerald-950 px-3 font-mono text-2xl font-bold text-emerald-300">
              {ohms === null ? "OL" : formatOhms(ohms)}
            </output>
            <p className="min-w-0 flex-1 text-sm">Sin llave, entre los pines 6 y 14.</p>
          </div>
          <Status tone={ohms !== null && ohms > 50 && ohms < 65 ? "slate" : "amber"}>{ohms === null ? "Sin camino entre los cables." : ohms < 5 ? "Los cables están unidos en algún lado." : ohms < 65 ? "Las dos resistencias finales están conectadas." : ohms < 130 ? "Queda una sola resistencia final." : "No queda ninguna resistencia final."}</Status>
          <div className="space-y-1">
            <p className="text-sm font-semibold">Con llave, cada módulo se queja de:</p>
            {alone.length === 0 ? (
              <p className="text-sm">Nadie se queja.{seen.degraded && " Pero la red quedó al límite y puede fallar de a ratos."}</p>
            ) : (
              <ul className="space-y-1 text-sm leading-relaxed">
                {alone.map((a) => (
                  <li key={a.name}>
                    <strong className="font-semibold">{a.name}:</strong> {a.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <CarScope places={[DLC]} place={DLC} onPlace={() => {}} traces={traces} decay={carDecay(on)} on />
      <Challenges
        state={state}
        challenges={[
          { text: "En la red sana, desconectá un módulo que haga subir la lectura a más de 100 Ω.", done: (s) => s.fault === "sana" && s.unplugged.length === 1 && (dlcOhms(s) ?? 0) > 100 },
          { text: "En la red sana, desconectá un módulo que casi no cambie la lectura.", done: (s) => s.fault === "sana" && s.unplugged.length === 1 && (dlcOhms(s) ?? 999) < 65 },
          { text: "Con “Un módulo en corto por dentro”, encontrá cuál es desconectando de a uno.", done: (s) => s.fault === "interno:tablero" && s.unplugged.length === 1 && (dlcOhms(s) ?? 0) > 50 },
        ]}
      />
    </div>
  );
}

const BODY: { id: NetState["fault"]; name: string }[] = [
  { id: "sana", name: "Todo sano" },
  { id: "corte:tablero-H", name: "Corte en la red del motor, hacia el tablero" },
  { id: "corte:tablero-B", name: "Corte en la red de carrocería, hacia el tablero" },
  { id: "internoB:micu", name: "El módulo de carrocería pone su red a masa" },
];
export function BodyLab() {
  const [state, setState] = useState<NetState>({ fault: "sana", unplugged: [] });
  const car = useMemo(() => toCar(state), [state]);
  const seen = carObserve({ ...car, key: true });
  const hops = [
    { from: "Central del motor", to: "Tablero", via: "red del motor", ok: seen.engine },
    { from: "Tablero", to: "Módulo de carrocería", via: "red de carrocería", ok: seen.autoLock || (!seen.engine && !seen.selfTest?.includes("2") && seen.doorWarning) },
  ];
  const ground = carMeasure(car, "Ω", "micu.Q3~", "masa").value;
  const ends = carMeasure(car, "Ω", "tablero.18~", "micu.Q3~").value;
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-3`}>
          <h3 className="font-semibold">Elegí la falla</h3>
          <div className="grid gap-2">
            {BODY.map((f) => (
              <Button key={f.id} variant="outline" aria-pressed={state.fault === f.id} onClick={() => setState({ fault: f.id, unplugged: [] })} className={chosen(state.fault === f.id)}>
                {f.name}
              </Button>
            ))}
          </div>
        </div>
        <div className={`${card} space-y-4`}>
          <h3 className="font-semibold">El viaje de la velocidad</h3>
          <ol className="space-y-2">
            {hops.map((h, i) => {
              const reached = i === 0 || hops[0].ok;
              return (
                <li key={h.via} className={`rounded-lg p-3 text-sm ring-1 ${h.ok ? "bg-emerald-50 ring-emerald-200" : "bg-rose-50 ring-rose-200"}`}>
                  <strong className="font-semibold">
                    {h.from} → {h.to}
                  </strong>
                  <br />
                  {!h.ok ? `Se corta acá, en la ${h.via}.` : reached ? `Pasa por la ${h.via}.` : `La ${h.via} anda, pero el dato nunca llegó al tablero.`}
                </li>
              );
            })}
          </ol>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {(
              [
                ["Puertas al andar", seen.autoLock ? "Se traban solas" : "No se traban"],
                ["Agujas", seen.engine ? "Funcionan" : "Quietas"],
                ["Control remoto", seen.remote ? "Funciona" : "No responde"],
                ["Autodiagnóstico", seen.selfTest ? `Err ${seen.selfTest}` : "Sin errores"],
                ["Escáner con el tablero", seen.answers.tablero ? "Contesta" : "No contesta"],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="contents">
                <dt>{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className={`${card} space-y-2 text-sm`}>
        <h3 className="text-base font-semibold">Cable de carrocería, sin llave</h3>
        <p>
          Contra la chapa: <strong className="font-semibold">{ground === null ? "OL" : formatOhms(ground)}</strong>. Entre el tablero y el módulo de carrocería: <strong className="font-semibold">{ends === null ? "OL" : formatOhms(ends)}</strong>.
        </p>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Hacé que las puertas no se traben con la red de carrocería sana.", done: (s) => s.fault === "corte:tablero-H" },
          { text: "Conseguí que deje de andar el control remoto.", done: (s) => !carObserve({ ...toCar(s), key: true }).remote },
          { text: "Encontrá la falla en la que el cable mide miles de ohmios de punta a punta.", done: (s) => (carMeasure(toCar(s), "Ω", "tablero.18~", "micu.Q3~").value ?? 0) > 1000 },
        ]}
      />
    </div>
  );
}
