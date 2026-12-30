import type { ReactNode } from "react";
import { Hotspot } from "./hotspot";

const BAR = "M 80 150 Q 200 56 320 150";
const CLUTCH_LEVER = "M 80 138 L 38 112";
const BRAKE_LEVER = "M 320 138 L 262 112";
const CLUTCH_PEDAL_LEVER = "M 110 300 L 110 344";
const BRAKE_PEDAL_LEVER = "M 290 300 L 290 344";

const LABELS: { id: string; text: string; x: number; y: number; anchor: "start" | "middle" | "end" }[] = [
  { id: "embrague", text: "Embrague", x: 38, y: 92, anchor: "middle" },
  { id: "freno-delantero", text: "Freno del.", x: 262, y: 84, anchor: "middle" },
  { id: "acelerador", text: "Acelerador", x: 336, y: 214, anchor: "middle" },
  { id: "giros", text: "Giros", x: 92, y: 204, anchor: "end" },
  { id: "bocina", text: "Bocina", x: 92, y: 248, anchor: "end" },
  { id: "luces", text: "Luces", x: 92, y: 292, anchor: "end" },
  { id: "arranque", text: "Arranque", x: 226, y: 204, anchor: "end" },
  { id: "corte", text: "Corte", x: 226, y: 248, anchor: "end" },
  { id: "cambio", text: "Cambios", x: 110, y: 380, anchor: "middle" },
  { id: "freno-trasero", text: "Freno tras.", x: 290, y: 380, anchor: "middle" },
];

