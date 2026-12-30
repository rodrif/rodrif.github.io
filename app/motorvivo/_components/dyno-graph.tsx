import { motors, powerAt, rpmRange, torqueAt, type MotorKey } from "../content-par";

const W = 360;
const H = 250;
const LEFT = 48;
const RIGHT = 312;
const TOP = 14;
const BOTTOM = 200;
const TORQUE_MAX = 25;
const POWER_MAX = 15;
const TICKS_RPM = [2000, 3000, 4000, 5000, 6000, 7000];
const TICKS_NM = [0, 5, 10, 15, 20, 25];
const TICKS_KW = [0, 3, 6, 9, 12, 15];

const rpmFormat = new Intl.NumberFormat("es-AR");

const x = (rpm: number) => LEFT + ((rpm - rpmRange.min) / (rpmRange.max - rpmRange.min)) * (RIGHT - LEFT);
const yNm = (nm: number) => BOTTOM - (nm / TORQUE_MAX) * (BOTTOM - TOP);
const yKw = (kw: number) => BOTTOM - (kw / POWER_MAX) * (BOTTOM - TOP);

export function DynoGraph({ motor, rpm }: { motor: MotorKey; rpm: number }) {
  const samples: number[] = [];
  for (let r = rpmRange.min; r <= rpmRange.max; r += rpmRange.step) samples.push(r);
  const torqueLine = samples.map((r) => `${x(r)},${yNm(torqueAt(motor, r))}`).join(" ");
  const powerLine = samples.map((r) => `${x(r)},${yKw(powerAt(motor, r))}`).join(" ");
  const { torqueRpm, powerRpm } = motors[motor];
  const torqueNow = torqueAt(motor, rpm);
  const powerNow = powerAt(motor, rpm);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Curvas de ${motors[motor].name.toLowerCase()}: par en Nm y potencia en kW según el régimen. Régimen actual ${rpmFormat.format(rpm)} rpm.`}
      className="mx-auto block h-auto w-full max-w-[420px]"
    >
      <rect x={x(torqueRpm)} y={TOP} width={x(powerRpm) - x(torqueRpm)} height={BOTTOM - TOP} fill="#d1fae5" />
      <g stroke="#cbd5e1" strokeWidth={0.8}>
        {TICKS_NM.map((nm) => (
          <line key={`g${nm}`} x1={LEFT} y1={yNm(nm)} x2={RIGHT} y2={yNm(nm)} />
        ))}
      </g>
      <g stroke="#334155" strokeWidth={1.2} fill="none">
        <line x1={LEFT} y1={TOP} x2={LEFT} y2={BOTTOM} />
        <line x1={RIGHT} y1={TOP} x2={RIGHT} y2={BOTTOM} />
        <line x1={LEFT} y1={BOTTOM} x2={RIGHT} y2={BOTTOM} />
      </g>
      <g fontSize={10} fill="#334155">
        {TICKS_NM.map((nm) => (
          <text key={`n${nm}`} x={LEFT - 6} y={yNm(nm) + 3} textAnchor="end">
            {nm}
          </text>
        ))}
        {TICKS_KW.map((kw) => (
          <text key={`k${kw}`} x={RIGHT + 6} y={yKw(kw) + 3}>
            {kw}
          </text>
        ))}
        {TICKS_RPM.map((rpmTick) => (
          <text key={`r${rpmTick}`} x={x(rpmTick)} y={BOTTOM + 14} textAnchor="middle">
            {rpmFormat.format(rpmTick)}
          </text>
        ))}
      </g>
      <g fontSize={11} fill="#0f172a" fontWeight={600}>
        <text x={LEFT} y={TOP - 6} textAnchor="middle">Nm</text>
        <text x={RIGHT} y={TOP - 6} textAnchor="middle">kW</text>
        <text x={(LEFT + RIGHT) / 2} y={BOTTOM + 30} textAnchor="middle">rpm</text>
      </g>
      <polyline points={torqueLine} fill="none" stroke="#0f172a" strokeWidth={2.5} />
      <polyline points={powerLine} fill="none" stroke="#0e7490" strokeWidth={2.5} strokeDasharray="7 4" />
      <line x1={x(rpm)} y1={TOP} x2={x(rpm)} y2={BOTTOM} stroke="#b91c1c" strokeWidth={1.5} />
      <circle cx={x(rpm)} cy={yNm(torqueNow)} r={3.5} fill="#0f172a" />
      <circle cx={x(rpm)} cy={yKw(powerNow)} r={3.5} fill="#0e7490" />
    </svg>
  );
}
