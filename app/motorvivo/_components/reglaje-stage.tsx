"use client";

import { ArrowLeftFromLine, ArrowRightToLine } from "lucide-react";
import { valves, type Clearances } from "../content-reglaje.ts";
import type { Ink } from "./engine-parts.ts";
import type { PlateKit } from "./plate-kit.ts";
import { PlateStage, type PlateStageProps } from "./plate-stage.tsx";
import { buildReglaje, REGLAJE_SCENES, REGLAJE_TEXTS, type ReglajeKey } from "./reglaje-scene.ts";
import { reglajeStore, useReglaje, type ReglajeState } from "./reglaje-store.ts";
import { ValveGap } from "./valve-gap";

const build = (valve: keyof Clearances) => (kit: PlateKit, ink: Ink) => buildReglaje(valve, kit, ink, reglajeStore.get, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BUILDS = { intake: build("intake"), exhaust: build("exhaust") };
const action: PlateStageProps<ReglajeKey, ReglajeState>["action"] = {
  on: (s) => s.gauge && !s.hot,
  run: (s) => ({ gauge: !(s.gauge && !s.hot), hot: false }),
  labels: ["Pasar la galga", "Sacar la galga"],
  icons: [ArrowRightToLine, ArrowLeftFromLine],
};
const NAMES = { intake: "admisión", exhaust: "escape" };
const phase = (s: ReglajeState) => (s.hot ? 2 : s.gauge ? 1 : 0);

export function ReglajeFallback() {
  const key = useReglaje((s) => s.valve);
  const value = useReglaje((s) => s.clearances[s.valve]);
  return <ValveGap value={value} spec={valves.find((v) => v.key === key)!.spec} label={`Primer plano de la holgura de ${NAMES[key]}.`} />;
}

export function ReglajeStage() {
  const valve = useReglaje((s) => s.valve);
  const describe = (p: number) => `Primer plano de la válvula de ${NAMES[valve]} con su balancín, ${["con el motor frío", "con la galga puesta", "con el motor caliente"][p]}. Arrastrá para girar.`;
  return <PlateStage key={valve} build={BUILDS[valve]} {...REGLAJE_SCENES[valve]} texts={REGLAJE_TEXTS as Record<ReglajeKey, string>} store={reglajeStore} phase={phase} describe={describe} Fallback={ReglajeFallback} action={action} />;
}
