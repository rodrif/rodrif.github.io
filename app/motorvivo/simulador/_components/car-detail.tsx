"use client";

import { Button } from "@/components/ui/button";
import { carModules, carWires, wireAt, type CarModule } from "../car-net.ts";
import type { CarState } from "../car.ts";
import type { Color } from "./board.tsx";
import type { NetSelection } from "./net-view.tsx";
import { ProbePicker } from "./probe-picker.tsx";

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

/* Pines y conector del módulo elegido, pegados al dibujo. */
export function PinStrip({ car, module, probes, active, onPick, onPin, onGround, onUnplug, onPlug }: { car: CarState; module: CarModule; probes: Record<Color, string | null>; active: Color; onPick: (color: Color) => void; onPin: (point: string) => void; onGround: () => void; onUnplug: (m: CarModule) => void; onPlug: (m: CarModule) => void }) {
  const m = carModules[module];
  const off = car.unplugged.includes(module);
  const grounded = probes.red === "masa" || probes.black === "masa";
  return (
    <section aria-labelledby="pines-modulo" className="space-y-3 rounded-lg bg-slate-100 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pines-modulo" className="text-base font-semibold">
          Pines: {m.name}
        </h2>
        {m.connector && (
          <Button variant="outline" onClick={() => (off ? onPlug(module) : onUnplug(module))} className="h-9 bg-white">
            {off ? "Conectar" : "Desconectar"}
          </Button>
        )}
      </div>
      {module === "srs" ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">En el airbag no se mide: una punta mal puesta lo puede disparar. Medí la red desde el conector de diagnóstico.</p>
      ) : (
        <>
          <ProbePicker active={active} onPick={onPick} />
          <div className="space-y-2">
            {off && <h3 className="text-sm font-semibold">{module === "c201" ? "Lado del habitáculo" : "Lado del cableado"}</h3>}
            <div className="flex flex-wrap gap-2">
              <PinRow module={module} side="~" probes={probes} onPin={onPin} />
              <button type="button" aria-pressed={grounded} onClick={onGround} className={`min-h-11 rounded-md border px-3 py-1 text-left text-sm leading-tight ${probes.red === "masa" ? "border-red-600 bg-red-600 text-white" : probes.black === "masa" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900 hover:bg-slate-50"}`}>
                <span className="font-semibold">Masa</span>
                <span className="block text-xs">Chapa del auto</span>
              </button>
            </div>
            {off && (
              <>
                <h3 className="text-sm font-semibold">{module === "c201" ? "Lado del vano motor" : "Lado del módulo"}</h3>
                <PinRow module={module} side="" probes={probes} onPin={onPin} />
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export function CarDetail({
  selection,
  feedback,
  fuse,
  onReplace,
  onRepair,
  onWire,
  onFuse,
}: {
  selection: NetSelection;
  feedback: string | null;
  /* Lo que se vio al mirar el fusible. */
  fuse: string | null;
  onReplace: (m: CarModule) => void;
  onRepair: (wire: string) => void;
  onWire: (wire: string) => void;
  onFuse: () => void;
}) {
  const id = selection?.kind === "module" ? selection.id : null;
  const wire = selection?.kind === "wire" ? carWires.find((w) => w.id === selection.id) : null;
  const m = id && carModules[id];
  return (
    <section aria-labelledby="seleccion-auto" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 id="seleccion-auto" className="text-lg font-semibold">
        {m ? m.name : wire ? "Cable seleccionado" : "Módulo o cable"}
      </h2>
      {!selection && <p className="text-sm leading-relaxed text-slate-600">Tocá un módulo del dibujo para saber qué hace o cambiarlo, o un cable para repararlo.</p>}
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
