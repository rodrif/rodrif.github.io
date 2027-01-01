"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { chargeFaults, chargeView, hiddenCases, motoSensors, type ChargeFault } from "../bench-moto";
import { AU_CODES, auCodes, auData, auMeasure, auObserve, auSwap, cylinder, fuelPressure, newAu, trims, wheelWave, type AuFault, type AuState, type Swap } from "../simulador/au";
import { CYLS, type Wheel } from "../simulador/au-circuit";
import { blinks, FI_CODES } from "../simulador/fi";
import { WheelScope } from "../simulador/_components/wheel-scope";
import { Challenges } from "./challenges";
import { card, chosen, num, Status } from "./labs-base";
import { useReducedMotion } from "./use-reduced-motion";

type Choice<T> = { id: T; name: string };
function Choices<T extends string | number>({ title, list, value, onPick }: { title: string; list: Choice<T>[]; value: T; onPick: (id: T) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {list.map((o) => (
          <Button key={o.id} variant="outline" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={chosen(value === o.id)}>
            {o.name}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
    {rows.map(([k, v]) => (
      <div key={k} className="contents">
        <dt>{k}</dt>
        <dd className="font-semibold tabular-nums">{v}</dd>
      </div>
    ))}
  </dl>
);
const Bar = ({ label, value, max, color, text }: { label: string; value: number; max: number; color: string; text: string }) => (
  <div className="space-y-1 text-sm">
    <p className="flex justify-between gap-3">
      <span className="font-semibold">{label}</span>
      <span className="tabular-nums">{text}</span>
    </p>
    <div className="h-4 overflow-hidden rounded-full bg-slate-200">
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%`, background: color }} />
    </div>
  </div>
);

/* Una causa escondida: las pruebas tachan las que no pueden ser. */
export function HiddenCaseLab({ slug }: { slug: string }) {
  const { story, causes, tests } = hiddenCases[slug];
  const [fault, setFault] = useState(causes.length - 1);
  const [done, setDone] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const alive = causes.map((_, i) => done.every((t) => tests[t].r[i] === tests[t].r[fault]));
  const left = alive.filter(Boolean).length;
  const minutes = done.reduce((sum, t) => sum + tests[t].minutes, 0);
  const solved = pick === fault;
  const next = () => {
    setFault((fault + 1 + Math.floor(Math.random() * (causes.length - 1))) % causes.length);
    setDone([]);
    setPick(null);
  };
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-base leading-relaxed text-slate-700">{story}</p>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-3`}>
          <h3 className="font-semibold">Pruebas</h3>
          {tests.map((t, i) => (
            <div key={t.name} className="space-y-1">
              <Button variant="outline" disabled={done.includes(i)} onClick={() => setDone([...done, i])} className={`${chosen(false)} w-full justify-between gap-3`}>
                <span className="min-w-0">{t.name}</span>
                <span className="shrink-0 text-slate-600">{t.minutes} min</span>
              </Button>
              {done.includes(i) && <p className="px-1 text-sm font-semibold tabular-nums">{t.r[fault]}</p>}
            </div>
          ))}
        </div>
        <div className={`${card} space-y-3`}>
          <h3 className="font-semibold">¿Qué puede ser?</h3>
          <div className="grid gap-2">
            {causes.map((c, i) => (
              <Button key={c.name} variant="outline" disabled={!alive[i] || solved} aria-pressed={pick === i} onClick={() => setPick(i)} className={`${chosen(pick === i)} ${alive[i] ? "" : "line-through"}`}>
                {c.name}
              </Button>
            ))}
          </div>
          <p className="text-sm text-slate-700">
            Quedan {left} de {causes.length}. Tiempo usado: {minutes} min. Cuando sepas cuál es, tocala.
          </p>
          {pick !== null && <Status tone={!solved ? "rose" : left === 1 ? "green" : "amber"}>{!solved ? "No era esa. Hacé otra prueba antes de cambiar piezas." : left === 1 ? `Es esa. ${causes[pick].why}` : `Era esa, pero acertaste por suerte: quedaban otras posibles. ${causes[pick].why}`}</Status>}
          <Button variant="outline" onClick={next}>
            Otra falla
          </Button>
        </div>
      </div>
    </div>
  );
}

const auto = (fault: AuFault | "sano", more: Partial<AuState>): AuState => ({ ...newAu(fault === "sano" ? null : fault), stored: [], key: true, ...more });
const codeText = (s: AuState) =>
  auCodes(s)
    .map((c) => `${c.code}, ${AU_CODES[c.code].toLowerCase()}`)
    .join("; ") || "Ninguno";

/* Acelerador electrónico. */
const PEDAL: Choice<AuFault | "sano">[] = [
  { id: "sano", name: "Todo sano" },
  { id: "corte:au-Central.A18-Pedal.3", name: "Cable de la señal A cortado" },
  { id: "pieza:auPedal:corrido", name: "Señal A corrida" },
  { id: "pieza:auCuerpo:roto", name: "Motor de la mariposa cortado" },
];
export function PedalLab() {
  const [state, setState] = useState<{ fault: AuFault | "sano"; pedal: number }>({ fault: "sano", pedal: 0 });
  const car = auto(state.fault, { running: true, pedal: state.pedal });
  const d = auData(car);
  const o = auObserve(car);
  const [a, b] = [d.appA!, d.appB!];
  const agree = Math.abs(a / 2 - b) < 0.25;
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <label className="block space-y-2 text-sm font-semibold">
            Pedal: {Math.round(state.pedal * 100)} %
            <input type="range" min={0} max={100} step={10} value={Math.round(state.pedal * 100)} onChange={(e) => setState({ ...state, pedal: Number(e.target.value) / 100 })} className="block w-full accent-slate-900" />
          </label>
          <Choices title="Falla" list={PEDAL} value={state.fault} onPick={(fault) => setState({ ...state, fault })} />
        </div>
        <div className={`${card} space-y-4`}>
          <Bar label="Pedal, señal A" value={a} max={5} color="#dc2626" text={`${num(a, 2)} V`} />
          <Bar label="Pedal, señal B" value={b} max={5} color="#2563eb" text={`${num(b, 2)} V`} />
          <Bar label="Mariposa, señal A" value={d.tpA!} max={5} color="#15803d" text={`${num(d.tpA!, 2)} V`} />
          <Facts
            rows={[
              ["¿B es la mitad de A?", agree ? "Sí" : "No: una miente"],
              ["Motor", `${o.rpm.toLocaleString("es-AR")} rpm`],
              ["Código", codeText(car)],
            ]}
          />
          <Status tone={o.emergency ? "amber" : "slate"}>{o.emergency ? "Modo de emergencia: la central no confía, o no puede mover la mariposa, y casi no acelera." : "La central confía en las señales y la mariposa sigue al pedal."}</Status>
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Con todo sano, llevá el motor a más de 5.000 vueltas.", done: (s) => s.fault === "sano" && s.pedal >= 0.9 },
          { text: "Encontrá una falla en la que las dos señales del pedal estén bien y aun así no acelere.", done: (s) => s.fault === "pieza:auCuerpo:roto" && s.pedal > 0 },
          { text: "Encontrá una falla en la que ninguna señal sea imposible, pero no coincidan.", done: (s) => s.fault === "pieza:auPedal:corrido" },
        ]}
      />
    </div>
  );
}

