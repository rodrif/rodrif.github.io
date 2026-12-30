import { portTiming } from "../content-dos-tiempos";

const CX = 200;
const CY = 330;
const CRANK_R = 52;
const ROD_L = 130;
const PIN_BELOW = 14;
const CROWN_BELOW_PIN = 26;
const DECK = 96;
const CRANKCASE_TOP = 270;
const CRANKCASE_BOTTOM = 390;
const PORT_H = 26;
const DUCT_WALL = 22;
const DUCT_GAS = 14;

export function pinY(theta: number) {
  const rad = (theta * Math.PI) / 180;
  const s = Math.sin(rad);
  const c = Math.cos(rad);
  return CY - (CRANK_R * c + Math.sqrt(ROD_L * ROD_L - CRANK_R * CRANK_R * s * s));
}

export function crownY(theta: number) {
  return pinY(theta) - CROWN_BELOW_PIN;
}

export const EXHAUST_TOP = crownY(portTiming.exhaust[0]);
export const TRANSFER_TOP = crownY(portTiming.transfer[0]);

const wrapDiff = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180);

function Passage({ d, gas }: { d: string; gas: string }) {
  return (
    <g fill="none" strokeLinecap="butt" strokeLinejoin="round">
      <path d={d} stroke="#334155" strokeWidth={DUCT_WALL} />
      <path d={d} stroke={gas} strokeWidth={DUCT_GAS} />
    </g>
  );
}

export function TwoStrokeDrawing({ theta, label }: { theta: number; label: string }) {
  const crown = crownY(theta);
  const pin = pinY(theta);
  const rad = (theta * Math.PI) / 180;
  const crankX = CX + CRANK_R * Math.sin(rad);
  const crankY = CY - CRANK_R * Math.cos(rad);
  const cwX = CX - 0.6 * CRANK_R * Math.sin(rad);
  const cwY = CY + 0.6 * CRANK_R * Math.cos(rad);
  const exhaustOpen = crown > EXHAUST_TOP;
  const transferOpen = crown > TRANSFER_TOP;
  const intakeOpen = theta >= portTiming.intake[0] && theta < portTiming.intake[1];
  const burning = theta < 180;
  const sparking = wrapDiff(theta, portTiming.spark) <= 14;
  const gasAbove = burning ? "#fb923c" : "#bfdbfe";
  const gasBelow = theta < 180 ? "#c4b5fd" : "#bfdbfe";
  const exhaustY = EXHAUST_TOP + PORT_H / 2;
  const transferY = TRANSFER_TOP + PORT_H / 2;

  return (
    <svg viewBox="16 14 368 388" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={150} y={DECK} width={100} height={crown - DECK} fill={gasAbove} />
      <rect x={152} y={crown} width={96} height={pin + PIN_BELOW - crown} rx={3} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <g stroke="#1e293b" strokeWidth={1.5}>
        <line x1={152} y1={crown + 6} x2={248} y2={crown + 6} />
        <line x1={152} y1={crown + 10} x2={248} y2={crown + 10} />
      </g>

      <rect x={140} y={DECK} width={10} height={CRANKCASE_TOP - DECK} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />
      <rect x={250} y={DECK} width={10} height={CRANKCASE_TOP - DECK} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />
      <rect x={138} y={DECK - 12} width={124} height={14} rx={3} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />

      <rect x={140} y={EXHAUST_TOP} width={10} height={PORT_H} fill={exhaustOpen ? "#1f2937" : "#e2e8f0"} stroke="#475569" strokeWidth={1} />
      <rect x={250} y={EXHAUST_TOP} width={10} height={PORT_H} fill={exhaustOpen ? "#1f2937" : "#e2e8f0"} stroke="#475569" strokeWidth={1} />
      <rect x={140} y={TRANSFER_TOP} width={10} height={PORT_H} fill={transferOpen ? "#1f2937" : "#e2e8f0"} stroke="#475569" strokeWidth={1} />

      <Passage d={`M 250 ${exhaustY} L 342 ${exhaustY}`} gas={exhaustOpen ? "#fb923c" : "#cbd5e1"} />
      <Passage d={`M 128 ${CRANKCASE_TOP + 8} L 128 ${transferY} L 150 ${transferY}`} gas={transferOpen ? "#60a5fa" : "#cbd5e1"} />

      <rect x={110} y={CRANKCASE_TOP} width={180} height={CRANKCASE_BOTTOM - CRANKCASE_TOP} rx={8} fill={gasBelow} stroke="#475569" strokeWidth={1.5} />
      <line x1={CX} y1={CY} x2={crankX} y2={crankY} stroke="#475569" strokeWidth={14} strokeLinecap="round" />
      <line x1={CX} y1={CY} x2={cwX} y2={cwY} stroke="#475569" strokeWidth={18} />
      <circle cx={cwX} cy={cwY} r={16} fill="#334155" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={CX} cy={CY} r={11} fill="#1e293b" />
      <line x1={CX} y1={pin} x2={crankX} y2={crankY} stroke="#64748b" strokeWidth={8} strokeLinecap="round" />
      <circle cx={crankX} cy={crankY} r={7} fill="#1e293b" />
      <circle cx={CX} cy={pin} r={5} fill="#1e293b" />

      <Passage d={`M 36 312 L 110 312`} gas={intakeOpen ? "#bfdbfe" : "#cbd5e1"} />
      <line x1={110} y1={312} x2={intakeOpen ? 118 : 124} y2={intakeOpen ? 300 : 312} stroke="#0f172a" strokeWidth={4} strokeLinecap="round" />

      {sparking && <circle cx={200} cy={104} r={14} fill="#fde047" opacity={0.7} />}
      <rect x={196} y={26} width={8} height={40} fill="#334155" />
      <line x1={200} y1={60} x2={200} y2={100} stroke="#1e293b" strokeWidth={3} />

      <g fontSize={14} fill="#0f172a" fontWeight={600}>
        <text x={214} y={34}>Bujía</text>
        <text x={318} y={EXHAUST_TOP - 6} textAnchor="middle">Escape</text>
        <text x={36} y={TRANSFER_TOP - 8}>Transfer</text>
        <text x={36} y={352}>Láminas</text>
        <text x={36} y={378}>Cárter</text>
      </g>
    </svg>
  );
}
