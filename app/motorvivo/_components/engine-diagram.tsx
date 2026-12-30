import { CRANK_CX, CRANK_CY, crankPin, cycleState } from "./cycle-kinematics";

const BORE_LEFT = 158;
const BORE_WIDTH = 104;
const BLOCK_LEFT = 146;
const BLOCK_WIDTH = 128;
const HEAD_TOP = 46;
const DECK = 80;
const BLOCK_BOTTOM = 274;
const PISTON_WIDTH = 96;
const CROWN_TO_PIN = 24;
const SKIRT_BELOW_PIN = 18;
const INTAKE_X = 186;
const EXHAUST_X = 234;
const VALVE_MAX_LIFT = 22;
const COUNTERWEIGHT_D = 32;
const COUNTERWEIGHT_R = 26;

type Anchor = { pinY: number; pin: { x: number; y: number } };
type Target = [number, number] | ((a: Anchor) => [number, number]);

const labels: { text: string; x: number; y: number; to?: Target }[] = [
  { text: "Bujía", x: 210, y: 14 },
  { text: "Admisión", x: 8, y: 40 },
  { text: "Escape", x: 300, y: 40 },
  { text: "Válvula de admisión", x: 8, y: 104, to: [178, 86] },
  { text: "Válvula de escape", x: 300, y: 104, to: [242, 86] },
  { text: "Cilindro", x: 8, y: 150, to: [152, 150] },
  { text: "Segmentos", x: 300, y: 150, to: (a) => [254, a.pinY - CROWN_TO_PIN + 8] },
  { text: "Pistón", x: 8, y: 190, to: (a) => [164, a.pinY] },
  { text: "Bulón", x: 300, y: 214, to: (a) => [214, a.pinY] },
  { text: "Biela", x: 300, y: 262, to: (a) => [(a.pin.x + CRANK_CX) / 2, (a.pin.y + a.pinY) / 2] },
  { text: "Cigüeñal", x: 8, y: 340, to: [200, 360] },
  { text: "Cárter", x: 8, y: 420, to: [140, 405] },
];

function mix(from: string, to: string, t: number) {
  const channels = [1, 3, 5];
  const a = channels.map((i) => parseInt(from.slice(i, i + 2), 16));
  const b = channels.map((i) => parseInt(to.slice(i, i + 2), 16));
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
}

function gasColor(strokeIndex: number, theta: number) {
  const phase = (theta % 180) / 180;
  switch (strokeIndex) {
    case 0:
      return "#93c5fd";
    case 1:
      return mix("#93c5fd", "#6d28d9", phase);
    case 2:
      return mix("#fb923c", "#dc2626", phase);
    default:
      return "#94a3b8";
  }
}

