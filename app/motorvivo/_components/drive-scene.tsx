import * as THREE from "three";
import type { PlateLabel } from "./plate-stage.tsx";
import { CENTRES, GEAR_CENTRES, LINKS, PITCH, R, STRANDS, TEETH, VALLEY, drivePose, loopPoint, type DriveId } from "./drive-model.ts";
import { circlePts, convexHull, createScaffold, gearOutline, toVec2, type Ink } from "./engine-parts.ts";
import { polyShape, type PlateKit, type StageEngine, type Vec2 } from "./plate-kit.ts";
import { makeCam, WINDOWS } from "./valvetrain-model.ts";

export type DriveKey = "crank" | "cam" | "idler" | "cadena" | "correa" | "patin" | "tensor" | "marca" | "leva";
export type DriveEngine = StageEngine<DriveKey>;

export const DRIVE_TEXTS: Record<DriveKey, string> = {
  crank: "Gira con el cigüeñal y arrastra todo el mando. Tiene la mitad de dientes que la rueda del árbol.",
  cam: "Tiene el doble de dientes que el piñón, así que da una vuelta cada dos del cigüeñal.",
  idler: "Lleva el giro hasta el árbol sin cambiar la relación de 2 a 1.",
  cadena: "Une el piñón con la rueda del árbol. Trabaja con aceite.",
  correa: "Sus dientes encastran en las poleas. Va en seco: el aceite daña la goma.",
  patin: "Guía fija que acompaña la cadena para que no golpee ni vibre.",
  tensor: "Empuja el ramal flojo para que no quede holgura ni salten dientes.",
  marca: "Las dos marcas tienen que coincidir con las fijas al armar. Si no, las válvulas abren a destiempo.",
  leva: "La parte con forma de huevo. Su punta es la que abre la válvula.",
};

const L = (key: DriveKey, text: string, side: "left" | "right"): PlateLabel<DriveKey> => ({ key, text, side });
type Bounds = { min: [number, number, number]; max: [number, number, number] };
const WHEELS = [L("marca", "Marca de puesta a punto", "left"), L("cam", "Rueda del árbol: 32 dientes", "right"), L("leva", "Leva", "left"), L("crank", "Piñón del cigüeñal: 16 dientes", "right")];
const bounds = (width: number, top: number): Bounds => ({ min: [-width, -0.6, -0.3], max: [width, top + 0.88, 0.2] });
export const DRIVE_SCENES: Record<DriveId, { labels: PlateLabel<DriveKey>[]; bounds: Bounds }> = {
  cadena: { labels: [...WHEELS, L("cadena", "Cadena", "right"), L("patin", "Patín", "right"), L("tensor", "Tensor", "left")], bounds: bounds(0.9, CENTRES) },
  correa: { labels: [...WHEELS, L("correa", "Correa dentada", "right"), L("tensor", "Tensor", "left")], bounds: bounds(0.9, CENTRES) },
  engranajes: { labels: [...WHEELS, L("idler", "Engranaje intermedio", "left")], bounds: bounds(1.2, GEAR_CENTRES) },
};

