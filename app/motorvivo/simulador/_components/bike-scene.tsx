"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { PartId, System } from "../circuit.ts";
import { boards } from "../board-layout.ts";
import type { BikeState } from "../bike.ts";
import { spots } from "../bike-view.ts";

export type SceneStatus = {
  spark?: boolean;
  mil?: boolean;
  smoke?: boolean;
  running?: boolean;
  headlight?: "alta" | "baja";
  high?: "apagada" | "débil" | "encendida";
  lowBeam?: "apagada" | "débil" | "encendida";
  dash?: "apagada" | "débil" | "encendida";
  highLamp?: "apagada" | "débil" | "encendida"; relay: boolean; lamp: boolean; motor: "quieto" | "lento" | "gira"; key: boolean; start: boolean; clutch: boolean; neutral: boolean; blown: PartId[]; tail?: "apagada" | "débil" | "encendida"; stop?: "apagada" | "débil" | "encendida"; turns?: Partial<Record<PartId, "apagada" | "débil" | "encendida">>; turnLamp?: "apagada" | "débil" | "encendida"; horn?: string; flash?: boolean; turn?: BikeState["turn"]; brakeFront?: boolean; brakeRear?: boolean };

type Props = {
  system: System;
  selected: PartId | null;
  hovered: PartId | null;
  seeInside: boolean;
  status: SceneStatus;
  onHover: (part: PartId | null) => void;
  onSelect: (part: PartId) => void;
  reduced: boolean;
  resetKey: number;
};

const MODEL_URL = "/motorvivo/moto/scene.gltf";
const MODEL_LENGTH = 2.1;
const DEFAULT_CAMERA: [number, number, number] = [3.1, 1.25, 0.9];
const DEFAULT_TARGET: [number, number, number] = [0, 0.62, 0];
const SPIN = { gira: 0.5, lento: 0.12 } as const;
const HIT_RADIUS = 0.05;

export function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function box(w: number, h: number, d: number, color: string) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
}

function cyl(r: number, h: number, color: string) {
  return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
}

const PART_SCALE: Partial<Record<PartId, number>> = { fusible15: 1.6, fusible10: 1.6, llave: 1.2, boton: 1.5, embrague: 1.7, diodo: 1.9, neutro: 1.4, testigo: 1.6, fusible5: 1.6, testigoGiro: 1.6, conmutador: 1.3, botonBocina: 1.1, frenoTras: 1.4, bocina: 1.9 };

/* Si varias zonas se superponen en pantalla, gana la pieza cuyo centro está más cerca del cursor. */
function pickPart(e: ThreeEvent<MouseEvent | PointerEvent>): PartId {
  const hits = e.intersections.map((i) => i.eventObject).filter((o) => o.userData.part);
  const center = new THREE.Vector3();
  const offset = (o: THREE.Object3D) => {
    o.getWorldPosition(center);
    return e.ray.distanceToPoint(center) / e.ray.origin.distanceTo(center);
  };
  return hits.reduce((best, o) => (offset(o) < offset(best) ? o : best)).userData.part as PartId;
}

/* Óptica redondeada de los giros. */
function bulb(color: string) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0, roughness: 0.3 }));
  mesh.scale.set(0.03, 0.024, 0.026);
  mesh.userData.lens = true;
  return mesh;
}

/* Resplandor alrededor de una lámpara encendida. */
function halo(color: string, radius: number) {
  const group = new THREE.Group();
  for (const [size, strength] of [[1, 0.16], [0.7, 0.22], [0.45, 0.35]]) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius * size, 20, 14), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
    mesh.userData.halo = strength;
    mesh.visible = false;
    group.add(mesh);
  }
  return group;
}

/* Piezas hechas de primitivas, tamaños aproximados de una moto chica (en metros). */
function lens(color: string, w: number, h: number, d: number) {
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0, roughness: 0.3 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.userData.lens = true;
  return mesh;
}

