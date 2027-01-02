"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Home, Pause, Play, RotateCcw, RotateCw, Tag, ZoomIn, ZoomOut } from "lucide-react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createInk, createPlateKit, type PlateKit, type StageEngine } from "./plate-kit.ts";
import { webglAvailable } from "./webgl.ts";

/* Visor reutilizable: no sabe qué dibuja. El dibujo llega por build; el estado, por store. */
export type PlateState = { theta: number; playing: boolean; rpm: number };
export type PlateStore<S extends PlateState> = { get: () => S; set: (patch: Partial<S>) => void; subscribe: (listener: () => void) => () => void };
export type PlateLabel<K extends string> = { key: K; text: string; side: "left" | "right" };
export type PlateStageProps<K extends string, S extends PlateState> = {
  build: (kit: PlateKit, ink: { tag: (mesh: THREE.Mesh, id: number) => void }) => StageEngine<K>;
  labels: readonly PlateLabel<K>[];
  texts: Record<K, string>;
  store: PlateStore<S>;
  phase: (s: S) => number;
  describe: (phase: number) => string;
  /* Caja que ocupa el dibujo: de ahí salen el centro y la distancia de la cámara. */
  bounds: { min: [number, number, number]; max: [number, number, number] };
  Fallback: () => ReactNode;
  /* Botón principal. Si falta, es el de reproducir y pausar. */
  action?: { on: (s: S) => boolean; run: (s: S) => Partial<S>; labels: [off: string, on: string]; icons: [off: ComponentType<{ className?: string }>, on: ComponentType<{ className?: string }>] };
};

const VFOV = 28;
const POLAR = 1.4;
const AZIMUTH = 0.2;
const NARROW = 640;
const LABEL_COLUMN = 152;

type Api = { turn: (dir: -1 | 1) => void; zoom: (dir: -1 | 1) => void; reset: () => void };
type Dom<K extends string> = { labels: Map<K, HTMLButtonElement>; lines: Map<K, SVGLineElement[]>; dots: Map<K, SVGCircleElement> };
type Layout<K extends string> = { selected: K | null; names: boolean; narrow: boolean };

function viewPosition(target: THREE.Vector3, distance: number) {
  return new THREE.Vector3(Math.sin(POLAR) * Math.sin(AZIMUTH), Math.cos(POLAR), Math.sin(POLAR) * Math.cos(AZIMUTH)).multiplyScalar(distance).add(target);
}

