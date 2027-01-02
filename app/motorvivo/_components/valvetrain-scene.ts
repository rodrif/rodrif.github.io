import * as THREE from "three";
import type { PlateLabel } from "./plate-stage.tsx";
import { D, CYLINDER_PROFILE, FOLLOWER_PROFILE, HEAD_CENTRE, HEAD_PROFILE, HEAD_WEDGE_LEFT, HEAD_WEDGE_RIGHT, LINER_PROFILE, PISTON_PROFILE, PORT_LEFT, PORT_RIGHT, RING_R, RING_Y, crankAngle, pinPoint, pistonPin, seatPoint, valveAxis, webOutline, type Side, type Vec2 } from "./engine-model.ts";
import { PAD_R, SPECS, STEM, TIP_R, trainPose, type LayoutId } from "./valvetrain-model.ts";
import { arcPts, circlePts, convexHull, crankcaseOutline, createScaffold, radialOutline, rodShape, rrect, springGeometry, type Ink } from "./engine-parts.ts";
import { halfRevolve, halfTube, polyShape, revolve, sampleCurve, strokePolygon, voidGeometry, type PlateKit, type StageEngine, type TubeSample } from "./plate-kit.ts";

export type TrainKey = "arbol" | "arbolEsc" | "leva" | "seguidor" | "taque" | "varilla" | "balancin" | "ejeBalancin" | "resorte" | "vadm" | "vesc" | "culata" | "piston";
export type TrainEngine = StageEngine<TrainKey>;

export const TRAIN_TEXTS: Record<TrainKey, string> = {
  arbol: "Gira a la mitad de la velocidad del cigüeñal y sus levas empujan las válvulas.",
  arbolEsc: "Es el árbol que abre la válvula de escape. Gira igual que el de admisión, a la mitad de la velocidad del cigüeñal.",
  leva: "La parte con forma de huevo. Cuanto más alta es, más abre la válvula.",
  seguidor: "Apoya sobre la leva y empuja el vástago de la válvula.",
  taque: "Levanta el empuje de la leva hasta la varilla. Corre dentro de una guía.",
  varilla: "Transmite el movimiento de la leva, desde el cárter hasta la culata.",
  balancin: "Palanca que convierte el empuje en apertura de la válvula.",
  ejeBalancin: "Eje fijo sobre el que gira el balancín.",
  resorte: "Cierra la válvula apenas la leva deja de empujar.",
  vadm: "Deja entrar la mezcla de aire y nafta al cilindro mientras está abierta.",
  vesc: "Deja salir los gases quemados al final de la combustión.",
  culata: "Cierra el cilindro por arriba y aloja las válvulas y sus mandos.",
  piston: "Sube y baja dentro del cilindro, empujado por los gases.",
};

const L = (key: TrainKey, text: string, side: "left" | "right"): PlateLabel<TrainKey> => ({ key, text, side });
const COMMON = [L("vadm", "Válvula de admisión", "left"), L("vesc", "Válvula de escape", "right"), L("resorte", "Resorte", "right"), L("culata", "Culata", "right"), L("piston", "Pistón", "right")];
type Bounds = { min: [number, number, number]; max: [number, number, number] };
export const TRAIN_SCENES: Record<LayoutId, { labels: PlateLabel<TrainKey>[]; bounds: Bounds }> = {
  dohc: { labels: [L("arbol", "Árbol de admisión", "left"), L("leva", "Leva", "left"), L("seguidor", "Seguidor", "left"), L("arbolEsc", "Árbol de escape", "right"), ...COMMON], bounds: { min: [-1.1, 1.75, -0.5], max: [1.1, 4.4, 0.3] } },
  ohc: { labels: [L("ejeBalancin", "Eje del balancín", "left"), L("balancin", "Balancín", "left"), L("leva", "Leva", "left"), L("arbol", "Árbol de levas", "left"), ...COMMON], bounds: { min: [-1, 1.75, -0.5], max: [1, 4.25, 0.3] } },
  ohv: { labels: [L("ejeBalancin", "Eje del balancín", "left"), L("balancin", "Balancín", "left"), L("varilla", "Varilla", "left"), L("taque", "Taqué", "left"), L("leva", "Leva", "left"), L("arbol", "Árbol de levas", "left"), ...COMMON], bounds: { min: [-1.64, -1.14, -0.5], max: [1.64, 4.05, 0.3] } },
};

const UP = new THREE.Vector3(0, 1, 0);
const SIDES: Side[] = [-1, 1];
/* En el OHC las dos levas van en un solo árbol, una detrás de la otra. */
const LOBE_Z = (layout: LayoutId, side: Side) => (layout === "ohc" ? -0.13 * side : 0);