function buildPart(part: PartId): THREE.Group {
  const g = new THREE.Group();
  const add = (m: THREE.Object3D, x = 0, y = 0, z = 0) => {
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  switch (part) {
    case "bateria":
    case "fiBateria":
      add(box(0.07, 0.085, 0.12, "#334155"));
      add(box(0.072, 0.03, 0.122, "#e2e8f0"), 0, 0.045, 0);
      add(cyl(0.01, 0.016, "#dc2626"), 0.015, 0.067, 0.04);
      add(cyl(0.01, 0.016, "#111827"), 0.015, 0.067, -0.04);
      break;
    case "rele":
      add(box(0.045, 0.05, 0.06, "#1d4ed8"));
      for (const z of [-0.016, 0.016]) add(cyl(0.007, 0.018, "#b45309"), 0, 0.032, z);
      add(box(0.02, 0.022, 0.03, "#dc2626"), 0, -0.034, 0);
      break;
    case "fusible15":
    case "fusible10":
    case "fusible5":
    case "fiFusible15":
    case "fiFusible10":
      add(box(0.02, 0.025, 0.006, "#fbbf24"));
      add(box(0.012, 0.004, 0.008, "#9ca3af"), 0, 0.0145, 0);
      add(box(0.012, 0.004, 0.008, "#9ca3af"), 0, -0.0145, 0);
      break;
    case "fiLlave":
    case "llave": {
      add(cyl(0.02, 0.02, "#374151"));
      add(box(0.004, 0.012, 0.004, "#e5e7eb"), 0, 0.012, 0).rotation.y = 0;
      break;
    }
    case "boton":
      add(cyl(0.012, 0.015, "#334155"));
      add(cyl(0.009, 0.006, "#ef4444"), 0, 0.01, 0);
      break;
    case "embrague":
      add(cyl(0.006, 0.01, "#1e293b"));
      add(box(0.03, 0.004, 0.004, "#111827"), 0.015, 0, 0);
      break;
    case "diodo":
      add(cyl(0.006, 0.02, "#a3e635")).rotation.x = Math.PI / 2;
      break;
    case "neutro":
      add(cyl(0.01, 0.02, "#84cc16"));
      break;
    case "testigo":
    case "fiMil":
      add(new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), new THREE.MeshStandardMaterial({ color: "#facc15", emissive: "#000000" })));
      break;
    case "icm":
      add(box(0.07, 0.04, 0.08, "#15803d"));
      add(box(0.03, 0.006, 0.03, "#64748b"), -0.01, 0.02, 0);
      add(cyl(0.008, 0.02, "#f59e0b"), 0.024, 0.006, 0.012);
      break;
    case "captador":
    case "fiCaptador":
      add(box(0.03, 0.05, 0.03, "#7c3aed"));
      add(box(0.02, 0.018, 0.03, "#e2e8f0"), 0, 0, -0.025);
      break;
    case "fiBobina":
    case "bobinaEnc": {
      add(box(0.05, 0.05, 0.05, "#1d4ed8"));
      add(box(0.02, 0.075, 0.025, "#94a3b8"));
      /* Cable de alta hasta la bujía. */
      const [from, to] = [new THREE.Vector3(...spots[part === "fiBobina" ? "fiBobina" : "bobinaEnc"].at), new THREE.Vector3(...spots.bujia.at)];
      const end = to.sub(from).add(new THREE.Vector3(0.05, 0.02, 0.01));
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, -0.02, 0), new THREE.Vector3(0.09, end.y * 0.4, 0.05), end]);
      add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.007, 8), new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.6 })));
      break;
    }
    case "bujia":
      add(cyl(0.013, 0.05, "#f8fafc"), 0.03, 0.008, 0).rotation.z = -Math.PI / 3;
      add(cyl(0.02, 0.018, "#b45309")).rotation.z = -Math.PI / 3;
      add(halo("#60a5fa", 0.09));
      break;
    /* Partes internas del motor, ubicadas de forma aproximada dentro del cilindro y la culata. */
    case "reglajeAdm":
    case "reglajeEsc":
      add(cyl(0.008, 0.04, "#cbd5e1"));
      add(box(0.02, 0.012, 0.06, "#64748b"), 0, 0.012, part === "reglajeAdm" ? 0.025 : -0.025);
      break;
    case "valvulaAdm":
    case "valvulaEsc":
      add(cyl(0.005, 0.08, "#e2e8f0"), 0, 0.02, 0);
      add(cyl(0.024, 0.008, part === "valvulaAdm" ? "#60a5fa" : "#f97316"), 0, -0.02, 0);
      break;
    case "retenes":
      for (const z of [-0.045, 0.045]) add(cyl(0.013, 0.016, "#16a34a"), 0, 0, z);
      break;
    case "camara":
      add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.6 }))).scale.set(1, 0.5, 1);
      break;
    case "juntaCulata":
      add(box(0.14, 0.006, 0.15, "#dc2626"));
      break;
    case "segmentos":
      add(cyl(0.05, 0.06, "#cbd5e1"));
      for (const y of [0.012, 0.02]) add(cyl(0.052, 0.003, "#0f172a"), 0, y, 0);
      break;
    case "distribucion":
      add(cyl(0.035, 0.01, "#7c3aed")).rotation.z = Math.PI / 2;
      break;
    case "tensor": {
      const loop = new THREE.CatmullRomCurve3([[0.12, 0.03], [0.17, 0.06], [0.12, 0.1], [-0.12, 0.03], [-0.15, 0.005], [-0.12, -0.02]].map(([y, z]) => new THREE.Vector3(0, y, z)), true);
      add(new THREE.Mesh(new THREE.TubeGeometry(loop, 48, 0.006, 6, true), new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.5 })));
      break;
    }
    case "levas":
      add(cyl(0.02, 0.03, "#94a3b8")).rotation.z = Math.PI / 2;
      add(box(0.012, 0.012, 0.012, "#cbd5e1"), 0.012, 0.014, 0);
      break;
    case "culata":
      add(box(0.05, 0.02, 0.05, "#64748b"));
      break;
    case "guias":
      add(cyl(0.005, 0.02, "#cbd5e1"));
      add(cyl(0.008, 0.004, "#334155"), 0, 0.012, 0);
      break;
    case "piston":
      add(cyl(0.028, 0.02, "#cbd5e1"));
      add(box(0.05, 0.004, 0.004, "#64748b"), 0, 0.01, 0);
      break;
    case "cilindro":
      add(cyl(0.03, 0.06, "#475569"));
      break;
    case "fiCentral":
      add(box(0.1, 0.03, 0.08, "#1f2937"));
      for (let i = 0; i < 4; i++) add(box(0.004, 0.036, 0.08, "#64748b"), -0.04 + i * 0.027, 0, 0);
      break;
    case "fiUnidad":
      add(box(0.04, 0.03, 0.03, "#111827"));
      break;
    case "fiTemperatura":
      add(cyl(0.008, 0.02, "#b89b5e"));
      break;
    case "fiInclinacion":
      add(box(0.025, 0.02, 0.02, "#64748b"));
      break;
    case "fiOxigeno":
      add(cyl(0.008, 0.03, "#cbd5e1")).rotation.z = 0.5;
      break;
    case "fiRalenti":
      add(cyl(0.013, 0.03, "#475569"));
      add(cyl(0.007, 0.012, "#f59e0b"), 0, 0.02, 0);
      break;
    case "fiManguera": {
      const [from, to] = [new THREE.Vector3(...spots.fiBomba.at), new THREE.Vector3(...spots.fiInyector.at)].map((p) => p.sub(new THREE.Vector3(...spots.fiManguera.at)));
      const curve = new THREE.CatmullRomCurve3([from, new THREE.Vector3(0.05, 0.01, 0), to]);
      add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.006, 8), new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.6 })));
      break;
    }
    case "fiInyector":
      add(cyl(0.006, 0.03, "#16a34a"));
      break;
    case "fiBomba":
      add(cyl(0.03, 0.08, "#f97316"));
      break;
    case "fiConector":
      add(box(0.03, 0.02, 0.02, "#b91c1c"));
      break;
    case "alternador": {
      add(cyl(0.07, 0.03, "#92400e")).rotation.z = Math.PI / 2;
      const rotor = new THREE.Group();
      for (let i = 0; i < 3; i++) rotor.add(box(0.012, 0.13, 0.016, "#fbbf24")).children[i].rotation.x = (i * Math.PI) / 3;
      rotor.position.set(0.018, 0, 0);
      g.add(rotor);
      break;
    }
    case "fiRegulador":
    case "regulador":
      add(box(0.06, 0.03, 0.03, "#64748b"));
      for (let i = 0; i < 4; i++) add(box(0.004, 0.034, 0.034, "#94a3b8"), -0.02 + i * 0.013, 0, 0);
      break;
    case "conmutadorFaro":
      add(box(0.03, 0.02, 0.02, "#334155"));
      add(box(0.004, 0.012, 0.004, "#e2e8f0"), 0, 0.012, 0);
      break;
    case "faro":
      add(cyl(0.062, 0.03, "#94a3b8"), 0, 0, -0.012).rotation.x = Math.PI / 2;
      add(bulb("#fef9c3")).scale.set(0.058, 0.058, 0.02);
      add(halo("#fde68a", 0.2));
      break;
    case "luzTablero":
      add(box(0.03, 0.02, 0.01, "#1e293b"));
      add(lens("#bfdbfe", 0.02, 0.012, 0.004), 0, 0, 0.006);
      break;
    case "testigoAlta":
      add(cyl(0.006, 0.008, "#374151"));
      add(lens("#3b82f6", 0.009, 0.009, 0.009), 0, 0.006, 0);
      break;
    case "stop":
      add(box(0.085, 0.05, 0.02, "#374151"), 0, 0, 0.014);
      add(lens("#dc2626", 0.08, 0.045, 0.03));
      add(halo("#ef4444", 0.1));
      break;
    case "giroDI":
    case "giroDD":
    case "giroTI":
    case "giroTD":
      add(cyl(0.012, 0.014, "#374151"), part === "giroDI" || part === "giroTI" ? -0.026 : 0.026).rotation.z = Math.PI / 2;
      add(bulb("#f59e0b"));
      add(halo("#fbbf24", 0.085));
      break;
    case "testigoGiro":
      add(cyl(0.006, 0.008, "#374151"));
      add(lens("#22c55e", 0.009, 0.009, 0.009), 0, 0.006, 0);
      break;
    case "frenoDel":
    case "frenoTras": {
      add(box(0.03, 0.02, 0.02, "#475569"));
      add(box(0.04, 0.004, 0.004, "#111827"), 0.02, 0, 0);
      break;
    }
    case "destellador":
      add(box(0.05, 0.04, 0.035, "#fde68a"));
      add(box(0.02, 0.004, 0.02, "#78350f"), 0, 0.022, 0);
      break;
    case "conmutador":
      add(cyl(0.015, 0.01, "#334155"));
      add(box(0.016, 0.004, 0.004, "#0f172a"), 0.008, 0.006, 0);
      break;
    case "botonBocina":
      add(cyl(0.012, 0.012, "#f97316"));
      break;
    case "bocina":
      add(cyl(0.02, 0.02, "#cbd5e1")).rotation.x = Math.PI / 2;
      break;
    case "motor": {
      add(cyl(0.03, 0.08, "#64748b")).rotation.z = Math.PI / 2;
      add(cyl(0.004, 0.09, "#e2e8f0")).rotation.z = Math.PI / 2;
      break;
    }
  }
  return g;
}

