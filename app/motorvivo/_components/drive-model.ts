import type { Vec2 } from "./engine-model.ts";

/* Mando del árbol de levas visto de frente. Cigüeñal en (0, 0), árbol arriba; los dos giran en sentido horario. */
export type DriveId = "cadena" | "correa" | "engranajes";
const MODULE = 0.035;
export const TEETH = { crank: 16, cam: 32, idler: 50 } as const;
export const R = { crank: (MODULE * TEETH.crank) / 2, cam: (MODULE * TEETH.cam) / 2, idler: (MODULE * TEETH.idler) / 2 };
export const PITCH = (2 * Math.PI * R.crank) / TEETH.crank;

const shape = (c: number) => {
  const beta = Math.asin((R.cam - R.crank) / c);
  const run = c * Math.cos(beta);
  return { beta, run, length: 2 * run + R.crank * (Math.PI - 2 * beta) + R.cam * (Math.PI + 2 * beta) };
};
/* Distancia entre ejes cercana a 2,6 con la que entra un número par de eslabones. */
export const LINKS = 2 * Math.round(shape(2.6).length / PITCH / 2);
export const CENTRES = (() => {
  let lo = 2;
  let hi = 3.2;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (shape(mid).length < LINKS * PITCH) lo = mid;
    else hi = mid;
  }
  return hi;
})();
const LOOP = shape(CENTRES);
export const GEAR_CENTRES = R.crank + 2 * R.idler + R.cam;

/* Comienzo y largo de cada ramal recto, medidos sobre el lazo. */
export const STRANDS = { right: { from: 0, run: LOOP.run }, left: { from: LOOP.run + R.crank * (Math.PI - 2 * LOOP.beta), run: LOOP.run } } as const;

/* Punto del lazo a la distancia s: baja por la derecha (ramal que tira), rodea el cigüeñal, sube por la izquierda y rodea el árbol. */
export function loopPoint(s: number): Vec2 & { angle: number } {
  const { beta, run, length } = LOOP;
  let d = ((s % length) + length) % length;
  const on = (cy: number, r: number, a: number) => ({ x: r * Math.cos(a), y: cy + r * Math.sin(a) });
  const mix = (a: Vec2, b: Vec2, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) });
  if (d < run) return mix(on(CENTRES, R.cam, -beta), on(0, R.crank, -beta), d / run);
  d -= run;
  const low = R.crank * (Math.PI - 2 * beta);
  if (d < low) {
    const a = -beta - d / R.crank;
    return { ...on(0, R.crank, a), angle: a - Math.PI / 2 };
  }
  d -= low;
  if (d < run) return mix(on(0, R.crank, Math.PI + beta), on(CENTRES, R.cam, Math.PI + beta), d / run);
  const a = Math.PI + beta - (d - run) / R.cam;
  return { ...on(CENTRES, R.cam, a), angle: a - Math.PI / 2 };
}

const rad = (deg: number) => (deg * Math.PI) / 180;
/* Cuánto avanzó el lazo y cuánto giró cada rueda. Negativo: horario. */
export function drivePose(theta: number) {
  return { travel: R.crank * rad(theta), crank: -rad(theta), cam: -rad(theta) / 2, idler: (rad(theta) * TEETH.crank) / TEETH.idler };
}
/* Ángulo de un hueco entre dientes, con theta = 0: ahí cae un rodillo de la cadena. */
export const VALLEY = {
  cam: -LOOP.beta,
  crank: -LOOP.beta - (Math.ceil(LOOP.run / PITCH) * PITCH - LOOP.run) / R.crank,
};
