import { cycleState } from "./cycle-kinematics.ts";

/* Unidades del mundo: 1 = 100 px del esquema 2D. Centro del cigüeñal (0, 0), eje del cigüeñal = z, plano de corte z = 0. */
export const D = {
  crankR: 0.58,
  rod: 1.74,
  bore: 0.52,
  piston: 0.5,
  crownToPin: 0.44,
  skirt: 0.18,
  deck: 2.8,
  apex: 3.0,
  roofEdge: 0.52,
  seat: 0.25,
  headR: 0.19,
  lift: 0.08,
  camBase: 0.24,
  stem: 0.7,
  /* Seguidor de punta esférica: alto y radio. */
  follower: 0.1,
  springSeat: 0.3,
  retainer: 0.05,
  pinR: 0.11,
  pinHalf: 0.51,
} as const;

export type Vec2 = { x: number; y: number };
export type Vec3 = { x: number; y: number; z: number };
export type Side = -1 | 1;
export const sideOf = { intake: -1, exhaust: 1 } as const;

export const PLUG_TIP = { x: 0, y: 2.97, r: 0.03 };
export const ROOF_SLOPE = (D.apex - D.deck) / D.roofEdge;
const ROOF_ANGLE = Math.atan(ROOF_SLOPE);
const CAM_H = D.stem + D.follower + D.camBase;

/* Perfil de la cabeza de válvula (radio, altura sobre el plano de asiento). Se cierra sobre el eje. */
export const HEAD_PROFILE: [number, number][] = [
  [0, -0.05],
  [0.1, -0.05],
  [0.17, -0.03],
  [D.headR, -0.01],
  [D.headR, 0],
  [0, 0],
  [0, -0.05],
];
export const FOLLOWER_PROFILE: [number, number][] = [
  [0, D.stem],
  [0.1, D.stem],
  ...Array.from({ length: 9 }, (_, i): [number, number] => {
    const a = (i / 8) * (Math.PI / 2);
    return [D.follower * Math.cos(a), D.stem + D.follower * Math.sin(a)];
  }).slice(1, -1),
  [0, D.stem + D.follower],
  [0, D.stem],
];
export const PISTON_PROFILE: [number, number][] = [
  [0, D.crownToPin],
  [0.48, D.crownToPin],
  [D.piston, D.crownToPin - 0.02],
  [D.piston, 0.37],
  [0.45, 0.37],
  [0.45, 0.34],
  [D.piston, 0.34],
  [D.piston, 0.31],
  [0.45, 0.31],
  [0.45, 0.28],
  [D.piston, 0.28],
  [D.piston, 0.22],
  [0.45, 0.22],
  [0.45, 0.18],
  [D.piston, 0.18],
  [D.piston, -0.15],
  [0.47, -D.skirt],
  [0, -D.skirt],
  [0, D.crownToPin],
];
export const RING_Y = [0.355, 0.295, 0.2];
export const RING_R = 0.505;

/* Aletas: siete de radio .95, con la punta redondeada. */
export const CYLINDER_PROFILE: [number, number][] = (() => {
  const p: [number, number][] = [[0.56, 0.86], [0.62, 0.86]];
  for (let k = 0; k < 7; k++) {
    const yc = 1.0 + k * 0.27;
    p.push([0.62, yc - 0.025], [0.9, yc - 0.025], [0.94, yc - 0.012], [0.95, yc], [0.94, yc + 0.012], [0.9, yc + 0.025], [0.62, yc + 0.025]);
  }
  p.push([0.62, D.deck], [0.56, D.deck], [0.56, 0.86]);
  return p;
})();
export const LINER_PROFILE: [number, number][] = [
  [0.52, 0.86],
  [0.56, 0.86],
  [0.56, D.deck],
  [0.52, D.deck],
  [0.52, 0.86],
];
export const GAS_PROFILE: [number, number][] = [
  [0, 0],
  [0.51, 0],
  [0.51, 1],
  [0, 1],
  [0, 0],
];
export const PLUG_METAL_PROFILE: [number, number][] = [
  [0, 2.95],
  [0.035, 2.965],
  [0.07, 2.975],
  [0.07, 3.22],
  [0.13, 3.24],
  [0.13, 3.36],
  [0.07, 3.36],
  [0.07, 3.38],
  [0, 3.38],
  [0, 2.95],
];
export const PLUG_CERAMIC_PROFILE: [number, number][] = [
  [0, 3.36],
  [0.085, 3.36],
  [0.085, 3.52],
  [0.05, 3.56],
  [0, 3.56],
  [0, 3.36],
];
export const PLUG_CAP_PROFILE: [number, number][] = [
  [0, 3.55],
  [0.06, 3.55],
  [0.06, 3.66],
  [0, 3.66],
  [0, 3.55],
];

