import * as THREE from "three";
import type { PlateKit, Vec2 } from "./plate-kit.ts";
import { extrudeCut, polyShape } from "./plate-kit.ts";
import { camRadiusAt, type Cam } from "./valvetrain-model.ts";

/* Piezas comunes de los dibujos 3D: andamio de escena (ids para la tinta, claves para elegir y resaltar) y formas. */
export type Ink = { tag: (mesh: THREE.Mesh, id: number) => void };
export type Pack = { body: THREE.BufferGeometry; cut?: THREE.BufferGeometry[] };

export function createScaffold<K extends string>(kit: PlateKit, ink: Ink) {
  const { mats } = kit;
  const group = new THREE.Group();
  const dispose: (() => void)[] = [];
  const pickables: THREE.Mesh[] = [];
  const highlighted = new Map<THREE.Material, THREE.Material>();
  const ctx: { key: K | undefined } = { key: undefined };
  let nextId = 0;

  const own = <T extends THREE.Object3D>(obj: T, parent: THREE.Object3D, transparent = false): T => {
    parent.add(obj);
    if (obj instanceof THREE.Mesh) {
      obj.userData.base = obj.material;
      obj.userData.key = ctx.key;
      if (ctx.key) pickables.push(obj);
      if (!transparent) ink.tag(obj, ++nextId);
    }
    return obj;
  };
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = group, transparent = false) => {
    dispose.push(() => geo.dispose());
    return own(new THREE.Mesh(geo, mat), parent, transparent);
  };
  const pack = (p: Pack, bodyMat: THREE.Material, parent: THREE.Object3D = group) => {
    mesh(p.body, bodyMat, parent);
    p.cut?.forEach((g) => mesh(g, mats.cut, parent));
  };
  const extrudeBox = (points: Vec2[], depth: number, holes: Vec2[][] = []) => {
    const shape = polyShape(points);
    holes.forEach((h) => shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p.x, p.y)))));
    return extrudeCut(shape, depth);
  };
  const flat = (points: Vec2[], z: number, mat: THREE.Material, parent: THREE.Object3D = group) => {
    const g = new THREE.ShapeGeometry(polyShape(points));
    g.translate(0, 0, z);
    return mesh(g, mat, parent);
  };
  const gasMat = (color: string) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
    dispose.push(() => m.dispose());
    return m;
  };
  const highlightMat = (base: THREE.Material) => {
    let m = highlighted.get(base);
    if (!m) {
      m = base.clone();
      if (m instanceof THREE.MeshToonMaterial) {
        m.emissive.set("#facc15");
        m.emissiveIntensity = 0.35;
      } else if (m instanceof THREE.MeshBasicMaterial) {
        m.color.lerp(new THREE.Color("#facc15"), 0.35);
      }
      highlighted.set(base, m);
      dispose.push(() => m?.dispose());
    }
    return m;
  };
  const highlight = (selected: K | null) => {
    pickables.forEach((m) => {
      const base = m.userData.base as THREE.Material;
      m.material = selected && m.userData.key === selected ? highlightMat(base) : base;
    });
  };
  const disposeAll = () => {
    dispose.forEach((d) => d());
    dispose.length = 0;
  };
  /* Pieza plana con borde matado, centrada en z. */
  const slab = (shape: THREE.Shape, z: number, depth: number, mat: THREE.Material, parent: THREE.Object3D = group, bevel = 0.012) =>
    mesh(new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 }).translate(0, 0, z - depth / 2 + bevel), mat, parent);
  /* Cilindro con el eje en z, entre dos profundidades. */
  const disc = (radius: number, from: number, to: number, mat: THREE.Material, parent: THREE.Object3D = group, x = 0, y = 0) => mesh(new THREE.CylinderGeometry(radius, radius, to - from, 32).rotateX(Math.PI / 2).translate(x, y, (from + to) / 2), mat, parent);
  /* Leva con collar y chaveta; la punta mira hacia +x. */
  const camLobe = (cam: Cam, z: number, depth: number, parent: THREE.Object3D, front = true) => {
    const lobe = slab(new THREE.Shape(Array.from({ length: 240 }, (_, i) => {
      const a = (i / 240) * 2 * Math.PI;
      return new THREE.Vector2(camRadiusAt(cam, a) * Math.cos(a), camRadiusAt(cam, a) * Math.sin(a));
    })), z, depth, mats.steel, parent);
    if (!front) return lobe;
    const k = cam.base / 0.24;
    const f = z + depth / 2;
    disc(0.125 * k, f, f + 0.05, mats.crank, parent);
    disc(0.065 * k, f + 0.05, f + 0.08, mats.steel, parent);
    flat(rrect(0.062 * k, -0.02, 0.108 * k, 0.02, 0.008, 2), f + 0.053, mats.void, parent);
    return lobe;
  };
  const track = <T extends { dispose: () => void }>(item: T) => {
    dispose.push(() => item.dispose());
    return item;
  };
  return { track, slab, disc, camLobe, ctx, group, pickables, own, mesh, pack, extrudeBox, flat, gasMat, highlight, dispose: disposeAll };
}

