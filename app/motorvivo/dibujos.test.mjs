import * as THREE from "three";
import assert from "node:assert/strict";
import { test } from "node:test";
import { CRANK_CX, CRANK_CY, CRANK_R, ROD_L, pistonPinY } from "./_components/cycle-kinematics.ts";
import {
  CYLINDER_PROFILE,
  D,
  FOLLOWER_PROFILE,
  GAS_PROFILE,
  HEAD_PROFILE,
  LINER_PROFILE,
  PISTON_PROFILE,
  PLUG_CAP_PROFILE,
  PLUG_CERAMIC_PROFILE,
  PLUG_METAL_PROFILE,
  PLUG_TIP,
  camOutline,
  crankAngle,
  headPoint,
  pinPoint,
  pistonPin,
  pose,
  sideOf,
  webOutline,
} from "./_components/engine-model.ts";
import { halfRevolve, revolve, signedVolume } from "./_components/plate-kit.ts";
import { lessonTiming } from "./content-levas.ts";
import { PAD_R, SPECS, headRing, trainCamOutline, trainPose } from "./_components/valvetrain-model.ts";
import { buildPiezas, pieceTarget, PIEZAS_BOUNDS } from "./_components/piezas-scene.ts";
import { gaugeFit, lash } from "./_components/reglaje-model.ts";
import { effect, growth, MAX_CLEARANCE, valves as lashSpecs } from "./content-reglaje.ts";
import { assembly } from "./content-piezas.ts";
import { gearOutline } from "./_components/engine-parts.ts";
import { CENTRES, GEAR_CENTRES, LINKS, PITCH, R, TEETH, VALLEY, drivePose, loopPoint } from "./_components/drive-model.ts";

const angles = Array.from({ length: 721 }, (_, i) => i);
const BETAS = Array.from({ length: 24 }, (_, i) => (i / 24) * 2 * Math.PI);
const headSamples = (side, lift) => HEAD_PROFILE.flatMap(([r, y]) => BETAS.map((b) => headPoint(side, lift, r, y, b)));
const dist3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

test("la biela mide lo mismo en todo el ciclo y el esquema 2D usa la misma cinemática", () => {
  for (const t of angles) {
    const pin = pinPoint(t);
    const piston = pistonPin(t);
    assert.ok(Math.abs(Math.hypot(pin.x - piston.x, pin.y - piston.y) - D.rod) < 1e-9, `θ=${t}`);
    assert.ok(Math.abs(piston.y - (CRANK_CY - pistonPinY(t)) / 100) < 1e-9, `θ=${t}`);
    assert.ok(Math.abs(Math.hypot(pin.x, pin.y) - D.crankR) < 1e-9, `θ=${t}`);
  }
  assert.equal(CRANK_R / 100, D.crankR);
  assert.equal(ROD_L / 100, D.rod);
  assert.equal(CRANK_CX, 210);
});

test("el pistón está debajo de la culata y la falda no baja del cilindro", () => {
  for (const t of angles) {
    const p = pose(t);
    assert.ok(p.crown <= D.deck + 1e-9, `θ=${t} corona ${p.crown}`);
    assert.ok(p.pinY - D.skirt >= 0.86 - 1e-9, `θ=${t} falda ${p.pinY - D.skirt}`);
  }
});

test("la cabeza de la válvula no toca el pistón (mínimo 0,02)", () => {
  let minGap = Infinity;
  for (const t of angles) {
    const p = pose(t);
    for (const side of [sideOf.intake, sideOf.exhaust]) {
      const lift = side < 0 ? p.intakeLift : p.exhaustLift;
      for (const s of headSamples(side, lift)) {
        if (Math.hypot(s.x, s.z) > D.piston) continue;
        minGap = Math.min(minGap, s.y - p.crown);
      }
    }
  }
  assert.ok(minGap >= 0.02, `holgura mínima ${minGap.toFixed(3)}`);
});