/* Culata en tres piezas: el centro y dos cuñas bajo los puertos. Los puertos son aberturas reales. */
export const HEAD_CENTRE: Vec2[] = [
  { x: 0, y: D.apex },
  { x: 0.073, y: 2.972 },
  { x: 0.8, y: 3.16 },
  { x: 0.8, y: 3.2 },
  { x: -0.8, y: 3.2 },
  { x: -0.8, y: 3.16 },
  { x: -0.073, y: 2.972 },
];
const mirrorX = (pts: Vec2[]) => pts.map((p) => ({ x: -p.x, y: p.y })).reverse();
export const HEAD_WEDGE_RIGHT: Vec2[] = [
  { x: 0.8, y: D.deck },
  { x: D.roofEdge, y: D.deck },
  { x: 0.427, y: 2.836 },
  { x: 0.8, y: 2.96 },
];
export const HEAD_WEDGE_LEFT: Vec2[] = mirrorX(HEAD_WEDGE_RIGHT);
/* Hueco del puerto, de lado a lado: el suelo de la cuña, la pared, el techo del centro y el asiento. */
export const PORT_RIGHT: Vec2[] = [
  { x: 0.427, y: 2.836 },
  { x: 0.8, y: 2.96 },
  { x: 0.8, y: 3.16 },
  { x: 0.073, y: 2.972 },
];
export const PORT_LEFT: Vec2[] = mirrorX(PORT_RIGHT);
/* Tapa: dos arcos centrados en las levas, unidos por arriba. */
const coverOutline = (r: number, base: number): Vec2[] => {
  const c = camCentre(1);
  const right = Array.from({ length: 19 }, (_, i) => {
    const a = (i / 18) * (Math.PI / 2);
    return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
  });
  return [{ x: -c.x - r, y: base }, { x: c.x + r, y: base }, ...right, ...mirrorX(right)];
};
export const COVER_OUTER = coverOutline(D.camBase + D.lift + 0.11, 3.2);
export const COVER_INNER = coverOutline(D.camBase + D.lift + 0.04, 3.27);

/* Conductos: la mitad del camino y el radio al principio y al final. */
export const INTAKE_PATH: Vec2[] = [
  { x: -0.8, y: 3.06 },
  { x: -1.05, y: 3.12 },
  { x: -1.3, y: 3.18 },
  { x: -1.55, y: 3.22 },
  { x: -1.72, y: 3.25 },
];
export const EXHAUST_PATH: Vec2[] = [
  { x: 0.8, y: 3.06 },
  { x: 1.05, y: 3.06 },
  { x: 1.25, y: 2.92 },
  { x: 1.42, y: 2.62 },
  { x: 1.52, y: 2.15 },
  { x: 1.55, y: 1.5 },
];
export const INTAKE_CLAMP: Vec2[] = [
  { x: -1.18, y: 3.14 },
  { x: -1.24, y: 3.16 },
];
export const EXHAUST_FLANGE: Vec2[] = [
  { x: 0.8, y: 3.06 },
  { x: 0.9, y: 3.06 },
];

/* Cuña del contrapeso y muñón: casco convexo entre el muñón (r .24) y el muñequillo (r .18), más un sector r .74. */
const WEB = { hub: 0.24, pin: 0.18, counterR: 0.74, span: (75 * Math.PI) / 180, pinX: D.crankR };

function convexHull(points: Vec2[]): Vec2[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: Vec2, a: Vec2, b: Vec2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Vec2[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Vec2[] = [];
  for (const p of [...pts].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/* Distancia desde el origen hasta el borde de un polígono convexo que contiene el origen, en la dirección (cos a, sin a). */
function rayHit(poly: Vec2[], a: number) {
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  let best = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const ex = q.x - p.x;
    const ey = q.y - p.y;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = (p.x * ey - p.y * ex) / den;
    const s = (p.x * dy - p.y * dx) / den;
    if (t > 0 && s >= 0 && s <= 1) best = Math.max(best, t);
  }
  return best;
}

export function webOutline(samples = 144): Vec2[] {
  const circle = (cx: number, r: number) => Array.from({ length: 48 }, (_, i) => ({ x: cx + r * Math.cos((i / 48) * 2 * Math.PI), y: r * Math.sin((i / 48) * 2 * Math.PI) }));
  const hull = convexHull([...circle(0, WEB.hub), ...circle(WEB.pinX, WEB.pin)]);
  return Array.from({ length: samples }, (_, i) => {
    const a = (i / samples) * 2 * Math.PI;
    const diff = Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI)));
    const sector = diff <= WEB.span ? WEB.counterR : 0;
    const r = Math.max(rayHit(hull, a), sector);
    return { x: r * Math.cos(a), y: r * Math.sin(a) };
  });
}

export function roofY(x: number) {
  return D.apex - Math.abs(x) * ROOF_SLOPE;
}

/* Eje de la válvula: normal al techo, inclinada hacia afuera. */
export function valveAxis(side: Side): Vec2 {
  return { x: side * Math.sin(ROOF_ANGLE), y: Math.cos(ROOF_ANGLE) };
}