export function EngineDiagram({ theta, label }: { theta: number; label: string }) {
  const state = cycleState(theta);
  const rad = (theta * Math.PI) / 180;
  const pin = crankPin(theta);
  const pinY = state.pinY;
  const crown = pinY - CROWN_TO_PIN;
  const skirt = pinY + SKIRT_BELOW_PIN;
  const intakeFace = DECK + state.intakeLift * VALVE_MAX_LIFT;
  const exhaustFace = DECK + state.exhaustLift * VALVE_MAX_LIFT;
  const intakeOpen = state.intakeLift > 0;
  const exhaustOpen = state.exhaustLift > 0;
  const counterX = CRANK_CX - COUNTERWEIGHT_D * Math.sin(rad);
  const counterY = CRANK_CY + COUNTERWEIGHT_D * Math.cos(rad);
  const pistonCenterX = CRANK_CX;
  const wallX = [BLOCK_LEFT, BLOCK_LEFT + BLOCK_WIDTH];

  return (
    <svg
      viewBox="0 0 420 460"
      role="img"
      aria-label={label}
      className="mx-auto block h-auto w-full max-w-[420px]"
    >
      <g stroke="#64748b" strokeWidth={4} strokeLinecap="round">
        {[110, 150, 190, 230].map((y) => (
          <g key={y}>
            <line x1={wallX[0]} y1={y} x2={wallX[0] - 12} y2={y} />
            <line x1={wallX[1]} y1={y} x2={wallX[1] + 12} y2={y} />
          </g>
        ))}
      </g>

      <rect x={118} y={270} width={184} height={160} rx={12} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
      <line x1={CRANK_CX} y1={CRANK_CY} x2={pin.x} y2={pin.y} stroke="#94a3b8" strokeWidth={20} strokeLinecap="round" />
      <circle cx={counterX} cy={counterY} r={COUNTERWEIGHT_R} fill="#94a3b8" stroke="#475569" strokeWidth={1.5} />
      <circle cx={CRANK_CX} cy={CRANK_CY} r={12} fill="#475569" />

      <rect
        x={BLOCK_LEFT}
        y={HEAD_TOP}
        width={BLOCK_WIDTH}
        height={BLOCK_BOTTOM - HEAD_TOP}
        rx={5}
        fill="#e2e8f0"
        stroke="#475569"
        strokeWidth={1.5}
      />
      <rect x={BORE_LEFT} y={DECK} width={BORE_WIDTH} height={BLOCK_BOTTOM - DECK} fill="#f8fafc" />
      <rect x={BORE_LEFT} y={DECK} width={BORE_WIDTH} height={Math.max(crown - DECK, 0)} fill={gasColor(state.strokeIndex, theta)} />

      <path d={`M 22 60 H ${INTAKE_X} V ${DECK}`} fill="none" stroke={intakeOpen ? "#60a5fa" : "#cbd5e1"} strokeWidth={12} />
      <path d={`M 398 60 H ${EXHAUST_X} V ${DECK}`} fill="none" stroke={exhaustOpen ? "#64748b" : "#e2e8f0"} strokeWidth={12} />

      <g stroke="#334155" strokeWidth={4} strokeLinecap="round">
        <line x1={INTAKE_X} y1={36} x2={INTAKE_X} y2={intakeFace} />
        <line x1={EXHAUST_X} y1={36} x2={EXHAUST_X} y2={exhaustFace} />
      </g>
      <ellipse cx={INTAKE_X} cy={intakeFace} rx={13} ry={4.5} fill="#334155" />
      <ellipse cx={EXHAUST_X} cy={exhaustFace} rx={13} ry={4.5} fill="#334155" />

      <rect x={204} y={22} width={12} height={30} rx={2} fill="#334155" />
      <line x1={210} y1={52} x2={210} y2={86} stroke="#1e293b" strokeWidth={3} />
      <g opacity={state.spark}>
        <circle cx={210} cy={88} r={14} fill="#fde047" opacity={0.6} />
        <path d="M 200 92 L 205 84 L 210 94 L 215 84 L 220 92" fill="none" stroke="#facc15" strokeWidth={2.5} />
      </g>

      <line x1={pin.x} y1={pin.y} x2={pistonCenterX} y2={pinY} stroke="#64748b" strokeWidth={10} strokeLinecap="round" />
      <circle cx={pin.x} cy={pin.y} r={9} fill="#475569" />

      <rect x={pistonCenterX - PISTON_WIDTH / 2} y={crown} width={PISTON_WIDTH} height={skirt - crown} rx={3} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      {[6, 11].map((d) => (
        <line
          key={d}
          x1={pistonCenterX - PISTON_WIDTH / 2}
          y1={crown + d}
          x2={pistonCenterX + PISTON_WIDTH / 2}
          y2={crown + d}
          stroke="#1e293b"
          strokeWidth={2}
        />
      ))}
      <circle cx={pistonCenterX} cy={pinY} r={6} fill="#1e293b" />

      {labels.map((l) => {
        const leftSide = l.x < 100;
        const startX = leftSide ? 132 : 296;
        const target = typeof l.to === "function" ? l.to({ pinY, pin }) : l.to;
        return (
          <g key={l.text}>
            {target && (
              <>
                <line x1={startX} y1={l.y - 4} x2={target[0]} y2={target[1]} stroke="#334155" strokeWidth={1} />
                <circle cx={target[0]} cy={target[1]} r={2.5} fill="#334155" />
              </>
            )}
            <text
              x={l.x}
              y={l.y}
              fontSize={12}
              fill="#0f172a"
              textAnchor={l.x === 210 ? "middle" : "start"}
              fontWeight={500}
            >
              {l.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
