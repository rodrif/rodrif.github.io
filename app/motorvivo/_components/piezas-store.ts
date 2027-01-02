import { useSyncExternalStore } from "react";
import { createPlateStore } from "./plate-store.ts";

/* spread: 0 armado, 1 separado. En modo "armar", cada pieza se junta cuando se acierta su paso. */
export type PiezasState = { theta: number; playing: boolean; rpm: number; spread: number; mode: "libre" | "armar"; placed: number[] };

export const piezasStore = createPlateStore<PiezasState>({ theta: 0, playing: false, rpm: 0, spread: 1, mode: "libre", placed: [] });

export const usePiezas = <T,>(select: (s: PiezasState) => T) => useSyncExternalStore(piezasStore.subscribe, () => select(piezasStore.get()), () => select(piezasStore.get()));
