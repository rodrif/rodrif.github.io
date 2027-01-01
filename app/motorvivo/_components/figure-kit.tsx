import type { ReactNode } from "react";

export const INK = "#0f172a";
export const LINE = "#334155";
export const RED = "#dc2626";
export const BLUE = "#0284c7";
export const GREEN = "#15803d";
export const AMBER = "#f59e0b";
export const LIME = "#65a30d";

export type Anchor = "start" | "middle" | "end";
export const T = ({ x, y, children, size = 15, bold = false, fill = INK, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; bold?: boolean; fill?: string; anchor?: Anchor }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill}>
    {children}
  </text>
);
export const Box = ({ x, y, w, h, label, sub, fill = "#ffffff", stroke = LINE, dashed = false }: { x: number; y: number; w: number; h: number; label: string; sub?: string; fill?: string; stroke?: string; dashed?: boolean }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={stroke} strokeWidth={2.5} strokeDasharray={dashed ? "7 5" : undefined} />
    <T x={x + w / 2} y={y + h / 2 + (sub ? -2 : 5)} bold>
      {label}
    </T>
    {sub && (
      <T x={x + w / 2} y={y + h / 2 + 16} size={13}>
        {sub}
      </T>
    )}
  </g>
);
export const P = ({ d, color = LINE, w = 4, dash }: { d: string; color?: string; w?: number; dash?: string }) => <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />;
export const Dot = ({ x, y, fill = INK, r = 6 }: { x: number; y: number; fill?: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={fill} stroke="#ffffff" strokeWidth={2} />;
export const Arrow = ({ x1, y1, x2, y2, color = LINE }: { x1: number; y1: number; x2: number; y2: number; color?: string }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const at = (t: number) => `${(x2 - 11 * Math.cos(a + t)).toFixed(1)} ${(y2 - 11 * Math.sin(a + t)).toFixed(1)}`;
  return <P d={`M${x1} ${y1}L${x2} ${y2}M${at(0.5)}L${x2} ${y2}L${at(-0.5)}`} color={color} w={3} />;
};
export const Meter = ({ x, y, value }: { x: number; y: number; value: string }) => (
  <g>
    <rect x={x - 48} y={y - 26} width={96} height={52} rx={8} fill={AMBER} stroke={INK} strokeWidth={2} />
    <rect x={x - 39} y={y - 17} width={78} height={34} rx={4} fill="#052e16" />
    <T x={x} y={y + 6} size={17} bold fill="#86efac">
      {value}
    </T>
  </g>
);
export const Resistor = ({ x, y, label, missing = false }: { x: number; y: number; label: string; missing?: boolean }) => (
  <g>
    <rect x={x - 13} y={y - 26} width={26} height={52} rx={4} fill={missing ? "#ffffff" : "#fde68a"} stroke={missing ? RED : LINE} strokeWidth={2.5} strokeDasharray={missing ? "5 4" : undefined} />
    <T x={x} y={y + 46} size={14} bold fill={missing ? RED : INK}>
      {label}
    </T>
  </g>
);
/* Bits dibujados como escalones. */
export const steps = (bits: number[], x: number, w: number, y0: number, y1: number) => bits.map((b, i) => `${i ? "L" : "M"}${x + i * w} ${b ? y1 : y0}L${x + (i + 1) * w} ${b ? y1 : y0}`).join("");
export const BITS = [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0];
export type Drawing = { title: string; h: number; art: ReactNode };
