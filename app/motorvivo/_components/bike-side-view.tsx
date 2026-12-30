import type { ReactNode } from "react";
import { Hotspot } from "./hotspot";

const FRONT = { x: 110, y: 240, r: 80 };
const REAR = { x: 300, y: 240, r: 80 };
const FORK = ["M 200 140 L 110 240", "M 214 140 L 124 240"];
const CHASSIS = ["M 206 140 L 230 262", "M 206 140 L 300 150", "M 300 150 L 300 240", "M 236 262 L 300 240"];
const BAR = "M 210 124 L 196 92 L 236 84";
const TANK = "M 196 166 Q 232 128 292 138 L 298 170 Q 254 182 210 184 Z";
const SEAT = "M 296 128 Q 330 122 362 138 L 368 160 L 300 164 Z";
const PIPE = "M 206 258 C 210 286, 230 300, 264 298";

function Spokes({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g stroke="#94a3b8" strokeWidth={2}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return <line key={i} x1={x} y1={y} x2={x + r * Math.cos(a)} y2={y + r * Math.sin(a)} />;
      })}
    </g>
  );
}

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#1e293b" />
      <circle cx={x} cy={y} r={r - 18} fill="none" stroke="#cbd5e1" strokeWidth={4} />
      <Spokes x={x} y={y} r={r - 18} />
      <circle cx={x} cy={y} r={14} fill="#64748b" />
    </g>
  );
}

export function BikeSideView({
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

  return (
    <svg viewBox="0 0 400 340" role="group" aria-label="Moto desnuda de perfil. Elegí una zona." className="mx-auto block h-auto w-full max-w-[400px]">
      <line x1={10} y1={320} x2={390} y2={320} stroke="#cbd5e1" strokeWidth={3} />

      {spot(
        "rueda-delantera",
        <circle cx={FRONT.x} cy={FRONT.y} r={FRONT.r} fill="transparent" />,
        <circle cx={FRONT.x} cy={FRONT.y} r={FRONT.r} />,
        <Wheel x={FRONT.x} y={FRONT.y} r={FRONT.r} />,
      )}
      {spot(
        "rueda-trasera",
        <circle cx={REAR.x} cy={REAR.y} r={REAR.r} fill="transparent" />,
        <circle cx={REAR.x} cy={REAR.y} r={REAR.r} />,
        <Wheel x={REAR.x} y={REAR.y} r={REAR.r} />,
      )}

      <path d="M 214 250 L 300 214 M 214 270 L 300 266" stroke="#334155" strokeWidth={3} strokeDasharray="6 3" fill="none" />
      <circle cx={214} cy={260} r={12} fill="#334155" />

      {spot(
        "freno-delantero",
        <circle cx={FRONT.x} cy={FRONT.y} r={50} fill="transparent" />,
        <circle cx={FRONT.x} cy={FRONT.y} r={50} />,
        <g>
          <circle cx={FRONT.x} cy={FRONT.y} r={46} fill="none" stroke="#94a3b8" strokeWidth={5} />
          <rect x={124} y={220} width={22} height={40} rx={4} fill="#475569" stroke="#1e293b" strokeWidth={1.5} />
        </g>,
      )}
      {spot(
        "freno-trasero",
        <circle cx={REAR.x} cy={REAR.y} r={50} fill="transparent" />,
        <circle cx={REAR.x} cy={REAR.y} r={50} />,
        <g>
          <circle cx={REAR.x} cy={REAR.y} r={46} fill="none" stroke="#94a3b8" strokeWidth={5} />
          <rect x={262} y={222} width={22} height={36} rx={4} fill="#475569" stroke="#1e293b" strokeWidth={1.5} />
          <circle cx={REAR.x} cy={REAR.y} r={26} fill="none" stroke="#64748b" strokeWidth={4} />
        </g>,
      )}

      {spot(
        "chasis",
        <g fill="none" stroke="transparent" strokeWidth={22} strokeLinecap="round">
          {CHASSIS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>,
        <g fill="none">
          {CHASSIS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>,
        <g fill="none" stroke="#475569" strokeWidth={8} strokeLinecap="round">
          {CHASSIS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>,
      )}

      {spot(
        "horquilla",
        <g fill="none" stroke="transparent" strokeWidth={22} strokeLinecap="round">
          {FORK.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>,
        <g fill="none">
          {FORK.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>,
        <g>
          <g fill="none" stroke="#94a3b8" strokeWidth={8} strokeLinecap="round">
            {FORK.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <rect x={196} y={126} width={34} height={12} rx={3} fill="#475569" />
        </g>,
      )}

      {spot(
        "manillar",
        <path d={BAR} fill="none" stroke="transparent" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />,
        <path d={BAR} fill="none" />,
        <g>
          <path d={BAR} fill="none" stroke="#334155" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={228} y={74} width={16} height={24} rx={6} fill="#111827" />
        </g>,
      )}

      {spot(
        "tanque",
        <path d={TANK} fill="transparent" />,
        <path d={TANK} />,
        <path d={TANK} fill="#60a5fa" stroke="#1e40af" strokeWidth={2} />,
      )}

      {spot(
        "faro",
        <circle cx={222} cy={146} r={28} fill="transparent" />,
        <circle cx={222} cy={146} r={28} />,
        <g>
          <circle cx={222} cy={146} r={22} fill="#fde68a" stroke="#334155" strokeWidth={3} />
          <circle cx={222} cy={146} r={10} fill="#fff7ed" />
        </g>,
      )}

      {spot(
        "asiento",
        <path d={SEAT} fill="transparent" />,
        <path d={SEAT} />,
        <path d={SEAT} fill="#1f2937" />,
      )}

      {spot(
        "motor",
        <rect x={196} y={184} width={96} height={76} fill="transparent" />,
        <rect x={196} y={160} width={96} height={100} rx={8} />,
        <g>
          <rect x={196} y={186} width={96} height={74} rx={8} fill="#94a3b8" stroke="#334155" strokeWidth={2} />
          <rect x={212} y={160} width={60} height={28} rx={4} fill="#64748b" stroke="#334155" strokeWidth={2} />
        </g>,
      )}

      {spot(
        "escape",
        <g>
          <path d={PIPE} fill="none" stroke="transparent" strokeWidth={22} strokeLinecap="round" />
          <rect x={262} y={286} width={46} height={24} fill="transparent" />
        </g>,
        <g>
          <path d={PIPE} fill="none" />
          <rect x={262} y={286} width={46} height={24} rx={9} />
        </g>,
        <g>
          <path d={PIPE} fill="none" stroke="#9ca3af" strokeWidth={8} strokeLinecap="round" />
          <rect x={262} y={286} width={46} height={24} rx={9} fill="#6b7280" stroke="#374151" strokeWidth={2} />
        </g>,
      )}
    </svg>
  );
}
