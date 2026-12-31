import Link from "next/link";
import { Button } from "@/components/ui/button";
import { observe, type BikeState } from "../bike.ts";
import { allConnectors, allWires, parts, type PartId } from "../circuit.ts";
import type { Selection } from "./board.tsx";

type Status = { relay: boolean; lamp: boolean; motor: "quieto" | "lento" | "gira" };

const MOTOR_TEXT = { quieto: "quieto", lento: "gira lento", gira: "gira" } as const;

export function ControlRow({
  bike,
  onKey,
  onStart,
  onClutch,
  onNeutral,
}: {
  bike: BikeState;
  onKey: () => void;
  onStart: () => void;
  onClutch: () => void;
  onNeutral: () => void;
}) {
  const buttons = [
    { label: `Llave: ${bike.key ? "ON" : "OFF"}`, on: bike.key, onClick: onKey },
    { label: `Botón de arranque: ${bike.start ? "Pulsado" : "Suelto"}`, on: bike.start, onClick: onStart },
    { label: `Embrague: ${bike.clutch ? "apretado" : "suelto"}`, on: bike.clutch, onClick: onClutch },
    { label: `Cambio: ${bike.neutral ? "punto muerto" : "con marcha"}`, on: !bike.neutral, onClick: onNeutral },
  ];
  return (
    <section aria-label="La moto" className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 md:flex md:items-center">
      {buttons.map((b) => (
        <Button key={b.label} variant="outline" aria-pressed={b.on} onClick={b.onClick} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${b.on ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800" : "bg-white text-slate-900"}`}>
          {b.label}
        </Button>
      ))}
    </section>
  );
}

export function StatusStrip({ status, notice }: { status: Status; notice: string | null }) {
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-slate-200">
        <li>{status.lamp ? "Testigo encendido" : "Testigo apagado"}</li>
        <li>{status.relay ? "Relé: clic (cerrado)" : "Relé: sin accionar"}</li>
        <li>Motor de arranque: {MOTOR_TEXT[status.motor]}</li>
      </ul>
      {notice && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-900 ring-1 ring-rose-200">
          {notice}
        </p>
      )}
    </div>
  );
}

export function SelectionPanel({
  bike,
  selection,
  feedback,
  onUnplug,
  onPlug,
  onReplace,
  onRepairWire,
}: {
  bike: Pick<BikeState, "unplugged">;
  selection: Selection;
  feedback: string | null;
  onUnplug: (id: string) => void;
  onPlug: (id: string) => void;
  onReplace: (part: PartId) => void;
  onRepairWire: (id: string) => void;
}) {
  return (
    <section id="seleccion" aria-labelledby="seleccion-titulo" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 id="seleccion-titulo" className="text-lg font-semibold">
        Pieza seleccionada
      </h3>
      {!selection && <p className="text-sm leading-relaxed text-slate-600">Tocá una pieza o un cable del tablero para verlo acá.</p>}
      {selection?.kind === "part" && <PartDetail bike={bike} part={selection.id} onUnplug={onUnplug} onPlug={onPlug} onReplace={onReplace} />}
      {selection?.kind === "wire" && (
        <div className="space-y-3">
          <p className="font-semibold">{allWires.find((w) => w.id === selection.id)?.name}</p>
          {allWires.find((w) => w.id === selection.id)?.sealed ? (
            <p className="text-sm leading-relaxed text-slate-700">Viene con la bobina: se cambia junto con ella.</p>
          ) : (
            <Button variant="outline" onClick={() => onRepairWire(selection.id)} className="w-full">
              Reparar cable
            </Button>
          )}
        </div>
      )}
      {feedback && (
        <p role="status" className="rounded-lg bg-slate-50 p-3 text-sm font-semibold">
          {feedback}
        </p>
      )}
    </section>
  );
}