/* Distancia más corta desde la que el volumen completo entra en el visor, con márgenes y columna de etiquetas. */
function fitDistance(box: THREE.Box3, w: number, h: number, reserve: number) {
  const target = box.getCenter(new THREE.Vector3());
  const corners = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  const probe = new THREE.PerspectiveCamera(VFOV, Math.max(w, 1) / Math.max(h, 1), 0.05, 100);
  const fits = (d: number) => {
    probe.position.copy(viewPosition(target, d));
    probe.lookAt(target);
    probe.updateMatrixWorld();
    const mx = Math.max(w * 0.05, reserve);
    const my = h * 0.04;
    return corners.every((c) => {
      const v = c.clone().project(probe);
      const x = ((v.x + 1) / 2) * w;
      const y = ((1 - v.y) / 2) * h;
      return x >= mx && x <= w - mx && y >= my && y <= h - my;
    });
  };
  let lo = 2;
  let hi = 40;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

function Scene<K extends string, S extends PlateState>({ props, dom, layout, layoutKey, selected, onPick, bindApi, visibleRef }: {
  props: PlateStageProps<K, S>;
  dom: RefObject<Dom<K>>;
  layout: RefObject<Layout<K>>;
  layoutKey: string;
  selected: K | null;
  onPick: (k: K) => void;
  bindApi: (a: Api | null) => void;
  visibleRef: RefObject<boolean>;
}) {
  const { build, store, labels, bounds } = props;
  const box = useMemo(() => new THREE.Box3(new THREE.Vector3(...bounds.min), new THREE.Vector3(...bounds.max)), [bounds]);
  const target = useMemo(() => box.getCenter(new THREE.Vector3()), [box]);
  const { gl, scene, size, invalidate } = useThree();
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  const engineRef = useRef<StageEngine<K> | null>(null);
  const inkRef = useRef<ReturnType<typeof createInk> | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const fittedRef = useRef(0);

  useEffect(() => {
    const canvas = gl.domElement;
    const kit = createPlateKit();
    const ink = createInk(gl);
    const engine = build(kit, ink);
    scene.add(engine.group);
    const hemi = new THREE.HemisphereLight("#ffffff", "#94a3b8", 1.8);
    const sun = new THREE.DirectionalLight("#ffffff", 1.4);
    sun.position.set(2.5, 4, 6);
    scene.add(hemi, sun);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.minAzimuthAngle = -1.22;
    controls.maxAzimuthAngle = 1.22;
    controls.minPolarAngle = 0.87;
    controls.maxPolarAngle = 1.75;
    controls.target.copy(target);
    controls.addEventListener("change", () => invalidate());
    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) e.stopImmediatePropagation();
    };
    canvas.addEventListener("wheel", wheel, { capture: true, passive: true });
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      if (entry.isIntersecting) invalidate();
    });
    observer.observe(canvas);
    engineRef.current = engine;
    inkRef.current = ink;
    controlsRef.current = controls;
    bindApi({
      turn: (dir) => {
        controls.rotateLeft(dir * 0.35);
        invalidate();
      },
      zoom: (dir) => {
        if (dir > 0) controls.dollyIn(1.25);
        else controls.dollyOut(1.25);
        invalidate();
      },
      reset: () => {
        controls.reset();
        invalidate();
      },
    });
    invalidate();
    return () => {
      observer.disconnect();
      canvas.removeEventListener("wheel", wheel, { capture: true });
      controls.dispose();
      scene.remove(engine.group, hemi, sun);
      engine.dispose();
      ink.dispose();
      kit.dispose();
      engineRef.current = null;
      inkRef.current = null;
      controlsRef.current = null;
      bindApi(null);
    };
  }, [gl, camera, scene, invalidate, bindApi, visibleRef, build, target]);

  useEffect(() => {
    const reserve = size.width < NARROW ? 0 : LABEL_COLUMN;
    const d = fitDistance(box, size.width, size.height, reserve);
    const home = viewPosition(target, d);
    /* Si cambia el tamaño del visor, se conservan el giro y el acercamiento que eligió la persona. */
    const offset = camera.position.clone().sub(target);
    const fitted = fittedRef.current;
    camera.position.copy(fitted ? offset.multiplyScalar(d / fitted).add(target) : home);
    camera.lookAt(target);
    fittedRef.current = d;
    const controls = controlsRef.current;
    if (controls) {
      controls.minDistance = d * 0.5;
      controls.maxDistance = d * 1.8;
      controls.target0.copy(target);
      controls.position0.copy(home);
      controls.update();
    }
    inkRef.current?.setSize(size.width, size.height, gl.getPixelRatio());
    invalidate();
  }, [size.width, size.height, camera, gl, invalidate, box, target]);

  useEffect(() => {
    engineRef.current?.highlight(selected);
    invalidate();
  }, [selected, invalidate]);

  useEffect(() => {
    invalidate();
  }, [layoutKey, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    let down: { x: number; y: number } | null = null;
    const pickAt = (e: PointerEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      const rect = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(engine.pickables, false)[0];
      if (hit?.object.userData.key) onPick(hit.object.userData.key as K);
    };
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) pickAt(e);
      down = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
    };
  }, [gl, camera, onPick]);

  useFrame((state, delta) => {
    const engine = engineRef.current;
    const ink = inkRef.current;
    const controls = controlsRef.current;
    if (!engine || !ink || !controls) return;
    const s = store.get();
    if (s.playing && visibleRef.current) {
      store.set({ theta: (s.theta + Math.min(delta, 0.1) * s.rpm * 6) % 720 } as Partial<S>);
      state.invalidate();
    }
    controls.update();
    if (engine.update(store.get().theta)) state.invalidate();
    ink.render(scene, camera);
    placeLabels(engine, camera, size.width, size.height, dom.current, layout.current, labels);
  }, 1);

  useEffect(() => store.subscribe(() => invalidate()), [invalidate, store]);

  return null;
}