export const arcPts = (cx: number, cy: number, r: number, a0: number, a1: number, n = 12): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 5): Vec2[] => [
  ...arcPts(x1 - r, y1 - r, r, 0, 90, n),
  ...arcPts(x0 + r, y1 - r, r, 90, 180, n),
  ...arcPts(x0 + r, y0 + r, r, 180, 270, n),
  ...arcPts(x1 - r, y0 + r, r, 270, 360, n),
];

/* Casco convexo de un conjunto de puntos (cadena monótona). */
export function convexHull(points: Vec2[]): Vec2[] {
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

export const circlePts = (cx: number, cy: number, r: number, n = 32): Vec2[] =>
  Array.from({ length: n }, (_, i) => ({ x: cx + r * Math.cos((i / n) * 2 * Math.PI), y: cy + r * Math.sin((i / n) * 2 * Math.PI) }));

/* Engranaje: diente centrado en phase, módulo m, cabeza m y pie 1,25 m. */
export function gearOutline(N: number, m: number, phase: number): Vec2[] {
  const rp = (m * N) / 2;
  const step = (2 * Math.PI) / N;
  const at = (r: number, a: number) => ({ x: r * Math.cos(a), y: r * Math.sin(a) });
  return Array.from({ length: N }, (_, i) => phase + i * step).flatMap((c) =>
    ([[-1.25, -0.34], [0, -0.235], [0.55, -0.17], [1, -0.1], [1, 0.1], [0.55, 0.17], [0, 0.235], [-1.25, 0.34]] as const).map(([h, w]) => at(rp + h * m, c + w * step)),
  );
}

/* Contorno estrellado: el punto más lejano, en cada dirección desde el origen, que cumple inside. */
export const radialOutline = (inside: (x: number, y: number) => boolean, from: number, to: number, n: number): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    let hi = 2.4;
    while (hi > 0 && !inside(hi * Math.cos(a), hi * Math.sin(a))) hi -= 0.01;
    let lo = hi;
    hi += 0.01;
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      if (inside(mid * Math.cos(a), mid * Math.sin(a))) lo = mid;
      else hi = mid;
    }
    return { x: lo * Math.cos(a), y: lo * Math.sin(a) };
  });

export const toVec2 = (pts: Vec2[]) => pts.map((p) => new THREE.Vector2(p.x, p.y));

/* Contorno del cárter: la cavidad redonda se abre hacia arriba, donde entra la biela, y baja hasta el sumidero plano. */
export function crankcaseOutline(): Vec2[] {
  return [
    { x: -0.52, y: 0.86 },
    ...arcPts(-0.9, 0.76, 0.1, 90, 180),
    ...arcPts(-0.88, -1.02, 0.12, 180, 270),
    ...arcPts(0.88, -1.02, 0.12, 270, 360),
    ...arcPts(0.9, 0.76, 0.1, 0, 90),
    { x: 0.52, y: 0.86 },
    { x: 0.52, y: 0.684 },
    ...arcPts(0, 0, 0.86, 52.7, 0, 16),
    { x: 0.86, y: -1.02 },
    { x: -0.86, y: -1.02 },
    { x: -0.86, y: 0 },
    ...arcPts(0, 0, 0.86, 180, 127.3, 16),
  ];
}

/* Biela en plano: eje de la pieza de 0 a L, con ojos en los dos extremos y una nervadura central. */
export function rodShape(length: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.13);
  s.lineTo(0.3, 0.075);
  s.lineTo(length - 0.3, 0.075);
  s.lineTo(length, 0.16);
  arcPts(length, 0, 0.16, 90, -90, 16).forEach((p) => s.lineTo(p.x, p.y));
  s.lineTo(length - 0.3, -0.075);
  s.lineTo(0.3, -0.075);
  s.lineTo(0, -0.13);
  arcPts(0, 0, 0.13, -90, -270, 16).forEach((p) => s.lineTo(p.x, p.y));
  s.holes.push(new THREE.Path(toVec2(circlePts(length, 0, 0.1))), new THREE.Path(toVec2(circlePts(0, 0, 0.085))));
  return s;
}

export function springGeometry() {
  const pts = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const a = t * 2 * Math.PI * 6;
    return new THREE.Vector3(0.06 * Math.cos(a), t, 0.06 * Math.sin(a));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.012, 8, false);
}
