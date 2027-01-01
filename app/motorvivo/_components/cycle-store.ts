import { useSyncExternalStore } from "react";

export type CycleState = { theta: number; playing: boolean; rpm: number };

let state: CycleState = { theta: 0, playing: true, rpm: 20 };
const listeners = new Set<() => void>();

/* Estado compartido del ciclo: el dibujo lo lee en cada cuadro; los componentes de React solo con selectores gruesos. */
export const cycleStore = {
  get: () => state,
  set(patch: Partial<CycleState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useCycle<T>(select: (s: CycleState) => T) {
  return useSyncExternalStore(
    cycleStore.subscribe,
    () => select(state),
    () => select(state),
  );
}
