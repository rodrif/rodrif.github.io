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
