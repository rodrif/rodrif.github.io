import * as THREE from "three";
import { growth, valves as specs, type Clearances } from "../content-reglaje.ts";
import { seatPoint, valveAxis, type Side } from "./engine-model.ts";
import { circlePts, convexHull, rrect, type Ink } from "./engine-parts.ts";
import { polyShape, type PlateKit, type StageEngine } from "./plate-kit.ts";
import type { PlateLabel } from "./plate-stage.tsx";
import type { ReglajeState } from "./reglaje-store.ts";
import { createTrain, type TrainKey } from "./valvetrain-scene.ts";
import { SPECS, STEM } from "./valvetrain-model.ts";

type Extra = "tornillo" | "contratuerca" | "galga" | "holgura" | "asiento";
export type ReglajeKey = TrainKey | Extra;

/* La holgura va muy agrandada: una centésima de milímetro mide esto en el dibujo. */
export const CENTI = 0.004;
/* Avance del tornillo por vuelta, en centésimas: un paso de rosca común. */
const PITCH = 75;
const SIDE: Record<keyof Clearances, Side> = { intake: -1, exhaust: 1 };
const spec = (valve: keyof Clearances) => specs.find((v) => v.key === valve)!.spec;

export const REGLAJE_TEXTS: Partial<Record<ReglajeKey, string>> = {
  leva: "Está de espaldas al balancín: en el PMS de compresión no empuja ninguna válvula.",
  balancin: "Lleva el empuje de la leva hasta la válvula. En la punta tiene el tornillo de reglaje.",
  ejeBalancin: "Eje fijo sobre el que gira el balancín.",
  tornillo: "Al girarlo sube o baja, y cambia la holgura.",
  contratuerca: "Traba el tornillo. Se afloja para reglar y se aprieta al terminar. Después hay que volver a medir.",
  galga: "Lámina de espesor conocido. Tiene que pasar con un leve roce.",
  holgura: "Espacio entre el tornillo y la válvula. Acá se ve muy agrandado: en la realidad son centésimas de milímetro.",
  resorte: "Mantiene la válvula apretada contra su asiento.",
  vadm: "Con el motor caliente se alarga un poco. La holgura le deja lugar.",
  vesc: "Es la que más se calienta, y por eso suele llevar más holgura.",
  asiento: "Acá sella la válvula. Si no apoya, se pierde compresión y la válvula se quema.",
};

const labels = (valve: keyof Clearances): PlateLabel<ReglajeKey>[] => {
  const out = valve === "intake" ? ("left" as const) : ("right" as const);
  const inn = valve === "intake" ? ("right" as const) : ("left" as const);
  return [
    { key: "contratuerca", text: "Contratuerca", side: out },
    { key: "tornillo", text: "Tornillo de reglaje", side: inn },
    { key: "ejeBalancin", text: "Eje del balancín", side: inn },
    { key: "balancin", text: "Balancín", side: inn },
    { key: "holgura", text: "Holgura", side: inn },
    { key: "galga", text: "Galga", side: out },
    { key: "leva", text: "Leva", side: inn },
    { key: "resorte", text: "Resorte", side: out },
    { key: valve === "intake" ? "vadm" : "vesc", text: valve === "intake" ? "Válvula de admisión" : "Válvula de escape", side: inn },
    { key: "asiento", text: "Asiento", side: out },
  ];
};
type Bounds = { min: [number, number, number]; max: [number, number, number] };
export const REGLAJE_SCENES: Record<keyof Clearances, { labels: PlateLabel<ReglajeKey>[]; bounds: Bounds }> = {
  intake: { labels: labels("intake"), bounds: { min: [-1.02, 2.72, -0.2], max: [-0.02, 4.18, 0.2] } },
  exhaust: { labels: labels("exhaust"), bounds: { min: [0.02, 2.72, -0.2], max: [1.02, 4.18, 0.2] } },
};

const UP = new THREE.Vector3(0, 1, 0);
/* Altura del ojo del balancín sobre la punta del vástago, y mitad del ancho del brazo. */
const EYE = 0.25;
const ARM = 0.07;