/* Copias de una plantilla de triángulos, una por instancia, que se reescriben por cuadro. */
function instanced(tpl: THREE.BufferGeometry, count: number) {
  const t = tpl.toNonIndexed();
  const pos = t.getAttribute("position").array as Float32Array;
  const nrm = t.getAttribute("normal").array as Float32Array;
  const V = pos.length / 3;
  const P = new Float32Array(count * V * 3);
  const N = new Float32Array(count * V * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  t.dispose();
  return {
    g,
    place(i: number, x: number, y: number, z: number, a: number) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      for (let v = 0; v < V; v++) {
        const o = (i * V + v) * 3;
        const px = pos[v * 3];
        const py = pos[v * 3 + 1];
        P[o] = x + px * c - py * s;
        P[o + 1] = y + px * s + py * c;
        P[o + 2] = z + pos[v * 3 + 2];
        const nx = nrm[v * 3];
        const ny = nrm[v * 3 + 1];
        N[o] = nx * c - ny * s;
        N[o + 1] = nx * s + ny * c;
        N[o + 2] = nrm[v * 3 + 2];
      }
    },
    flush() {
      (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
      (g.getAttribute("normal") as THREE.BufferAttribute).needsUpdate = true;
    },
  };
}

const WALL = 0.32;
const LINK = 0.042;
const BELT = 0.045;

/* Rueda con un asiento redondo por rodillo; valley es el ángulo de uno de ellos. */
function sprocketOutline(N: number, valley: number): Vec2[] {
  const rp = (PITCH * N) / (2 * Math.PI);
  const seat = 0.032;
  const step = (2 * Math.PI) / N;
  return Array.from({ length: N }, (_, i) => valley + i * step).flatMap((a) => {
    const u = { x: Math.cos(a), y: Math.sin(a) };
    const at = (out: number, side: number) => ({ x: u.x * out - u.y * side, y: u.y * out + u.x * side });
    const tip = { x: (rp + 0.03) * Math.cos(a + step / 2), y: (rp + 0.03) * Math.sin(a + step / 2) };
    return [...Array.from({ length: 9 }, (_, k) => (k / 8 - 0.5) * 2.8).map((b) => at(rp - seat * Math.cos(b), seat * Math.sin(b))), tip];
  });
}

/* Polea de correa: canales de fondo plano donde entran los dientes de la goma. */
function pulleyOutline(N: number, valley: number): Vec2[] {
  const rp = (PITCH * N) / (2 * Math.PI);
  const step = (2 * Math.PI) / N;
  const at = (r: number, a: number) => ({ x: r * Math.cos(a), y: r * Math.sin(a) });
  return Array.from({ length: N }, (_, i) => valley + i * step).flatMap((a) => [at(rp, a - 0.29 * step), at(rp - 0.038, a - 0.21 * step), at(rp - 0.038, a + 0.21 * step), at(rp, a + 0.29 * step), at(rp, a + step / 2)]);
}

/* Punto junto a un ramal: t recorre el ramal y off se aleja hacia afuera del lazo. */
function beside(name: keyof typeof STRANDS, t: number, off: number): Vec2 {
  const { from, run } = STRANDS[name];
  const p = loopPoint(from + t * run);
  return { x: p.x - off * Math.sin(p.angle), y: p.y + off * Math.cos(p.angle) };
}
/* Patín: cara recta contra el ramal, lomo curvo y puntas finas. */
const shoe = (name: keyof typeof STRANDS, a: number, b: number, near: number): Vec2[] => {
  const ts = Array.from({ length: 21 }, (_, i) => i / 20);
  return [...ts.map((t) => beside(name, a + (b - a) * t, near)), ...ts.reverse().map((t) => beside(name, a + (b - a) * t, near + 0.025 + 0.06 * Math.sin(Math.PI * t)))];
};

export function buildDrive(drive: DriveId, kit: PlateKit, ink: Ink): DriveEngine {
  const s = createScaffold<DriveKey>(kit, ink);
  const { mats } = kit;
  const key = (k?: DriveKey) => (s.ctx.key = k);
  const gears = drive === "engranajes";
  const top = gears ? GEAR_CENTRES : CENTRES;
  const idlerY = R.crank + R.idler;

  /* Caja: fondo oscuro, borde y tornillos. */
  const wheels = [{ y: 0, r: R.crank }, { y: top, r: R.cam }, ...(gears ? [{ y: idlerY, r: R.idler }] : [])];
  const outline = (extra: number) => convexHull(wheels.flatMap((w) => circlePts(0, w.y, w.r + extra, 96)));
  s.flat(outline(WALL - 0.03), -0.24, mats.cast);
  const rim = polyShape(outline(WALL));
  rim.holes.push(new THREE.Path(toVec2(outline(WALL - 0.07))));
  s.slab(rim, -0.18, 0.16, mats.steel);
  for (const [x, y] of [[0, top + R.cam + WALL], [0, -R.crank - WALL], [R.cam + WALL, top + 0.1], [-R.cam - WALL, top + 0.1]]) {
    s.disc(0.07, -0.24, -0.09, mats.cast, s.group, x, y);
    s.disc(0.035, -0.09, -0.06, mats.steel, s.group, x, y);
  }

  const wheel = (k: DriveKey, N: number, y: number, outlinePts: Vec2[], holes: number, mat: THREE.Material) => {
    const rp = (PITCH * N) / (2 * Math.PI);
    const g = new THREE.Group();
    g.position.y = y;
    s.group.add(g);
    key(k);
    const shape = polyShape(outlinePts);
    const from = 0.24;
    const to = rp - 0.1;
    for (let i = 0; i < holes; i++) {
      const a = ((i + 0.5) / holes) * 2 * Math.PI + Math.PI / 2;
      const r = Math.min((to - from) / 2, 0.15);
      shape.holes.push(new THREE.Path(circlePts(((from + to) / 2) * Math.cos(a), ((from + to) / 2) * Math.sin(a), r, 40).map((p) => new THREE.Vector2(p.x, p.y))));
    }
    s.slab(shape, 0, drive === "correa" ? 0.16 : drive === "cadena" ? 0.05 : 0.12, mat, g, 0.006);
    const face = drive === "correa" ? 0.08 : drive === "cadena" ? 0.025 : 0.06;
    s.disc(N === TEETH.crank ? 0.13 : 0.17, -0.2, face + 0.03, mats.crank, g);
    if (k !== "cam") {
      s.disc(0.075, face + 0.03, face + 0.07, mats.steel, g);
      s.flat([{ x: -0.02, y: 0.07 }, { x: 0.02, y: 0.07 }, { x: 0.02, y: 0.11 }, { x: -0.02, y: 0.11 }], face + 0.032, mats.void, g);
    }
    if (k !== "idler") {
      key("marca");
      s.disc(0.026, face, face + 0.008, mats.oil, g, 0, rp - 0.075);
      s.flat([{ x: 0, y: y + rp + 0.1 }, { x: 0.05, y: y + rp + 0.2 }, { x: -0.05, y: y + rp + 0.2 }], 0.02, mats.oil);
    }
    key();
    return { g, face };
  };
  const shapeOf = (N: number, valley: number, tooth: number) => (gears ? gearOutline(N, (2 * R.crank) / TEETH.crank, tooth) : drive === "cadena" ? sprocketOutline(N, valley) : pulleyOutline(N, valley));
  const crank = wheel("crank", TEETH.crank, 0, shapeOf(TEETH.crank, VALLEY.crank, Math.PI / 2), 0, mats.steel);
  const cam = wheel("cam", TEETH.cam, top, shapeOf(TEETH.cam, VALLEY.cam, -Math.PI / 2), 6, mats.steel);
  const idler = gears ? wheel("idler", TEETH.idler, idlerY, gearOutline(TEETH.idler, (2 * R.idler) / TEETH.idler, -Math.PI / 2 + Math.PI / TEETH.idler), 6, mats.rod) : undefined;
  key("leva");
  s.camLobe(makeCam(0.15, 0.07, WINDOWS[1].duration), cam.face + 0.09, 0.1, cam.g);
  key();

  /* Lo que une las ruedas. Cada función pone sus piezas en la posición que corresponde al giro. */
  let move = (travel: number) => void travel;
  if (drive === "cadena") {
    key("cadena");
    const roller = instanced(new THREE.CylinderGeometry(0.028, 0.028, 0.15, 12).rotateX(Math.PI / 2), LINKS);
    const w = PITCH / 2;
    const plate = polyShape(Array.from({ length: 40 }, (_, i) => {
      /* Eslabón en ocho: dos ojos y cintura. */
      const a = (i / 40) * 2 * Math.PI;
      const side = Math.cos(a) >= 0 ? 1 : -1;
      const x = side * w + LINK * Math.cos(a) * 0.95;
      return { x: Math.abs(Math.cos(a)) < 0.15 ? side * w * 0.3 : x, y: LINK * Math.sin(a) * (Math.abs(Math.cos(a)) < 0.15 ? 0.72 : 1) };
    }));
    const link = (gap: number) => {
      const make = (z: number) => instanced(new THREE.ExtrudeGeometry(plate, { depth: 0.014, bevelEnabled: false }).translate(0, 0, z), LINKS / 2);
      return [make(gap), make(-gap - 0.014)];
    };
    const inner = link(0.034);
    const outer = link(0.052);
    /* Los cuerpos se mueven en cada cuadro: sin recorte por cámara, que usaría la caja de la primera posición. */
    const add = (i: { g: THREE.BufferGeometry }, mat: THREE.Material) => (s.mesh(i.g, mat).frustumCulled = false);
    add(roller, mats.steel);
    inner.forEach((i) => add(i, mats.rod));
    outer.forEach((i) => add(i, mats.steel));
    const all = [roller, ...inner, ...outer];
    move = (travel) => {
      for (let k = 0; k < LINKS; k++) {
        const a = loopPoint(k * PITCH + travel);
        const b = loopPoint((k + 1) * PITCH + travel);
        roller.place(k, a.x, a.y, 0, 0);
        (k % 2 ? outer : inner).forEach((i) => i.place(k >> 1, (a.x + b.x) / 2, (a.y + b.y) / 2, 0, Math.atan2(b.y - a.y, b.x - a.x)));
      }
      all.forEach((i) => {
        i.flush();
        i.g.computeBoundingSphere();
      });
    };
    key("patin");
    s.slab(polyShape(shoe("right", 0.14, 0.86, LINK + 0.004)), 0, 0.13, mats.plug);
    for (const t of [0.24, 0.76]) {
      const p = beside("right", t, LINK + 0.045);
      s.disc(0.02, 0.06, 0.085, mats.steel, s.group, p.x, p.y);
    }
    key("tensor");
    s.slab(polyShape(shoe("left", 0.12, 0.8, LINK + 0.004)), 0, 0.13, mats.plug);
    const pivot = beside("left", 0.15, LINK + 0.03);
    s.disc(0.032, -0.2, 0.09, mats.steel, s.group, pivot.x, pivot.y);
    const bar = (from: number, to: number, half: number, depth: number, mat: THREE.Material) => {
      const mid = 0.5;
      const dt = half / STRANDS.left.run;
      s.slab(polyShape([beside("left", mid - dt, from), beside("left", mid + dt, from), beside("left", mid + dt, to), beside("left", mid - dt, to)]), 0, depth, mat);
    };
    bar(0.12, 0.24, 0.035, 0.07, mats.steel);
    bar(0.22, 0.44, 0.1, 0.17, mats.cast);
    bar(0.44, 0.48, 0.05, 0.1, mats.steel);
  } else if (drive === "correa") {
    key("correa");
    const ring = (off: number) => Array.from({ length: 360 }, (_, i) => {
      const p = loopPoint((i / 360) * LINKS * PITCH);
      return new THREE.Vector2(p.x - off * Math.sin(p.angle), p.y + off * Math.cos(p.angle));
    });
    const band = new THREE.Shape(ring(BELT));
    band.holes.push(new THREE.Path(ring(0.002)));
    s.slab(band, 0, 0.2, mats.rubber, s.group, 0.006);
    const teeth = instanced(new THREE.ExtrudeGeometry(polyShape([{ x: -0.026, y: 0.01 }, { x: -0.019, y: -0.032 }, { x: 0.019, y: -0.032 }, { x: 0.026, y: 0.01 }]), { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1), LINKS);
    s.mesh(teeth.g, mats.rubber).frustumCulled = false;
    move = (travel) => {
      for (let k = 0; k < LINKS; k++) {
        const p = loopPoint(k * PITCH + travel);
        teeth.place(k, p.x, p.y, 0, p.angle);
      }
      teeth.flush();
      teeth.g.computeBoundingSphere();
    };
    key("tensor");
    const p = beside("left", 0.52, BELT + 0.15);
    s.disc(0.15, -0.09, 0.09, mats.steel, s.group, p.x, p.y);
    s.disc(0.1, 0.09, 0.1, mats.crank, s.group, p.x, p.y);
    s.disc(0.05, -0.2, 0.14, mats.steel, s.group, p.x, p.y);
  }
  key();

  const anchors = {} as Record<DriveKey, THREE.Vector3>;
  for (const k of Object.keys(DRIVE_TEXTS) as DriveKey[]) anchors[k] = new THREE.Vector3();
  const put = (k: DriveKey, p: Vec2, z: number) => anchors[k].set(p.x, p.y, z);
  put("marca", { x: 0, y: top + R.cam + 0.16 }, 0.02);
  put("crank", { x: 0, y: 0 }, crank.face + 0.07);
  put("leva", { x: -0.12, y: top }, cam.face + 0.14);
  put("idler", { x: 0, y: idlerY + 0.2 }, 0.06);
  put("patin", beside("right", 0.5, LINK + 0.045), 0.065);
  put("cadena", beside("right", 0.06, 0), 0.066);
  put("correa", beside("right", 0.3, BELT / 2), 0.1);
  put("tensor", drive === "correa" ? beside("left", 0.52, BELT + 0.15) : beside("left", 0.5, 0.33), drive === "correa" ? 0.14 : 0.085);

  function update(theta: number) {
    const d = drivePose(theta);
    crank.g.rotation.z = d.crank;
    cam.g.rotation.z = d.cam;
    if (idler) idler.g.rotation.z = d.idler;
    move(d.travel);
    /* Sobre la llanta, a la derecha: el ángulo entre agujeros cambia, así que el punto gira con la rueda. */
    const a = d.cam + Math.round(-d.cam / (Math.PI / 3)) * (Math.PI / 3) + Math.PI / 2 - Math.PI / 3;
    anchors.cam.set((R.cam - 0.16) * Math.cos(a), top + (R.cam - 0.16) * Math.sin(a), cam.face);
  }
  update(0);
  return { group: s.group, pickables: s.pickables, anchors, update, highlight: s.highlight, dispose: s.dispose };
}
