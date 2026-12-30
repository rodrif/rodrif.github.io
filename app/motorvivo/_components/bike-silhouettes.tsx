import type { ReactNode } from "react";
import type { BikeTypeId } from "../content-tipos";

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#1e293b" />
      <circle cx={x} cy={y} r={r - 8} fill="none" stroke="#94a3b8" strokeWidth={3} />
      <circle cx={x} cy={y} r={5} fill="#cbd5e1" />
    </g>
  );
}

const SILHOUETTES: Record<BikeTypeId, ReactNode> = {
  deportiva: (
    <g>
      <path d="M 30 92 L 52 56 L 92 46 L 128 56 L 162 74 L 182 62 L 196 70 L 170 92 L 120 96 L 84 96 Z" fill="#dc2626" />
      <path d="M 92 46 L 110 30 L 128 38 L 128 56 Z" fill="#fca5a5" />
      <path d="M 170 72 L 206 44 L 214 50 L 186 84 Z" fill="#991b1b" />
      <path d="M 118 62 L 132 58" stroke="#111827" strokeWidth={4} />
      <path d="M 150 74 L 178 66 L 184 74 L 156 80 Z" fill="#111827" />
      <Wheel x={58} y={100} r={28} />
      <Wheel x={184} y={100} r={28} />
    </g>
  ),
  naked: (
    <g>
      <Wheel x={54} y={104} r={26} />
      <Wheel x={186} y={104} r={26} />
      <path d="M 88 72 L 150 90" stroke="#475569" strokeWidth={4} />
      <rect x={104} y={78} width={44} height={26} rx={4} fill="#64748b" />
      <path d="M 92 58 Q 116 46 146 54 L 146 68 L 92 72 Z" fill="#60a5fa" />
      <path d="M 146 60 L 178 62 L 180 72 L 146 72 Z" fill="#111827" />
      <path d="M 80 52 L 74 36 L 92 34" stroke="#334155" strokeWidth={4} fill="none" />
    </g>
  ),
  "gran-turismo": (
    <g>
      <Wheel x={54} y={104} r={26} />
      <Wheel x={186} y={104} r={26} />
      <path d="M 22 98 Q 26 44 82 38 L 124 40 L 132 74 L 110 98 Z" fill="#1e40af" />
      <path d="M 82 38 L 100 16 L 122 20 L 124 40 Z" fill="#bfdbfe" />
      <rect x={166} y={26} width={56} height={30} rx={5} fill="#334155" />
      <path d="M 132 70 L 168 66 L 170 80 L 132 84 Z" fill="#111827" />
    </g>
  ),
  custom: (
    <g>
      <path d="M 60 106 L 90 40" stroke="#94a3b8" strokeWidth={6} />
      <path d="M 90 40 L 104 14 L 120 16" stroke="#334155" strokeWidth={4} fill="none" />
      <path d="M 102 72 Q 120 62 140 70 L 138 84 L 102 86 Z" fill="#7c2d12" />
      <path d="M 136 80 L 170 74 L 172 86 L 136 92 Z" fill="#111827" />
      <rect x={110} y={86} width={36} height={24} rx={3} fill="#64748b" />
      <path d="M 98 90 L 162 98" stroke="#475569" strokeWidth={4} />
      <Wheel x={60} y={106} r={24} />
      <Wheel x={196} y={106} r={24} />
    </g>
  ),
  trail: (
    <g>
      <Wheel x={50} y={94} r={36} />
      <Wheel x={186} y={100} r={30} />
      <path d="M 50 94 L 74 40" stroke="#94a3b8" strokeWidth={4} />
      <path d="M 26 74 Q 48 40 72 72" stroke="#334155" strokeWidth={4} fill="none" />
      <path d="M 70 38 L 90 32 L 112 36" stroke="#334155" strokeWidth={4} fill="none" />
      <rect x={100} y={66} width={40} height={24} rx={3} fill="#64748b" />
      <path d="M 98 52 Q 118 42 136 48 L 134 62 L 98 64 Z" fill="#f97316" />
      <path d="M 130 36 L 168 36 L 170 50 L 130 52 Z" fill="#111827" />
    </g>
  ),
  enduro: (
    <g>
      <Wheel x={50} y={96} r={34} />
      <Wheel x={186} y={100} r={30} />
      <path d="M 50 96 L 70 46" stroke="#94a3b8" strokeWidth={4} />
      <path d="M 84 70 L 150 88" stroke="#475569" strokeWidth={4} />
      <rect x={68} y={36} width={18} height={14} rx={3} fill="#fde68a" stroke="#334155" strokeWidth={1.5} />
      <rect x={98} y={66} width={38} height={24} rx={3} fill="#64748b" />
      <path d="M 100 58 Q 118 50 132 56 L 130 66 L 100 68 Z" fill="#16a34a" />
      <path d="M 126 50 L 162 50 L 164 60 L 126 62 Z" fill="#111827" />
    </g>
  ),
  scooter: (
    <g>
      <path d="M 150 60 L 186 74 L 186 96 L 150 96 Z" fill="#0284c7" />
      <path d="M 32 100 Q 36 56 74 50 L 96 54 L 100 92 L 60 100 Z" fill="#0ea5e9" />
      <rect x={100} y={104} width={48} height={8} rx={3} fill="#334155" />
      <path d="M 120 50 L 158 46 L 160 56 L 122 60 Z" fill="#111827" />
      <Wheel x={56} y={110} r={20} />
      <Wheel x={184} y={110} r={20} />
    </g>
  ),
};

export function BikeSilhouette({ type }: { type: BikeTypeId }) {
  return (
    <svg viewBox="0 0 240 140" aria-hidden className="block" style={{ width: "100%", height: "auto" }}>
      <line x1={10} y1={130} x2={230} y2={130} stroke="#cbd5e1" strokeWidth={2} />
      {SILHOUETTES[type]}
    </svg>
  );
}