/* Rueda, sensor y corona. */
const WHEEL: Choice<AuFault | "sano">[] = [
  { id: "sano", name: "Todo sano" },
  { id: "corte:au-Abs.3-SensorDI.M", name: "Cable de vuelta cortado" },
  { id: "corto:au-Abs.12-SensorDI.P", name: "Cable de ida a masa" },
  { id: "pieza:auMazaDI:roto", name: "Corona dañada" },
];
export function WheelLab() {
  const [state, setState] = useState<{ fault: AuFault | "sano"; driving: boolean }>({ fault: "sano", driving: false });
  const [wheel, setWheel] = useState<Wheel>("DI");
  const car = auto(state.fault, { running: true, driving: state.driving });
  const still = { ...car, driving: false };
  const volts = (pin: string) => num(auMeasure(still, "V", `auAbs.${pin}~`, "masa").value ?? 0, 1);
  const code = auCodes(car).length > 0;
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <Choices title="Rueda delantera izquierda" list={WHEEL} value={state.fault} onPick={(fault) => setState({ ...state, fault })} />
          <Button variant="outline" aria-pressed={state.driving} onClick={() => setState({ ...state, driving: !state.driving })} className={chosen(state.driving)}>
            {state.driving ? "Andando a 40 km/h: frenar" : "Quieto: salir a andar"}
          </Button>
        </div>
        <div className={`${card} space-y-4`}>
          <Facts
            rows={[
              ["Cable de ida, quieta", `${volts("12")} V`],
              ["Cable de vuelta, quieta", `${volts("3")} V`],
              ["Velocidad que ve el módulo", `${Math.round(auData(car).vDI!)} km/h`],
              ["Código", codeText(car)],
            ]}
          />
          <Status tone={code ? "amber" : "slate"}>{code ? (state.fault === "pieza:auMazaDI:roto" ? "Quieto no había código: el circuito está sano. La falla aparece al girar." : "El código está desde que se pone la llave: es eléctrico y se busca con el tester.") : state.fault === "pieza:auMazaDI:roto" ? "Con el auto quieto todo mide bien. Salí a andar." : "Los valores son los de un circuito sano."}</Status>
        </div>
      </div>
      <WheelScope wheel={wheel} onWheel={setWheel} wave={wheelWave(car, wheel)} on />
      <Challenges
        state={state}
        challenges={[
          { text: "Encontrá la falla que no se ve con el auto quieto, y hacela aparecer.", done: (s) => s.fault === "pieza:auMazaDI:roto" && s.driving },
          { text: "Conseguí 12 V en un cable y 0 V en el otro.", done: (s) => s.fault === "corte:au-Abs.3-SensorDI.M" },
        ]}
      />
    </div>
  );
}

