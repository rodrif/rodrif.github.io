import * as THREE from "three";

/* Estilo de lámina técnica: colores planos, rayado fino en los cortes y tinta en los bordes. */
export const INK = "#0f172a";
export const CUT_LIFT = 0.002;

export const PALETTE = {
  cast: "#94a3b8",
  back: "#55637a",
  liner: "#64748b",
  cut: "#e2e8f0",
  hatch: "#94a3b8",
  void: "#1e293b",
  steel: "#cbd5e1",
  rod: "#7d8aa0",
  crank: "#8492a6",
  piston: "#e8edf3",
  admission: "#7cb7ee",
  exhaust: "#9aa4b1",
  admissionTint: "#bfdbfe",
  exhaustTint: "#cbd5e1",
  oil: "#f59e0b",
  oilTop: "#fbbf24",
  bronze: "#b7793a",
  spring: "#cbd5e1",
  ceramic: "#f8fafc",
  plug: "#64748b",
  rubber: "#3f4b5f",
  flash: "#fde047",
  dot: "#1d4ed8",
  dotExhaust: "#334155",
};

export type Vec2 = { x: number; y: number };
export type Profile = [number, number][];
export type PlateKit = ReturnType<typeof createPlateKit>;

/* Lo que el visor necesita de cualquier dibujo: escena, selección y anclas por etiqueta. */
export type StageEngine<K extends string> = {
  group: THREE.Group;
  pickables: THREE.Mesh[];
  anchors: Record<K, THREE.Vector3>;
  /* Devuelve true si necesita otro cuadro, aunque el ciclo esté en pausa. */
  update: (theta: number) => void | boolean;
  highlight: (key: K | null) => void;
  dispose: () => void;
};

/* Gradiente de 4 escalones para MeshToonMaterial. */
function toonGradient() {
  const tex = new THREE.DataTexture(new Uint8Array([96, 170, 220, 255]), 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/* Rayado fino y de bajo contraste, cada ~8 px. */
function hatchTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas sin contexto");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = PALETTE.hatch;
  ctx.lineWidth = 1.5;
  for (const o of [-64, 0, 64]) {
    ctx.beginPath();
    ctx.moveTo(o, 64);
    ctx.lineTo(o + 64, 0);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlateKit() {
  const gradient = toonGradient();
  const hatch = hatchTexture();
  const toon = (color: string, extra: Partial<THREE.MeshToonMaterialParameters> = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradient, ...extra });
  const mats = {
    cast: toon(PALETTE.cast),
    back: toon(PALETTE.back, { side: THREE.DoubleSide }),
    liner: toon(PALETTE.liner),
    cut: toon(PALETTE.cut, { map: hatch }),
    void: toon(PALETTE.void),
    steel: toon(PALETTE.steel),
    rod: toon(PALETTE.rod),
    crank: toon(PALETTE.crank),
    piston: toon(PALETTE.piston),
    admission: toon(PALETTE.admission),
    exhaust: toon(PALETTE.exhaust),
    admissionTint: toon(PALETTE.admissionTint, { side: THREE.DoubleSide }),
    exhaustTint: toon(PALETTE.exhaustTint, { side: THREE.DoubleSide }),
    oil: toon(PALETTE.oil),
    oilTop: toon(PALETTE.oilTop),
    bronze: toon(PALETTE.bronze),
    spring: toon(PALETTE.spring),
    ceramic: toon(PALETTE.ceramic),
    plug: toon(PALETTE.plug),
    rubber: toon(PALETTE.rubber),
    dot: toon(PALETTE.dot),
    dotExhaust: toon(PALETTE.dotExhaust),
    ink: new THREE.MeshBasicMaterial({ color: INK }),
  };
  const dispose = () => {
    gradient.dispose();
    hatch.dispose();
    Object.values(mats).forEach((m) => m.dispose());
  };
  return { mats, dispose, toon };
}

/* Orienta el perfil en sentido antihorario (radio a la derecha, altura hacia arriba): así la normal del torno apunta afuera. */
function ccw(points: Vec2[]) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a.x * b.y - b.x * a.y;
  }
  return area < 0 ? [...points].reverse() : points;
}

/* Pieza de revolución con normales hacia afuera, sin importar el orden del perfil. */
export function revolve(profile: Profile, segments = 48, phiStart = 0, phiLength = Math.PI * 2) {
  const pts = ccw(profile.map(([x, y]) => ({ x, y }))).map((p) => new THREE.Vector2(p.x, p.y));
  return new THREE.LatheGeometry(pts, segments, phiStart, phiLength);
}

