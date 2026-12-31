"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { benchFaults, benchLight, benchMeasure, benchPoints, type BenchFault, type BenchPoint, type BenchState } from "../bench";
import { Challenges } from "./challenges";

export const card = "rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200";
export const num = (v: number, d = 1) => (Math.abs(v) < 0.5 / 10 ** d ? 0 : v).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
export const chosen = (on: boolean) => `h-auto min-h-10 whitespace-normal py-2 text-left ${on ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white"}`;
export const Status = ({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "rose" | "amber" }) => (
  <p role="status" className={`rounded-lg p-3 text-sm leading-relaxed ${{ slate: "bg-slate-100 text-slate-900", green: "bg-emerald-50 text-emerald-950", rose: "bg-rose-50 text-rose-950", amber: "bg-amber-50 text-amber-950" }[tone]}`}>
    {children}
  </p>
);

/* 1. Descartar: una linterna que no prende. */
const SUSPECTS = ["Pilas", "Lámpara", "Interruptor", "Contacto sulfatado"];
const TESTS: { name: string; minutes: number; parts: number[] }[] = [
  { name: "Poner pilas que andan", minutes: 1, parts: [0] },
  { name: "Probar la lámpara en otra linterna", minutes: 4, parts: [1] },
  { name: "Unir los dos lados del interruptor", minutes: 5, parts: [2] },
  { name: "Pasar pilas y lámpara juntas a la otra linterna", minutes: 4, parts: [0, 1] },
];
export function SearchLab() {
  const [fault, setFault] = useState(2);
  const [done, setDone] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const alive = SUSPECTS.map((_, i) => done.every((t) => TESTS[t].parts.includes(fault) === TESTS[t].parts.includes(i)));
  const left = alive.filter(Boolean).length;
  const minutes = done.reduce((sum, t) => sum + TESTS[t].minutes, 0);
  const next = () => {
    setFault((fault + 1 + Math.floor(Math.random() * 3)) % 4);
    setDone([]);
    setPick(null);
  };
  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className={`${card} space-y-4`}>
        <h3 className="font-semibold">Una linterna no prende. ¿Qué puede ser?</h3>
        <ul className="grid grid-cols-2 gap-2">
          {SUSPECTS.map((s, i) => (
            <li key={s}>
              <Button variant="outline" disabled={!alive[i] || pick === fault} onClick={() => setPick(i)} aria-pressed={pick === i} className={`${chosen(pick === i)} w-full ${alive[i] ? "" : "line-through"}`}>
                {s}
              </Button>
            </li>
          ))}
        </ul>
        <p className="text-sm text-slate-700">
          Quedan {left} de {SUSPECTS.length}. Tiempo usado: {minutes} min. Cuando sepas cuál es, tocala.
        </p>
        {pick !== null && (
          <Status tone={pick === fault ? (left === 1 ? "green" : "amber") : "rose"}>
            {pick !== fault ? "No era esa. Gastaste plata y la linterna sigue igual." : left === 1 ? `Era esa, y lo sabías antes de cambiarla. Te llevó ${minutes} minutos.` : "Era esa, pero acertaste por suerte: todavía quedaban otras posibles."}
          </Status>
        )}
        <Button variant="outline" onClick={next}>
          Otra linterna
        </Button>
      </div>
      <div className={`${card} space-y-3`}>
        <h3 className="font-semibold">Pruebas</h3>
        {TESTS.map((t, i) => {
          const guilty = t.parts.includes(fault);
          return (
            <div key={t.name} className="space-y-1">
              <Button variant="outline" disabled={done.includes(i)} onClick={() => setDone([...done, i])} className={`${chosen(false)} w-full justify-between`}>
                <span>{t.name}</span>
                <span className="text-slate-600">{t.minutes} min</span>
              </Button>
              {done.includes(i) && <p className="px-1 text-sm">{i === 1 || i === 3 ? (guilty ? "En la otra linterna no prende: el problema está en lo que pasaste." : "En la otra linterna prende: lo que pasaste está sano.") : guilty ? "¡Prende! El problema estaba ahí." : "Sigue sin prender: eso está sano."}</p>}
            </div>
          );
        })}
        <p className="text-sm leading-relaxed text-slate-700">Probá empezar por la última: parte la lista por la mitad, salga lo que salga.</p>
      </div>
    </div>
  );
}

