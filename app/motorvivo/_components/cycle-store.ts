import { useSyncExternalStore } from "react";
import { createPlateStore } from "./plate-store.ts";

export type CycleState = { theta: number; playing: boolean; rpm: number };

export const cycleStore = createPlateStore<CycleState>({ theta: 0, playing: true, rpm: 20 });

export function useCycle<T>(select: (s: CycleState) => T) {
  return useSyncExternalStore(
    cycleStore.subscribe,
    () => select(cycleStore.get()),
    () => select(cycleStore.get()),
  );
}