/* Dirección. */
const STEER: Choice<AuFault | "sano">[] = [
  { id: "sano", name: "Todo sano" },
  { id: "corte:au-Eps.2-Par.4", name: "Cable de la señal principal cortado" },
  { id: "corte:au-Eps.1-Par.6", name: "Alimentación del sensor cortada" },
  { id: "pieza:auPar:corrido", name: "Sensor corrido" },
];
export function SteerLab() {
  const [state, setState] = useState<{ fault: AuFault | "sano"; steer: -1 | 0 | 1 }>({ fault: "sano", steer: 0 });
  const car = auto(state.fault, { running: true, steer: state.steer });
  const d = auData(car);
  const sum = d.main! + d.sub!;
  const both = d.main! < 1 && d.sub! < 1;
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <Choices title="Volante" list={[{ id: -1, name: "Izquierda" }, { id: 0, name: "Derecho" }, { id: 1, name: "Derecha" }]} value={state.steer} onPick={(steer) => setState({ ...state, steer: steer as -1 | 0 | 1 })} />
          <Choices title="Falla" list={STEER} value={state.fault} onPick={(fault) => setState({ ...state, fault })} />
        </div>
        <div className={`${card} space-y-4`}>
          <Bar label="Señal principal" value={d.main!} max={5} color="#dc2626" text={`${num(d.main!, 1)} V`} />
          <Bar label="Señal secundaria" value={d.sub!} max={5} color="#2563eb" text={`${num(d.sub!, 1)} V`} />
          <Facts
            rows={[
              ["Suma", `${num(sum, 1)} V`],
              ["Dirección", auObserve(car).assist ? "Liviana" : "Dura"],
              ["Código", codeText(car)],
            ]}
          />
          <Status tone={Math.abs(sum - 5) < 0.3 ? "slate" : "amber"}>{Math.abs(sum - 5) < 0.3 ? "Suman 5 V: las dos dicen la verdad." : both ? "Faltan las dos a la vez: buscá lo que comparten." : d.main! < 1 || d.sub! < 1 ? "Falta una sola: su cable o el sensor." : "Las dos llegan, pero no suman 5 V: es el sensor."}</Status>
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Con todo sano, hacé que la principal sea mayor que la secundaria.", done: (s) => s.fault === "sano" && s.steer === 1 },
          { text: "Hacé que falten las dos señales por una sola causa.", done: (s) => s.fault === "corte:au-Eps.1-Par.6" },
          { text: "Conseguí una suma distinta de 5 V sin que falte ninguna.", done: (s) => s.fault === "pieza:auPar:corrido" },
        ]}
      />
    </div>
  );
}