/* 2. Tensión, corriente y resistencia. */
export function ElectricLab() {
  const [state, setState] = useState({ volts: 12, ohms: 12, open: false });
  const amps = state.open ? 0 : state.volts / state.ohms;
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={card}>
          <svg viewBox="0 0 400 230" role="img" aria-label={`Circuito con ${state.volts} voltios y ${state.ohms} ohmios: circulan ${num(amps)} amperios`} className="block h-auto w-full">
            <path d={state.open ? "M60 90V40H180M220 40H340V80M340 150V200H60V140" : "M60 90V40H340V80M340 150V200H60V140"} fill="none" stroke="#334155" strokeWidth={4} />
            {amps > 0 && <path d="M60 90V40H340V80M340 150V200H60V140" fill="none" stroke="#38bdf8" strokeWidth={Math.min(22, 3 + amps * 4)} strokeLinejoin="round" opacity={0.65} />}
            {state.open && (
              <text x={200} y={30} textAnchor="middle" fontSize={15} fontWeight={700} fill="#b91c1c">
                cortado
              </text>
            )}
            <rect x={18} y={90} width={84} height={50} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2.5} />
            <text x={60} y={121} textAnchor="middle" fontSize={17} fontWeight={700} fill="#0f172a">
              {state.volts} V
            </text>
            <rect x={312} y={80} width={56} height={70} rx={6} fill="#fde68a" stroke="#334155" strokeWidth={2.5} />
            <text x={340} y={121} textAnchor="middle" fontSize={16} fontWeight={700} fill="#0f172a">
              {state.ohms} Ω
            </text>
            <text x={200} y={125} textAnchor="middle" fontSize={26} fontWeight={700} fill="#0f172a">
              {num(amps)} A
            </text>
            <text x={200} y={222} textAnchor="middle" fontSize={14} fill="#0f172a">
              la vuelta: masa
            </text>
          </svg>
        </div>
        <div className={`${card} space-y-5`}>
          <label className="block space-y-2 text-sm font-semibold">
            Tensión: {state.volts} V
            <input type="range" min={3} max={24} step={3} value={state.volts} onChange={(e) => setState({ ...state, volts: Number(e.target.value) })} className="block w-full accent-slate-900" />
          </label>
          <label className="block space-y-2 text-sm font-semibold">
            Resistencia: {state.ohms} Ω
            <input type="range" min={3} max={48} step={3} value={state.ohms} onChange={(e) => setState({ ...state, ohms: Number(e.target.value) })} className="block w-full accent-slate-900" />
          </label>
          <Button variant="outline" aria-pressed={state.open} onClick={() => setState({ ...state, open: !state.open })} className={chosen(state.open)}>
            {state.open ? "Volver a unir el cable" : "Cortar el cable"}
          </Button>
          <Status>{state.open ? "Hay tensión en la batería, pero no circula nada: el camino está interrumpido." : amps > 3 ? "Mucha corriente: poca resistencia para esa tensión." : amps < 0.5 ? "Poca corriente: la resistencia frena mucho." : "La corriente es la tensión dividida por la resistencia."}</Status>
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Hacé circular 1 A con 12 V.", done: (s) => !s.open && s.volts === 12 && s.ohms === 12 },
          { text: "Sin tocar los 12 V, bajá la corriente a la cuarta parte.", done: (s) => !s.open && s.volts === 12 && s.ohms === 48 },
          { text: "Conseguí 12 V o más sin que circule nada.", done: (s) => s.open && s.volts >= 12 },
        ]}
      />
    </div>
  );
}

