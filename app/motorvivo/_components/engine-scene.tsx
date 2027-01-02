import * as THREE from "three";
import { CYCLE_LABELS, type CycleLabelKey } from "./cycle-labels.ts";
import {
  COVER_INNER,
  COVER_OUTER,
  CYLINDER_PROFILE,
  D,
  EXHAUST_FLANGE,
  EXHAUST_PATH,
  FOLLOWER_PROFILE,
  GAS_PROFILE,
  HEAD_CENTRE,
  HEAD_PROFILE,
  HEAD_WEDGE_LEFT,
  HEAD_WEDGE_RIGHT,
  INTAKE_CLAMP,
  INTAKE_PATH,
  LINER_PROFILE,
  PISTON_PROFILE,
  PLUG_CAP_PROFILE,
  PLUG_CERAMIC_PROFILE,
  PLUG_METAL_PROFILE,
  PLUG_TIP,
  PORT_LEFT,
  PORT_RIGHT,
  RING_R,
  RING_Y,
  camCentre,
  camRadius,
  crankAngle,
  pose,
  seatPoint,
  sideOf,
  valveAxis,
  webOutline,
  type Side,
  type Vec2,
} from "./engine-model.ts";
import { extrudeCut, halfRevolve, halfTube, polyShape, revolve, sampleCurve, strokePolygon, voidGeometry, type PlateKit, type StageEngine, type TubeSample } from "./plate-kit.ts";

export type LabelKey = CycleLabelKey;
export type Ink = { tag: (mesh: THREE.Mesh, id: number) => void };
export type Engine = StageEngine<LabelKey>;

const UP = new THREE.Vector3(0, 1, 0);
const WARM = new THREE.Color("#fef3c7");
const PIPE_SEG = 60;
const GAS = {
  admission: new THREE.Color("#93c5fd"),
  compressionA: new THREE.Color("#93c5fd"),
  compressionB: new THREE.Color("#6d28d9"),
  combustionA: new THREE.Color("#fb923c"),
  combustionB: new THREE.Color("#dc2626"),
  exhaust: new THREE.Color("#94a3b8"),
};

const arcPts = (cx: number, cy: number, r: number, a0: number, a1: number, n = 12): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 5): Vec2[] => [
  ...arcPts(x1 - r, y1 - r, r, 0, 90, n),
  ...arcPts(x0 + r, y1 - r, r, 90, 180, n),
  ...arcPts(x0 + r, y0 + r, r, 180, 270, n),
  ...arcPts(x1 - r, y0 + r, r, 270, 360, n),
];

const circlePts = (cx: number, cy: number, r: number, n = 32) => Array.from({ length: n }, (_, i) => new THREE.Vector2(cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)));
const toV2 = (pts: Vec2[]) => pts.map((p) => new THREE.Vector2(p.x, p.y));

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
  s.holes.push(new THREE.Path(circlePts(length, 0, 0.1)), new THREE.Path(circlePts(0, 0, 0.085)));
  return s;
}

function starShape() {
  const pts: Vec2[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 0.045 : 0.13;
    const a = (i / 16) * 2 * Math.PI;
    pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
  }
  return polyShape(pts);
}

export function springGeometry() {
  const pts = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const a = t * 2 * Math.PI * 6;
    return new THREE.Vector3(0.06 * Math.cos(a), t, 0.06 * Math.sin(a));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.012, 8, false);
}

function gasColor(strokeIndex: number, theta: number, out: THREE.Color) {
  const phase = (theta % 180) / 180;
  switch (strokeIndex) {
    case 0:
      return out.copy(GAS.admission);
    case 1:
      return out.copy(GAS.compressionA).lerp(GAS.compressionB, phase);
    case 2:
      return out.copy(GAS.combustionA).lerp(GAS.combustionB, phase);
    default:
      return out.copy(GAS.exhaust);
  }
}

