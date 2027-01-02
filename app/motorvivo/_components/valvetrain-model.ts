import { lessonTiming } from "../content-levas.ts";
import { D, HEAD_PROFILE, pistonPin, seatPoint, valveAxis, type Side, type Vec2, type Vec3 } from "./engine-model.ts";

/* Mismas unidades y ejes que engine-model. Ángulos en radianes, salvo theta (grados de cigüeñal). */
export type LayoutId = "ohv" | "ohc" | "dohc";

const rad = (deg: number) => (deg * Math.PI) / 180;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const add = (a: Vec2, b: Vec2, k = 1): Vec2 => ({ x: a.x + k * b.x, y: a.y + k * b.y });
const sub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, y: a.y - b.y });
const len = (a: Vec2) => Math.hypot(a.x, a.y);
const turn = (p: Vec2, a: number): Vec2 => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });

/* Centro y duración de cada apertura, en grados de cigüeñal. */
export const WINDOWS: Record<Side, { center: number; duration: number }> = {
  [-1]: { center: (180 + lessonTiming.rca - lessonTiming.aaa) / 2, duration: 180 + lessonTiming.aaa + lessonTiming.rca },
  [1]: { center: (1260 - lessonTiming.aae + lessonTiming.rce) / 2, duration: 180 + lessonTiming.aae + lessonTiming.rce },
} as Record<Side, { center: number; duration: number }>;

/* Leva de flancos rectos. El medio ángulo del lóbulo sale de la duración; el radio de la punta, de la alzada. */
export type Cam = { base: number; lift: number; half: number; nose: number; reach: number };
export function makeCam(base: number, lift: number, duration: number): Cam {
  const half = rad(duration / 4);
  const nose = base - (lift * Math.cos(half)) / (1 - Math.cos(half));
  return { base, lift, half, nose, reach: base + lift - nose };
}
/* Radio en el ángulo psi medido desde la punta, con el perfil agrandado en grow. */
export function camRadiusAt(cam: Cam, psi: number, grow = 0) {
  const a = Math.abs(wrap(psi));
  const base = cam.base + grow;
  const nose = cam.nose + grow;
  if (a >= cam.half - 1e-9) return base;
  const join = Math.atan2(nose * Math.sin(cam.half), cam.reach + nose * Math.cos(cam.half));
  return a < join ? cam.reach * Math.cos(a) + Math.sqrt(nose ** 2 - (cam.reach * Math.sin(a)) ** 2) : base / Math.cos(cam.half - a);
}

/* Largo del vástago y radio de la punta que lo empuja. */
export const STEM: Record<LayoutId, number> = { ohv: 0.8, ohc: 0.8, dohc: 0.7 };
export const TIP_R = 0.05;
export const PAD_R: Record<LayoutId, number> = { ohv: 0.08, ohc: 0.07, dohc: D.follower };

type Spec = {
  cam: Cam;
  centre: Vec2;
  /* Dirección del centro de la leva al seguidor, en reposo. */
  toPad: number;
  pad: Vec2;
  /* Balancín: eje, punta sobre la válvula y sentido en que gira al abrir. */
  rocker?: { pivot: Vec2; tip: Vec2; dir: 1 | -1 };
  /* Varilla: del taqué al balancín. */
  rod?: { end: Vec2; length: number };
};

const mirror = (p: Vec2, side: Side): Vec2 => ({ x: side * p.x, y: p.y });
const stemTip = (layout: LayoutId, side: Side) => add(seatPoint(side), valveAxis(side), STEM[layout] + TIP_R);