function placeLabels<K extends string>(engine: StageEngine<K>, camera: THREE.PerspectiveCamera, W: number, H: number, dom: Dom<K> | null, layout: Layout<K> | null, labels: readonly PlateLabel<K>[]) {
  if (!dom || !layout) return;
  const projected = new Map<K, { x: number; y: number; visible: boolean }>();
  const v = new THREE.Vector3();
  for (const l of labels) {
    v.copy(engine.anchors[l.key]).project(camera);
    projected.set(l.key, { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, visible: v.z < 1 && Math.abs(v.y) < 1 });
  }
  const shown = (k: K) => (layout.narrow ? layout.selected === k : layout.names) && Boolean(projected.get(k)?.visible);
  /* Cada columna sigue la altura actual de sus anclas: así las guías no se cruzan cuando se mueve una válvula. */
  const place = (side: "left" | "right", all: K[]) => {
    const keys = [...all].sort((a, b) => projected.get(a)!.y - projected.get(b)!.y);
    const list = keys.filter(shown);
    keys.forEach((k) => {
      const el = dom.labels.get(k);
      if (el) el.style.display = shown(k) ? "" : "none";
    });
    const widths = list.map((k) => dom.labels.get(k)?.offsetWidth ?? 0);
    const heights = list.map((k) => dom.labels.get(k)?.offsetHeight ?? 24);
    const gap = 6;
    const centres = list.map((k, i) => Math.min(Math.max(projected.get(k)!.y, 8 + heights[i] / 2), H - 8 - heights[i] / 2));
    for (let i = 1; i < centres.length; i++) centres[i] = Math.max(centres[i], centres[i - 1] + (heights[i - 1] + heights[i]) / 2 + gap);
    for (let i = centres.length - 2; i >= 0; i--) centres[i] = Math.min(centres[i], centres[i + 1] - (heights[i] + heights[i + 1]) / 2 - gap);
    for (const k of keys) {
      const el = dom.labels.get(k);
      const lines = dom.lines.get(k);
      const dot = dom.dots.get(k);
      const i = list.indexOf(k);
      if (!el || !lines || !dot) continue;
      if (i < 0) {
        lines.forEach((l) => (l.style.opacity = "0"));
        dot.style.opacity = "0";
        continue;
      }
      const w = widths[i];
      const h = heights[i];
      const y = centres[i];
      const p = projected.get(k)!;
      const inLeft = layout.narrow || side === "left";
      el.style.top = `${y - h / 2}px`;
      el.style.left = inLeft ? "8px" : "auto";
      el.style.right = inLeft ? "auto" : "8px";
      el.dataset.ax = String(Math.round(p.x));
      el.dataset.ay = String(Math.round(p.y));
      const startX = inLeft ? 8 + w + 4 : W - 8 - w - 4;
      lines.forEach((l) => {
        l.setAttribute("x1", String(startX));
        l.setAttribute("y1", String(y));
        l.setAttribute("x2", String(p.x));
        l.setAttribute("y2", String(p.y));
        l.style.opacity = "1";
      });
      dot.setAttribute("cx", String(p.x));
      dot.setAttribute("cy", String(p.y));
      dot.style.opacity = "1";
    }
  };
  place("left", labels.filter((l) => l.side === "left").map((l) => l.key));
  place("right", labels.filter((l) => l.side === "right").map((l) => l.key));
}

function useStoreSelect<T, S extends PlateState>(store: PlateStore<S>, select: (s: S) => T) {
  return useSyncExternalStore(store.subscribe, () => select(store.get()), () => select(store.get()));
}

