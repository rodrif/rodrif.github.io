"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { drives, layouts, quiz, theory, workshopCase } from "../content-levas";
import { LessonShell } from "./lesson-shell";
import { levasStore, useLevas } from "./levas-store.ts";
import type { DriveId } from "./drive-model.ts";
import { ValveTrain } from "./valve-train.tsx";
import { SPECS, trainPose, type LayoutId } from "./valvetrain-model.ts";
import type { Side } from "./engine-model.ts";

const LevasStage = dynamic(() => import("./levas-stage.tsx").then((m) => m.LevasStage), {
  ssr: false,
  loading: () => <LevasLoading />,
});

function LevasLoading() {
  const theta = useLevas((s) => Math.round(s.theta) % 720);
  const layout = useLevas((s) => s.layout);
  return <ValveTrain layout={layout} theta={theta} label={`Corte de la culata con el cigüeñal a ${theta} grados`} />;
}

/* Alzada máxima de cada válvula en una disposición, para dar el porcentaje abierto. */
const maxLifts = new Map<string, number>();
function maxLift(layout: LayoutId, side: Side) {
  const key = `${layout}-${side}`;
  if (!maxLifts.has(key)) {
    let m = 0;
    for (let t = 0; t <= 720; t++) m = Math.max(m, trainPose(layout, side, t).lift);
    maxLifts.set(key, m || SPECS[layout][side].cam.lift);
  }
  return maxLifts.get(key)!;
}
const openPct = (layout: LayoutId, side: Side, theta: number) => Math.round((100 * Math.max(0, trainPose(layout, side, theta).lift)) / maxLift(layout, side));

function LevasLab() {
  const theta = useLevas((s) => Math.round(s.theta) % 720);
  const rpm = useLevas((s) => s.rpm);
  const view = useLevas((s) => s.view);
  const layoutId = useLevas((s) => s.layout);
  const driveId = useLevas((s) => s.drive);
  const layout = layouts.find((l) => l.id === layoutId) ?? layouts[0];
  const drive = drives.find((d) => d.id === driveId) ?? drives[0];
  const camAngle = Math.round(theta / 2) % 360;
  const intake = openPct(layoutId, -1, theta);
  const exhaust = openPct(layoutId, 1, theta);
  const pick = useMemo(() => ({ layout: (id: LayoutId) => levasStore.set({ layout: id, view: "valvulas" }), drive: (id: DriveId) => levasStore.set({ drive: id, view: "mando" }) }), []);

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-lg bg-slate-200 p-1" role="group" aria-label="Qué mostrar">
        {[
          ["valvulas", "Válvulas"],
          ["mando", "Mando"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => levasStore.set({ view: id as "valvulas" | "mando" })}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${view === id ? "bg-white shadow-sm" : "text-slate-600"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Disposición de la distribución</legend>
        <div className="grid grid-cols-3 gap-2">
          {layouts.map((item) => (
            <Button
              key={item.id}
              variant={item.id === layoutId && view === "valvulas" ? "default" : "outline"}
              aria-pressed={item.id === layoutId}
              onClick={() => pick.layout(item.id)}
              className="h-auto min-h-10 whitespace-normal py-2"
            >
              {item.name}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <label className="grid gap-2 text-sm">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">Velocidad (cámara lenta)</span>
            <span className="tabular-nums">{rpm} rpm</span>
          </span>
          <input type="range" min={5} max={60} step={1} value={rpm} onChange={(e) => levasStore.set({ rpm: Number(e.target.value) })} className="w-full accent-slate-800" />
        </label>
        <label className="grid gap-2 text-sm">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">Ángulo del cigüeñal</span>
            <span className="tabular-nums">{theta}° de 720°</span>
          </span>
          <input
            type="range"
            min={0}
            max={720}
            step={1}
            value={theta}
            onChange={(e) => levasStore.set({ playing: false, theta: Number(e.target.value) })}
            className="w-full accent-slate-800"
          />
        </label>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200">
        <dt className="text-slate-500">Cigüeñal</dt>
        <dd className="font-semibold tabular-nums">{theta}°</dd>
        <dt className="text-slate-500">Árbol de levas</dt>
        <dd className="font-semibold tabular-nums">{camAngle}° (gira a la mitad)</dd>
        <dt className="text-slate-500">Válvula de admisión</dt>
        <dd className="font-semibold">{intake > 0 ? `Abierta (${intake} %)` : "Cerrada"}</dd>
        <dt className="text-slate-500">Válvula de escape</dt>
        <dd className="font-semibold">{exhaust > 0 ? `Abierta (${exhaust} %)` : "Cerrada"}</dd>
      </dl>

      <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold">{layout.name}</h3>
        <p className="text-base leading-relaxed text-slate-700">{layout.text}</p>
        <p className="text-sm leading-relaxed">
          <strong className="font-semibold">Ventaja:</strong> {layout.pros}
        </p>
        <p className="text-sm leading-relaxed">
          <strong className="font-semibold">Desventaja:</strong> {layout.cons}
        </p>
      </div>

      <section aria-labelledby="mando" className="space-y-3">
        <h3 id="mando" className="text-lg font-semibold">
          Mando del árbol de levas
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {drives.map((item) => (
            <Button
              key={item.id}
              variant={item.id === driveId && view === "mando" ? "default" : "outline"}
              aria-pressed={item.id === driveId}
              onClick={() => pick.drive(item.id as DriveId)}
              className="h-auto min-h-10 whitespace-normal py-2"
            >
              {item.name}
            </Button>
          ))}
        </div>
        <p className="rounded-xl bg-white p-4 text-sm leading-relaxed shadow-sm ring-1 ring-slate-200">{drive.text}</p>
      </section>

      <div className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 ring-1 ring-amber-200">
        <p className="font-semibold">Simplificación</p>
        {layoutId === "ohv" && <p className="mt-1">En la mayoría de las motos hay un solo árbol y las dos varillas van del mismo lado. Acá están separadas para que se vean.</p>}
        <p className="mt-1">Las medidas son esquemáticas. No se dibujan la bujía ni los conductos.</p>
      </div>
    </div>
  );
}

export function LevasLesson() {
  return (
    <LessonShell
      lessonSlug="levas"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Girar las levas"
      visual={() => <LevasLab />}
      stage={<LevasStage />}
    />
  );
}