export function buildEngine(kit: PlateKit, ink: Ink): Engine {
  const { mats } = kit;
  const group = new THREE.Group();
  const dispose: (() => void)[] = [];
  const pickables: THREE.Mesh[] = [];
  const highlighted = new Map<THREE.Material, THREE.Material>();
  let key: LabelKey | undefined;
  let nextId = 0;

  const own = <T extends THREE.Object3D>(obj: T, parent: THREE.Object3D, transparent = false): T => {
    parent.add(obj);
    if (obj instanceof THREE.Mesh) {
      obj.userData.base = obj.material;
      obj.userData.key = key;
      if (key) pickables.push(obj);
      if (!transparent) ink.tag(obj, ++nextId);
    }
    return obj;
  };
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = group, transparent = false) => {
    dispose.push(() => geo.dispose());
    return own(new THREE.Mesh(geo, mat), parent, transparent);
  };
  const pack = (p: { body: THREE.BufferGeometry; cut?: THREE.BufferGeometry[] }, bodyMat: THREE.Material, parent: THREE.Object3D = group) => {
    mesh(p.body, bodyMat, parent);
    p.cut?.forEach((g) => mesh(g, mats.cut, parent));
  };
  const extrudeBox = (points: Vec2[], depth: number, holes: Vec2[][] = []) => {
    const shape = polyShape(points);
    holes.forEach((h) => shape.holes.push(new THREE.Path(toV2(h))));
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

  /* Cárter: cavidad con fondo, lengüetas de montaje y sumidero de aceite. */
  key = "carter";
  const carterOutline = crankcaseOutline();
  pack(extrudeBox(carterOutline, 0.55), mats.cast);
  flat(rrect(-0.98, -1.12, 0.98, 0.86, 0.1), -0.56, mats.back);
  for (const sx of [-1, 1]) pack(extrudeBox(rrect(sx > 0 ? 0.98 : -1.17, -0.56, sx > 0 ? 1.17 : -0.98, -0.26, 0.05, 4), 0.55), mats.cast);
  key = "aceite";
  mesh(new THREE.ExtrudeGeometry(polyShape([{ x: -0.84, y: -1.02 }, { x: 0.84, y: -1.02 }, { x: 0.84, y: -0.87 }, { x: -0.84, y: -0.87 }]), { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.5), mats.oil);
  mesh(new THREE.ExtrudeGeometry(polyShape([{ x: -0.84, y: -0.87 }, { x: 0.84, y: -0.87 }, { x: 0.84, y: -0.84 }, { x: -0.84, y: -0.84 }]), { depth: 0.49, bevelEnabled: false }).translate(0, 0, -0.49), mats.oilTop);
  key = undefined;
  for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16).translate(sx * 0.78, 0.885, 0), mats.steel);

  /* Cilindro: camisa aparte y aletas de refrigeración por aire. */
  key = "cilindro";
  const cyl = halfRevolve(CYLINDER_PROFILE, 56);
  mesh(cyl.body, mats.cast);
  cyl.cut.forEach((g) => mesh(g, mats.cut));
  const liner = halfRevolve(LINER_PROFILE, 56);
  mesh(liner.body, mats.liner);
  liner.cut.forEach((g) => mesh(g, mats.cut));
  key = undefined;

  /* Culata: tres piezas con los puertos abiertos, aletas laterales y placas de color detrás de los puertos. */
  pack(extrudeBox(HEAD_CENTRE, 0.55), mats.cast);
  pack(extrudeBox(HEAD_WEDGE_LEFT, 0.55), mats.cast);
  pack(extrudeBox(HEAD_WEDGE_RIGHT, 0.55), mats.cast);
  flat(PORT_LEFT, -0.16, mats.admissionTint);
  flat(PORT_RIGHT, -0.16, mats.exhaustTint);
  flat([{ x: -D.roofEdge, y: D.deck }, { x: 0, y: D.apex }, { x: D.roofEdge, y: D.deck }], -0.5, mats.back);
  for (const side of [sideOf.intake, sideOf.exhaust] as Side[]) {
    const p = seatPoint(side);
    const n = valveAxis(side);
    const edge = (q: Vec2, s: number) => ({ x: q.x + s * 0.035 * n.x, y: q.y + s * 0.035 * n.y });
    const outer = { x: p.x - side * 0.177, y: p.y - 0.068 };
    const inner = { x: p.x + side * 0.177, y: p.y + 0.068 };
    mesh(voidGeometry([outer, inner, edge(inner, 1), edge(outer, 1)]), mats.bronze);
    mesh(voidGeometry(strokePolygon([{ x: p.x - 0.05 * n.x, y: p.y - 0.05 * n.y }, { x: p.x + 0.42 * n.x, y: p.y + 0.42 * n.y }], 0.1)), mats.bronze);
  }

  /* Conductos: metal por fuera, color por dentro. La admisión sube un poco y termina en una boca acampanada. */
  key = "conadm";
  const inSamples = sampleCurve(INTAKE_PATH, PIPE_SEG);
  const inPipe = halfTube(inSamples as TubeSample[], (i) => 0.13 + 0.06 * (i / PIPE_SEG) ** 3, (i) => 0.16 + 0.07 * (i / PIPE_SEG) ** 3);
  mesh(inPipe.outer, mats.steel);
  mesh(inPipe.inner, mats.admissionTint);
  inPipe.cut.forEach((g) => mesh(g, mats.cut));
  const clamp = halfTube(sampleCurve(INTAKE_CLAMP, 3) as TubeSample[], 0.15, 0.2);
  mesh(clamp.outer, mats.steel);
  mesh(clamp.inner, mats.admissionTint);
  clamp.cut.forEach((g) => mesh(g, mats.cut));
  key = "conesc";
  const exSamples = sampleCurve(EXHAUST_PATH, PIPE_SEG);
  const exPipe = halfTube(exSamples as TubeSample[], 0.12, 0.15);
  mesh(exPipe.outer, mats.exhaust);
  mesh(exPipe.inner, mats.exhaustTint);
  exPipe.cut.forEach((g) => mesh(g, mats.cut));
  const flange = halfTube(sampleCurve(EXHAUST_FLANGE, 3) as TubeSample[], 0.12, 0.2);
  mesh(flange.outer, mats.steel);
  mesh(flange.inner, mats.exhaustTint);
  flange.cut.forEach((g) => mesh(g, mats.cut));
  key = undefined;

  /* Flujo: puntos dentro de los conductos, sólo mientras la válvula está abierta. */
  const dotGeo = new THREE.SphereGeometry(0.035, 10, 8);
  dispose.push(() => dotGeo.dispose());
  const dots = { in: [] as THREE.Mesh[], ex: [] as THREE.Mesh[] };
  for (let k = 0; k < 5; k++) {
    dots.in.push(mesh(dotGeo, mats.dot));
    dots.ex.push(mesh(dotGeo, mats.dotExhaust));
  }

  /* Cámara y gases: translúcidos, sin escribir profundidad, con la cara frontal a z ≈ 0. */
  key = "camara";
  const chamberGeo = new THREE.ExtrudeGeometry(polyShape([{ x: -D.roofEdge, y: D.deck }, { x: 0, y: D.apex }, { x: D.roofEdge, y: D.deck }]), { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.5);
  const chamberGas = mesh(chamberGeo, gasMat("#93c5fd"), group, true);
  key = undefined;
  const chamberBase = chamberGas.userData.base as THREE.MeshBasicMaterial;
  const cylGeo = revolve(GAS_PROFILE, 40, Math.PI / 2, Math.PI);
  const gasCyl = new THREE.Group();
  group.add(gasCyl);
  const cylGasMat = gasMat("#93c5fd");
  const cylFrontMat = gasMat("#93c5fd");
  mesh(cylGeo, cylGasMat, gasCyl, true);
  const front = new THREE.ShapeGeometry(polyShape([{ x: -0.51, y: 0 }, { x: 0.51, y: 0 }, { x: 0.51, y: 1 }, { x: -0.51, y: 1 }]));
  front.translate(0, 0, -0.002);
  dispose.push(() => front.dispose());
  mesh(front, cylFrontMat, gasCyl, true);

  /* Bujía: casquillo y hexágono metálicos, aislante blanco y terminal oscuro. */
  key = "bujia";
  const plugMetal = halfRevolve(PLUG_METAL_PROFILE, 40);
  mesh(plugMetal.body, mats.plug);
  plugMetal.cut.forEach((g) => mesh(g, mats.cut));
  const plugCeramic = halfRevolve(PLUG_CERAMIC_PROFILE, 40);
  mesh(plugCeramic.body, mats.ceramic);
  plugCeramic.cut.forEach((g) => mesh(g, mats.cut));
  const cap = halfRevolve(PLUG_CAP_PROFILE, 32);
  mesh(cap.body, mats.void);
  cap.cut.forEach((g) => mesh(g, mats.cut));
  key = undefined;
  const starGeo = new THREE.ShapeGeometry(starShape());
  dispose.push(() => starGeo.dispose());
  const starMat = new THREE.MeshBasicMaterial({ color: "#fde047", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  dispose.push(() => starMat.dispose());
  const star = own(new THREE.Mesh(starGeo, starMat), group, true);
  star.position.set(PLUG_TIP.x, PLUG_TIP.y + 0.02, 0.03);

  /* Tapa de árboles de levas: arco sobre las levas, con su fondo oscuro. */
  pack(extrudeBox(COVER_OUTER, 0.55, [COVER_INNER]), mats.cast);
  flat(COVER_OUTER, -0.6, mats.back);

  /* Válvulas, resortes y levas: se mueven con la leva. */
  const valves = [sideOf.intake, sideOf.exhaust].map((side) => {
    key = side < 0 ? "vadm" : "vesc";
    const g = new THREE.Group();
    group.add(g);
    mesh(revolve(HEAD_PROFILE, 32), mats.steel, g);
    mesh(new THREE.CylinderGeometry(0.045, 0.045, D.stem + 0.05, 16).translate(0, (D.stem - 0.05) / 2, 0), mats.steel, g);
    mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 20).translate(0, D.stem - 0.05, 0), mats.steel, g);
    mesh(revolve(FOLLOWER_PROFILE, 24), mats.steel, g);
    key = "arbol";
    const cam = camCentre(side);
    const camShape = new THREE.Shape(Array.from({ length: 240 }, (_, i) => {
      const a = (i / 240) * 2 * Math.PI;
      return new THREE.Vector2(camRadius(a) * Math.cos(a), camRadius(a) * Math.sin(a));
    }));
    const bevel = 0.012;
    const camMesh = mesh(new THREE.ExtrudeGeometry(camShape, { depth: 0.18 - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 }).translate(0, 0, bevel - 0.09), mats.steel);
    camMesh.position.set(cam.x, cam.y, 0);
    /* Árbol: apoyo hacia el fondo, collar adelante y el chavetero, que muestra el giro. */
    const shaft = (radius: number, from: number, to: number, mat: THREE.Material) => mesh(new THREE.CylinderGeometry(radius, radius, to - from, 32).rotateX(Math.PI / 2).translate(0, 0, (from + to) / 2), mat, camMesh);
    shaft(0.14, -0.5, -0.09, mats.crank);
    shaft(0.125, 0.09, 0.14, mats.crank);
    shaft(0.065, 0.14, 0.17, mats.steel);
    flat(rrect(0.062, -0.02, 0.108, 0.02, 0.008, 2), 0.143, mats.void, camMesh);
    key = "resorte";
    const spring = mesh(springGeometry(), mats.spring);
    /* Cilindro invisible: permite tocar el resorte también entre espiras. */
    mesh(new THREE.CylinderGeometry(0.072, 0.072, 1, 12).translate(0, 0.5, 0), mats.spring, spring).visible = false;
    key = undefined;
    return { side, group: g, cam: camMesh, spring };
  });

  /* Pistón con aros, bulón y flecha de sentido: se mueve en bloque con la biela. */
  key = "piston";
  const pistonGroup = new THREE.Group();
  group.add(pistonGroup);
  mesh(revolve(PISTON_PROFILE, 56), mats.piston, pistonGroup);
  key = "segm";
  for (const y of RING_Y) mesh(new THREE.CylinderGeometry(RING_R, RING_R, 0.03, 64, 1, true).translate(0, y, 0), mats.rod, pistonGroup);
  key = "bulon";
  const pin = mesh(new THREE.CylinderGeometry(D.pinR, D.pinR, 2 * D.pinHalf, 24).rotateX(Math.PI / 2), mats.steel);
  for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.012, 32).rotateX(Math.PI / 2).translate(0, 0, sz * (D.pinHalf - 0.016)), mats.back, pistonGroup);
  key = undefined;
  const arrow = new THREE.Group();
  pistonGroup.add(arrow);
  mesh(new THREE.ConeGeometry(0.065, 0.12, 12).translate(0, 0.06, 0), mats.ink, arrow);
  mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8).translate(0, -0.06, 0), mats.ink, arrow);
  arrow.position.set(-0.3, 0, 0.43);

  key = "biela";
  const rod = mesh(new THREE.ExtrudeGeometry(rodShape(D.rod), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -0.12), mats.rod);

  flat([{ x: 0.3, y: -0.035 }, { x: D.rod - 0.3, y: -0.04 }, { x: D.rod - 0.3, y: 0.04 }, { x: 0.3, y: 0.035 }], 0.143, mats.liner, rod);

  /* Cigüeñal: cuña de contrapeso y muñequilla, en el plano de la cuña (muñequilla en +x). */
  key = "ciguenal";
  const crank = new THREE.Group();
  group.add(crank);
  const webGeo = new THREE.ExtrudeGeometry(polyShape(webOutline()), { depth: 0.18, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.3);
  mesh(webGeo, mats.crank, crank);
  mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.31, 16).rotateX(Math.PI / 2).translate(D.crankR, 0, -0.155), mats.steel, crank);
  mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 24).rotateX(Math.PI / 2).translate(0, 0, -0.43), mats.crank, crank);
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 24).rotateX(Math.PI / 2).translate(0, 0, -0.1), mats.steel, crank);
  key = undefined;

  const anchors = {} as Record<LabelKey, THREE.Vector3>;
  for (const l of CYCLE_LABELS) anchors[l.key] = new THREE.Vector3();
  const color = new THREE.Color();
  const pipePoint = (samples: Vec2[], i: number) => samples[i];

  function update(theta: number) {
    const p = pose(theta);
    pistonGroup.position.set(0, p.pinY, 0);
    pin.position.set(0, p.pinY, 0);
    rod.position.set(0, p.pinY, 0);
    rod.rotation.set(0, 0, Math.atan2(p.pin.y - p.pinY, p.pin.x));
    crank.rotation.set(0, 0, crankAngle(theta));
    arrow.rotation.z = pose(theta + 0.6).pinY > pose(theta - 0.6).pinY ? 0 : Math.PI;

    gasCyl.position.set(0, p.crown, 0);
    gasCyl.scale.set(1, Math.max(0.001, D.deck - p.crown), 1);
    gasColor(p.strokeIndex, theta, color);
    const flashT = p.strokeIndex === 2 ? Math.max(0, 1 - Math.abs(theta - 380) / 40) : 0;
    color.lerp(WARM, 0.6 * flashT);
    cylGasMat.color.copy(color);
    cylFrontMat.color.copy(color);
    chamberBase.color.copy(color);
    (chamberGas.material as THREE.MeshBasicMaterial).color.copy(color);
    starMat.opacity = p.spark;
    star.scale.setScalar(0.6 + 0.6 * p.spark);

    valves.forEach((v) => {
      const lift = v.side < 0 ? p.intakeLift : p.exhaustLift;
      const axis = valveAxis(v.side);
      const base = seatPoint(v.side);
      v.group.position.set(base.x - lift * axis.x, base.y - lift * axis.y, 0);
      v.group.quaternion.setFromUnitVectors(UP, new THREE.Vector3(axis.x, axis.y, 0));
      v.cam.rotation.z = v.side < 0 ? p.intakeCam : p.exhaustCam;
      v.spring.position.set(base.x + D.springSeat * axis.x, base.y + D.springSeat * axis.y, 0);
      v.spring.quaternion.copy(v.group.quaternion);
      v.spring.scale.set(1, D.stem - D.retainer - lift - D.springSeat, 1);
    });

    dots.in.forEach((d, k) => {
      const open = p.intakeOpen;
      const f = 1 - (((theta * 0.004 + k / dots.in.length) % 1) + 1) % 1;
      const s = pipePoint(inSamples, Math.round(f * PIPE_SEG));
      d.visible = open;
      d.position.set(s.x, s.y, 0);
    });
    dots.ex.forEach((d, k) => {
      const open = p.exhaustOpen;
      const f = (((theta * 0.004 + k / dots.ex.length) % 1) + 1) % 1;
      const s = pipePoint(exSamples, Math.round(f * PIPE_SEG));
      d.visible = open;
      d.position.set(s.x, s.y, 0);
    });

    const sIn = seatPoint(-1);
    const sEx = seatPoint(1);
    const aIn = valveAxis(-1);
    const aEx = valveAxis(1);
    const camIn = camCentre(-1);
    anchors.arbol.set(camIn.x, camIn.y, 0.17);
    const springLen = D.stem - D.retainer - p.intakeLift - D.springSeat;
    anchors.resorte.set(sIn.x + (D.springSeat + 0.375 * springLen) * aIn.x, sIn.y + (D.springSeat + 0.375 * springLen) * aIn.y, 0.06);
    anchors.vadm.set(sIn.x - p.intakeLift * aIn.x, sIn.y - p.intakeLift * aIn.y, 0.12);
    anchors.vesc.set(sEx.x - p.exhaustLift * aEx.x, sEx.y - p.exhaustLift * aEx.y, 0.12);
    const mid = pipePoint(inSamples, 30);
    anchors.conadm.set(mid.x, mid.y, 0);
    anchors.conesc.set(pipePoint(exSamples, 8).x, pipePoint(exSamples, 8).y, 0);
    anchors.camara.set(0, 2.86, 0);
    anchors.bujia.set(0, 3.6, 0);
    anchors.segm.set(0, p.pinY + RING_Y[0], D.piston + 0.01);
    anchors.piston.set(0.3, p.pinY - 0.1, 0.4);
    anchors.bulon.set(0, p.pinY, D.pinHalf);
    anchors.biela.set(p.pin.x / 2 + 0.08, (p.pin.y + p.pinY) / 2, 0.14);
    const phi = crankAngle(theta);
    anchors.ciguenal.set(-0.45 * Math.cos(phi), -0.45 * Math.sin(phi), -0.13);
    anchors.cilindro.set(-0.59, 2.0, 0);
    anchors.carter.set(-0.93, -0.5, 0);
    anchors.aceite.set(0.45, -0.93, 0);
  }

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

  function highlight(selected: LabelKey | null) {
    pickables.forEach((m) => {
      const base = m.userData.base as THREE.Material;
      m.material = selected && m.userData.key === selected ? highlightMat(base) : base;
    });
  }

  update(0);
  return {
    group,
    pickables,
    anchors,
    update: (theta) => update(theta),
    highlight,
    dispose: () => {
      dispose.forEach((d) => d());
      dispose.length = 0;
    },
  };
}