test("las dos válvulas no se tocan y la bujía no toca ninguna", () => {
  let minValves = Infinity;
  let minPlug = Infinity;
  for (const t of angles) {
    const p = pose(t);
    const a = headSamples(sideOf.intake, p.intakeLift);
    const b = headSamples(sideOf.exhaust, p.exhaustLift);
    for (const u of a) for (const v of b) minValves = Math.min(minValves, dist3(u, v));
    for (const u of [...a, ...b]) minPlug = Math.min(minPlug, Math.hypot(u.x - PLUG_TIP.x, u.y - PLUG_TIP.y, u.z) - PLUG_TIP.r);
  }
  assert.ok(minValves >= 0.02, `entre válvulas ${minValves.toFixed(3)}`);
  assert.ok(minPlug >= 0.02, `bujía ${minPlug.toFixed(3)}`);
});

test("la cuña del cigüeñal llega al muñequillo, cabe en el cárter y no toca la falda", () => {
  const outline = webOutline();
  const maxR = Math.max(...outline.map((p) => Math.hypot(p.x, p.y)));
  assert.ok(maxR <= 0.78, `radio de la cuña ${maxR}`);
  const wristInside = (() => {
    let inside = false;
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i];
      const b = outline[(i + 1) % outline.length];
      if ((a.y > 0.0) !== (b.y > 0.0) && a.x + ((0 - a.y) * (b.x - a.x)) / (b.y - a.y) > D.crankR) inside = !inside;
    }
    return inside;
  })();
  assert.ok(wristInside, "el muñequillo no queda dentro de la cuña");
  for (const t of angles) {
    const phi = crankAngle(t);
    const p = pose(t);
    const skirtBottom = p.pinY - D.skirt;
    for (const q of outline) {
      const x = q.x * Math.cos(phi) - q.y * Math.sin(phi);
      const y = q.x * Math.sin(phi) + q.y * Math.cos(phi);
      assert.ok(Math.hypot(x, y) <= 0.86, `θ=${t} cárter`);
      if (Math.abs(x) < D.piston) assert.ok(y < skirtBottom - 0.02, `θ=${t} falda`);
    }
  }
});

test("las válvulas están cerradas en compresión y en combustión", () => {
  for (const t of angles) {
    const p = pose(t);
    if (t >= 180 && t <= 720) assert.equal(p.intakeLift, 0, `admisión θ=${t}`);
    if (t <= 540) assert.equal(p.exhaustLift, 0, `escape θ=${t}`);
  }
});

test("la leva da una vuelta en 720° y el seguidor toca el perfil en todo el ciclo", () => {
  assert.ok(Math.abs(pose(720).intakeCam - pose(0).intakeCam + 2 * Math.PI) < 1e-9);
  assert.ok(Math.abs(pose(720).exhaustCam - pose(0).exhaustCam + 2 * Math.PI) < 1e-9);
  for (const side of [sideOf.intake, sideOf.exhaust]) {
    for (const t of angles) {
      const p = pose(t);
      const lift = side < 0 ? p.intakeLift : p.exhaustLift;
      const tip = headPoint(side, lift, 0, D.stem, 0);
      const outline = camOutline(side, t, 2880);
      const gap = Math.min(...outline.map((q) => Math.hypot(q.x - tip.x, q.y - tip.y))) - D.follower;
      assert.ok(Math.abs(gap) < 1e-5, `θ=${t}: entre la leva y el seguidor hay ${gap}`);
    }
  }
});

test("cada sólido cerrado tiene las normales hacia afuera (volumen con signo positivo)", () => {
  const solids = {
    pistón: revolve(PISTON_PROFILE, 56),
    seguidor: revolve(FOLLOWER_PROFILE, 24),
    cabezaVálvula: revolve(HEAD_PROFILE, 32),
    bujiaMetal: revolve(PLUG_METAL_PROFILE, 40),
    bujiaAislante: revolve(PLUG_CERAMIC_PROFILE, 40),
    bujiaTerminal: revolve(PLUG_CAP_PROFILE, 32),
  };
  for (const [name, g] of Object.entries(solids)) assert.ok(signedVolume(g) > 0, `${name}: normales hacia adentro`);
  const half = [
    ["cilindro", CYLINDER_PROFILE],
    ["camisa", LINER_PROFILE],
    ["gas", GAS_PROFILE],
  ];
  for (const [name, profile] of half) {
    const { body, cut } = halfRevolve(profile, 40);
    const v = signedVolume(body) + cut.reduce((s, g) => s + signedVolume(g), 0);
    assert.ok(v > 0, `${name}: mitad con normales hacia adentro`);
  }
});