/* Cruzar piezas entre los cilindros 1 y 2. */
const CYL: { id: AuFault; name: string; why: string }[] = [
  { id: "pieza:auBob1:debil", name: "La bobina", why: "Al cruzarla, la falla pasó al cilindro 2." },
  { id: "pieza:auBujia1:roto", name: "La bujía", why: "La bobina no movió la falla y la bujía sí." },
  { id: "pieza:auIny1:tapado", name: "El inyector", why: "Se mudó recién al cruzar los inyectores." },
  { id: "pieza:auValvulas1:roto", name: "El propio cilindro", why: "Ninguna pieza movió la falla: es compresión." },
];
const SWAPS: Choice<Swap>[] = [
  { id: "bobina", name: "Bobinas (5 min)" },
  { id: "bujia", name: "Bujías (10 min)" },
  { id: "inyector", name: "Inyectores (30 min)" },
];
export function CylinderLab() {
  const [fault, setFault] = useState<AuFault>(CYL[1].id);
  const [swaps, setSwaps] = useState<Swap[]>([]);
  const [pick, setPick] = useState<AuFault | null>(null);
  let car = auto(fault, {});
  for (const s of swaps) car = auSwap(car, s, "12");
  const right = pick === fault;
  const next = () => {
    const others = CYL.filter((c) => c.id !== fault);
    setFault(others[Math.floor(Math.random() * others.length)].id);
    setSwaps([]);
    setPick(null);
  };
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-base leading-relaxed text-slate-700">Código P0301, y ninguno eléctrico: falla el cilindro 1. Cruzá piezas con el 2 y mirá si la falla se muda.</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CYLS.map((n) => {
          const ok = cylinder(car, n).fires;
          return (
            <li key={n} className={`rounded-xl p-4 text-center ring-1 ${ok ? "bg-emerald-50 ring-emerald-200" : "bg-rose-50 ring-rose-300"}`}>
              <p className="font-semibold">Cilindro {n}</p>
              <p className="text-sm">{ok ? "Trabaja" : "Falla"}</p>
            </li>
          );
        })}
      </ul>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <fieldset className={`${card} space-y-2`}>
          <legend className="sr-only">Cruzar</legend>
          <p className="text-sm font-semibold">Cruzar entre el 1 y el 2</p>
          {SWAPS.map((s) => (
            <Button key={s.id} variant="outline" aria-pressed={swaps.includes(s.id)} onClick={() => setSwaps(swaps.includes(s.id) ? swaps.filter((x) => x !== s.id) : [...swaps, s.id])} className={`${chosen(swaps.includes(s.id))} w-full`}>
              {s.name}
              {swaps.includes(s.id) && ": ya cruzado"}
            </Button>
          ))}
        </fieldset>
        <div className={`${card} space-y-2`}>
          <p className="text-sm font-semibold">¿Qué falla?</p>
          {CYL.map((c) => (
            <Button key={c.id} variant="outline" disabled={right} aria-pressed={pick === c.id} onClick={() => setPick(c.id)} className={`${chosen(pick === c.id)} w-full`}>
              {c.name}
            </Button>
          ))}
          {pick && <Status tone={right ? "green" : "rose"}>{right ? `Es eso. ${CYL.find((c) => c.id === pick)!.why}` : "No coincide con lo que se ve al cruzar. Si la pieza fuera mala, la falla la seguiría."}</Status>}
          <Button variant="outline" onClick={next}>
            Otro motor
          </Button>
        </div>
      </div>
    </div>
  );
}