export function HandlebarView({
  pressed,
  focused,
  onSelect,
  onFocusChange,
  labelOf,
}: {
  pressed: string | null;
  focused: string | null;
  onSelect: (id: string) => void;
  onFocusChange: (id: string, on: boolean) => void;
  labelOf: (id: string) => string;
}) {
  const spot = (id: string, hit: ReactNode, outline: ReactNode, visible?: ReactNode) => (
    <Hotspot
      key={id}
      label={labelOf(id)}
      pressed={pressed === id}
      focused={focused === id}
      hit={hit}
      outline={outline}
      onSelect={() => onSelect(id)}
      onFocusChange={(on) => onFocusChange(id, on)}
    >
      {visible}
    </Hotspot>
  );

  const button = (id: string, cx: number, cy: number, fill: string) =>
    spot(
      id,
      <circle cx={cx} cy={cy} r={25} fill="transparent" />,
      <circle cx={cx} cy={cy} r={25} />,
      <circle cx={cx} cy={cy} r={12} fill={fill} stroke="#475569" strokeWidth={1.5} />,
    );

  return (
    <svg
      viewBox="0 0 400 440"
      role="group"
      aria-label="Manubrio desde el lugar del piloto. Elegí un mando."
      className="mx-auto block h-auto w-full max-w-[400px]"
    >
      <path d={BAR} fill="none" stroke="#334155" strokeWidth={11} strokeLinecap="round" />

      <rect x={64} y={128} width={32} height={64} rx={14} fill="#111827" />
      <rect x={304} y={128} width={32} height={64} rx={14} fill="#111827" />
      <rect x={100} y={176} width={56} height={124} rx={16} fill="#e5e7eb" stroke="#334155" strokeWidth={2.5} />
      <rect x={232} y={176} width={56} height={124} rx={16} fill="#e5e7eb" stroke="#334155" strokeWidth={2.5} />

      {spot(
        "embrague",
        <g>
          <path d={CLUTCH_LEVER} fill="none" stroke="transparent" strokeWidth={30} strokeLinecap="round" />
          <circle cx={38} cy={112} r={25} fill="transparent" />
        </g>,
        <g>
          <path d={CLUTCH_LEVER} fill="none" />
          <circle cx={38} cy={112} r={9} />
        </g>,
        <g>
          <path d={CLUTCH_LEVER} fill="none" stroke="#64748b" strokeWidth={7} strokeLinecap="round" />
          <circle cx={38} cy={112} r={9} fill="#64748b" />
        </g>,
      )}
      {spot(
        "freno-delantero",
        <g>
          <path d={BRAKE_LEVER} fill="none" stroke="transparent" strokeWidth={30} strokeLinecap="round" />
          <circle cx={262} cy={112} r={25} fill="transparent" />
        </g>,
        <g>
          <path d={BRAKE_LEVER} fill="none" />
          <circle cx={262} cy={112} r={9} />
        </g>,
        <g>
          <path d={BRAKE_LEVER} fill="none" stroke="#475569" strokeWidth={7} strokeLinecap="round" />
          <circle cx={262} cy={112} r={9} fill="#475569" />
        </g>,
      )}
      {spot(
        "acelerador",
        <rect x={298} y={122} width={52} height={76} rx={14} fill="transparent" />,
        <rect x={304} y={128} width={32} height={64} rx={14} />,
        <g>
          <rect x={304} y={128} width={32} height={64} rx={14} fill="#111827" />
          <path d="M 344 136 Q 356 160 344 184" fill="none" stroke="#f59e0b" strokeWidth={3} />
          <polygon points="340,180 348,180 344,190" fill="#f59e0b" />
        </g>,
      )}

      {button("giros", 128, 198, "#fbbf24")}
      {button("bocina", 128, 242, "#cbd5e1")}
      {button("luces", 128, 286, "#e0f2fe")}
      {button("arranque", 260, 198, "#34d399")}
      {spot(
        "corte",
        <circle cx={260} cy={242} r={25} fill="transparent" />,
        <circle cx={260} cy={242} r={25} />,
        <rect x={252} y={234} width={16} height={16} rx={3} fill="#ef4444" stroke="#7f1d1d" strokeWidth={1.5} />,
      )}

      {spot(
        "cambio",
        <g>
          <path d={CLUTCH_PEDAL_LEVER} fill="none" stroke="transparent" strokeWidth={26} strokeLinecap="round" />
          <rect x={66} y={330} width={88} height={52} fill="transparent" />
        </g>,
        <g>
          <path d={CLUTCH_PEDAL_LEVER} fill="none" />
          <rect x={78} y={344} width={64} height={16} rx={6} />
        </g>,
        <g>
          <path d={CLUTCH_PEDAL_LEVER} fill="none" stroke="#475569" strokeWidth={8} strokeLinecap="round" />
          <rect x={78} y={344} width={64} height={16} rx={6} fill="#6b7280" stroke="#374151" strokeWidth={1.5} />
        </g>,
      )}
      {spot(
        "freno-trasero",
        <g>
          <path d={BRAKE_PEDAL_LEVER} fill="none" stroke="transparent" strokeWidth={26} strokeLinecap="round" />
          <rect x={246} y={330} width={88} height={52} fill="transparent" />
        </g>,
        <g>
          <path d={BRAKE_PEDAL_LEVER} fill="none" />
          <rect x={258} y={344} width={64} height={16} rx={6} />
        </g>,
        <g>
          <path d={BRAKE_PEDAL_LEVER} fill="none" stroke="#475569" strokeWidth={8} strokeLinecap="round" />
          <rect x={258} y={344} width={64} height={16} rx={6} fill="#6b7280" stroke="#374151" strokeWidth={1.5} />
        </g>,
      )}

      <g fontSize={13} fill="#0f172a">
        {LABELS.map((l) => (
          <text key={l.id} x={l.x} y={l.y} textAnchor={l.anchor} fontWeight={pressed === l.id ? 700 : 500}>
            {l.text}
          </text>
        ))}
        <text x={8} y={40}>Mano izq.</text>
        <text x={392} y={40} textAnchor="end">Mano der.</text>
        <text x={110} y={398} textAnchor="middle" fill="#334155">Pie izq.</text>
        <text x={290} y={398} textAnchor="middle" fill="#334155">Pie der.</text>
      </g>
    </svg>
  );
}
