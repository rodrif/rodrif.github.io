import { D, HEAD_CENTRE, HEAD_WEDGE_LEFT, HEAD_WEDGE_RIGHT, INTAKE_PATH, EXHAUST_PATH, PORT_LEFT, PORT_RIGHT, RING_Y, crankAngle, pose, seatPoint, valveAxis, webOutline, type Side, type Vec2 } from "./engine-model.ts";
import { INK, type Drawing } from "./figure-kit";

const S = 48;
const CELL = { w: 240, h: 276 };
const C = { cast: "#94a3b8", cut: "#e2e8f0", back: "#55637a", bore: "#f8fafc", crank: "#475569", steel: "#cbd5e1", piston: "#e8edf3", rod: "#7d8aa0", intake: "#2563eb", exhaustFlow: "#475569", admissionTint: "#bfdbfe", exhaustTint: "#cbd5e1", oil: "#f59e0b" };
const STROKES = [
  { name: "1 Admisión", color: "#1d4ed8" },
  { name: "2 Compresión", color: "#6d28d9" },
  { name: "3 Combustión", color: "#c2410c" },
  { name: "4 Escape", color: "#475569" },
];
const INK_W = 2;

const mix = (a: [number, number, number], b: [number, number, number], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

function gasFill(stroke: number, theta: number) {
  const phase = (theta % 180) / 180;
  if (stroke === 0) return "#93c5fd";
  if (stroke === 1) return mix([147, 197, 253], [109, 40, 217], phase);
  if (stroke === 2) return mix([251, 146, 60], [220, 38, 38], phase);
  return "#94a3b8";
}

const r2 = (v: number) => Math.round(v * 100) / 100;
const poly = (pts: Vec2[], X: (x: number) => number, Y: (y: number) => number) => pts.map((p) => `${r2(X(p.x))},${r2(Y(p.y))}`).join(" ");

function miniEngine(ox: number, oy: number, theta: number) {
  const p = pose(theta);
  const cx = ox + CELL.w / 2;
  const cy = oy + 182;
  const X = (x: number) => r2(cx + x * S);
  const Y = (y: number) => r2(cy - y * S);
  const stroke = Math.floor(theta / 180) % 4;
  const rising = pose(theta + 0.6).pinY > pose(theta - 0.6).pinY;
  const ink = { stroke: INK, strokeWidth: INK_W, strokeLinejoin: "round" as const };
  const valve = (side: Side, lift: number) => {
    const base = seatPoint(side);
    const n = valveAxis(side);
    const t = { x: n.y, y: -n.x };
    const bx = base.x - lift * n.x;
    const by = base.y - lift * n.y;
    const tip = { x: bx + D.stem * n.x, y: by + D.stem * n.y };
    const ha = { x: bx + D.headR * t.x, y: by + D.headR * t.y };
    const hb = { x: bx - D.headR * t.x, y: by - D.headR * t.y };
    return (
      <g key={side}>
        <line x1={X(bx)} y1={Y(by)} x2={X(tip.x)} y2={Y(tip.y)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={X(bx)} y1={Y(by)} x2={X(tip.x)} y2={Y(tip.y)} stroke={C.steel} strokeWidth={3} strokeLinecap="round" />
        <line x1={X(ha.x)} y1={Y(ha.y)} x2={X(hb.x)} y2={Y(hb.y)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={X(ha.x)} y1={Y(ha.y)} x2={X(hb.x)} y2={Y(hb.y)} stroke={side < 0 ? C.admissionTint : C.exhaustTint} strokeWidth={3} strokeLinecap="round" />
      </g>
    );
  };
  const phi = crankAngle(theta);
  const crankPts = webOutline().map((q) => ({ x: q.x * Math.cos(phi) - q.y * Math.sin(phi), y: q.x * Math.sin(phi) + q.y * Math.cos(phi) }));
  const crown = p.crown;
  const flowIn = INTAKE_PATH.map((q) => `${X(q.x)},${Y(q.y)}`).join(" ");
  const flowEx = EXHAUST_PATH.map((q) => `${X(q.x)},${Y(q.y)}`).join(" ");
  const arrowY = p.pinY + 0.05;
  const dir = rising ? 1 : -1;
  return (
    <g data-piston={rising ? "sube" : "baja"}>
      {/* Cárter redondeado con la cavidad: redonda y sumidero plano. */}
      <rect x={X(-1)} y={Y(0.86)} width={2 * S} height={2 * S} rx={12} fill={C.cast} {...ink} />
      <circle cx={cx} cy={Y(0)} r={0.86 * S} fill={C.back} />
      <rect x={X(-0.86)} y={Y(0)} width={1.72 * S} height={1.02 * S} fill={C.back} />
      <rect x={X(-0.86)} y={Y(-0.84)} width={1.72 * S} height={0.18 * S} fill={C.oil} />
      <rect x={X(-0.52)} y={Y(0.86)} width={1.04 * S} height={0.18 * S + 2} fill={C.back} />
      {/* Cilindro: paredes en tono de corte, interior con el gas del tiempo. */}
      <rect x={X(-0.62)} y={Y(D.deck)} width={1.24 * S} height={(D.deck - 0.86) * S} fill={C.cut} {...ink} />
      <rect x={X(-D.bore)} y={Y(D.deck)} width={2 * D.bore * S} height={(D.deck - 0.86) * S} fill={C.bore} />
      <rect x={X(-D.bore)} y={Y(D.deck)} width={2 * D.bore * S} height={Math.max(0, (D.deck - crown) * S)} fill={gasFill(stroke, theta)} opacity={0.75} />
      {/* Cigüeñal con la misma cuña del modelo. */}
      <polygon points={poly(crankPts, X, Y)} fill={C.crank} {...ink} />
      <circle cx={X(0)} cy={Y(0)} r={0.12 * S} fill={C.steel} {...ink} />
      {/* Biela detrás del pistón. */}
      <line x1={X(p.pin.x)} y1={Y(p.pin.y)} x2={X(0)} y2={Y(p.pinY)} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={X(p.pin.x)} y1={Y(p.pin.y)} x2={X(0)} y2={Y(p.pinY)} stroke={C.rod} strokeWidth={5} strokeLinecap="round" />
      {/* Culata con dos puertos de color y cámara. */}
      <polygon points={poly(HEAD_CENTRE, X, Y)} fill={C.cast} {...ink} />
      <polygon points={poly(HEAD_WEDGE_LEFT, X, Y)} fill={C.cast} {...ink} />
      <polygon points={poly(HEAD_WEDGE_RIGHT, X, Y)} fill={C.cast} {...ink} />
      <polygon points={poly(PORT_LEFT, X, Y)} fill={C.admissionTint} stroke={INK} strokeWidth={1.2} />
      <polygon points={poly(PORT_RIGHT, X, Y)} fill={C.exhaustTint} stroke={INK} strokeWidth={1.2} />
      <polygon points={poly([{ x: -D.roofEdge, y: D.deck }, { x: 0, y: D.apex }, { x: D.roofEdge, y: D.deck }], X, Y)} fill={gasFill(stroke, theta)} />
      <rect x={X(-0.06)} y={Y(3.5)} width={0.12 * S} height={0.53 * S} rx={2} fill={C.bore} {...ink} strokeWidth={1.5} />
      {valve(-1, p.intakeLift)}
      {valve(1, p.exhaustLift)}
      {/* Pistón con anillos y bulón. */}
      <rect x={X(-0.5)} y={Y(crown)} width={S} height={(crown - (p.pinY - D.skirt)) * S} fill={C.piston} {...ink} />
      {RING_Y.map((y) => (
        <line key={y} x1={X(-0.5)} y1={Y(p.pinY + y)} x2={X(0.5)} y2={Y(p.pinY + y)} stroke={INK} strokeWidth={1.2} />
      ))}
      <circle cx={X(0)} cy={Y(p.pinY)} r={0.11 * S} fill={C.steel} {...ink} />
      {/* Flecha de sentido del pistón, bien visible, al costado. */}
      <line x1={X(0.8)} y1={Y(arrowY - 0.3 * dir)} x2={X(0.8)} y2={Y(arrowY + 0.3 * dir)} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <polygon data-arrow points={`${X(0.8)},${Y(arrowY + 0.42 * dir)} ${X(0.72)},${Y(arrowY + 0.22 * dir)} ${X(0.88)},${Y(arrowY + 0.22 * dir)}`} fill={INK} />
      {/* Flujo: solo con la válvula abierta, en el color del tiempo. */}
      {p.intakeOpen && (
        <g>
          <polyline points={flowIn} fill="none" stroke={C.intake} strokeWidth={5} strokeLinecap="round" strokeDasharray="1 9" />
          <polygon points={`${X(-0.86)},${Y(3.06)} ${X(-1.08)},${Y(3.14)} ${X(-1.08)},${Y(2.98)}`} fill={C.intake} />
        </g>
      )}
      {p.exhaustOpen && (
        <g>
          <polyline points={flowEx} fill="none" stroke={C.exhaustFlow} strokeWidth={5} strokeLinecap="round" strokeDasharray="1 9" />
          <polygon points={`${X(1.6)},${Y(1.45)} ${X(1.5)},${Y(1.62)} ${X(1.7)},${Y(1.62)}`} fill={C.exhaustFlow} />
        </g>
      )}
      <text x={ox + CELL.w / 2} y={oy + CELL.h - 12} fontSize={18} fontWeight={700} textAnchor="middle" fill={STROKES[stroke].color}>
        {STROKES[stroke].name}
      </text>
    </g>
  );
}

export const cycleFigure: Drawing = {
  title: "Los cuatro tiempos: en cada media vuelta cambian el pistón, las válvulas y el gas",
  h: CELL.h * 2,
  art: (
    <>
      {miniEngine(0, 0, 90)}
      {miniEngine(240, 0, 270)}
      {miniEngine(0, CELL.h, 450)}
      {miniEngine(240, CELL.h, 630)}
    </>
  ),
};
