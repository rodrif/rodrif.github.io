import { useSyncExternalStore } from "react";
import { initialClearances, type Clearances } from "../content-reglaje.ts";
import { createPlateStore } from "./plate-store.ts";

/* theta queda fijo en el PMS de compresión: las dos válvulas cerradas. */
export type ReglajeState = { theta: number; playing: boolean; rpm: number; valve: keyof Clearances; clearances: Clearances; gauge: boolean; hot: boolean };

export const reglajeStore = createPlateStore<ReglajeState>({ theta: 360, playing: false, rpm: 0, valve: "intake", clearances: initialClearances, gauge: false, hot: false });

export const useReglaje = <T,>(select: (s: ReglajeState) => T) => useSyncExternalStore(reglajeStore.subscribe, () => select(reglajeStore.get()), () => select(reglajeStore.get()));