export function buildReglaje(valve: keyof Clearances, kit: PlateKit, ink: Ink, read: () => ReglajeState, instant = false): StageEngine<ReglajeKey> {
  const train = createTrain<Extra>("ohc", kit, ink, true);
  const { s } = train;
  const { mats } = kit;
  const key = (k?: ReglajeKey) => (s.ctx.key = k);
  const warm = s.track(kit.toon("#e8894f"));
  const alarm = s.track(kit.toon("#dc2626"));

  /* Por lado: un grupo con el origen en la punta del vástago, +y sobre el eje de la válvula y +x hacia afuera. */
  const ends = ([-1, 1] as const).map((side) => {
    const n = valveAxis(side);
    const p = seatPoint(side);
    const tip = { x: p.x + STEM.ohc * n.x, y: p.y + STEM.ohc * n.y };
    const frame = new THREE.Group();
    frame.position.set(tip.x, tip.y, 0);
    frame.quaternion.setFromUnitVectors(UP, new THREE.Vector3(n.x, n.y, 0));
    s.group.add(frame);

    /* Brazo nuevo del balancín, con el ojo roscado sobre el eje de la válvula. */
    const rocker = train.rockers.find((r) => r.side === side)!.g;
    const pivot = SPECS.ohc[side].rocker!.pivot;
    const eye = { x: tip.x + EYE * n.x - pivot.x, y: tip.y + EYE * n.y - pivot.y };
    key("balancin");
    s.slab(polyShape(convexHull([...circlePts(eye.x, eye.y, ARM, 40), ...circlePts(0, 0, 0.085, 40)])), 0, 0.17, mats.rod, rocker);

    key("tornillo");
    const screw = new THREE.Group();
    frame.add(screw);
    s.mesh(new THREE.SphereGeometry(0.045, 24, 16).translate(0, 0.045, 0), mats.steel, screw);
    s.mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.44, 24).translate(0, 0.265, 0), mats.steel, screw);
    for (let i = 0; i < 24; i++) s.mesh(new THREE.TorusGeometry(0.038, 0.005, 6, 28).rotateX(Math.PI / 2).translate(0, 0.225 + i * 0.011, 0), mats.plug, screw);
    s.mesh(new THREE.BoxGeometry(0.09, 0.022, 0.014).translate(0, 0.477, 0), mats.void, screw);
    key("contratuerca");
    s.mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 6).translate(0, EYE + ARM + 0.03, 0), mats.bronze, frame);
    return { side, n, p, frame, screw };
  });
  const end = ends.find((e) => e.side === SIDE[valve])!;
  const moving = train.valves.find((v) => v.side === SIDE[valve])!;
  const out = SIDE[valve];
  const metal = (moving.g.children as THREE.Mesh[]).map((m) => ({ m, cold: m.userData.base as THREE.Material }));

  /* Holgura: no se dibuja, pero se puede tocar. */
  key("holgura");
  const space = s.mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 20).translate(0, 0.5, 0), mats.steel, end.frame);
  space.visible = false;

  /* Asiento: aro de bronce cortado, junto a la cabeza de la válvula. */
  key("asiento");
  const seat = [-1, 1].map((k) => {
    const ring = s.flat([{ x: k * 0.15, y: 0.003 }, { x: k * 0.205, y: 0.003 }, { x: k * 0.205, y: 0.045 }, { x: k * 0.15, y: 0.045 }], 0.006, mats.bronze);
    ring.position.set(end.p.x, end.p.y, 0);
    ring.quaternion.copy(end.frame.quaternion);
    return ring;
  });

  /* Galga: lámina del espesor que pide el manual y mango. Entra desde afuera. */
  key("galga");
  const gauge = new THREE.Group();
  end.frame.add(gauge);
  const thick = spec(valve) * CENTI;
  const blade = s.mesh(new THREE.BoxGeometry(0.62, thick, 0.11), mats.oil, gauge);
  blade.position.set(0.31 * out, thick / 2, 0);
  s.slab(polyShape(rrect(0.5, thick / 2 - 0.05, 1.2, thick / 2 + 0.05, 0.03).map((q) => ({ x: q.x * out, y: q.y }))), 0, 0.16, mats.plug, gauge);
  key();

  const anchors = train.anchors as Record<ReglajeKey, THREE.Vector3>;
  for (const k of ["tornillo", "contratuerca", "galga", "holgura", "asiento"] as const) anchors[k] = new THREE.Vector3();
  const at = (k: ReglajeKey, object: THREE.Object3D, x: number, y: number, z: number) => object.localToWorld(anchors[k].set(x, y, z));

  train.update(360);
  const target = () => {
    const st = read();
    return { value: st.clearances[valve], heat: Number(st.hot), gauge: Number(st.gauge && !st.hot) };
  };
  const now = target();
  let last = 0;

  /* Cambia el color propio de una pieza, sin pisar el resaltado. */
  const paint = (m: THREE.Mesh, mat: THREE.Material) => {
    if (m.material === m.userData.base) m.material = mat;
    m.userData.base = mat;
  };

  function update() {
    const to = target();
    const time = performance.now();
    const dt = instant ? 1000 : Math.min(0.05, (time - last) / 1000);
    last = time;
    let busy = false;
    const approach = (from: number, goal: number, speed: number) => {
      const d = goal - from;
      if (Math.abs(d) <= dt * speed) return goal;
      busy = true;
      return from + Math.sign(d) * dt * speed;
    };
    now.value = approach(now.value, to.value, 60);
    now.heat = approach(now.heat, to.heat, 1);
    now.gauge = approach(now.gauge, to.gauge, 1.6);

    /* Caliente, el vástago se alarga: primero consume la holgura y después separa la válvula del asiento. */
    const stretch = growth[valve] * now.heat;
    const open = Math.max(0, stretch - now.value) * CENTI;
    moving.g.scale.y = 1 + (stretch * CENTI) / STEM.ohc;
    moving.g.position.set(end.p.x - open * end.n.x, end.p.y - open * end.n.y, 0);
    for (const { m, cold } of metal) paint(m, now.heat > 0.5 ? warm : cold);
    for (const m of seat) paint(m, open > 0 ? alarm : mats.bronze);
    end.screw.position.y = now.value * CENTI;
    end.screw.rotation.y = -out * (now.value / PITCH) * 2 * Math.PI;
    const rest = Math.max(0.002, (now.value - Math.min(now.value, stretch)) * CENTI);
    space.position.y = now.value * CENTI - rest;
    space.scale.y = rest;

    /* Si no entra, la lámina hace tope contra el borde. */
    const fits = now.value >= spec(valve);
    const inside = fits ? -0.1 : 0.078;
    gauge.position.set(out * (0.34 + (inside - 0.34) * now.gauge), fits ? 0 : (now.value * CENTI - thick) / 2, 0);

    s.group.updateMatrixWorld(true);
    at("contratuerca", end.frame, out * 0.03, EYE + ARM + 0.03, 0.078);
    /* El tramo que asoma por arriba de la contratuerca. */
    at("tornillo", end.frame, 0, (EYE + ARM + 0.06 + 0.485 + now.value * CENTI) / 2, 0.043);
    at("galga", gauge, out * 0.36, thick / 2, 0.055);
    /* Con la galga adentro, o sin lugar, no hay espacio que señalar: el rótulo se va. */
    at("holgura", end.frame, 0, now.gauge > 0.5 || rest < 0.006 ? 99 : space.position.y + rest / 2, 0.05);
    at("asiento", end.frame, out * 0.18, 0.024 - STEM.ohc, 0.007);
    anchors[valve === "intake" ? "vadm" : "vesc"].set(end.p.x + 0.07 * end.n.x, end.p.y + 0.07 * end.n.y, 0.045);
    const spring = 0.48;
    anchors.resorte.set(end.p.x + spring * end.n.x, end.p.y + spring * end.n.y, 0.072);
    const r = SPECS.ohc[out].rocker!.pivot;
    anchors.ejeBalancin.set(r.x, r.y, 0.24);
    anchors.balancin.set(r.x + out * 0.14, r.y + 0.015, 0.085);
    anchors.leva.set(out * 0.13, SPECS.ohc[out].centre.y - 0.08, out < 0 ? 0.215 : -0.045);
    return busy;
  }
  update();
  return { group: s.group, pickables: s.pickables, anchors, update, highlight: s.highlight, dispose: s.dispose };
}