test("la leva es convexa, abre hasta la alzada y cierra a los 90°", () => {
  const q = camOutline(1, 0);
  q.forEach((b, i) => {
    const a = q.at(i - 1);
    const c = q[(i + 1) % q.length];
    assert.ok((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) > -1e-9, `punto ${i}`);
  });
  assert.ok(Math.abs(pose(90).intakeLift - D.lift) < 1e-9);
  assert.ok(Math.abs(pose(630).exhaustLift - D.lift) < 1e-9);
  assert.ok(pose(20).intakeLift > 0 && pose(160).intakeLift > 0);
});

/* Distribución: tres disposiciones, todo el ciclo. */

const LAYOUTS = ["ohv", "ohc", "dohc"];
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

for (const layout of LAYOUTS) {
  test(`${layout}: el seguidor toca la leva en todo el ciclo`, () => {
    for (const side of [-1, 1]) {
      for (let t = 0; t <= 720; t += 5) {
        const outline = trainCamOutline(layout, side, t, 2880);
        const pad = trainPose(layout, side, t).pad;
        const d = Math.min(...outline.map((q) => dist2(q, pad))) - PAD_R[layout];
        assert.ok(Math.abs(d) < 1e-4, `${layout} lado ${side} θ=${t}: ${d}`);
      }
    }
  });

  test(`${layout}: la leva da una vuelta en 720° (el cuello gira la mitad)`, () => {
    for (const side of [-1, 1]) {
      const a = trainPose(layout, side, 0).nose;
      const b = trainPose(layout, side, 720).nose;
      assert.ok(Math.abs(b - a + 2 * Math.PI) < 1e-9);
    }
  });

  test(`${layout}: los ángulos de apertura son los de la lección (±1°)`, () => {
    const open = (side) => Array.from({ length: 721 }, (_, t) => t).filter((t) => trainPose(layout, side, t).lift > 1e-9);
    const intake = open(-1);
    const exhaust = open(1);
    const closeIn = Math.max(...intake.filter((t) => t <= 360));
    const openIn = Math.min(...intake.filter((t) => t >= 600));
    assert.ok(Math.abs(closeIn - (180 + lessonTiming.rca)) <= 1, `admisión cierra en ${closeIn}`);
    assert.ok(Math.abs(openIn - (720 - lessonTiming.aaa)) <= 1, `admisión abre en ${openIn}`);
    const openEx = Math.min(...exhaust.filter((t) => t >= 450 && t <= 600));
    const closeEx = Math.max(...exhaust.filter((t) => t <= 60));
    assert.ok(Math.abs(openEx - (540 - lessonTiming.aae)) <= 1, `escape abre en ${openEx}`);
    assert.ok(Math.abs(closeEx - lessonTiming.rce) <= 1, `escape cierra en ${closeEx}`);
  });

  test(`${layout}: holgura pistón–válvula ≥ 0,03 y las dos cabezas separadas ≥ 0,05`, () => {
    let minGap = Infinity;
    let minHeads = Infinity;
    for (let t = 0; t <= 720; t++) {
      const crown = pistonCrown(t);
      const a = headRing(-1, trainPose(layout, -1, t).lift);
      const b = headRing(1, trainPose(layout, 1, t).lift);
      for (const s of [...a, ...b]) if (Math.hypot(s.x, s.z) <= D.piston) minGap = Math.min(minGap, s.y - crown);
      for (const u of a) for (const v of b) minHeads = Math.min(minHeads, Math.hypot(u.x - v.x, u.y - v.y, u.z - v.z));
    }
    assert.ok(minGap >= 0.03, `holgura ${minGap.toFixed(3)}`);
    assert.ok(minHeads >= 0.05, `entre cabezas ${minHeads.toFixed(3)}`);
  });

  if (layout !== "dohc") {
    test(`${layout}: el balancín es rígido (punto que lo empuja y punta a distancia fija del pivote)`, () => {
      for (const side of [-1, 1]) {
        const { pivot } = SPECS[layout][side].rocker;
        const p0 = trainPose(layout, side, 0);
        const push = (p) => (layout === "ohv" ? p.rodEnd : p.pad);
        const dPad = dist2(push(p0), pivot);
        const dTip = dist2(p0.tip, pivot);
        for (let t = 0; t <= 720; t += 2) {
          const p = trainPose(layout, side, t);
          assert.ok(Math.abs(dist2(push(p), pivot) - dPad) < 1e-9, `empuje θ=${t}`);
          assert.ok(Math.abs(dist2(p.tip, pivot) - dTip) < 1e-9, `punta θ=${t}`);
        }
      }
    });
  }

  if (layout === "ohv") {
    test("ohv: la varilla tiene largo constante", () => {
      for (const side of [-1, 1]) {
        const L0 = SPECS.ohv[side].rod.length;
        for (let t = 0; t <= 720; t += 2) {
          const p = trainPose("ohv", side, t);
          assert.ok(Math.abs(dist2(p.rodEnd, p.pad) - L0) < 1e-9, `θ=${t}`);
        }
      }
    });
  }
}