/* Corrección de mezcla. */
const MIX: Choice<AuFault | "sano">[] = [
  { id: "sano", name: "Todo sano" },
  { id: "pieza:auVacio:roto", name: "Manguera de vacío rajada" },
  { id: "pieza:auMaf:sucio", name: "Medidor de aire sucio" },
  { id: "pieza:auBomba:baja", name: "Poca presión de nafta" },
  { id: "pieza:auRegulador:alta", name: "Demasiada presión" },
  { id: "pieza:auEct:corrido", name: "Sensor de temperatura que miente" },
];
export function TrimLab() {
  const [state, setState] = useState<{ fault: AuFault | "sano"; pedal: number }>({ fault: "sano", pedal: 0 });
  const car = auto(state.fault, { running: true, pedal: state.pedal });
  const [idle, load] = [0, 0.4].map((pedal) => trims(auto(state.fault, { running: true, pedal })));
  const now = trims(car);
  const d = auData(car);
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <Choices title="Motor" list={[{ id: 0, name: "En ralentí" }, { id: 0.4, name: "Acelerando" }]} value={state.pedal} onPick={(pedal) => setState({ ...state, pedal })} />
          <Choices title="Falla" list={MIX} value={state.fault} onPick={(fault) => setState({ ...state, fault })} />
        </div>
        <div className={`${card} space-y-4`}>
          <svg viewBox="0 0 400 78" role="img" aria-label={`Corrección ${num(now, 2)}`} className="block h-auto w-full">
            <rect x={10} y={24} width={114} height={22} fill="#fecaca" />
            <rect x={124} y={24} width={171} height={22} fill="#bbf7d0" />
            <rect x={295} y={24} width={95} height={22} fill="#fecaca" />
            <path d="M200 18V52" stroke="#0f172a" strokeWidth={2} />
            <rect x={10 + (now - 0.5) * 380 - 4} y={14} width={8} height={42} rx={3} fill="#0f172a" />
            <text x={66} y={70} textAnchor="middle" fontSize={14}>
              quita nafta
            </text>
            <text x={200} y={70} textAnchor="middle" fontSize={14}>
              1,00
            </text>
            <text x={340} y={70} textAnchor="middle" fontSize={14}>
              agrega nafta
            </text>
          </svg>
          <Facts
            rows={[
              ["Corrección ahora", num(now, 2)],
              ["En ralentí / acelerando", `${num(idle, 2)} / ${num(load, 2)}`],
              ["Medidor de aire", `${num(d.maf!, 2)} V`],
              ["Presión de nafta", `${fuelPressure(car)} kPa`],
              ["Temperatura que cree", `${Math.round(d.ect!)} °C`],
              ["Código", codeText(car)],
            ]}
          />
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Encontrá la causa de mezcla pobre que mejora al acelerar.", done: (s) => s.fault === "pieza:auVacio:roto" && s.pedal > 0 },
          { text: "Encontrá la que empeora al acelerar.", done: (s) => s.fault === "pieza:auBomba:baja" && s.pedal > 0 },
          { text: "Encontrá una falla que gaste de más y no deje ningún código.", done: (s) => s.fault === "pieza:auEct:corrido" },
        ]}
      />
    </div>
  );
}