export function PlateStage<K extends string, S extends PlateState>(props: PlateStageProps<K, S>) {
  const { store, labels, texts, phase, describe, Fallback, action } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [lost, setLost] = useState(false);
  const [supported] = useState(() => (typeof window === "undefined" ? true : webglAvailable()));
  const [selected, setSelected] = useState<K | null>(null);
  const [names, setNames] = useState(true);
  const active = useStoreSelect(store, (s) => (action ? action.on(s) : s.playing));
  const mainLabel = (action?.labels ?? ["Reproducir", "Pausar"])[Number(active)];
  const MainIcon = (action?.icons ?? [Play, Pause])[Number(active)];
  const stroke = useStoreSelect(store, phase);
  const dom = useRef<Dom<K>>({ labels: new Map(), lines: new Map(), dots: new Map() });
  const api = useRef<Api | null>(null);
  const bindApi = useCallback((a: Api | null) => {
    api.current = a;
  }, []);
  const visibleRef = useRef(true);
  const layout = useRef<Layout<K>>({ selected, names, narrow });
  useEffect(() => {
    layout.current = { selected, names, narrow };
  });
  const layoutKey = `${selected}|${names}|${narrow}`;
  const onPick = useCallback((key: K) => setSelected((cur) => (cur === key ? null : key)), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < NARROW));
    ro.observe(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) store.set({ playing: false } as Partial<S>);
    return () => ro.disconnect();
  }, [store]);

  const runMain = () => store.set(action ? action.run(store.get()) : ({ playing: !store.get().playing } as Partial<S>));
  const label = describe(stroke);
  const current = selected ? labels.find((l) => l.key === selected) : null;
  const tool = "grid h-9 w-9 place-items-center rounded-md bg-white text-slate-700 shadow-sm ring-1 ring-slate-300 hover:bg-slate-100 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none";
  const live = supported && !lost;

  return (
    <div ref={rootRef} data-stage className="flex h-full min-h-0 flex-col gap-2">
      <div className="relative min-h-[280px] flex-1 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,.18) 1px, transparent 1px)", backgroundSize: "28px 28px" }}>
        {live ? (
          <div role="img" aria-label={label} className="absolute inset-0">
            <Canvas
              frameloop="demand"
              dpr={[1, 2]}
              gl={{ antialias: true, alpha: true }}
              camera={{ fov: VFOV, near: 0.05, far: 60, position: [0, 0, 20] }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
                gl.domElement.style.touchAction = "pan-y";
                gl.domElement.addEventListener("webglcontextlost", (e) => {
                  e.preventDefault();
                  setLost(true);
                });
              }}
            >
              <Scene props={props} dom={dom} layout={layout} layoutKey={layoutKey} selected={selected} onPick={onPick} bindApi={bindApi} visibleRef={visibleRef} />
            </Canvas>
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center p-4">
            <Fallback />
          </div>
        )}
        {live && (
          <div className="pointer-events-none absolute inset-0">
            <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              {labels.map((l) => (
                <g key={l.key}>
                  {[
                    { w: 4, c: "#ffffff" },
                    { w: 1, c: "#0f172a" },
                  ].map((s, i) => (
                    <line
                      key={i}
                      ref={(el) => {
                        if (!el) return;
                        const arr = dom.current.lines.get(l.key) ?? [];
                        if (!arr.includes(el)) arr.push(el);
                        dom.current.lines.set(l.key, arr);
                      }}
                      stroke={s.c}
                      strokeWidth={s.w}
                      strokeLinecap="round"
                      opacity={0}
                    />
                  ))}
                  <circle ref={(el) => void (el ? dom.current.dots.set(l.key, el) : dom.current.dots.delete(l.key))} r={3} fill="#0f172a" stroke="#ffffff" strokeWidth={1.5} opacity={0} />
                </g>
              ))}
            </svg>
            {labels.map((l) => (
              <button
                key={l.key}
                type="button"
                ref={(el) => void (el ? dom.current.labels.set(l.key, el) : dom.current.labels.delete(l.key))}
                aria-pressed={selected === l.key}
                onClick={() => onPick(l.key)}
                className={`pointer-events-auto absolute rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shadow-sm ring-1 focus-visible:ring-3 focus-visible:ring-slate-500 focus-visible:outline-none ${selected === l.key ? "bg-slate-900 text-white ring-slate-900" : "bg-white/95 text-slate-800 ring-slate-300 hover:ring-slate-500"}`}
                style={{ display: "none" }}
              >
                {l.text}
              </button>
            ))}
          </div>
        )}
      </div>

      {live && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className={action ? `${tool} w-auto! grid-flow-col gap-1.5 px-3 text-sm font-medium` : tool} aria-label={mainLabel} title={mainLabel} onClick={runMain}>
            <MainIcon className="size-4" />
            {action && mainLabel}
          </button>
          <button type="button" className={tool} aria-label="Girar a la izquierda" title="Girar a la izquierda" onClick={() => api.current?.turn(-1)}>
            <RotateCcw className="size-4" />
          </button>
          <button type="button" className={tool} aria-label="Girar a la derecha" title="Girar a la derecha" onClick={() => api.current?.turn(1)}>
            <RotateCw className="size-4" />
          </button>
          <button type="button" className={tool} aria-label="Acercar" title="Acercar" onClick={() => api.current?.zoom(1)}>
            <ZoomIn className="size-4" />
          </button>
          <button type="button" className={tool} aria-label="Alejar" title="Alejar" onClick={() => api.current?.zoom(-1)}>
            <ZoomOut className="size-4" />
          </button>
          <button type="button" className={tool} aria-label="Volver a la vista inicial" title="Volver a la vista inicial" onClick={() => api.current?.reset()}>
            <Home className="size-4" />
          </button>
          <button
            type="button"
            aria-pressed={names}
            onClick={() => setNames((n) => !n)}
            className={`ml-auto h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium shadow-sm ring-1 ${narrow ? "hidden" : "inline-flex"} ${names ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-100"}`}
          >
            <Tag className="size-4" />
            Nombres
          </button>
        </div>
      )}

      <div aria-live="polite" className="min-h-24 rounded-lg bg-white p-3 text-sm leading-relaxed ring-1 ring-slate-200">
        {current ? (
          <>
            <p className="font-semibold">{current.text}</p>
            <p className="mt-1 text-slate-700">{texts[current.key]}</p>
          </>
        ) : (
          <p className="text-slate-600">Tocá una pieza o un nombre para ver qué hace.</p>
        )}
      </div>

      {narrow && live && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Piezas">
          {labels.map((l) => (
            <button
              key={l.key}
              type="button"
              aria-pressed={selected === l.key}
              onClick={() => onPick(l.key)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${selected === l.key ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-700 ring-slate-300"}`}
            >
              {l.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