function pistonCrown(t) {
  return pistonPin(t).y + D.crownToPin;
}

/* Mando: cadena, correa y engranajes. */
test("el lazo cierra con los eslabones y las ruedas están donde dice el modelo", () => {
  const a = loopPoint(0);
  const b = loopPoint(LINKS * PITCH);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-9);
  assert.ok(Math.abs(Math.hypot(R.crank, 0) - R.crank) < 1e-12);
  assert.equal(TEETH.crank * 2, TEETH.cam);
  assert.ok(Math.abs(GEAR_CENTRES - (R.crank + 2 * R.idler + R.cam)) < 1e-12);
});

test("cada rodillo en el piñón o en la rueda cae en un hueco entre dientes", () => {
  for (let t = 0; t <= 720; t += 3) {
    const d = drivePose(t);
    const travel = d.travel;
    for (let k = 0; k < LINKS; k++) {
      const p = loopPoint(k * PITCH + travel);
      if (Math.abs(Math.hypot(p.x, p.y) - R.crank) < 1e-9) {
        const a = Math.atan2(p.y, p.x);
        const err = Math.min(...Array.from({ length: TEETH.crank }, (_, j) => Math.abs(wrapA(a - (VALLEY.crank + d.crank + (j * 2 * Math.PI) / TEETH.crank)))));
        assert.ok(err < 1e-6, `piñón θ=${t} rodillo ${k}: ${err}`);
      }
      if (Math.abs(Math.hypot(p.x, p.y - CENTRES) - R.cam) < 1e-9) {
        const a = Math.atan2(p.y - CENTRES, p.x);
        const err = Math.min(...Array.from({ length: TEETH.cam }, (_, j) => Math.abs(wrapA(a - (VALLEY.cam + d.cam + (j * 2 * Math.PI) / TEETH.cam)))));
        assert.ok(err < 1e-6, `rueda θ=${t} rodillo ${k}: ${err}`);
      }
    }
  }
});

test("engranajes: relación 1/2 con el árbol y −16/50 con el intermedio", () => {
  for (let t = 0; t <= 720; t += 7) {
    const d = drivePose(t);
    if (Math.abs(d.crank) > 1e-12) {
      assert.ok(Math.abs(d.cam / d.crank - 0.5) < 1e-12, `θ=${t}`);
      assert.ok(Math.abs(d.idler / d.crank + TEETH.crank / TEETH.idler) < 1e-12, `θ=${t}`);
    }
  }
});

test("los engranajes del mando engranan sin pisarse", () => {
  const inside = (p, poly) => poly.reduce((hit, a, i) => {
    const b = poly[(i + 1) % poly.length];
    return a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x ? !hit : hit;
  }, false);
  const gear = (n, phase, y) => {
    const local = gearOutline(n, (2 * R.crank) / TEETH.crank, phase);
    return (a) => local.map((p) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: y + p.x * Math.sin(a) + p.y * Math.cos(a) }));
  };
  const crank = gear(TEETH.crank, Math.PI / 2, 0);
  const idler = gear(TEETH.idler, -Math.PI / 2 + Math.PI / TEETH.idler, R.crank + R.idler);
  const cam = gear(TEETH.cam, -Math.PI / 2, GEAR_CENTRES);
  for (let t = 0; t < 48; t += 1.5) {
    const d = drivePose(t);
    const mid = idler(d.idler);
    for (const [name, w] of [["piñón", crank(d.crank)], ["árbol", cam(d.cam)]]) {
      assert.ok(!w.some((p) => inside(p, mid)) && !mid.some((p) => inside(p, w)), `θ=${t}: el intermedio pisa al ${name}`);
    }
  }
});

