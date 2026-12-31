"use client";

import { Button } from "@/components/ui/button";
import { carModules, carWires, wireAt, type CarModule } from "../car-net.ts";
import type { CarState } from "../car.ts";
import type { Color } from "./board.tsx";
import type { NetSelection } from "./net-view.tsx";

/* Un pin: tocarlo pone la punta que sigue. */
function PinRow({ module, side, probes, onPin }: { module: CarModule; side: "" | "~"; probes: Record<Color, string | null>; onPin: (point: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(carModules[module].pins).map(([pin, p]) => {
        const point = `${module}.${pin}${side}`;
        const tone = probes.red === point ? "border-red-600 bg-red-600 text-white" : probes.black === point ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-slate-100";
        return (
          <button key={pin} type="button" aria-pressed={probes.red === point || probes.black === point} aria-label={`Medir en el pin ${pin}, ${p.label}${side ? "" : ", lado del módulo"}`} onClick={() => onPin(point)} className={`min-h-11 rounded-md border px-3 py-1 text-left text-sm leading-tight ${tone}`}>
            <span className="font-semibold">Pin {pin}</span>
            <span className="block text-xs">
              {p.label} · {p.color}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function CarDetail({
  car,
  selection,
  probes,
  feedback,
  fuse,
  onPin,
  onUnplug,
  onPlug,
  onReplace,
  onRepair,
  onWire,
  onFuse,
}: {
  car: CarState;
  selection: NetSelection;
  probes: Record<Color, string | null>;
  feedback: string | null;
  /* Lo que se vio al mirar el fusible. */
  fuse: string | null;
  onPin: (point: string) => void;
  onUnplug: (m: CarModule) => void;
  onPlug: (m: CarModule) => void;
  onReplace: (m: CarModule) => void;
  onRepair: (wire: string) => void;
  onWire: (wire: string) => void;
  onFuse: () => void;
}) {
  const id = selection?.kind === "module" ? selection.id : null;
  const wire = selection?.kind === "wire" ? carWires.find((w) => w.id === selection.id) : null;
  const m = id && carModules[id];
  const off = id !== null && car.unplugged.includes(id);
  return (
    <section aria-labelledby="seleccion-auto" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 id="seleccion-auto" className="text-lg font-semibold">
        {m ? m.name : wire ? "Cable seleccionado" : "Módulo o cable"}
      </h2>
      {!selection && <p className="text-sm leading-relaxed text-slate-600">Tocá un módulo del dibujo para medir en sus pines, o un cable para repararlo.</p>}
      {wire && (
        <>
          <p className="text-base">{wire.name}.</p>
          <p className="text-sm text-slate-700">Zona: {wire.zone}. Al repararlo se revisa todo el mazo de esa zona.</p>
          <Button variant="outline" onClick={() => onRepair(wire.id)} className="w-full">
            Reparar cable
          </Button>
        </>
      )}
      {id && m && (
        <>
          <p className="text-sm leading-relaxed text-slate-700">
            {m.place}. {m.note}
          </p>
          {m.connector && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg p-3 ring-1 ring-slate-200">
              <p className="text-sm">
                {m.connector}: <strong className="font-semibold">{off ? "desconectado" : "conectado"}</strong>
              </p>
              <Button variant="outline" onClick={() => (off ? onPlug(id) : onUnplug(id))} className="h-9">
                {off ? "Conectar" : "Desconectar"}
              </Button>
            </div>
          )}
          {id === "srs" ? (
            <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">En el airbag no se mide: una punta mal puesta lo puede disparar. Medí la red desde el conector de diagnóstico.</p>
          ) : (
            <>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">{off ? (id === "c201" ? "Lado del habitáculo" : "Lado del cableado") : "Pines"}</h3>
                <PinRow module={id} side="~" probes={probes} onPin={onPin} />
              </div>
              {off && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{id === "c201" ? "Lado del vano motor" : "Lado del módulo"}</h3>
                  <PinRow module={id} side="" probes={probes} onPin={onPin} />
                </div>
              )}
            </>
          )}
          {id === "fusibles" ? (
            <div className="space-y-2">
              <Button variant="outline" onClick={onFuse} className="w-full">
                Sacar y mirar el Nº 11
              </Button>
              {fuse && (
                <p role="status" className="text-sm font-semibold">
                  {fuse}
                </p>
              )}
              <Button variant="outline" onClick={() => onReplace(id)} className="w-full">
                Cambiar el fusible Nº 11
              </Button>
            </div>
          ) : (
            m.minutes > 0 && (
              <Button variant="outline" onClick={() => onReplace(id)} className="w-full">
                Cambiar por uno nuevo
              </Button>
            )
          )}
          {Object.keys(m.pins).some((pin) => wireAt(id, pin)) && (
            <details className="text-sm">
              <summary className="cursor-pointer font-semibold">Cables de este conector</summary>
              <ul className="mt-2 space-y-1">
                {carWires
                  .filter((w) => Object.keys(m.pins).some((pin) => [w.from, w.to].some((n) => n.replace("~", "") === `${id}.${pin}`)))
                  .map((w) => (
                    <li key={w.id}>
                      <button type="button" onClick={() => onWire(w.id)} className="min-h-9 w-full rounded-md px-2 text-left underline hover:bg-slate-100">
                        {w.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </details>
          )}
        </>
      )}
      {feedback && (
        <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm leading-relaxed">
          {feedback}
        </p>
      )}
    </section>
  );
}
