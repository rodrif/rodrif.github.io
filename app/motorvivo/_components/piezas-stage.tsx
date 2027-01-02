"use client";

import { Combine, Ungroup } from "lucide-react";
import { ExplodedEngine } from "./exploded-engine";
import type { Ink } from "./engine-parts.ts";
import { buildPiezas, isApart, PIEZAS_BOUNDS, PIEZAS_LABELS, PIEZAS_TEXTS } from "./piezas-scene.ts";
import { piezasStore, type PiezasState } from "./piezas-store.ts";
import type { PlateKit } from "./plate-kit.ts";
import { PlateStage, type PlateStageProps } from "./plate-stage.tsx";
import type { PartId } from "../content-piezas.ts";

const build = (kit: PlateKit, ink: Ink) => buildPiezas(kit, ink, piezasStore.get, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const action: PlateStageProps<PartId, PiezasState>["action"] = {
  on: isApart,
  run: (s) => ({ mode: "libre", placed: [], spread: isApart(s) ? 0 : 1 }),
  labels: ["Separar", "Juntar"],
  icons: [Ungroup, Combine],
};
const phase = (s: PiezasState) => (!isApart(s) ? 0 : s.mode === "armar" ? 2 : 1);
const describe = (p: number) => `${["Motor armado, en corte", "Motor separado en sus piezas", "Motor a medio armar"][p]}. Arrastrá para girar.`;

export function PiezasFallback() {
  return <ExplodedEngine selected={null} focused={null} onSelect={() => {}} onFocusChange={() => {}} />;
}

export function PiezasStage() {
  return <PlateStage build={build} labels={PIEZAS_LABELS} texts={PIEZAS_TEXTS} store={piezasStore} phase={phase} describe={describe} bounds={PIEZAS_BOUNDS} Fallback={PiezasFallback} action={action} />;
}
