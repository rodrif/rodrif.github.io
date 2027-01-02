import * as THREE from "three";
import { assembly, parts, type PartId } from "../content-piezas.ts";
import { D, CYLINDER_PROFILE, HEAD_CENTRE, HEAD_PROFILE, HEAD_WEDGE_LEFT, HEAD_WEDGE_RIGHT, LINER_PROFILE, PISTON_PROFILE, PLUG_CAP_PROFILE, PLUG_CERAMIC_PROFILE, PLUG_METAL_PROFILE, PORT_LEFT, PORT_RIGHT, RING_R, RING_Y, crankAngle, pinPoint, pistonPin, seatPoint, valveAxis, webOutline } from "./engine-model.ts";
import { crankcaseOutline, createScaffold, rodShape, rrect, springGeometry, type Ink } from "./engine-parts.ts";
import type { PiezasState } from "./piezas-store.ts";
import { halfRevolve, polyShape, revolve, strokePolygon, voidGeometry, type PlateKit, type StageEngine } from "./plate-kit.ts";

/* Paso del armado en que entra cada pieza. El cárter es la base: no se mueve. */
const STEP: Partial<Record<PartId, number>> = Object.fromEntries(
  ([["ciguenal", "Cigüeñal y biela"], ["biela", "Cigüeñal y biela"], ["segmentos", "Segmentos"], ["piston", "Pistón"], ["bulon", "Bulón"], ["cilindro", "Cilindro"], ["junta", "Junta de culata"], ["culata", "Culata"], ["valvulas", "Culata"], ["bujia", "Bujía"]] as const).map(([id, name]) => [id, assembly.findIndex((a) => a.name === name)]),
);

/* Motor quieto con el pistón a media carrera, y lugar para la junta. */
const THETA = 62;
const PIN = pinPoint(THETA);
const TOP = pistonPin(THETA);
const GASKET = 0.04;
const ROD_ANGLE = Math.atan2(PIN.y - TOP.y, PIN.x);

/* Corrimiento del conjunto y de cada pieza al separar. Los segmentos se miden desde el pistón; las válvulas, desde la culata. */
const BASE = -1.2;
const COLUMN = 2.45;
type Move = { x: number; y: number; turn?: number; phase: [number, number] };
const MOVES: Record<Exclude<PartId, "carter">, Move> = {
  cilindro: { x: 0, y: 0.35, phase: [0, 0.55] },
  junta: { x: 0, y: 0.68, phase: [0, 0.55] },
  culata: { x: 0, y: 1, phase: [0, 0.55] },
  valvulas: { x: 0, y: 0.5, phase: [0.1, 0.6] },
  bujia: { x: 0, y: 2.13, phase: [0, 0.5] },
  segmentos: { x: 0, y: 0.5, phase: [0.6, 1] },
  piston: { x: COLUMN, y: 3.75 - TOP.y, phase: [0.35, 0.9] },
  bulon: { x: COLUMN, y: 3.24 - TOP.y, turn: Math.PI / 2, phase: [0.4, 1] },
  biela: { x: COLUMN, y: 2.94 - TOP.y, turn: -Math.PI / 2 - ROD_ANGLE, phase: [0.35, 0.95] },
  ciguenal: { x: COLUMN, y: 0, phase: [0.35, 0.9] },
};

export const PIEZAS_TEXTS = Object.fromEntries(parts.map((p) => [p.id, `${p.role} Cuando falla: ${p.symptom[0].toLowerCase()}${p.symptom.slice(1)}`])) as Record<PartId, string>;
const RIGHT: PartId[] = ["segmentos", "piston", "bulon", "biela", "ciguenal"];
export const PIEZAS_LABELS = parts.map((p) => ({ key: p.id, text: p.name, side: RIGHT.includes(p.id) ? ("right" as const) : ("left" as const) }));
export const PIEZAS_BOUNDS: { min: [number, number, number]; max: [number, number, number] } = { min: [-2.25, -1.14, -0.5], max: [1.95, 5.86, 0.5] };

const smooth = (t: number) => t * t * (3 - 2 * t);
/* A dónde va cada pieza: 0 en su lugar, 1 separada. */
export function pieceTarget(id: PartId, s: Pick<PiezasState, "spread" | "mode" | "placed">) {
  if (id === "carter") return 0;
  if (s.mode === "armar") return s.placed.includes(STEP[id]!) ? 0 : 1;
  const [a, b] = MOVES[id].phase;
  return Math.min(1, Math.max(0, (s.spread - a) / (b - a)));
}

/* Si queda algo separado: decide el encuadre y el botón de juntar. */
export const isApart = (s: Pick<PiezasState, "spread" | "mode" | "placed">) => (s.mode === "armar" ? s.placed.length < assembly.length : s.spread > 0.5);

