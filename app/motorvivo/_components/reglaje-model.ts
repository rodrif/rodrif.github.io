import { growth, TOLERANCE, type Clearances } from "../content-reglaje.ts";

/* Qué pasa entre el tornillo y la válvula. Todo en centésimas de milímetro. */
export function lash(valve: keyof Clearances, value: number, hot: boolean) {
  const stretch = hot ? growth[valve] : 0;
  return { stretch, gap: Math.max(0, value - stretch), open: Math.max(0, stretch - value) };
}
export function gaugeFit(value: number, blade: number) {
  return value < blade ? "no entra" : value > blade + TOLERANCE ? "entra floja" : "pasa con un leve roce";
}
