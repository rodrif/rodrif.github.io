import { useSyncExternalStore } from "react";
import { createPlateStore } from "./plate-store.ts";
import type { LayoutId } from "./valvetrain-model.ts";
import type { DriveId } from "./drive-model.ts";

export type LevasState = { theta: number; playing: boolean; rpm: number; view: "valvulas" | "mando"; layout: LayoutId; drive: DriveId };

export const levasStore = createPlateStore<LevasState>({ theta: 0, playing: true, rpm: 20, view: "valvulas", layout: "ohc", drive: "cadena" });

export function useLevas<T>(select: (s: LevasState) => T) {
  return useSyncExternalStore(
    levasStore.subscribe,
    () => select(levasStore.get()),
    () => select(levasStore.get()),
  );
}