/* Tapa: abraza las piezas que se mueven. Círculos del contorno interior, por lado. */
const COVER: Record<LayoutId, { x: number; y: number; r: number }> = {
  dohc: { x: SPECS.dohc[1].centre.x, y: SPECS.dohc[1].centre.y, r: 0.42 },
  ohc: { x: 0.34, y: 3.78, r: 0.4 },
  ohv: { x: 1.03, y: 3.7, r: 0.27 },
};
function coverOutline(layout: LayoutId, wall: number, floor: number) {
  const c = COVER[layout];
  const r = c.r + wall;
  return convexHull([...circlePts(c.x, c.y, r, 96), ...circlePts(-c.x, c.y, r, 96), { x: c.x + r, y: floor }, { x: -c.x - r, y: floor }]);
}

/* Cárter del OHV: la cavidad del cigüeñal se abre a los costados, donde giran las levas. */
function sideCamCase() {
  const c = SPECS.ohv[1].centre;
  const near = (x: number, y: number, r: number) => Math.hypot(Math.abs(x) - c.x, y - c.y) <= r;
  const box = (x: number, y: number) => {
    const qx = Math.max(Math.abs(x) - 0.88, 0);
    const qy = Math.max(Math.abs(y + 0.14) - 0.88, 0);
    return Math.hypot(qx, qy) <= 0.12;
  };
  const outer = radialOutline((x, y) => box(x, y) || near(x, y, 0.48), 121.2, 418.8, 420);
  const inner = radialOutline((x, y) => Math.hypot(x, y) <= 0.86 || near(x, y, 0.39) || (Math.abs(x) <= 0.86 && y <= 0 && y >= -1.02), 52.7, -232.7, 420);
  return { whole: outer, cut: [{ x: -0.52, y: 0.86 }, ...outer, { x: 0.52, y: 0.86 }, ...inner] };
}

