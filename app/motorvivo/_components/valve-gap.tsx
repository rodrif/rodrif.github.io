import { TOLERANCE } from "../content-reglaje";

const PX_PER_CENTI = 2.5;
const ROCKER_BOTTOM = 60;
const STEM_LEFT = 110;
const STEM_RIGHT = 190;

export function ValveGap({ value, spec, label }: { value: number; spec: number; label: string }) {
  const gap = value * PX_PER_CENTI;
  const blade = spec * PX_PER_CENTI;
  const stemTop = ROCKER_BOTTOM + gap;
  const arrowX = 244;
  const thicker = value < spec;
  const looser = value > spec + TOLERANCE;
  const outcome = thicker ? "La sonda no entra" : looser ? "Entra floja" : "Entra con un leve roce";
  const bladeY = thicker ? ROCKER_BOTTOM : ROCKER_BOTTOM + gap / 2 - blade / 2;
  const bladeRight = thicker ? STEM_LEFT - 6 : STEM_RIGHT;

  return (
    <svg viewBox="0 0 300 324" role="img" aria-label={`${label} ${outcome}.`} className="mx-auto block h-auto w-full max-w-[360px]">
      <rect x={40} y={16} width={220} height={44} rx={6} fill="#475569" stroke="#1e293b" strokeWidth={1.5} />
      <text x={150} y={44} textAnchor="middle" fontSize={15} fill="#f8fafc" fontWeight={700}>
        Balancín
      </text>

      <rect x={STEM_LEFT} y={stemTop} width={STEM_RIGHT - STEM_LEFT} height={120} rx={4} fill="#cbd5e1" stroke="#334155" strokeWidth={1.5} />
      <text x={150} y={stemTop + 66} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={600}>
        Vástago
      </text>

      <rect x={20} y={bladeY} width={bladeRight - 20} height={blade} rx={2} fill="#facc15" stroke="#854d0e" strokeWidth={1.5} />

      <line x1={arrowX} y1={ROCKER_BOTTOM} x2={arrowX} y2={stemTop} stroke="#0f172a" strokeWidth={1.5} />
      <line x1={arrowX - 6} y1={ROCKER_BOTTOM} x2={arrowX + 6} y2={ROCKER_BOTTOM} stroke="#0f172a" strokeWidth={1.5} />
      <line x1={arrowX - 6} y1={stemTop} x2={arrowX + 6} y2={stemTop} stroke="#0f172a" strokeWidth={1.5} />
      <text x={arrowX + 4} y={ROCKER_BOTTOM + gap / 2 + 4} fontSize={12} fill="#0f172a" fontWeight={700}>
        {(value / 100).toFixed(2).replace(".", ",")}
      </text>

      <text x={20} y={302} fontSize={14} fill="#0f172a" fontWeight={700}>
        {outcome}
      </text>
      <text x={20} y={319} fontSize={13} fill="#0f172a" fontWeight={600}>
        Sonda de referencia: {(spec / 100).toFixed(2).replace(".", ",")} mm
      </text>
    </svg>
  );
}