/* Caja de cada pieza con el dibujo quieto en un estado. Los materiales no importan: se usa uno de relleno. */
const pieceBoxes = (state) => {
  const filler = new THREE.MeshBasicMaterial();
  const kit = { mats: new Proxy({}, { get: () => filler }) };
  const engine = buildPiezas(kit, { tag() {} }, () => state, true);
  const boxes = {};
  for (const m of engine.pickables) (boxes[m.userData.key] ??= new THREE.Box3()).union(new THREE.Box3().setFromObject(m, true));
  return boxes;
};

test("separadas, las piezas no se tapan y entran en el dibujo", () => {
  const boxes = Object.entries(pieceBoxes({ mode: "libre", spread: 1, placed: [] }));
  const { min, max } = PIEZAS_BOUNDS;
  boxes.forEach(([a, p], i) => {
    assert.ok(p.min.x >= min[0] && p.max.x <= max[0] && p.min.y >= min[1] - 0.01 && p.max.y <= max[1], `${a} se sale`);
    for (const [b, q] of boxes.slice(i + 1)) assert.ok(p.max.x < q.min.x || q.max.x < p.min.x || p.max.y < q.min.y || q.max.y < p.min.y, `${a} y ${b} se tapan`);
  });
});

test("juntas, las piezas encajan y siguen dentro del dibujo", () => {
  const b = pieceBoxes({ mode: "libre", spread: 0, placed: [] });
  const centre = (k) => b[k].getCenter(new THREE.Vector3());
  assert.ok(b.junta.min.y >= b.cilindro.max.y - 1e-6 && b.culata.min.y >= b.junta.max.y - 0.01, "la junta va entre el cilindro y la culata");
  assert.ok(b.piston.min.x > b.cilindro.min.x && b.piston.max.y < b.culata.max.y && b.piston.min.y > b.cilindro.min.y, "el pistón va en el cilindro");
  assert.ok(Math.abs(centre("bulon").x - centre("piston").x) < 1e-6 && b.bulon.min.y > b.piston.min.y && b.bulon.max.y < b.piston.max.y, "el bulón va en el pistón");
  assert.ok(b.segmentos.min.y > b.bulon.max.y && b.segmentos.max.y < b.piston.max.y, "los segmentos van en la parte alta del pistón");
  assert.ok(b.ciguenal.min.x > b.carter.min.x && b.ciguenal.max.x < b.carter.max.x && b.ciguenal.min.y > b.carter.min.y, "el cigüeñal va en el cárter");
  for (const [k, box] of Object.entries(b)) assert.ok(box.min.y >= PIEZAS_BOUNDS.min[1] && box.max.y <= PIEZAS_BOUNDS.max[1], `${k} se sale`);
});

test("al armar, cada acierto junta su pieza y ninguna otra", () => {
  const ids = ["ciguenal", "biela", "segmentos", "piston", "bulon", "cilindro", "junta", "culata", "valvulas", "bujia"];
  let before = ids.length;
  assembly.forEach((_, i) => {
    const placed = Array.from({ length: i + 1 }, (_, k) => k);
    const away = ids.filter((id) => pieceTarget(id, { mode: "armar", spread: 1, placed }) === 1).length;
    assert.ok(away < before, `paso ${i + 1}`);
    before = away;
  });
  assert.equal(before, 0);
});

test("reglaje: la galga y el motor caliente dicen lo mismo que la lección", () => {
  for (const { key, spec } of lashSpecs) {
    for (let v = 0; v <= MAX_CLEARANCE; v++) {
      const cold = lash(key, v, false);
      const hot = lash(key, v, true);
      assert.deepEqual([cold.gap, cold.open], [v, 0]);
      assert.equal(hot.gap - hot.open, v - growth[key]);
      const name = effect(v, spec).name;
      if (name === "Holgura correcta") assert.equal(hot.open, 0, `${key} ${v}: con la holgura correcta tiene que cerrar en caliente`);
      if (name === "Holgura excesiva") assert.equal(gaugeFit(v, spec), "entra floja");
      if (name === "Holgura insuficiente") assert.equal(gaugeFit(v, spec), "no entra");
    }
    assert.equal(gaugeFit(spec, spec), "pasa con un leve roce");
    assert.ok(lash(key, 0, true).open > 0, "sin holgura, en caliente queda abierta");
  }
});