function Model({ onLoaded, onError }: { onLoaded: (group: THREE.Group) => void; onError: () => void }) {
  useEffect(() => {
    let alive = true;
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (!alive) return;
        const scene = gltf.scene;
        const box = new THREE.Box3().setFromObject(scene);
        const size = box.getSize(new THREE.Vector3());
        const scale = MODEL_LENGTH / Math.max(size.x, size.z);
        scene.scale.setScalar(scale);
        const centered = new THREE.Box3().setFromObject(scene);
        const center = centered.getCenter(new THREE.Vector3());
        scene.position.set(-center.x, -centered.min.y, -center.z);
        onLoaded(scene);
      },
      undefined,
      () => onError(),
    );
    return () => {
      alive = false;
    };
  }, [onLoaded, onError]);
  return null;
}

function Scene(props: Props & { onReady: (r: { bodyMeshes: THREE.Mesh[] }) => void; onFail: () => void }) {
  const { camera, gl, invalidate: inv } = useThree();
  const failProp = props.onFail;
  const onFail = useCallback(() => failProp(), [failProp]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [body, setBody] = useState<THREE.Group | null>(null);
  const built = useMemo(() => {
    const groups: Partial<Record<PartId, THREE.Group>> = {};
    for (const part of Object.keys(spots) as PartId[]) {
      const g = buildPart(part);
      g.position.set(...spots[part].at);
      g.scale.setScalar(PART_SCALE[part] ?? 1);
      g.userData.part = part;
      groups[part] = g;
    }
    return groups;
  }, []);
  const { onReady } = props;
  const st = props.status;
  const systemParts = useMemo(
    () => (Object.keys(spots) as PartId[]).filter((part) => (props.system.startsWith("fi-") ? part.startsWith("fi") : Boolean(boards[props.system].boxes[part]))),
    [props.system],
  );
  const onLoaded = useCallback(
    (group: THREE.Group) => {
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) m.material = (m.material as THREE.Material).clone();
      });
      setBody(group);
      onReady({ bodyMeshes: [] });
      inv();
    },
    [onReady, inv],
  );

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.minDistance = 0.6;
    controls.maxDistance = 4;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.target.set(...DEFAULT_TARGET);
    camera.position.set(...DEFAULT_CAMERA);
    controls.addEventListener("change", () => inv());
    controls.update();
    controlsRef.current = controls;
    return () => controls.dispose();
  }, [camera, gl, inv]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const to = (props.selected ? spots[props.selected].from : DEFAULT_CAMERA) as [number, number, number];
    const target = (props.selected ? spots[props.selected].at : DEFAULT_TARGET) as [number, number, number];
    const from = camera.position.clone();
    const fromTarget = controls.target.clone();
    const end = new THREE.Vector3(...to);
    const endTarget = new THREE.Vector3(...target);
    if (props.reduced) {
      camera.position.copy(end);
      controls.target.copy(endTarget);
      controls.update();
      inv();
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 600);
      const e = t * t * (3 - 2 * t);
      camera.position.lerpVectors(from, end, e);
      controls.target.lerpVectors(fromTarget, endTarget, e);
      controls.update();
      inv();
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [props.selected, props.resetKey, props.reduced, camera, inv]);

  useEffect(() => {
    if (!body) return;
    body.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.transparent = props.seeInside;
      mat.opacity = props.seeInside ? 0.18 : 1;
      mat.depthWrite = !props.seeInside;
      mat.needsUpdate = true;
    });
    inv();
  }, [props.seeInside, body, inv]);

  useEffect(() => {
    for (const part of Object.keys(built) as PartId[]) {
      const g = built[part]!;
      g.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || mesh.userData.lens) return;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat.emissive) return;
        const lit = (part === "fiMil" && props.status.mil) || (part === "testigo" && props.status.lamp) || ((part === "fusible15" || part === "fiFusible15") && props.status.blown.includes(part)) || ((part === "fusible10" || part === "fusible5" || part === "fiFusible10") && props.status.blown.includes(part));
        const active = props.selected === part ? 0.7 : props.hovered === part ? 0.35 : 0;
        mat.emissive.set(part === "fiMil" && props.status.mil ? "#f59e0b" : part === "testigo" && props.status.lamp ? "#facc15" : props.selected === part ? "#2563eb" : "#60a5fa");
        mat.emissiveIntensity = lit ? 0.9 : active;
      });
    }
    inv();
  }, [built, props.selected, props.hovered, props.status.lamp, props.status.blown, props.status.mil, inv]);

  useEffect(() => {
    const levelOf = (part: PartId) => {
      const g =
        part === "bujia" ? (st.spark ? "encendida" : "apagada") : part === "stop" ? (st.stop !== "apagada" ? st.stop : st.tail === "apagada" ? "apagada" : "débil") : part === "testigoGiro" ? st.turnLamp : part === "faro" ? (st.headlight === "alta" ? st.high : st.lowBeam) : part === "luzTablero" ? st.dash : part === "testigoAlta" ? st.highLamp : st.turns?.[part as keyof NonNullable<typeof st.turns>];
      return g === "encendida" ? 1.4 : g === "débil" ? 0.5 : 0;
    };
    for (const part of Object.keys(built) as PartId[]) {
      built[part]!.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        if (m.userData.halo) {
          m.visible = levelOf(part) > 0;
          (m.material as THREE.MeshBasicMaterial).opacity = m.userData.halo * (levelOf(part) > 1 ? 1 : 0.35);
        }
        if (m.userData.lens !== true) return;
        (m.material as THREE.MeshStandardMaterial).emissiveIntensity = levelOf(part);
      });
    }
    inv();
  }, [built, st, inv]);

  useEffect(() => {
    const spin = props.status.motor === "gira" ? SPIN.gira : props.status.motor === "lento" ? SPIN.lento : 0;
    if (!spin) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const shaft = built.motor?.children[1];
      if (shaft) shaft.rotation.y += (now - last) / 1000 * spin * Math.PI * 2;
      last = now;
      inv();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [props.status.motor, built, inv]);

  useEffect(() => {
    if (!props.status.running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const rotor = built.alternador?.children[1];
      if (rotor) rotor.rotation.x += ((now - last) / 1000) * 6;
      last = now;
      inv();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [props.status.running, built, inv]);

  return (
    <>
      <ambientLight intensity={1.6} />
      <hemisphereLight args={["#ffffff", "#cbd5e1", 1.6]} />
      <directionalLight position={[3, 3, 2]} intensity={2.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
        <circleGeometry args={[2.2, 48]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.8} />
      </mesh>
      <Model onLoaded={onLoaded} onError={onFail} />
      {body && <primitive object={body} />}
      {props.status.smoke && <Smoke reduced={props.reduced} />}
      {systemParts.map((part) => (
        <primitive key={part} object={built[part]!} />
      ))}
      {systemParts.map((part) => (
        <mesh
          key={`hit-${part}`}
          position={spots[part].at}
          userData={{ part }}
          onPointerMove={(e) => {
            e.stopPropagation();
            props.onHover(pickPart(e));
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            props.onHover(null);
            document.body.style.cursor = "";
          }}
          onClick={(e) => {
            e.stopPropagation();
            props.onSelect(pickPart(e));
          }}
        >
          <sphereGeometry args={[HIT_RADIUS, 12, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/* Humo azul en la punta del escape. */
const PUFFS = 7;
function Smoke({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const inv = useThree((state) => state.invalidate);
  useEffect(() => {
    let frame = 0;
    const draw = (now: number) => {
      group.current?.children.forEach((puff, i) => {
        const age = (now / 2200 + i / PUFFS) % 1;
        puff.position.set(0.03 * Math.sin(i * 2 + age * 4), age * 0.32, -age * 0.35);
        puff.scale.setScalar(0.03 + age * 0.09);
        ((puff as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - age);
      });
      inv();
      if (!reduced) frame = requestAnimationFrame(draw);
    };
    draw(reduced ? 0 : performance.now());
    return () => cancelAnimationFrame(frame);
  }, [reduced, inv]);
  return (
    <group ref={group} position={[-0.135, 0.53, -0.88]}>
      {Array.from({ length: PUFFS }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color="#6b8fc4" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function BikeScene(props: Props) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const readyHandler = useCallback(() => setReady(true), []);
  const failHandler = useCallback(() => setFailed(true), []);
  const supported = useMemo(() => (typeof window === "undefined" ? true : webglAvailable()), []);
  if (!supported || failed) {
    return <p className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-700">No se pudo mostrar la moto en 3D. Usá la vista del circuito.</p>;
  }
  return (
    <div className="relative h-full w-full">
      {!ready && <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-600">Cargando la moto…</p>}
      <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 35, near: 0.05, far: 50 }} gl={{ antialias: true, preserveDrawingBuffer: true }} onCreated={({ gl }) => gl.setClearColor("#f8fafc")}>
        <Scene {...props} onReady={readyHandler} onFail={failHandler} />
      </Canvas>
    </div>
  );
}
