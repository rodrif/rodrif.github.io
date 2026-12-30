const CYL_W = 300;
const CYL_H = 212;
const CRANK_CY = 138;
const CRANK_R = 26;
const ROD_L = 72;
const BORE_TOP = 18;
const BORE_BOTTOM = 118;
const BORE_HALF = 20;
const PISTON_HALF = 18;
const SPACING = 64;

const TL_W = 300;
const TL_LEFT = 40;
const TL_RIGHT = 280;
const TL_ROW = 22;
const TL_TOP = 10;

export function mod(a: number, m: number) {
  return ((a % m) + m) % m;
}

export function isBurning(angle: number, fire: number) {
  return mod(angle - fire, 720) < 180;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

function pinY(phi: number) {
  const s = Math.sin(phi);
  const c = Math.cos(phi);
  return CRANK_CY - (CRANK_R * c + Math.sqrt(ROD_L * ROD_L - CRANK_R * CRANK_R * s * s));
}

export function FiringCylinders({ fires, angle, label }: { fires: number[]; angle: number; label: string }) {
  const n = fires.length;
  return (
    <svg viewBox={`0 0 ${CYL_W} ${CYL_H}`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[380px]">
      {fires.map((fire, i) => {
        const cx = CYL_W / 2 + (i - (n - 1) / 2) * SPACING;
        const phi = toRad(mod(angle - fire, 360));
        const burning = isBurning(angle, fire);
        const py = pinY(phi);
        const crown = py - 16;
        const pinX = cx;
        const crankX = cx + CRANK_R * Math.sin(phi);
        const crankY = CRANK_CY - CRANK_R * Math.cos(phi);
        return (
          <g key={fire + "-" + i}>
            <rect x={cx - BORE_HALF} y={BORE_TOP} width={BORE_HALF * 2} height={BORE_BOTTOM - BORE_TOP} fill="#f1f5f9" stroke="#475569" strokeWidth={1.5} />
            <rect
              x={cx - BORE_HALF}
              y={BORE_TOP}
              width={BORE_HALF * 2}
              height={Math.max(crown - BORE_TOP, 0)}
              fill={burning ? "#fb923c" : "#cbd5e1"}
              stroke={burning ? "#b91c1c" : "none"}
              strokeWidth={burning ? 3 : 0}
            />
            <rect x={cx - PISTON_HALF} y={crown} width={PISTON_HALF * 2} height={22} rx={2} fill="#94a3b8" stroke="#334155" strokeWidth={1} />
            <line x1={pinX} y1={py} x2={crankX} y2={crankY} stroke="#64748b" strokeWidth={5} strokeLinecap="round" />
            <circle cx={pinX} cy={py} r={3} fill="#1e293b" />
            <circle cx={cx} cy={CRANK_CY} r={CRANK_R} fill="none" stroke="#475569" strokeWidth={1.2} />
            <line x1={cx} y1={CRANK_CY} x2={crankX} y2={crankY} stroke="#475569" strokeWidth={4} />
            <circle cx={crankX} cy={crankY} r={3.5} fill="#1e293b" />
            <text x={cx} y={186} textAnchor="middle" fontSize={11} fill="#0f172a" fontWeight={600}>
              Cil. {i + 1}
            </text>
            <text x={cx} y={203} textAnchor="middle" fontSize={10} fill={burning ? "#b91c1c" : "#64748b"} fontWeight={burning ? 700 : 400}>
              {burning ? "Combustión" : "Otro tiempo"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function FiringTimeline({ fires, angle, label }: { fires: number[]; angle: number; label: string }) {
  const n = fires.length;
  const height = TL_TOP + n * TL_ROW + 22;
  const x = (a: number) => TL_LEFT + (a / 720) * (TL_RIGHT - TL_LEFT);
  const markerX = x(angle);
  return (
    <svg viewBox={`0 0 ${TL_W} ${height}`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[380px]">
      {fires.map((fire, i) => {
        const y = TL_TOP + i * TL_ROW;
        const start = mod(fire, 720);
        const end = start + 180;
        const segments: [number, number][] = end <= 720 ? [[start, end]] : [[start, 720], [0, end - 720]];
        return (
          <g key={fire + "-" + i}>
            <text x={TL_LEFT - 6} y={y + 9} textAnchor="end" fontSize={10} fill="#0f172a">
              Cil. {i + 1}
            </text>
            <rect x={TL_LEFT} y={y} width={TL_RIGHT - TL_LEFT} height={12} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={0.8} />
            {segments.map(([a, b]) => (
              <rect key={a} x={x(a)} y={y} width={x(b) - x(a)} height={12} fill="#fb923c" stroke="#b91c1c" strokeWidth={0.8} />
            ))}
          </g>
        );
      })}
      <g fontSize={9} fill="#334155" textAnchor="middle">
        {[0, 180, 360, 540, 720].map((a) => (
          <text key={a} x={x(a)} y={TL_TOP + n * TL_ROW + 10}>
            {a}°
          </text>
        ))}
      </g>
      <line x1={markerX} y1={TL_TOP - 4} x2={markerX} y2={TL_TOP + n * TL_ROW} stroke="#0f172a" strokeWidth={2} />
    </svg>
  );
}