/* Media vuelta de una pieza de revolución: z <= 0. Devuelve el cuerpo y la cara de corte en z = 0. */
export function halfRevolve(profile: Profile, segments = 48) {
  const body = revolve(profile, segments, Math.PI / 2, Math.PI);
  const right = new THREE.Shape(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const left = new THREE.Shape(profile.map(([r, y]) => new THREE.Vector2(-r, y)));
  const cut = [new THREE.ShapeGeometry(right), new THREE.ShapeGeometry(left)];
  cut.forEach((g) => g.translate(0, 0, CUT_LIFT));
  return { body, cut };
}

/* Pieza plana en el plano de corte, cortada en z = 0: el cuerpo va hacia atrás y la cara de corte queda adelante. */
export function extrudeCut(shape: THREE.Shape, depth: number) {
  const body = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 });
  body.translate(0, 0, -depth);
  const cut = new THREE.ShapeGeometry(shape, 16);
  cut.translate(0, 0, CUT_LIFT);
  return { body, cut: [cut] };
}

export function polyShape(points: Vec2[]) {
  return new THREE.Shape(points.map((p) => new THREE.Vector2(p.x, p.y)));
}

/* Resamplea una polilínea plana con una curva suave. */
export function sampleCurve(points: Vec2[], n: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p.x, p.y, 0)), false, "centripetal");
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = curve.getPointAt(i / n);
    const tg = curve.getTangentAt(i / n);
    return { x: t.x, y: t.y, tx: tg.x, ty: tg.y };
  });
}

export type TubeSample = Vec2 & { tx: number; ty: number };

