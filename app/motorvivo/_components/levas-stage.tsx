"use client";

import { useMemo, type ReactNode } from "react";
import { layouts as layoutTexts } from "../content-levas.ts";
import { strokes } from "../content.ts";
import { buildDrive, DRIVE_SCENES, DRIVE_TEXTS, type DriveKey } from "./drive-scene.tsx";
import type { DriveId } from "./drive-model.ts";
import type { PlateKit, StageEngine } from "./plate-kit.ts";
import { PlateStage, type PlateLabel } from "./plate-stage.tsx";
import { levasStore, useLevas, type LevasState } from "./levas-store.ts";
import type { Ink } from "./engine-parts.ts";
import { buildTrain, TRAIN_SCENES, TRAIN_TEXTS, type TrainKey } from "./valvetrain-scene.tsx";
import type { LayoutId } from "./valvetrain-model.ts";
import { ValveTrain } from "./valve-train.tsx";

type LevasKey = TrainKey | DriveKey;
type Build = (kit: PlateKit, ink: Ink) => StageEngine<LevasKey>;

const TEXTS = { ...TRAIN_TEXTS, ...DRIVE_TEXTS } as Record<LevasKey, string>;
const phaseOf = (s: { theta: number }) => Math.floor(s.theta / 180) % 4;
const DRIVE_NAME: Record<DriveId, string> = { cadena: "cadena", correa: "correa dentada", engranajes: "engranajes" };

/* Un constructor estable por escena: cambiar de disposición o de mando cambia la escena completa. */
const trainBuild = (layout: LayoutId): Build => (kit, ink) => buildTrain(layout, kit, ink) as unknown as StageEngine<LevasKey>;
const driveBuild = (drive: DriveId): Build => (kit, ink) => buildDrive(drive, kit, ink) as unknown as StageEngine<LevasKey>;
const BUILDS: Record<string, Build> = {
  "valvulas-ohv": trainBuild("ohv"),
  "valvulas-ohc": trainBuild("ohc"),
  "valvulas-dohc": trainBuild("dohc"),
  "mando-cadena": driveBuild("cadena"),
  "mando-correa": driveBuild("correa"),
  "mando-engranajes": driveBuild("engranajes"),
};

function sceneFor(view: "valvulas" | "mando", layout: LayoutId, drive: DriveId) {
  if (view === "mando") {
    const scene = DRIVE_SCENES[drive];
    return {
      key: `mando-${drive}`,
      build: BUILDS[`mando-${drive}`],
      labels: scene.labels as PlateLabel<LevasKey>[],
      bounds: scene.bounds,
      describe: (phase: number) => `Mando del árbol de levas, ${DRIVE_NAME[drive]}, en el tiempo de ${strokes[phase].name.toLowerCase()}. Arrastrá para girar.`,
    };
  }
  const scene = TRAIN_SCENES[layout];
  const name = layoutTexts.find((l) => l.id === layout)?.name ?? layout;
  return {
    key: `valvulas-${layout}`,
    build: BUILDS[`valvulas-${layout}`],
    labels: scene.labels as PlateLabel<LevasKey>[],
    bounds: scene.bounds,
    describe: (phase: number) => `Distribución ${name} en el tiempo de ${strokes[phase].name.toLowerCase()}. Arrastrá para girar.`,
  };
}

function LevasFallback() {
  const theta = useLevas((s) => Math.round(s.theta) % 720);
  const layout = useLevas((s) => s.layout);
  return <ValveTrain layout={layout} theta={theta} label={`Corte de la culata en disposición ${layout.toUpperCase()}, con el cigüeñal a ${theta} grados.`} />;
}

export function LevasStage(): ReactNode {
  const view = useLevas((s) => s.view);
  const layout = useLevas((s) => s.layout);
  const drive = useLevas((s) => s.drive);
  const scene = useMemo(() => sceneFor(view, layout, drive), [view, layout, drive]);
  return (
    <PlateStage<LevasKey, LevasState>
      key={scene.key}
      build={scene.build}
      labels={scene.labels}
      texts={TEXTS}
      store={levasStore}
      phase={phaseOf}
      describe={scene.describe}
      bounds={scene.bounds}
      Fallback={LevasFallback}
    />
  );
}