export function seatPoint(side: Side): Vec2 {
  return { x: side * D.seat, y: roofY(D.seat) };
}

/* Perpendicular al eje, paralela al techo. */
function tangent(side: Side): Vec2 {
  const n = valveAxis(side);
  return { x: n.y, y: -n.x };
}

export function camCentre(side: Side): Vec2 {
  const p = seatPoint(side);
  const n = valveAxis(side);
  return { x: p.x + CAM_H * n.x, y: p.y + CAM_H * n.y };
}

/* Dirección desde el centro de la leva hasta el seguidor. Es fija: el seguidor está sobre el eje. */
export function camDirection(side: Side) {
  const n = valveAxis(side);
  return Math.atan2(-n.y, -n.x);
}

const mod2pi = (a: number) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
const toRad = (deg: number) => (deg * Math.PI) / 180;

/* Leva de flancos rectos: círculo base, dos tangentes y punta redondeada. El lóbulo va de 0 a 90° del árbol, así la
   válvula abre media vuelta del cigüeñal; de ese ángulo y de la alzada sale el radio de la punta. */
const CAM_HALF = Math.PI / 4;
export const CAM_NOSE = D.camBase - (D.lift * Math.cos(CAM_HALF)) / (1 - Math.cos(CAM_HALF));
const CAM_REACH = D.camBase + D.lift - CAM_NOSE;

/* Distancia del centro al perfil, agrandado en grow. Con grow = radio del seguidor da la posición de su centro. */
export function camRadius(phi: number, grow = 0) {
  const p = mod2pi(phi);
  const base = D.camBase + grow;
  if (p >= 2 * CAM_HALF - 1e-9) return base;
  const nose = CAM_NOSE + grow;
  const psi = Math.abs(p - CAM_HALF);
  const join = Math.atan2(nose * Math.sin(CAM_HALF), CAM_REACH + nose * Math.cos(CAM_HALF));
  return psi < join ? CAM_REACH * Math.cos(psi) + Math.sqrt(nose ** 2 - (CAM_REACH * Math.sin(psi)) ** 2) : base / Math.cos(CAM_HALF - psi);
}

/* Alzada de la válvula según el ángulo de la leva. */
export const camLift = (phi: number) => camRadius(phi, D.follower) - (D.camBase + D.follower);

/* Giro de la leva (rad): el punto del perfil que toca el seguidor está siempre en la dirección camDirection. */
export function camRot(side: Side, theta: number) {
  const start = side < 0 ? 0 : 540;
  return camDirection(side) - toRad((theta - start) / 2);
}

/* Contorno de la leva ya girada, en el plano del dibujo. */
export function camOutline(side: Side, theta: number, n = 720): Vec2[] {
  const c = camCentre(side);
  const rot = camRot(side, theta);
  return Array.from({ length: n }, (_, i) => {
    const phi = (i / n) * 2 * Math.PI;
    return { x: c.x + camRadius(phi) * Math.cos(rot + phi), y: c.y + camRadius(phi) * Math.sin(rot + phi) };
  });
}

/* Punto de la cabeza de válvula: r y altura sobre el asiento (y < 0 hacia la cámara), beta alrededor del eje. */
export function headPoint(side: Side, lift: number, r: number, y: number, beta: number): Vec3 {
  const p = seatPoint(side);
  const n = valveAxis(side);
  const t = tangent(side);
  const c = Math.cos(beta) * r;
  const s = Math.sin(beta) * r;
  const along = y - lift;
  return { x: p.x + along * n.x + c * t.x, y: p.y + along * n.y + c * t.y, z: s };
}

export function pinPoint(theta: number): Vec2 {
  const rad = toRad(theta);
  return { x: D.crankR * Math.sin(rad), y: D.crankR * Math.cos(rad) };
}

export function pistonPin(theta: number): Vec2 {
  const pin = pinPoint(theta);
  const y = pin.y + Math.sqrt(D.rod * D.rod - pin.x * pin.x);
  return { x: 0, y };
}

/* Giro del cigüeñal en el plano de la cuña: el muñequillo está en +x de la cuña. */
export function crankAngle(theta: number) {
  return Math.PI / 2 - toRad(theta);
}

export function pose(theta: number) {
  const cycle = cycleState(theta);
  const pin = pinPoint(theta);
  const piston = pistonPin(theta);
  const intakeLift = camLift(toRad(theta / 2));
  const exhaustLift = camLift(toRad((theta - 540) / 2));
  return {
    pin,
    pinY: piston.y,
    crown: piston.y + D.crownToPin,
    intakeLift,
    exhaustLift,
    intakeCam: camRot(-1, theta),
    exhaustCam: camRot(1, theta),
    spark: cycle.spark,
    strokeIndex: cycle.strokeIndex,
    intakeOpen: cycle.intakeLift > 0,
    exhaustOpen: cycle.exhaustLift > 0,
  };
}