/* Tubo de media vuelta sobre una curva plana. Radios fijos o por punto. Devuelve exterior, interior y caras de corte. */
export function halfTube(center: TubeSample[], rIn: number | ((i: number) => number), rOut: number | ((i: number) => number), seg = 10) {
  const rin = (i: number) => (typeof rIn === "number" ? rIn : rIn(i));
  const rout = (i: number) => (typeof rOut === "number" ? rOut : rOut(i));
  const ring = (rf: (i: number) => number, flip: boolean) => {
    const pos: number[] = [];
    const idx: number[] = [];
    center.forEach((c, i) => {
      const nx = -c.ty;
      const ny = c.tx;
      const r = rf(i);
      for (let j = 0; j <= seg; j++) {
        const a = Math.PI + (Math.PI * j) / seg;
        const u = Math.cos(a) * r;
        pos.push(c.x + u * nx, c.y + u * ny, Math.sin(a) * r);
      }
    });
    const stride = seg + 1;
    for (let i = 0; i < center.length - 1; i++) {
      for (let j = 0; j < seg; j++) {
        const a = i * stride + j;
        const b = a + stride;
        if (flip) idx.push(a, a + 1, b, a + 1, b + 1, b);
        else idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const strip = (side: number) => {
    const outer = center.map((c, i) => ({ x: c.x - side * rout(i) * c.ty, y: c.y + side * rout(i) * c.tx }));
    const inner = center.map((c, i) => ({ x: c.x - side * rin(i) * c.ty, y: c.y + side * rin(i) * c.tx }));
    const g = new THREE.ShapeGeometry(polyShape([...outer, ...inner.reverse()]));
    g.translate(0, 0, CUT_LIFT);
    return g;
  };
  return { outer: ring(rout, false), inner: ring(rin, true), cut: [strip(1), strip(-1)] };
}

/* Contorno de una franja de ancho w a lo largo de una polilínea: para dibujar huecos sobre el corte. */
export function strokePolygon(points: Vec2[], w: number): Vec2[] {
  const n = points.length;
  const side = (s: number) =>
    points.map((p, i) => {
      const a = points[Math.max(i - 1, 0)];
      const b = points[Math.min(i + 1, n - 1)];
      let tx = b.x - a.x;
      let ty = b.y - a.y;
      const l = Math.hypot(tx, ty) || 1;
      tx /= l;
      ty /= l;
      return { x: p.x - ty * s * (w / 2), y: p.y + tx * s * (w / 2) };
    });
  return [...side(1), ...side(-1).reverse()];
}

/* Figura plana en el plano de corte con el color de hueco. */
export function voidGeometry(points: Vec2[]) {
  const g = new THREE.ShapeGeometry(polyShape(points), 8);
  g.translate(0, 0, CUT_LIFT * 2);
  return g;
}

/* Volumen con signo de una malla cerrada: positivo si las normales miran afuera. */
export function signedVolume(g: THREE.BufferGeometry) {
  const pos = g.getAttribute("position");
  const index = g.getIndex();
  const count = index ? index.count : pos.count;
  let v = 0;
  for (let i = 0; i < count; i += 3) {
    const ia = index ? index.getX(i) : i;
    const ib = index ? index.getX(i + 1) : i + 1;
    const ic = index ? index.getX(i + 2) : i + 2;
    const a = new THREE.Vector3().fromBufferAttribute(pos, ia);
    const b = new THREE.Vector3().fromBufferAttribute(pos, ib);
    const c = new THREE.Vector3().fromBufferAttribute(pos, ic);
    v += a.dot(b.cross(c)) / 6;
  }
  return v;
}

const ID_VERT = `varying vec3 vN;
void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ID_FRAG = `uniform float uId; varying vec3 vN;
void main(){ gl_FragColor = vec4(normalize(vN) * 0.5 + 0.5, uId); }`;
/* Tinta: por cada píxel de pantalla se miran 4 subpíxeles; en cada uno, 8 vecinos a ~0,6 px. */
const OVERLAY_FRAG = `uniform sampler2D tN; uniform vec2 uPx; uniform vec2 uScr; uniform float uK; uniform vec3 uInk;
varying vec2 vUv;
float inkAt(vec2 uv){
  vec4 c = texture2D(tN, uv);
  float id = c.a;
  vec3 n = c.rgb * 2.0 - 1.0;
  float ink = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7853982;
    vec2 o = vec2(cos(a), sin(a)) * uK * uPx;
    vec4 q = texture2D(tN, uv + o);
    if (abs(q.a - id) > 0.002) ink = max(ink, 0.92);
    else if (id > 0.002 && dot(n, q.rgb * 2.0 - 1.0) < 0.5) ink = max(ink, 0.5);
  }
  return ink;
}
void main(){
  vec2 s = 0.25 / uScr;
  float ink = (inkAt(vUv + vec2(-s.x, -s.y)) + inkAt(vUv + vec2(s.x, -s.y)) + inkAt(vUv + vec2(-s.x, s.y)) + inkAt(vUv + vec2(s.x, s.y))) * 0.25;
  gl_FragColor = vec4(uInk, ink);
  #include <colorspace_fragment>
}`;

/* Post-proceso: pasada de ids y normales a 2× la resolución, y una pasada de color con la tinta por encima. */
export function createInk(renderer: THREE.WebGLRenderer) {
  const target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true });
  const overlayMat = new THREE.ShaderMaterial({
    uniforms: {
      tN: { value: target.texture },
      uPx: { value: new THREE.Vector2(1, 1) },
      uScr: { value: new THREE.Vector2(1, 1) },
      uK: { value: 1 },
      uInk: { value: new THREE.Color(INK) },
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: OVERLAY_FRAG,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Scene();
  quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), overlayMat));
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const idMats = new Map<THREE.Object3D, THREE.ShaderMaterial>();

  const tag = (mesh: THREE.Mesh, id: number) => {
    idMats.set(
      mesh,
      new THREE.ShaderMaterial({
        uniforms: { uId: { value: id / 255 } },
        vertexShader: ID_VERT,
        fragmentShader: ID_FRAG,
        blending: THREE.NoBlending,
      }),
    );
    mesh.userData.inkId = id;
  };

  function setSize(w: number, h: number, dpr: number) {
    const sw = Math.max(1, w * dpr);
    const sh = Math.max(1, h * dpr);
    let f = 2;
    if (Math.max(sw, sh) * f > 4096) f = 4096 / Math.max(sw, sh);
    const tw = Math.max(1, Math.floor(sw * f));
    const th = Math.max(1, Math.floor(sh * f));
    target.setSize(tw, th);
    overlayMat.uniforms.uPx.value.set(1 / tw, 1 / th);
    overlayMat.uniforms.uScr.value.set(sw, sh);
    overlayMat.uniforms.uK.value = 0.6 * dpr * f;
  }

  function render(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    const hidden: THREE.Object3D[] = [];
    const swapped: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh || !o.visible) return;
      const m = idMats.get(o);
      if (m) {
        swapped.push([o as THREE.Mesh, (o as THREE.Mesh).material]);
        (o as THREE.Mesh).material = m;
      } else {
        o.visible = false;
        hidden.push(o);
      }
    });
    const bg = renderer.getClearColor(new THREE.Color());
    const alpha = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(bg, alpha);
    swapped.forEach(([m, mat]) => (m.material = mat));
    hidden.forEach((o) => (o.visible = true));

    renderer.clear();
    renderer.render(scene, camera);
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(quad, flat);
    renderer.autoClear = autoClear;
  }

  function dispose() {
    target.dispose();
    overlayMat.dispose();
    idMats.forEach((m) => m.dispose());
    idMats.clear();
  }

  return { tag, setSize, render, dispose };
}
