import type { Engine } from "../content-cilindrada";

const CX = 130;
const HEAD_TOP = 20;
const DECK = 34;
const SKIRT = 22;
const BELOW = 28;

export function chamberHeightMm(bore: number, chamber: number) {
  return (chamber * 1000) / ((Math.PI * bore * bore) / 4);
}

export function CylinderDrawing({ engine, pistonUp, label }: { engine: Engine; pistonUp: boolean; label: string }) {
  const { bore, stroke, chamber } = engine;
  const h = chamberHeightMm(bore, chamber);
  const pmsY = DECK + h;
  const pmiY = pmsY + stroke;
  const crown = pistonUp ? pmsY : pmiY;
  const bottom = pmiY + BELOW;
  const left = CX - bore / 2;
  const right = CX + bore / 2;

  return (
    <svg
      viewBox="45 0 170 222"
      role="img"
      aria-label={label}
      className="mx-auto block h-auto w-full max-w-[280px]"
    >
      <defs>
        <pattern id="cyl-sweep" width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={4} height={4} fill="#dbeafe" />
          <line x1={0} y1={0} x2={0} y2={4} stroke="#60a5fa" strokeWidth={1.5} />
        </pattern>
      </defs>

      <rect x={left - 8} y={HEAD_TOP} width={bore + 16} height={DECK - HEAD_TOP} rx={3} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
      <rect x={left - 8} y={DECK} width={bore + 16} height={bottom - DECK} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />
      <rect x={left} y={pmsY} width={bore} height={stroke} fill="url(#cyl-sweep)" />
      <rect x={left} y={DECK} width={bore} height={h} fill="#c4b5fd" />

      <rect x={left + 1} y={crown} width={bore - 2} height={SKIRT} rx={2} fill="#94a3b8" stroke="#334155" strokeWidth={1.2} />
      <g stroke="#1e293b" strokeWidth={1.5}>
        <line x1={left + 1} y1={crown + 5} x2={right - 1} y2={crown + 5} />
        <line x1={left + 1} y1={crown + 9} x2={right - 1} y2={crown + 9} />
      </g>

      <g stroke="#0f172a" strokeWidth={0.8} fill="#0f172a">
        <line x1={left} y1={12} x2={right} y2={12} />
        <line x1={left} y1={8} x2={left} y2={16} />
        <line x1={right} y1={8} x2={right} y2={16} />
        <line x1={right + 14} y1={pmsY} x2={right + 14} y2={pmiY} />
        <line x1={right + 10} y1={pmsY} x2={right + 18} y2={pmsY} />
        <line x1={right + 10} y1={pmiY} x2={right + 18} y2={pmiY} />
      </g>
      <g fontSize={11} fill="#0f172a" fontWeight={600}>
        <text x={CX} y={8} textAnchor="middle">D</text>
        <text x={right + 20} y={(pmsY + pmiY) / 2 + 4}>C</text>
        <text x={left - 12} y={DECK + h / 2 + 4} textAnchor="end">V&apos;</text>
        <text x={left - 12} y={pmsY + stroke / 2 + 4} textAnchor="end">V</text>
      </g>
    </svg>
  );
}