/* Con open, sin tapa y con el brazo de la válvula sin dibujar: la lección de reglaje pone ahí el tornillo. */
export function createTrain<K extends string = never>(layout: LayoutId, kit: PlateKit, ink: Ink, open = false) {
  const s = createScaffold<TrainKey | K>(kit, ink);
  const { mats } = kit;
  const key = (k?: TrainKey) => (s.ctx.key = k);
  const half = (profile: [number, number][], mat: THREE.Material) => s.pack(halfRevolve(profile, 56), mat);
  const ohv = layout === "ohv";

  /* Cárter con aceite, cilindro y culata: fijos, cortados por la mitad. */
  const box = ohv ? sideCamCase() : { whole: rrect(-0.98, -1.12, 0.98, 0.86, 0.1), cut: crankcaseOutline() };
  s.pack(s.extrudeBox(box.cut, 0.55), mats.cast);
  s.flat(box.whole, -0.56, mats.back);
  s.mesh(new THREE.BoxGeometry(1.68, 0.18, 0.5).translate(0, -0.93, -0.25), mats.oil);
  half(CYLINDER_PROFILE, mats.cast);
  half(LINER_PROFILE, mats.liner);
  key("culata");
  for (const part of [HEAD_CENTRE, HEAD_WEDGE_LEFT, HEAD_WEDGE_RIGHT]) s.pack(s.extrudeBox(part, 0.55), mats.cast);
  key();
  s.flat(PORT_LEFT, -0.16, mats.admissionTint);
  s.flat(PORT_RIGHT, -0.16, mats.exhaustTint);
  s.flat([{ x: -D.roofEdge, y: D.deck }, { x: 0, y: D.apex }, { x: D.roofEdge, y: D.deck }], -0.5, mats.back);
  for (const side of SIDES) {
    const p = seatPoint(side);
    const n = valveAxis(side);
    const along = (k: number) => ({ x: p.x + k * n.x, y: p.y + k * n.y });
    s.mesh(voidGeometry(strokePolygon([along(0.12), along(0.36)], 0.13)), mats.bronze);
  }
  if (!open) s.pack(s.extrudeBox(coverOutline(layout, 0.07, 3.2), 0.55, [coverOutline(layout, 0, 3.27)]), mats.cast);
  if (!open) s.flat(coverOutline(layout, 0.06, 3.21), -0.56, mats.back);
  if (ohv) {
    for (const side of SIDES) {
      const x = SPECS.ohv[side].centre.x;
      const tube = halfTube(sampleCurve([{ x, y: 0.9 }, { x, y: 2 }, { x, y: 3.24 }], 12) as TubeSample[], 0.065, 0.09);
      s.mesh(tube.outer, mats.cast);
      s.mesh(tube.inner, mats.back);
      tube.cut.forEach((g) => s.mesh(g, mats.cut));
      s.mesh(voidGeometry(rrect(x - 0.13, 0.82, x + 0.13, 0.97, 0.02)), mats.bronze);
    }
  }

  /* Pistón, biela y cigüeñal. */
  key("piston");
  const piston = new THREE.Group();
  s.group.add(piston);
  s.mesh(revolve(PISTON_PROFILE, 56), mats.piston, piston);
  for (const y of RING_Y) s.mesh(new THREE.CylinderGeometry(RING_R, RING_R, 0.03, 64, 1, true).translate(0, y, 0), mats.rod, piston);
  s.disc(0.14, D.pinHalf - 0.022, D.pinHalf - 0.01, mats.back, piston);
  s.disc(D.pinR, -D.pinHalf, D.pinHalf, mats.steel, piston);
  key();
  const rod = s.mesh(new THREE.ExtrudeGeometry(rodShape(D.rod), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -0.12), mats.rod);
  s.flat([{ x: 0.3, y: -0.035 }, { x: D.rod - 0.3, y: -0.04 }, { x: D.rod - 0.3, y: 0.04 }, { x: 0.3, y: 0.035 }], 0.143, mats.liner, rod);
  const crank = new THREE.Group();
  s.group.add(crank);
  s.slab(polyShape(webOutline()), -0.21, 0.18, mats.crank, crank);
  s.disc(0.07, -0.31, 0.01, mats.steel, crank, D.crankR);
  s.disc(0.12, -0.12, -0.08, mats.steel, crank);

  /* Árbol de levas: uno por lado, o uno solo con las dos levas en el OHC. */
  const cams = SIDES.map((side) => {
    const c = SPECS[layout][side].centre;
    const g = new THREE.Group();
    g.position.set(c.x, c.y, 0);
    s.group.add(g);
    const shaftKey: TrainKey = layout === "dohc" && side > 0 ? "arbolEsc" : "arbol";
    key("leva");
    const front = layout !== "ohc" || side < 0;
    s.camLobe(SPECS[layout][side].cam, LOBE_Z(layout, side), 0.17, g, front);
    /* El collar y la punta del árbol eligen el árbol; la leva, la leva. */
    g.children.slice(1).forEach((m) => (m.userData.key = shaftKey));
    key(shaftKey);
    if (front) s.disc(0.12, -0.54, LOBE_Z(layout, side) - 0.085, mats.crank, g);
    return { side, g };
  });

  /* Válvulas con resorte, retén y lo que recibe el empuje. */
  const valves = SIDES.map((side) => {
    const g = new THREE.Group();
    s.group.add(g);
    const top = STEM[layout];
    key(side < 0 ? "vadm" : "vesc");
    s.mesh(revolve(HEAD_PROFILE, 32), mats.steel, g);
    s.mesh(new THREE.CylinderGeometry(0.045, 0.045, top, 16).translate(0, top / 2, 0), mats.steel, g);
    s.mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.045, 24).translate(0, top - 0.075, 0), mats.rod, g);
    if (layout === "dohc") {
      key("seguidor");
      const dy = top - D.stem;
      s.mesh(revolve(FOLLOWER_PROFILE.map(([r, y]): [number, number] => [r, y + dy]), 24), mats.rod, g);
    } else s.mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 20).translate(0, top - 0.02, 0), mats.steel, g);
    key("resorte");
    const spring = s.mesh(springGeometry(), mats.spring);
    s.mesh(new THREE.CylinderGeometry(0.072, 0.072, 1, 12).translate(0, 0.5, 0), mats.spring, spring).visible = false;
    return { side, g, spring, top };
  });

  /* Balancín: un brazo hacia la leva o la varilla y otro hacia la válvula, unidos por el cubo. */
  const rockers = SIDES.flatMap((side) => {
    const spec = SPECS[layout][side];
    if (!spec.rocker) return [];
    const { pivot, tip } = spec.rocker;
    const from = spec.rod?.end ?? spec.pad;
    const rel = (p: Vec2) => ({ x: p.x - pivot.x, y: p.y - pivot.y });
    const arm = (p: Vec2, r: number) => polyShape(convexHull([...circlePts(rel(p).x, rel(p).y, r, 40), ...circlePts(0, 0, 0.085, 40)]));
    const g = new THREE.Group();
    g.position.set(pivot.x, pivot.y, 0);
    s.group.add(g);
    const z = LOBE_Z(layout, side);
    key("balancin");
    s.slab(arm(from, spec.rod ? 0.065 : PAD_R[layout]), z, 0.13, mats.rod, g);
    if (!open) s.slab(arm(tip, TIP_R), 0, 0.1, mats.rod, g);
    s.disc(0.1, Math.min(z, 0) - 0.08, Math.max(z, 0) + 0.08, mats.rod, g);
    key("ejeBalancin");
    s.disc(0.055, -0.54, 0.24, mats.bronze, s.group, pivot.x, pivot.y);
    return [{ side, g }];
  });

  /* OHV: taqué y varilla. */
  const rods = (ohv ? SIDES : []).map((side) => {
    key("taque");
    const r = PAD_R.ohv;
    const dome = arcPts(0, 0, r, -90, 0, 10).map((p): [number, number] => [Math.max(p.x, 0), p.y]);
    const tappet = s.mesh(revolve([...dome, [r, 0.2], [0, 0.2], [0, -r]], 28), mats.steel);
    key("varilla");
    const length = SPECS.ohv[side].rod!.length;
    const stick = s.mesh(new THREE.CylinderGeometry(0.035, 0.035, length, 16).translate(0, length / 2, 0), mats.steel);
    s.mesh(new THREE.SphereGeometry(0.05, 16, 12).translate(0, length, 0), mats.steel, stick);
    return { side, tappet, stick };
  });
  key();

  const anchors = {} as Record<TrainKey, THREE.Vector3>;
  for (const k of Object.keys(TRAIN_TEXTS) as TrainKey[]) anchors[k] = new THREE.Vector3();
  const dir = new THREE.Vector3();

  function update(theta: number) {
    const pin = pinPoint(theta);
    const top = pistonPin(theta);
    piston.position.y = top.y;
    rod.position.y = top.y;
    rod.rotation.z = Math.atan2(pin.y - top.y, pin.x);
    crank.rotation.z = crankAngle(theta);
    const poses = { [-1]: trainPose(layout, -1, theta), [1]: trainPose(layout, 1, theta) } as Record<Side, ReturnType<typeof trainPose>>;
    cams.forEach((c) => (c.g.rotation.z = poses[c.side].nose));
    const along = (side: Side, k: number, z: number, out: THREE.Vector3) => {
      const p = seatPoint(side);
      const n = valveAxis(side);
      return out.set(p.x + k * n.x, p.y + k * n.y, z);
    };
    valves.forEach((v) => {
      const n = valveAxis(v.side);
      const { lift } = poses[v.side];
      along(v.side, -lift, 0, v.g.position);
      v.g.quaternion.setFromUnitVectors(UP, dir.set(n.x, n.y, 0));
      along(v.side, D.springSeat + 0.02, 0, v.spring.position);
      v.spring.quaternion.copy(v.g.quaternion);
      v.spring.scale.set(1, v.top - 0.1 - D.springSeat - 0.02 - lift, 1);
    });
    rockers.forEach((r) => (r.g.rotation.z = poses[r.side].swing));
    rods.forEach((r) => {
      const { pad, rodEnd } = poses[r.side];
      r.tappet.position.set(pad.x, pad.y, 0);
      r.stick.position.set(pad.x, pad.y, 0);
      if (rodEnd) r.stick.quaternion.setFromUnitVectors(UP, dir.set(rodEnd.x - pad.x, rodEnd.y - pad.y, 0).normalize());
    });

    /* Anclas: sobre la cara visible de cada pieza. */
    const left = SPECS[layout][-1];
    const right = SPECS[layout][1];
    const camFront = LOBE_Z(layout, -1) + 0.085;
    anchors.arbol.set(left.centre.x, left.centre.y, camFront + 0.08);
    anchors.arbolEsc.set(right.centre.x, right.centre.y, camFront + 0.08);
    const face = (left.cam.base + 0.125 * (left.cam.base / 0.24)) / 2;
    anchors.leva.set(left.centre.x - face * 0.8, left.centre.y + face * (layout === "ohc" ? -0.6 : 0.6), camFront);
    anchors.seguidor.set(poses[-1].pad.x - 0.02, poses[-1].pad.y + 0.05, 0.085);
    anchors.taque.set(poses[-1].pad.x, poses[-1].pad.y + 0.1, PAD_R.ohv);
    anchors.varilla.set(left.centre.x, 2, 0.035);
    if (left.rocker) {
      const tip = poses[-1].tip!;
      anchors.balancin.set(left.rocker.pivot.x + 0.6 * (tip.x - left.rocker.pivot.x), left.rocker.pivot.y + 0.6 * (tip.y - left.rocker.pivot.y), 0.05);
      anchors.ejeBalancin.set(left.rocker.pivot.x, left.rocker.pivot.y, 0.24);
    }
    along(1, 0.48 - poses[1].lift / 2, 0.072, anchors.resorte);
    along(-1, 0.06 - poses[-1].lift, 0.045, anchors.vadm);
    along(1, 0.06 - poses[1].lift, 0.045, anchors.vesc);
    anchors.culata.set(0.72, 2.87, 0);
    anchors.piston.set(0.25, top.y + D.crownToPin - 0.04, 0.43);
  }
  update(0);
  return { s, anchors, update, valves, rockers };
}

export function buildTrain(layout: LayoutId, kit: PlateKit, ink: Ink): TrainEngine {
  const { s, anchors, update } = createTrain(layout, kit, ink);
  return { group: s.group, pickables: s.pickables, anchors, update, highlight: s.highlight, dispose: s.dispose };
}