function PartDetail({
  bike,
  part,
  onUnplug,
  onPlug,
  onReplace,
}: {
  bike: Pick<BikeState, "unplugged">;
  part: PartId;
  onUnplug: (id: string) => void;
  onPlug: (id: string) => void;
  onReplace: (part: PartId) => void;
}) {
  const own = allConnectors.filter((c) => c.part === part);
  return (
    <div className="space-y-4">
      <div>
        <p className="font-semibold">{parts[part].name}</p>
        <p className="text-sm leading-relaxed text-slate-600">{parts[part].note}</p>
      </div>
      {own.length > 0 && (
        <ul className="space-y-2">
          {own.map((c) => {
            const off = bike.unplugged.includes(c.id);
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                <span>
                  {c.name}: <strong className="font-semibold">{off ? "desconectado" : "conectado"}</strong>
                </span>
                <Button variant="outline" size="sm" onClick={() => (off ? onPlug(c.id) : onUnplug(c.id))}>
                  {off ? "Conectar" : "Desconectar"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <Button variant="outline" onClick={() => onReplace(part)} className="w-full">
        {parts[part].action ?? "Cambiar por una nueva"}
      </Button>
    </div>
  );
}

export function InvoicePanel({ bill, note }: { bill: { minutes: number; labour: number; materials: number; hints: number; total: number }; note: string }) {
  return (
    <section aria-labelledby="factura" className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 id="factura" className="text-lg font-semibold">
        Factura
      </h3>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt>Minutos de taller</dt>
        <dd className="text-right tabular-nums">{bill.minutes} min</dd>
        <dt>Mano de obra</dt>
        <dd className="text-right tabular-nums">{bill.labour} créditos</dd>
        <dt>Repuestos</dt>
        <dd className="text-right tabular-nums">{bill.materials} créditos</dd>
        {bill.hints > 0 && (
          <>
            <dt>Pistas</dt>
            <dd className="text-right tabular-nums">{bill.hints} créditos</dd>
          </>
        )}
        <dt className="font-semibold">Total</dt>
        <dd className="text-right text-base font-semibold tabular-nums">{bill.total} créditos</dd>
      </dl>
      <p className="text-xs leading-relaxed text-slate-600">{note}</p>
    </section>
  );
}

export function DeliveryPanel({
  state,
  openMotor = false,
  vehicle = "moto",
  reason,
  lesson,
  explanation,
  measured,
  changed,
  unnecessary,
  total,
  best,
  free,
  onDeliver,
  onNext,
  onRepeat,
}: {
  state: "idle" | "refused" | "done";
  openMotor?: boolean;
  vehicle?: "moto" | "auto";
  /* Por qué no se puede entregar, si se sabe. */
  reason?: string | null;
  lesson?: { href: string; title: string };
  explanation: string;
  measured: number;
  changed: number;
  unnecessary: number;
  total: number;
  best: number | undefined;
  free: boolean;
  onDeliver: () => void;
  onNext: () => void;
  onRepeat: () => void;
}) {
  const deliverText = vehicle === "auto" ? "Entregar el auto" : "Entregar la moto";
  return (
    <section aria-labelledby="entrega" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 id="entrega" className="text-lg font-semibold">
        {deliverText}
      </h3>
      {state !== "done" && (
        <>
          <Button onClick={onDeliver} className="w-full">
            {deliverText}
          </Button>
          {state === "refused" && (
            <p role="status" className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-900 ring-1 ring-rose-200">
              {reason ? `Todavía no. ${reason}` : "Todavía no: algo no funciona bien o quedó desconectado. Probá arranque, frenos, giros, bocina y luces, y medí la carga, y escuchá el motor en marcha."}{openMotor && " El motor está desarmado."}
            </p>
          )}
        </>
      )}
      {state === "done" && (
        <div role="status" className="space-y-3 text-sm leading-relaxed">
          <p className="rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-900 ring-1 ring-emerald-200">Caso resuelto.</p>
          <p>{explanation}</p>
          {lesson && (
            <Link href={lesson.href} className="inline-block font-semibold underline">
              Para repasar: {lesson.title}
            </Link>
          )}
          <ul className="space-y-1">
            <li>Mediciones hechas: {measured}</li>
            <li>
              Piezas y cables cambiados: {changed} ({unnecessary} sin necesidad)
            </li>
            <li>
              Total de la factura: {total} créditos
              {best !== undefined && ` · Mejor: ${best} créditos`}
            </li>
          </ul>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={onNext}>
              {!free ? "Otro caso" : vehicle === "auto" ? "Nuevo auto" : "Nueva moto"}
            </Button>
            <Button variant="outline" onClick={onRepeat}>
              {free ? "Repetir esta falla" : "Repetir"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

export function LogPanel({ entries }: { entries: string[] }) {
  return (
    <details className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <summary className="cursor-pointer text-lg font-semibold">Lo que hiciste ({entries.length})</summary>
      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Todavía no hiciste mediciones ni cambios.</p>
      ) : (
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          {entries.map((entry, i) => (
            <li key={i}>{entry}</li>
          ))}
        </ol>
      )}
    </details>
  );
}

export function LightsRow({
  bike,
  onKey,
  onBrakeFront,
  onBrakeRear,
  onTurn,
  onHorn,
}: {
  bike: BikeState;
  onKey: () => void;
  onBrakeFront: () => void;
  onBrakeRear: () => void;
  onTurn: (turn: BikeState["turn"]) => void;
  onHorn: () => void;
}) {
  const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
  const off = "bg-white text-slate-900";
  const turns: { id: BikeState["turn"]; label: string }[] = [
    { id: "izquierda", label: "Giro izq." },
    { id: "centro", label: "Sin giro" },
    { id: "derecha", label: "Giro der." },
  ];
  return (
    <section aria-label="Luces y bocina" className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 md:flex md:items-center">
      <Button variant="outline" aria-pressed={bike.key} onClick={onKey} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.key ? on : off}`}>
        Llave: {bike.key ? "ON" : "OFF"}
      </Button>
      <Button variant="outline" aria-pressed={bike.brakeFront} onClick={onBrakeFront} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.brakeFront ? on : off}`}>
        Freno delantero: {bike.brakeFront ? "apretado" : "suelto"}
      </Button>
      <Button variant="outline" aria-pressed={bike.brakeRear} onClick={onBrakeRear} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.brakeRear ? on : off}`}>
        Freno trasero: {bike.brakeRear ? "pisado" : "suelto"}
      </Button>
      <div role="group" aria-label="Giro" className="col-span-2 flex flex-[1.6] gap-1">
        {turns.map((t) => (
          <Button key={t.id} variant="outline" aria-pressed={bike.turn === t.id} onClick={() => onTurn(t.id)} className={`h-auto min-h-9 flex-1 whitespace-normal px-1 py-1 text-xs leading-tight sm:text-sm ${bike.turn === t.id ? on : off}`}>
            {t.label}
          </Button>
        ))}
      </div>
      <Button variant="outline" aria-pressed={bike.horn} onClick={onHorn} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.horn ? on : off}`}>
        Bocina: {bike.horn ? "pulsada" : "suelta"}
      </Button>
    </section>
  );
}

const LAMP_NAMES = { giroDI: "delantero izq.", giroDD: "delantero der.", giroTI: "trasero izq.", giroTD: "trasero der." } as const;

export function LightsStatus({
  stable,
  notice,
}: {
  stable: { stop: string; turns: Record<keyof typeof LAMP_NAMES, string>; horn: string; fastBlink: boolean; turn: BikeState["turn"] };
  notice: string | null;
}) {
  const lit = (Object.keys(LAMP_NAMES) as (keyof typeof LAMP_NAMES)[]).filter((k) => stable.turns[k] !== "apagada");
  const blink = stable.turn === "centro" ? null : stable.fastBlink ? "parpadea rápido" : "parpadea";
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-slate-200">
        <li>Luz de freno: {stable.stop}</li>
        <li>
          Giros: {lit.length === 0 ? "apagados" : lit.map((k) => `${LAMP_NAMES[k]}${stable.turns[k] === "débil" ? " (débil)" : ""}`).join(", ")}
          {blink && lit.length > 0 ? `, ${blink}` : ""}
        </li>
        <li>Bocina: {stable.horn}</li>
      </ul>
      {notice && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-900 ring-1 ring-rose-200">
          {notice}
        </p>
      )}
    </div>
  );
}

export function CargaRow({
  bike,
  onKey,
  onStart,
  onRpm,
  onRpmCommit,
  onHeadlight,
  onBrakeRear,
}: {
  bike: BikeState;
  onKey: () => void;
  onStart: () => void;
  onRpm: (rpm: number) => void;
  onRpmCommit: () => void;
  onHeadlight: (headlight: BikeState["headlight"]) => void;
  onBrakeRear: () => void;
}) {
  const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
  const off = "bg-white text-slate-900";
  return (
    <section aria-label="Carga y faro" className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 md:flex md:items-center">
      <Button variant="outline" aria-pressed={bike.key} onClick={onKey} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.key ? on : off}`}>
        Llave: {bike.key ? "ON" : "OFF"}
      </Button>
      <Button variant="outline" aria-pressed={bike.running} onClick={onStart} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.running ? on : off}`}>
        {bike.running ? "Apagar" : "Arrancar"}
      </Button>
      <label className="col-span-2 flex flex-1 items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold md:col-span-1">
        <span className="whitespace-nowrap">Acelerador: {bike.rpm.toLocaleString("es-AR")} rpm</span>
        <input
          type="range"
          min={1500}
          max={8000}
          step={500}
          value={bike.rpm}
          disabled={!bike.running}
          aria-label="Acelerador"
          onChange={(e) => onRpm(Number(e.target.value))}
          onPointerUp={onRpmCommit}
          onKeyUp={onRpmCommit}
          className="min-w-0 flex-1 accent-slate-900"
        />
      </label>
      <div role="group" aria-label="Luz" className="flex flex-1 gap-1">
        {(["baja", "alta"] as const).map((h) => (
          <Button key={h} variant="outline" aria-pressed={bike.headlight === h} onClick={() => onHeadlight(h)} className={`h-auto min-h-9 flex-1 whitespace-normal px-1 py-1 text-xs leading-tight sm:text-sm ${bike.headlight === h ? on : off}`}>
            Luz {h === "baja" ? "baja" : "alta"}
          </Button>
        ))}
      </div>
      <Button variant="outline" aria-pressed={bike.brakeRear} onClick={onBrakeRear} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.brakeRear ? on : off}`}>
        Freno trasero: {bike.brakeRear ? "pisado" : "suelto"}
      </Button>
    </section>
  );
}

const GLOW_TEXT = { encendida: "encendido", débil: "débil", apagada: "apagado" } as const;

export function CargaStatus({ stable, bike, notice, facts = [] }: { stable: ReturnType<typeof observe>; bike: BikeState; notice: string | null; facts?: string[] }) {
  const faro = bike.headlight === "alta" ? stable.high : stable.lowBeam;
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-slate-200">
        <li>{bike.running ? `Motor: en marcha a ${bike.rpm.toLocaleString("es-AR")} rpm` : "Motor: apagado"}</li>
        <li>{`Luz ${bike.headlight}: ${faro}`}</li>
        <li>{`Posición: ${stable.tail}`}</li>
        <li>{`Tablero: ${GLOW_TEXT[stable.dash]}`}</li>
        <li>{`Testigo de alta: ${GLOW_TEXT[stable.highLamp]}`}</li>
        {facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {stable.glare && <p className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-950 ring-1 ring-amber-200">Las luces alumbran de más.</p>}
      {notice && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-900 ring-1 ring-rose-200">
          {notice}
        </p>
      )}
    </div>
  );
}

export function EncendidoRow({
  bike,
  onKey,
  onStart,
  onRpm,
  onRpmCommit,
  onSpark,
}: {
  bike: BikeState;
  onKey: () => void;
  onStart: () => void;
  onRpm: (rpm: number) => void;
  onRpmCommit: () => void;
  onSpark: () => void;
}) {
  const on = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
  const off = "bg-white text-slate-900";
  const pressed = bike.start || bike.running;
  return (
    <section aria-label="Encendido" className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 md:flex md:items-center">
      <Button variant="outline" aria-pressed={bike.key} onClick={onKey} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${bike.key ? on : off}`}>
        Llave: {bike.key ? "ON" : "OFF"}
      </Button>
      <Button variant="outline" aria-pressed={pressed} onClick={onStart} className={`h-auto min-h-9 flex-1 whitespace-normal px-2 py-1 leading-tight ${pressed ? on : off}`}>
        {bike.running ? "Apagar" : "Dar arranque"}
      </Button>
      <label className="col-span-2 flex flex-1 items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold md:col-span-1">
        <span className="whitespace-nowrap">Acelerador: {bike.rpm.toLocaleString("es-AR")} rpm</span>
        <input
          type="range"
          min={1500}
          max={8000}
          step={500}
          value={bike.rpm}
          disabled={!bike.running}
          aria-label="Acelerador"
          onChange={(e) => onRpm(Number(e.target.value))}
          onPointerUp={onRpmCommit}
          onKeyUp={onRpmCommit}
          className="min-w-0 flex-1 accent-slate-900"
        />
      </label>
      <Button variant="outline" onClick={onSpark} className="h-auto min-h-9 flex-1 whitespace-normal bg-white px-2 py-1 leading-tight">
        Probar chispa
      </Button>
    </section>
  );
}

export function EncendidoStatus({ bike, notice, facts = [] }: { bike: BikeState; notice: string | null; facts?: string[] }) {
  const motor = observe(bike).motor;
  const text = bike.running
    ? `Motor: en marcha a ${bike.rpm.toLocaleString("es-AR")} rpm`
    : bike.start && motor === "gira"
      ? "Motor: gira, pero no arranca"
      : motor === "gira"
        ? "Motor: gira"
        : motor === "lento"
          ? "Motor: gira lento"
          : "Motor: apagado";
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm font-semibold shadow-sm ring-1 ring-slate-200">
        <li>{text}</li>
        {facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {notice && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-900 ring-1 ring-rose-200">
          {notice}
        </p>
      )}
    </div>
  );
}