/* Carga de la moto. */
export function ChargeLab() {
  const [state, setState] = useState<{ rpm: number; fault: ChargeFault }>({ rpm: 1500, fault: "sana" });
  const v = chargeView(state.rpm, state.fault);
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <label className="block space-y-2 text-sm font-semibold">
            Vueltas: {state.rpm.toLocaleString("es-AR")}
            <input type="range" min={1500} max={5000} step={500} value={state.rpm} onChange={(e) => setState({ ...state, rpm: Number(e.target.value) })} className="block w-full accent-slate-900" />
          </label>
          <Choices title="Falla" list={chargeFaults} value={state.fault} onPick={(fault) => setState({ ...state, fault })} />
        </div>
        <div className={`${card} space-y-4`}>
          <Bar label="Cable Blanco, alternador" value={v.white} max={30} color="#94a3b8" text={`${num(v.white)} V~`} />
          <Bar label="Salida del regulador" value={v.regulator} max={20} color="#dc2626" text={`${num(v.regulator)} V`} />
          <Bar label="Batería" value={v.battery} max={20} color="#0284c7" text={`${num(v.battery)} V`} />
          <Bar label="Cable Amarillo, luces" value={v.lights} max={20} color="#ca8a04" text={`${num(v.lights)} V~`} />
          <Status tone={state.rpm < 5000 ? "slate" : v.lights > 14 || v.battery < 13 ? "amber" : "green"}>{state.rpm < 5000 ? "El manual pide medir a 5.000 vueltas. Con menos, hasta una moto sana puede parecer fallada." : v.lights > 14 ? "Las luces reciben tensión de más: se van a quemar. Y además no carga." : v.battery < 13 ? "La batería no recibe carga. Seguí la cadena: ¿genera?, ¿sale?, ¿llega?" : "Carga bien y las luces reciben lo justo."}</Status>
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Mostrá una carga sana, medida como pide el manual.", done: (s) => s.fault === "sana" && s.rpm === 5000 },
          { text: "A 5.000 vueltas, encontrá la falla en la que el alternador no genera.", done: (s) => s.fault === "bobina" && s.rpm === 5000 },
          { text: "A 5.000 vueltas, encontrá la que quema lámparas y descarga la batería.", done: (s) => s.fault === "masa" && s.rpm === 5000 },
        ]}
      />
    </div>
  );
}

/* Luz de falla. */
export function BlinkLab() {
  const reduced = useReducedMotion();
  const [at, setAt] = useState(4);
  const [step, setStep] = useState(-1);
  const [answer, setAnswer] = useState<number | null>(null);
  const [notes, setNotes] = useState(false);
  const [code, name] = FI_CODES[at];
  const sequence = blinks([code]);
  useEffect(() => {
    if (step < 0) return;
    const list = blinks([FI_CODES[at][0]]);
    const id = window.setTimeout(() => setStep(step + 1 < list.length ? step + 1 : -1), list[step].ms);
    return () => window.clearTimeout(id);
  }, [step, at]);
  const lit = step >= 0 && sequence[step].on;
  const words = [...Array.from({ length: Math.floor(code / 10) }, () => "largo"), ...Array.from({ length: code % 10 }, () => "corto")].join(", ");
  const next = () => {
    setAt((at + 1 + Math.floor(Math.random() * (FI_CODES.length - 1))) % FI_CODES.length);
    setStep(-1);
    setAnswer(null);
    setNotes(false);
  };
  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <div className={`${card} space-y-4 text-center`}>
        <svg viewBox="0 0 200 130" role="img" aria-label={lit ? "Luz de falla encendida" : "Luz de falla apagada"} className="mx-auto block h-auto w-56">
          <rect x={10} y={10} width={180} height={110} rx={16} fill="#0f172a" />
          {lit && <circle cx={100} cy={65} r={48} fill="#f59e0b" opacity={0.3} />}
          <circle cx={100} cy={65} r={30} fill={lit ? "#fbbf24" : "#334155"} stroke="#64748b" strokeWidth={3} />
        </svg>
        <div className="flex flex-wrap justify-center gap-2">
          <Button disabled={step >= 0 || reduced} onClick={() => setStep(0)}>
            {step >= 0 ? "Contá los parpadeos…" : "Ver los parpadeos"}
          </Button>
          <Button variant="outline" onClick={() => setNotes(true)}>
            Mostrarlos anotados
          </Button>
        </div>
        {(notes || reduced) && <Status>{words}.</Status>}
        <p className="text-sm text-slate-700">Largo vale 10. Corto vale 1.</p>
      </div>
      <div className={`${card} space-y-3`}>
        <p className="font-semibold">¿Qué código es?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {FI_CODES.map(([n, text]) => (
            <Button key={n} variant="outline" aria-pressed={answer === n} disabled={answer === code} onClick={() => setAnswer(n)} className={chosen(answer === n)}>
              {n}: {text}
            </Button>
          ))}
        </div>
        {answer !== null && <Status tone={answer === code ? "green" : "rose"}>{answer === code ? `Sí: ${words}. Hay que mirar el circuito de ${name.toLowerCase()}, no cambiar la pieza todavía.` : "No es ese. Volvé a mirarlo: primero contá los largos."}</Status>}
        <Button variant="outline" onClick={next}>
          Otro código
        </Button>
      </div>
    </div>
  );
}