/* 3 y 5. Tester sobre un circuito calculado. */
const AT: Record<BenchPoint, [number, number]> = { bateria: [60, 60], fusible: [186, 60], llave: [306, 60], entrada: [420, 104], salida: [420, 190], masa: [240, 250] };
export function readingText(r: ReturnType<typeof benchMeasure>) {
  if (r.kind === "faltan") return "----";
  if (r.kind === "tension") return "Hay tensión";
  if (r.kind === "OL") return "OL";
  return r.kind === "V" ? `${num(r.value, 2)} V` : `${num(r.value, 1)} Ω`;
}
const START: BenchState = { key: false, mode: "V", red: null, black: "masa", fault: "sana" };
function Bench({ state, onChange, hide }: { state: BenchState; onChange: (s: BenchState) => void; hide: boolean }) {
  const [probe, setProbe] = useState<"red" | "black">("red");
  const light = benchLight(state);
  const reading = benchMeasure(state);
  const put = (p: BenchPoint) => onChange({ ...state, [probe]: p });
  const show = (f: BenchFault) => !hide && state.fault === f;
  return (
    <div className="space-y-4">
      <div className={`${card} space-y-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <output aria-live="polite" className="inline-flex h-12 min-w-36 items-center justify-end rounded-lg bg-emerald-950 px-3 font-mono text-xl font-bold text-emerald-300">
            {readingText(reading)}
          </output>
          {(["V", "Ω"] as const).map((m) => (
            <Button key={m} variant="outline" aria-pressed={state.mode === m} onClick={() => onChange({ ...state, mode: m })} className={`${chosen(state.mode === m)} min-w-12`}>
              {m}
            </Button>
          ))}
          <Button variant="outline" aria-pressed={state.key} onClick={() => onChange({ ...state, key: !state.key })} className={chosen(state.key)}>
            Llave: {state.key ? "ON" : "OFF"}
          </Button>
        </div>
        <div role="group" aria-label="Punta que movés" className="flex flex-wrap items-center gap-2 text-sm">
          <span>Movés la punta:</span>
          {(["red", "black"] as const).map((c) => (
            <Button key={c} variant="outline" aria-pressed={probe === c} onClick={() => setProbe(c)} className={`h-10 ${probe !== c ? "bg-white" : c === "red" ? "border-red-600 bg-red-600 text-white hover:bg-red-700" : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"}`}>
              {c === "red" ? "Roja" : "Negra"}
            </Button>
          ))}
        </div>
      </div>
      <div className="rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200 sm:p-4">
        <svg viewBox="0 0 480 290" role="group" aria-label={`Circuito. Lámpara ${light}`} className="mx-auto block h-auto w-full max-w-2xl">
          <path d="M60 110V60H112M160 60H226M274 60H320" fill="none" stroke="#334155" strokeWidth={5} />
          <path d={show("cortado") ? "M320 60H340M372 60H420V126" : "M320 60H420V126"} fill="none" stroke="#2563eb" strokeWidth={5} />
          <path d={show("masa") ? "M420 168V206M420 230V250" : "M420 168V250"} fill="none" stroke="#111827" strokeWidth={5} />
          <path d="M60 170V250" stroke="#334155" strokeWidth={5} />
          <path d="M20 250H460" stroke="#475569" strokeWidth={10} strokeLinecap="round" />
          {show("corto") && <path d="M345 62V246" stroke="#dc2626" strokeWidth={4} strokeDasharray="7 5" />}
          {show("contacto") && <circle cx={420} cy={218} r={12} fill="#86efac" stroke="#15803d" strokeWidth={2.5} />}
          <rect x={20} y={110} width={80} height={60} rx={7} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2.5} />
          <text x={60} y={145} textAnchor="middle" fontSize={15} fontWeight={700}>
            Batería
          </text>
          <rect x={112} y={46} width={48} height={28} rx={5} fill="#fef3c7" stroke="#334155" strokeWidth={2.5} />
          <text x={136} y={36} textAnchor="middle" fontSize={14} fontWeight={700}>
            Fusible
          </text>
          {show("fusible") || show("corto") ? <path d="M118 60H128M144 60H154" stroke="#b91c1c" strokeWidth={3} /> : <path d="M118 60H154" stroke="#334155" strokeWidth={3} />}
          <path d={state.key ? "M226 60H274" : "M226 60L268 34"} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
          <text x={250} y={90} textAnchor="middle" fontSize={14} fontWeight={700}>
            Llave
          </text>
          {light === "encendida" && <circle cx={420} cy={147} r={36} fill="#fde047" opacity={0.4} />}
          <circle cx={420} cy={147} r={23} fill={light === "encendida" ? "#facc15" : light === "débil" ? "#fef3c7" : "#e2e8f0"} stroke="#334155" strokeWidth={2.5} />
          <text x={386} y={152} textAnchor="end" fontSize={14} fontWeight={700}>
            Lámpara
          </text>
          <text x={150} y={276} textAnchor="middle" fontSize={14} fontWeight={700}>
            Chapa (masa)
          </text>
          {benchPoints.map((p) => {
            const [x, y] = AT[p.id];
            const red = state.red === p.id;
            const black = state.black === p.id;
            return (
              <g key={p.id} aria-hidden onClick={() => put(p.id)} className="cursor-crosshair">
                <circle cx={x} cy={y} r={18} fill="transparent" />
                <circle cx={x} cy={y} r={red || black ? 11 : 8} fill={red ? "#dc2626" : black ? "#111827" : "#ffffff"} stroke={red || black ? "#ffffff" : "#0f172a"} strokeWidth={3} />
                {(red || black) && (
                  <text x={x} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="#ffffff">
                    {red ? "+" : "−"}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        {benchPoints.map((p) => (
          <Button key={p.id} variant="outline" aria-label={`Medir en: ${p.name}`} aria-pressed={state.red === p.id || state.black === p.id} onClick={() => put(p.id)} className={`h-10 ${state.red === p.id ? "border-red-600 bg-red-600 text-white hover:bg-red-700" : state.black === p.id ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white"}`}>
            {p.name}
          </Button>
        ))}
      </div>
      <p className="text-sm text-slate-700">
        Lámpara: <strong className="font-semibold">{light}</strong>.{reading.kind === "tension" && " Para medir Ω, cortá la llave y elegí puntos que no estén unidos a la batería."}
      </p>
    </div>
  );
}
export function TesterLab() {
  const [state, setState] = useState(START);
  const r = benchMeasure(state);
  const pair = (s: BenchState, a: BenchPoint, b: BenchPoint) => (s.red === a && s.black === b) || (s.red === b && s.black === a);
  return (
    <div className="space-y-6">
      <Bench state={state} onChange={setState} hide={false} />
      <Status>
        {r.kind === "faltan" ? "Tocá un punto del dibujo o un botón para poner la punta roja. La negra ya está en la chapa." : r.kind === "tension" ? "El tester no puede medir resistencia donde hay tensión." : r.kind === "OL" ? "OL: entre esos dos puntos no hay camino." : r.kind === "V" ? (Math.abs(r.value) > 10 ? "Entre esos puntos está toda la tensión de la batería." : "Casi 0 V: o no llega nada, o los dos puntos están unidos.") : r.value < 1 ? "Casi 0 Ω: los dos puntos están unidos." : "Esa es la resistencia de la lámpara."}
      </Status>
      <Challenges
        state={state}
        challenges={[
          { text: "Comprobá que a la entrada de la lámpara le llega la tensión de la batería.", done: (s) => s.mode === "V" && s.key && pair(s, "entrada", "masa") },
          { text: "Sin llave, comprobá que el cable entre la llave y la lámpara está sano.", done: (s) => s.mode === "Ω" && !s.key && pair(s, "llave", "entrada") },
          { text: "Medí la resistencia de la lámpara.", done: (s) => s.mode === "Ω" && !s.key && pair(s, "entrada", "salida") },
          { text: "Encontrá dos puntos, sin llave y en Ω, donde diga “Hay tensión”.", done: (s) => benchMeasure(s).kind === "tension" && !s.key },
        ]}
      />
    </div>
  );
}
export function FaultLab() {
  const [state, setState] = useState<BenchState>({ ...START, fault: "masa", key: true });
  const [answer, setAnswer] = useState<BenchFault | null>(null);
  const solved = answer === state.fault;
  const next = () => {
    const others = benchFaults.filter((f) => f.id !== "sana" && f.id !== state.fault);
    setState({ ...START, fault: others[Math.floor(Math.random() * others.length)].id });
    setAnswer(null);
  };
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-base leading-relaxed text-slate-700">Este circuito tiene una sola falla y no se ve. Encontrala midiendo y elegí cuál es.</p>
      <Bench state={state} onChange={setState} hide={!solved} />
      <div className={`${card} space-y-3`}>
        <h3 className="font-semibold">¿Qué falla tiene?</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {benchFaults
            .filter((f) => f.id !== "sana")
            .map((f) => (
              <Button key={f.id} variant="outline" aria-pressed={answer === f.id} disabled={solved && answer !== f.id} onClick={() => setAnswer(f.id)} className={chosen(answer === f.id)}>
                {f.name}
              </Button>
            ))}
        </div>
        {answer && <Status tone={solved ? "green" : "rose"}>{solved ? `Es esa. ${benchFaults.find((f) => f.id === answer)!.why}` : "Esa falla daría otras medidas. Seguí la tensión desde la batería, y no te olvides de la salida de la lámpara."}</Status>}
        <Button variant="outline" onClick={next}>
          Otra falla
        </Button>
      </div>
    </div>
  );
}

/* 4. Leer un circuito con relé. */
const PARTS: { id: string; name: string; text: string; box: [number, number, number, number] }[] = [
  { id: "bateria", name: "Batería", text: "De acá sale la corriente, y acá tiene que volver.", box: [16, 104, 84, 56] },
  { id: "fusible", name: "Fusible", text: "Protege los cables. Si pasa demasiada corriente, se quema.", box: [130, 20, 84, 40] },
  { id: "contacto", name: "Llave del relé", text: "La llave grande. Se cierra cuando la bobina la atrae.", box: [238, 20, 128, 40] },
  { id: "bocina", name: "Bocina", text: "Lo que trabaja. Consume mucho para un botón chico.", box: [386, 70, 84, 48] },
  { id: "bobina", name: "Bobina del relé", text: "Recibe la orden. Con poca corriente mueve la llave grande.", box: [244, 96, 116, 40] },
  { id: "boton", name: "Botón", text: "Conecta la bobina a masa. Por él pasa poca corriente.", box: [254, 160, 96, 40] },
  { id: "masa", name: "Chapa", text: "La vuelta hacia el negativo de la batería.", box: [16, 222, 454, 30] },
];
const WORK = ["bateria", "fusible", "contacto", "bocina", "masa"];
export function CircuitPathLab() {
  const [pressed, setPressed] = useState(false);
  const [part, setPart] = useState(PARTS[0]);
  const [path, setPath] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const done = path.length === WORK.length;
  const touch = (p: (typeof PARTS)[number]) => {
    setPart(p);
    if (done) return;
    const ok = WORK[path.length] === p.id;
    setWrong(!ok);
    if (ok) setPath([...path, p.id]);
  };
  const live = pressed ? "#dc2626" : "#334155";
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
      <div className="rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200 sm:p-4">
        <svg viewBox="0 0 486 270" role="group" aria-label="Circuito de bocina con relé" className="block h-auto w-full">
          <path d="M58 104V40H130M214 40H238M366 40H428V70M428 118V222" fill="none" stroke={live} strokeWidth={pressed ? 8 : 5} />
          <path d="M226 40V116H244M302 136V160M302 200V222" fill="none" stroke={pressed ? "#2563eb" : "#64748b"} strokeWidth={3.5} />
          <path d="M58 160V222" stroke="#334155" strokeWidth={5} />
          {PARTS.map((p) => {
            const [x, y, w, h] = p.box;
            const step = path.indexOf(p.id);
            return (
              <g key={p.id} role="button" tabIndex={0} aria-label={p.name} aria-pressed={part.id === p.id} onClick={() => touch(p)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), touch(p))} className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-blue-700">
                <rect x={x} y={y} width={w} height={h} rx={7} fill={step >= 0 ? "#bbf7d0" : p.id === "bocina" && pressed ? "#fde047" : "#ffffff"} stroke={part.id === p.id ? "#2563eb" : "#334155"} strokeWidth={part.id === p.id ? 4 : 2.5} />
                <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700}>
                  {step >= 0 ? `${step + 1}. ` : ""}
                  {p.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className={`${card} space-y-4`}>
        <Button variant="outline" aria-pressed={pressed} onClick={() => setPressed(!pressed)} className={chosen(pressed)}>
          {pressed ? "Soltar el botón" : "Apretar el botón"}
        </Button>
        <Status>{pressed ? "La bobina recibe corriente (azul), atrae la llave y pasa la corriente grande (rojo): suena la bocina." : "Botón suelto: la bobina no trabaja y la llave grande está abierta."}</Status>
        <p className="text-sm leading-relaxed">
          <strong className="font-semibold">{part.name}.</strong> {part.text}
        </p>
        <div className="space-y-2 border-t border-slate-200 pt-4">
          <p className="text-sm font-semibold">Desafío: tocá en orden por dónde pasa la corriente grande, desde la batería hasta la chapa.</p>
          <Status tone={done ? "green" : wrong ? "rose" : "slate"}>{done ? "Ese es el recorrido. Si la bocina no suena pero el relé hace clic, la falla está en este camino." : wrong ? "Por ahí no sigue. Mirá qué está unido con qué." : `Vas ${path.length} de ${WORK.length}.`}</Status>
          <Button
            variant="outline"
            onClick={() => {
              setPath([]);
              setWrong(false);
            }}
          >
            Empezar de nuevo
          </Button>
        </div>
      </div>
    </div>
  );
}

/* 6. Osciloscopio. */
const SIGNALS = [
  { id: "bateria", name: "Batería", text: "No cambia: línea plana. Acá el tester alcanza." },
  { id: "quieta", name: "Rueda quieta", text: "También plana, pero porque nada se mueve. No es una falla." },
  { id: "pulsos", name: "Rueda girando", text: "Un pulso por cada diente. Parejos: el sensor y la pieza están sanos." },
  { id: "hueco", name: "Rueda con un diente roto", text: "Falta un pulso, siempre en el mismo lugar de la vuelta." },
] as const;
export function ScopeLab() {
  const [state, setState] = useState({ signal: "bateria" as (typeof SIGNALS)[number]["id"], volts: 5, time: 2 });
  const [w, h, zero] = [600, 300, 250];
  const px = 50 / state.volts;
  let average = 0;
  const N = 1200;
  let d = "";
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 10 * state.time;
    const tooth = Math.floor(t);
    const high = t - tooth < 0.5;
    const v = state.signal === "bateria" ? 12.5 : state.signal === "quieta" ? 0.4 : high && !(state.signal === "hueco" && tooth % 8 === 5) ? 5 : 0.4;
    average += v / (N + 1);
    d += `${i ? "L" : "M"}${((i / N) * w).toFixed(1)} ${Math.max(2, zero - v * px).toFixed(1)}`;
  }
  const signal = SIGNALS.find((s) => s.id === state.signal)!;
  return (
    <div className="space-y-6">
      <div className={`${card} space-y-4`}>
        <div role="group" aria-label="Señal" className="flex flex-wrap gap-2">
          {SIGNALS.map((s) => (
            <Button key={s.id} variant="outline" aria-pressed={state.signal === s.id} onClick={() => setState({ ...state, signal: s.id })} className={chosen(state.signal === s.id)}>
              {s.name}
            </Button>
          ))}
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={signal.text} className="block h-auto w-full rounded-lg bg-slate-950">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`v${i}`} x1={i * 60} y1={0} x2={i * 60} y2={h} stroke="#334155" />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 50} x2={w} y2={i * 50} stroke={i === 5 ? "#94a3b8" : "#334155"} />
          ))}
          <text x={8} y={244} fontSize={16} fill="#e2e8f0">
            0 V
          </text>
          <path d={d} fill="none" stroke="#4ade80" strokeWidth={3} strokeLinejoin="round" />
        </svg>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-semibold">
            Cada cuadro de alto vale {state.volts} V
            <input type="range" min={1} max={5} step={1} value={state.volts} onChange={(e) => setState({ ...state, volts: Number(e.target.value) })} className="block w-full accent-slate-900" />
          </label>
          <label className="block space-y-2 text-sm font-semibold">
            Cada cuadro de ancho vale {state.time} ms
            <input type="range" min={1} max={5} step={1} value={state.time} onChange={(e) => setState({ ...state, time: Number(e.target.value) })} className="block w-full accent-slate-900" />
          </label>
        </div>
        <Status>{signal.text}</Status>
        <p className="text-sm">
          El mismo punto, con el tester: <strong className="font-semibold tabular-nums">{num(average, 1)} V</strong>. Compará “Rueda girando” con “diente roto”: en el número casi no se nota.
        </p>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Hacé entrar la señal de la batería en la pantalla y que ocupe más de la mitad del alto.", done: (s) => s.signal === "bateria" && s.volts >= 3 && s.volts <= 4 },
          { text: "En la rueda con un diente roto, mostrá al menos dos huecos.", done: (s) => s.signal === "hueco" && s.time >= 2 },
          { text: "Ampliá la rueda girando para ver menos de 11 pulsos.", done: (s) => s.signal === "pulsos" && s.time === 1 },
        ]}
      />
    </div>
  );
}