function spec(layout: LayoutId, side: Side): Spec {
  const duration = WINDOWS[side].duration;
  const n = valveAxis(side);
  if (layout === "dohc") {
    const cam = makeCam(0.24, 0.13, duration);
    const pad = add(seatPoint(side), n, STEM.dohc);
    return { cam, pad, centre: add(pad, n, cam.base + PAD_R.dohc), toPad: Math.atan2(-n.y, -n.x) };
  }
  const tip = stemTip(layout, side);
  if (layout === "ohc") {
    const cam = makeCam(0.2, 0.1, duration);
    const centre = { x: 0, y: 3.53 };
    const toPad = side > 0 ? rad(80) : rad(100);
    const pad = add(centre, { x: Math.cos(toPad), y: Math.sin(toPad) }, cam.base + PAD_R.ohc);
    return { cam, centre, toPad, pad, rocker: { pivot: add(tip, mirror({ x: -0.26, y: 0.15 }, side)), tip, dir: side > 0 ? -1 : 1 } };
  }
  const cam = makeCam(0.2, 0.12, duration);
  const centre = mirror({ x: 1.14, y: 0.45 }, side);
  const pad = add(centre, { x: 0, y: 1 }, cam.base + PAD_R.ohv);
  const end = mirror({ x: 1.14, y: 3.64 }, side);
  return { cam, centre, toPad: Math.PI / 2, pad, rocker: { pivot: add(tip, mirror({ x: 0.28, y: -0.1 }, side)), tip, dir: side > 0 ? 1 : -1 }, rod: { end, length: len(sub(end, pad)) } };
}

export const SPECS = Object.fromEntries((["ohv", "ohc", "dohc"] as const).map((l) => [l, { [-1]: spec(l, -1), [1]: spec(l, 1) }])) as unknown as Record<LayoutId, Record<Side, Spec>>;

/* Raíz de una función creciente. */
function solve(f: (v: number) => number, hi: number) {
  if (f(0) >= 0) return 0;
  let lo = 0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return hi;
}

/* Una válvula y todo lo que la mueve, en un ángulo del cigüeñal. */
export function trainPose(layout: LayoutId, side: Side, theta: number) {
  const s = SPECS[layout][side];
  const n = valveAxis(side);
  const nose = s.toPad - rad(theta - WINDOWS[side].center) / 2;
  const grow = PAD_R[layout];
  if (!s.rocker) {
    const lift = camRadiusAt(s.cam, s.toPad - nose, grow) - (s.cam.base + grow);
    return { nose, lift, pad: add(s.pad, n, -lift), swing: 0, tip: undefined, rodEnd: undefined };
  }
  const { pivot, tip, dir } = s.rocker;
  const around = (p: Vec2, a: number) => add(pivot, turn(sub(p, pivot), dir * a));
  let pad = s.pad;
  let angle: number;
  if (s.rod) {
    const { end, length } = s.rod;
    pad = { x: s.pad.x, y: s.centre.y + camRadiusAt(s.cam, s.toPad - nose, grow) };
    angle = pad.y - s.pad.y < 1e-12 ? 0 : solve((a) => len(sub(around(end, a), pad)) - length, 0.9);
  } else {
    angle = solve((a) => {
      const d = sub(around(s.pad, a), s.centre);
      return len(d) - camRadiusAt(s.cam, Math.atan2(d.y, d.x) - nose, grow) + 1e-13;
    }, 0.9);
    pad = around(s.pad, angle);
  }
  const tipNow = around(tip, angle);
  const moved = sub(tip, tipNow);
  return { nose, lift: moved.x * n.x + moved.y * n.y, pad, swing: dir * angle, tip: tipNow, rodEnd: s.rod ? around(s.rod.end, angle) : undefined };
}

/* Contorno de la leva ya girada. */
export function trainCamOutline(layout: LayoutId, side: Side, theta: number, n = 720): Vec2[] {
  const { cam, centre } = SPECS[layout][side];
  const { nose } = trainPose(layout, side, theta);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return add(centre, { x: Math.cos(nose + a), y: Math.sin(nose + a) }, camRadiusAt(cam, a));
  });
}

/* Puntos de la cabeza de la válvula, para medir holguras. */
export function headRing(side: Side, lift: number, n = 24): Vec3[] {
  const p = seatPoint(side);
  const axis = valveAxis(side);
  return HEAD_PROFILE.flatMap(([r, h]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      const along = h - lift;
      return { x: p.x + along * axis.x + r * Math.cos(a) * axis.y, y: p.y + along * axis.y - r * Math.cos(a) * axis.x, z: r * Math.sin(a) };
    }),
  );
}

export const crownY = (theta: number) => pistonPin(theta).y + D.crownToPin;