/* Sensores de la moto. */
export function SensorLab() {
  const [state, setState] = useState({ sensor: motoSensors[0].id, t: 0, lies: false });
  const s = motoSensors.find((x) => x.id === state.sensor)!;
  const shown = state.lies ? (s.id === "temperatura" ? Math.max(0, state.t * 0.25) : Math.min(1, state.t + (s.id === "acelerador" ? 0.22 : 0.85))) : state.t;
  const volts = s.volts(shown);
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className={`${card} space-y-5`}>
          <Choices title="Sensor" list={motoSensors} value={state.sensor} onPick={(sensor) => setState({ ...state, sensor, t: 0 })} />
          <label className="block space-y-2 text-sm font-semibold">
            En la realidad: {s.real(state.t)}
            <input type="range" min={0} max={100} step={5} value={Math.round(state.t * 100)} onChange={(e) => setState({ ...state, t: Number(e.target.value) / 100 })} className="block w-full accent-slate-900" />
            <span className="flex justify-between text-xs font-normal">
              <span>{s.ends[0]}</span>
              <span>{s.ends[1]}</span>
            </span>
          </label>
          <Button variant="outline" aria-pressed={state.lies} onClick={() => setState({ ...state, lies: !state.lies })} className={chosen(state.lies)}>
            {state.lies ? "Este sensor miente" : "Hacer que mienta"}
          </Button>
        </div>
        <div className={`${card} space-y-4`}>
          <Bar label="Señal" value={volts} max={5} color="#15803d" text={`${num(volts, 2)} V`} />
          <Facts
            rows={[
              ["En la realidad", s.real(state.t)],
              ["Lo que cree la central", s.real(shown)],
              ["Código", "Ninguno"],
            ]}
          />
          <p className="text-sm">
            <strong className="font-semibold">Sano:</strong> {s.rule}
          </p>
          <Status tone={state.lies ? "rose" : "slate"}>{state.lies ? `${s.lie} El valor es posible, así que no hay código.` : "Lo que cree la central coincide con la realidad."}</Status>
        </div>
      </div>
      <Challenges
        state={state}
        challenges={[
          { text: "Llevá el acelerador a fondo y comprobá que da entre 4,1 y 4,8 V.", done: (x) => x.sensor === "acelerador" && x.t === 1 && !x.lies },
          { text: "Con el puño suelto, hacé que la central crea que estás acelerando.", done: (x) => x.sensor === "acelerador" && x.t === 0 && x.lies },
          { text: "Con el aceite a más de 80 °C, hacé que la central crea que está fría.", done: (x) => x.sensor === "temperatura" && x.t >= 0.7 && x.lies },
        ]}
      />
    </div>
  );
}