export function buildPiezas(kit: PlateKit, ink: Ink, read: () => PiezasState, instant = false): StageEngine<PartId> {
  const s = createScaffold<PartId>(kit, ink);
  const { mats } = kit;
  const base = new THREE.Group();
  s.group.add(base);
  const g = {} as Record<PartId, THREE.Group>;
  /* Lo que se agregue después queda en esta pieza. */
  const open = (id: PartId, parent: THREE.Object3D = base) => {
    s.ctx.key = id;
    g[id] = new THREE.Group();
    parent.add(g[id]);
    return g[id];
  };

  const carter = open("carter");
  s.pack(s.extrudeBox(crankcaseOutline(), 0.55), mats.cast, carter);
  s.flat(rrect(-0.98, -1.12, 0.98, 0.86, 0.1), -0.56, mats.back, carter);
  for (const x of [-0.78, 0.78]) s.mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16).translate(x, 0.885, -0.06), mats.steel, carter);
  s.disc(0.17, -0.55, -0.42, mats.bronze, carter);

  const cilindro = open("cilindro");
  s.pack(halfRevolve(CYLINDER_PROFILE, 56), mats.cast, cilindro);
  s.pack(halfRevolve(LINER_PROFILE, 56), mats.liner, cilindro);

  const junta = open("junta");
  s.pack(halfRevolve([[0.53, D.deck], [0.8, D.deck], [0.8, D.deck + GASKET], [0.53, D.deck + GASKET], [0.53, D.deck]], 56), mats.bronze, junta);

  const culata = open("culata");
  for (const shape of [HEAD_CENTRE, HEAD_WEDGE_LEFT, HEAD_WEDGE_RIGHT]) s.pack(s.extrudeBox(shape, 0.55), mats.cast, culata);
  s.flat(PORT_LEFT, -0.16, mats.admissionTint, culata);
  s.flat(PORT_RIGHT, -0.16, mats.exhaustTint, culata);
  s.flat([{ x: -D.roofEdge, y: D.deck }, { x: 0, y: D.apex }, { x: D.roofEdge, y: D.deck }], -0.5, mats.back, culata);
  const valvulas = open("valvulas", culata);
  for (const side of [-1, 1] as const) {
    const p = seatPoint(side);
    const n = valveAxis(side);
    s.ctx.key = "culata";
    s.mesh(voidGeometry(strokePolygon([{ x: p.x + 0.12 * n.x, y: p.y + 0.12 * n.y }, { x: p.x + 0.3 * n.x, y: p.y + 0.3 * n.y }], 0.13)), mats.bronze, culata);
    s.ctx.key = "valvulas";
    const valve = new THREE.Group();
    valve.position.set(p.x, p.y, 0);
    valve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n.x, n.y, 0));
    valvulas.add(valve);
    s.mesh(revolve(HEAD_PROFILE, 32), mats.steel, valve);
    s.mesh(new THREE.CylinderGeometry(0.045, 0.045, D.stem, 16).translate(0, D.stem / 2, 0), mats.steel, valve);
    s.mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.045, 24).translate(0, D.stem - 0.06, 0), mats.rod, valve);
    s.mesh(springGeometry().scale(1, D.stem - 0.08 - 0.33, 1).translate(0, 0.33, 0), mats.spring, valve);
  }

  const bujia = open("bujia");
  for (const [profile, mat] of [[PLUG_METAL_PROFILE, mats.plug], [PLUG_CERAMIC_PROFILE, mats.ceramic], [PLUG_CAP_PROFILE, mats.void]] as const) s.mesh(revolve(profile, 40), mat, bujia);

  const ciguenal = open("ciguenal");
  const crank = new THREE.Group();
  crank.rotation.z = crankAngle(THETA);
  ciguenal.add(crank);
  s.slab(polyShape(webOutline()), -0.21, 0.18, mats.crank, crank);
  s.disc(0.07, -0.31, 0.14, mats.steel, crank, D.crankR);
  s.disc(0.12, -0.12, -0.08, mats.steel, crank);
  s.disc(0.14, -0.55, -0.3, mats.steel, crank);

  const biela = open("biela");
  s.mesh(new THREE.ExtrudeGeometry(rodShape(D.rod), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -0.12), mats.rod, biela);
  s.flat([{ x: 0.3, y: -0.035 }, { x: D.rod - 0.3, y: -0.04 }, { x: D.rod - 0.3, y: 0.04 }, { x: 0.3, y: 0.035 }], 0.143, mats.liner, biela);

  const piston = open("piston");
  s.mesh(revolve(PISTON_PROFILE, 56), mats.piston, piston);
  /* Alojamiento del bulón: se ve cuando el bulón está afuera. */
  s.disc(0.14, D.pinHalf - 0.022, D.pinHalf - 0.01, mats.back, piston);
  s.disc(D.pinR, D.pinHalf - 0.01, D.pinHalf - 0.006, mats.void, piston);
  const segmentos = open("segmentos", piston);
  const rings = RING_Y.map((y) => {
    const ring = new THREE.Group();
    segmentos.add(ring);
    s.mesh(revolve([[0.452, -0.015], [RING_R, -0.015], [RING_R, 0.015], [0.452, 0.015], [0.452, -0.015]], 64), mats.rod, ring);
    return { ring, y };
  });

  const bulon = open("bulon");
  const pin = new THREE.Group();
  bulon.add(pin);
  s.disc(D.pinR, -D.pinHalf, D.pinHalf, mats.steel, pin);
  s.disc(0.06, D.pinHalf, D.pinHalf + 0.003, mats.void, pin);
  s.ctx.key = undefined;

  /* Ancla de cada pieza, en sus propias coordenadas. */
  const spot: Record<PartId, [THREE.Object3D, number, number, number]> = {
    carter: [carter, -0.93, -0.5, 0],
    cilindro: [cilindro, -0.59, 2, 0],
    junta: [junta, -0.7, D.deck + GASKET / 2, 0],
    culata: [culata, -0.72, 2.87, 0],
    valvulas: [valvulas, seatPoint(-1).x + 0.22 * valveAxis(-1).x, seatPoint(-1).y + 0.22 * valveAxis(-1).y, 0.045],
    bujia: [bujia, 0, 3.44, 0.085],
    ciguenal: [crank, -0.45, 0.2, -0.12],
    biela: [biela, 0.95, 0, 0.145],
    piston: [piston, 0.3, -0.08, 0.4],
    segmentos: [rings[0].ring, 0.2, 0, 0.465],
    bulon: [pin, 0, 0, D.pinHalf + 0.003],
  };
  const anchors = Object.fromEntries(parts.map((p) => [p.id, new THREE.Vector3()])) as Record<PartId, THREE.Vector3>;
  const ids = Object.keys(MOVES) as (keyof typeof MOVES)[];
  const now = Object.fromEntries(ids.map((id) => [id, pieceTarget(id, read())])) as Record<PartId, number>;
  const baseTarget = (st: PiezasState) => (st.mode === "libre" ? smooth(st.spread) : Number(isApart(st)));
  let shift = baseTarget(read());
  let last = 0;

  const HOME: Partial<Record<PartId, [number, number]>> = { culata: [0, GASKET], bujia: [0, GASKET], piston: [0, TOP.y], biela: [0, TOP.y], bulon: [0, TOP.y] };
  function update() {
    const state = read();
    const time = performance.now();
    const step = instant ? 1 : Math.min(0.05, (time - last) / 1000) * 1.3;
    last = time;
    let moving = false;
    const approach = (from: number, to: number) => {
      const d = to - from;
      if (Math.abs(d) <= step) return to;
      moving = true;
      return from + Math.sign(d) * step;
    };
    shift = approach(shift, baseTarget(state));
    /* Armado ocupa menos: se agranda y se centra. */
    const closed = 1 - smooth(shift);
    base.position.set(BASE * (1 - closed), 0.59 * closed, 0);
    base.scale.setScalar(1 + 0.35 * closed);
    for (const id of ids) {
      now[id] = approach(now[id], pieceTarget(id, state));
      const k = smooth(now[id]);
      const m = MOVES[id];
      const [x, y] = HOME[id] ?? [0, 0];
      /* Lo que sale del cárter pasa por delante del corte, sin atravesar la pared. */
      const front = m.x ? 1.25 * Math.sin(Math.PI * k) : 0;
      if (id === "segmentos") rings.forEach((r, i) => r.ring.position.set(0, r.y + k * (m.y + (1 - i) * 0.13), 0));
      else g[id].position.set(x + k * m.x, y + k * m.y, front);
      if (id === "biela") biela.rotation.z = ROD_ANGLE + k * m.turn!;
      if (id === "bulon") pin.rotation.y = k * m.turn!;
    }
    s.group.updateMatrixWorld(true);
    for (const p of parts) {
      const [object, x, y, z] = spot[p.id];
      anchors[p.id].set(x, y, z);
      /* Acostado, el bulón muestra el costado y no la punta. */
      if (p.id === "bulon" && now.bulon > 0.5) anchors.bulon.set(-D.pinR, 0, 0.25);
      object.localToWorld(anchors[p.id]);
    }
    return moving;
  }
  update();
  return { group: s.group, pickables: s.pickables, anchors, update, highlight: s.highlight, dispose: s.dispose };
}
