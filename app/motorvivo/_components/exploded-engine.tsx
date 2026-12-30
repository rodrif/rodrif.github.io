import type { KeyboardEvent, ReactNode } from "react";
import { parts, type PartId } from "../content-piezas";

const ORDER: PartId[] = [
  "bujia",
  "valvulas",
  "culata",
  "junta",
  "cilindro",
  "segmentos",
  "piston",
  "bulon",
  "biela",
  "ciguenal",
  "carter",
];

const ROW = 56;
const TOP = 6;
const CENTER_X = 210;
const LABEL_X = 318;
const WIDTH = 460;
const HEIGHT = TOP * 2 + ROW * ORDER.length;

const BOX: Record<PartId, { x: number; y: number; w: number; h: number }> = {
  bujia: { x: -12, y: -24, w: 24, h: 46 },
  valvulas: { x: -38, y: -24, w: 76, h: 42 },
  culata: { x: -66, y: -24, w: 132, h: 48 },
  junta: { x: -66, y: -7, w: 132, h: 14 },
  cilindro: { x: -66, y: -26, w: 132, h: 52 },
  segmentos: { x: -50, y: -12, w: 100, h: 24 },
  piston: { x: -50, y: -22, w: 100, h: 44 },
  bulon: { x: -44, y: -7, w: 88, h: 14 },
  biela: { x: -11, y: -21, w: 22, h: 50 },
  ciguenal: { x: -102, y: -20, w: 204, h: 40 },
  carter: { x: -94, y: -26, w: 188, h: 52 },
};

const DRAWING: Record<PartId, ReactNode> = {
  bujia: (
    <g>
      <rect x={-6} y={-22} width={12} height={24} rx={2} fill="#334155" />
      <rect x={-9} y={-22} width={18} height={5} rx={1} fill="#1e293b" />
      <line x1={0} y1={2} x2={0} y2={18} stroke="#1e293b" strokeWidth={3} />
    </g>
  ),
  valvulas: (
    <g>
      <g stroke="#334155" strokeWidth={4} strokeLinecap="round">
        <line x1={-24} y1={-22} x2={-24} y2={8} />
        <line x1={24} y1={-22} x2={24} y2={8} />
      </g>
      <ellipse cx={-24} cy={12} rx={13} ry={4.5} fill="#334155" />
      <ellipse cx={24} cy={12} rx={13} ry={4.5} fill="#334155" />
    </g>
  ),
  culata: (
    <g>
      <rect x={-64} y={-22} width={128} height={44} rx={5} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
      <circle cx={0} cy={-12} r={5} fill="#94a3b8" />
      <circle cx={-40} cy={8} r={4} fill="#94a3b8" />
      <circle cx={40} cy={8} r={4} fill="#94a3b8" />
    </g>
  ),
  junta: (
    <g>
      <rect x={-64} y={-5} width={128} height={10} rx={2} fill="#d6d3d1" stroke="#78716c" strokeDasharray="5 3" />
      <circle cx={-56} cy={0} r={2} fill="#78716c" />
      <circle cx={56} cy={0} r={2} fill="#78716c" />
    </g>
  ),
  cilindro: (
    <g>
      <rect x={-64} y={-24} width={128} height={48} rx={4} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />
      <rect x={-52} y={-24} width={104} height={48} fill="#f8fafc" />
    </g>
  ),
  segmentos: (
    <g>
      <rect x={-48} y={-10} width={96} height={20} rx={2} fill="#94a3b8" stroke="#334155" />
      <g stroke="#1e293b" strokeWidth={2}>
        <line x1={-48} y1={-5} x2={48} y2={-5} />
        <line x1={-48} y1={0} x2={48} y2={0} />
        <line x1={-48} y1={5} x2={48} y2={5} />
      </g>
    </g>
  ),
  piston: (
    <g>
      <rect x={-48} y={-20} width={96} height={40} rx={3} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <g stroke="#1e293b" strokeWidth={2}>
        <line x1={-48} y1={-13} x2={48} y2={-13} />
        <line x1={-48} y1={-8} x2={48} y2={-8} />
      </g>
      <circle cx={0} cy={6} r={5} fill="#1e293b" />
    </g>
  ),
  bulon: <rect x={-42} y={-5} width={84} height={10} rx={5} fill="#1e293b" />,
  biela: (
    <g>
      <circle cx={0} cy={-14} r={6} fill="#475569" />
      <rect x={-5} y={-10} width={10} height={26} fill="#64748b" />
      <circle cx={0} cy={20} r={9} fill="#475569" />
      <circle cx={0} cy={20} r={4} fill="#cbd5e1" />
    </g>
  ),
  ciguenal: (
    <g>
      <rect x={-100} y={-6} width={200} height={12} rx={3} fill="#475569" />
      <circle cx={-58} cy={0} r={16} fill="#94a3b8" stroke="#334155" />
      <circle cx={58} cy={0} r={16} fill="#94a3b8" stroke="#334155" />
      <circle cx={0} cy={-13} r={6} fill="#1e293b" />
    </g>
  ),
  carter: (
    <g>
      <rect x={-92} y={-24} width={184} height={48} rx={10} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
      <g fill="#475569">
        <circle cx={-70} cy={-12} r={2.5} />
        <circle cx={70} cy={-12} r={2.5} />
        <circle cx={-70} cy={12} r={2.5} />
        <circle cx={70} cy={12} r={2.5} />
      </g>
    </g>
  ),
};

export function ExplodedEngine({
  selected,
  focused,
  onSelect,
  onFocusChange,
}: {
  selected: PartId | null;
  focused: PartId | null;
  onSelect: (id: PartId) => void;
  onFocusChange: (id: PartId | null) => void;
}) {
  const handleKey = (event: KeyboardEvent<SVGGElement>, id: PartId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
    }
  };

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="group"
      aria-label="Motor despiezado. Elegí una pieza."
      className="mx-auto block h-auto w-full max-w-[460px]"
    >
      {ORDER.map((id, index) => {
        const cy = TOP + ROW * index + ROW / 2;
        const name = parts.find((p) => p.id === id)?.name ?? id;
        const box = BOX[id];
        const isSelected = selected === id;
        const isFocused = focused === id;
        return (
          <g
            key={id}
            role="button"
            tabIndex={0}
            aria-label={name}
            aria-pressed={isSelected}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => handleKey(event, id)}
            onFocus={() => onFocusChange(id)}
            onBlur={() => onFocusChange(null)}
            className="cursor-pointer outline-none"
          >
            <rect x={0} y={cy - ROW / 2} width={WIDTH} height={ROW} fill="transparent" />
            <g transform={`translate(${CENTER_X} ${cy})`}>{DRAWING[id]}</g>
            {isSelected && (
              <rect
                x={CENTER_X + box.x - 5}
                y={cy + box.y - 5}
                width={box.w + 10}
                height={box.h + 10}
                rx={8}
                fill="rgba(15, 23, 42, 0.06)"
                stroke="#0f172a"
                strokeWidth={2.5}
              />
            )}
            {isFocused && (
              <rect
                x={CENTER_X + box.x - 10}
                y={cy + box.y - 10}
                width={box.w + 20}
                height={box.h + 20}
                rx={11}
                fill="none"
                stroke="#2563eb"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
            )}
            <text x={LABEL_X} y={cy + 4} fontSize={13} fill="#0f172a" fontWeight={isSelected ? 700 : 500}>
              {isSelected ? "▸ " : ""}
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
