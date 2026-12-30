import type { ReactNode } from "react";
import { lessonTiming } from "../content-levas";

export type LayoutId = "ohv" | "ohc" | "dohc";
type Pt = [number, number];

const VALVE_LIFT = 22;
const INTAKE_X = 140;
const EXHAUST_X = 260;
const TIP_Y = 96;
const COLLAR_Y = 118;
const HEAD_TOP = 170;
const DECK = 230;
const PISTON_TOP = 258;
const PISTON_SWING = 28;

export const intakeWindow = {
  center: (180 + lessonTiming.rca - lessonTiming.aaa) / 2,
  duration: 180 + lessonTiming.aaa + lessonTiming.rca,
};
export const exhaustWindow = {
  center: (1260 - lessonTiming.aae + lessonTiming.rce) / 2,
  duration: 180 + lessonTiming.aae + lessonTiming.rce,
};

const wrap720 = (d: number) => ((((d % 720) + 720 + 360) % 720) - 360);
const wrap180 = (d: number) => ((((d % 360) + 360 + 180) % 360) - 180);

export function liftAt(theta: number, w: { center: number; duration: number }) {
  const d = wrap720(theta - w.center);
  if (Math.abs(d) > w.duration / 2) return 0;
  return Math.cos((Math.PI * d) / w.duration);
}

const unit = (deg: number): Pt => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

type Follower = {
  cam: Pt;
  base: number;
  dir: number;
  pivot?: Pt;
  pad: Pt;
  tip: Pt;
  lobe: number;
  kind: "bucket" | "rocker" | "pushrod";
};

function rocker(cam: Pt, base: number, dir: number, pivot: Pt, tip: Pt): Follower {
  const u = unit(dir);
  const pad: Pt = [cam[0] + base * u[0], cam[1] + base * u[1]];
  const ratio = dist(pivot, tip) / dist(pivot, pad);
  return { cam, base, dir, pivot, pad, tip, lobe: VALVE_LIFT / ratio, kind: "rocker" };
}

function pushrod(cam: Pt, base: number, pivot: Pt, pad: Pt, tip: Pt): Follower {
  const ratio = dist(pivot, tip) / dist(pivot, pad);
  return { cam, base, dir: -90, pivot, pad, tip, lobe: VALVE_LIFT / ratio, kind: "pushrod" };
}

export const FOLLOWERS: Record<LayoutId, { intake: Follower; exhaust: Follower }> = {
  ohv: {
    intake: pushrod([72, 300], 18, [100, 112], [72, 120], [INTAKE_X, TIP_Y]),
    exhaust: pushrod([328, 300], 18, [300, 112], [328, 120], [EXHAUST_X, TIP_Y]),
  },
  ohc: {
    intake: rocker([130, 64], 22, 120, [112, 118], [INTAKE_X, TIP_Y]),
    exhaust: rocker([270, 64], 22, 60, [288, 118], [EXHAUST_X, TIP_Y]),
  },
  dohc: {
    intake: { cam: [130, 64], base: 22, dir: 90, pad: [130, 86], tip: [INTAKE_X, TIP_Y], lobe: VALVE_LIFT, kind: "bucket" },
    exhaust: { cam: [270, 64], base: 22, dir: 90, pad: [270, 86], tip: [EXHAUST_X, TIP_Y], lobe: VALVE_LIFT, kind: "bucket" },
  },
};

function camPath(f: Follower, theta: number, win: { center: number; duration: number }) {
  const nose = f.dir - wrap720(theta - win.center) / 2;
  const points: string[] = [];
  for (let a = 0; a <= 360; a += 3) {
    const psi = wrap180(a - nose);
    const r = f.base + (Math.abs(psi) <= win.duration / 4 ? f.lobe * Math.cos((2 * Math.PI * psi) / win.duration) : 0);
    const u = unit(a);
    points.push(`${(f.cam[0] + r * u[0]).toFixed(2)},${(f.cam[1] + r * u[1]).toFixed(2)}`);
  }
  return `M ${points.join(" L ")} Z`;
}

function springPath(x: number, top: number, bottom: number) {
  const coils = 6;
  const pts: string[] = [`${x},${top}`];
  for (let i = 1; i <= coils * 2; i++) {
    const y = top + ((bottom - top) * i) / (coils * 2 + 1);
    pts.push(`${x + (i % 2 === 1 ? 7 : -7)},${y.toFixed(2)}`);
  }
  pts.push(`${x},${bottom}`);
  return `M ${pts.join(" L ")}`;
}

export function ValveTrain({ layout, theta, label }: { layout: LayoutId; theta: number; label: string }) {
  const fo = FOLLOWERS[layout];
  const intakeLift = liftAt(theta, intakeWindow);
  const exhaustLift = liftAt(theta, exhaustWindow);
  const crown = PISTON_TOP + PISTON_SWING * (1 - Math.cos((theta * Math.PI) / 180));

  const valve = (x: number, lift: number, f: Follower, win: { center: number; duration: number }, fill: string) => {
    const d = VALVE_LIFT * lift;
    const dir = unit(f.dir);
    const padNow: Pt = [f.pad[0] + dir[0] * f.lobe * lift, f.pad[1] + dir[1] * f.lobe * lift];
    const tipNow: Pt = [f.tip[0], f.tip[1] + d];
    const follower: ReactNode[] = [];
    if (f.kind === "bucket") {
      const bucketTop = f.cam[1] + f.base + f.lobe * lift;
      follower.push(<rect key="bucket" x={x - 13} y={bucketTop} width={26} height={10} rx={2} fill="#64748b" stroke="#334155" strokeWidth={1.5} />);
    }
    if (f.kind === "rocker" || f.kind === "pushrod") {
      if (f.kind === "pushrod") {
        const contactY = f.cam[1] - (f.base + f.lobe * lift);
        follower.push(
          <g key="tappet">
            <line x1={f.cam[0]} y1={contactY - 12} x2={padNow[0]} y2={padNow[1]} stroke="#94a3b8" strokeWidth={5} strokeLinecap="round" />
            <rect x={f.cam[0] - 8} y={contactY - 12} width={16} height={12} rx={2} fill="#64748b" stroke="#334155" strokeWidth={1.5} />
          </g>,
        );
      }
      follower.push(
        <polyline
          key="rocker"
          points={`${padNow[0]},${padNow[1]} ${f.pivot![0]},${f.pivot![1]} ${tipNow[0]},${tipNow[1]}`}
          fill="none"
          stroke="#475569"
          strokeWidth={7}
          strokeLinejoin="round"
          strokeLinecap="round"
        />,
      );
      follower.push(<circle key="pivot" cx={f.pivot![0]} cy={f.pivot![1]} r={4} fill="#fbbf24" stroke="#78350f" strokeWidth={1.5} />);
    }
    return (
      <g key={`${fill}-${x}`}>
        <path d={camPath(f, theta, win)} fill="#cbd5e1" stroke="#334155" strokeWidth={1.5} />
        <circle cx={f.cam[0]} cy={f.cam[1]} r={4} fill="#334155" />
        {follower}
        <path d={springPath(x, HEAD_TOP, COLLAR_Y + 6 + d)} fill="none" stroke="#64748b" strokeWidth={2.5} strokeLinejoin="round" />
        <rect x={x - 11} y={COLLAR_Y + d} width={22} height={6} rx={2} fill="#475569" />
        <line x1={x} y1={TIP_Y + d} x2={x} y2={DECK + d} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={x} cy={DECK + d} rx={14} ry={4.5} fill={fill} stroke="#1e293b" strokeWidth={1.5} />
      </g>
    );
  };

  return (
    <svg viewBox="0 36 400 328" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[400px]">
      <rect x={96} y={DECK} width={208} height={120} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />
      <rect x={110} y={DECK} width={180} height={120} fill="#f8fafc" />
      <rect x={90} y={HEAD_TOP} width={220} height={DECK - HEAD_TOP} rx={4} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
      <rect x={116} y={DECK} width={168} height={crown - DECK} fill="#e0e7ff" />

      <rect x={116} y={crown} width={168} height={22} rx={2} fill="#94a3b8" stroke="#334155" strokeWidth={1.5} />
      <g stroke="#1e293b" strokeWidth={1.5}>
        <line x1={116} y1={crown + 5} x2={284} y2={crown + 5} />
        <line x1={116} y1={crown + 9} x2={284} y2={crown + 9} />
      </g>

      {valve(INTAKE_X, intakeLift, fo.intake, intakeWindow, "#e5e7eb")}
      {valve(EXHAUST_X, exhaustLift, fo.exhaust, exhaustWindow, "#9ca3af")}

      {layout === "ohc" && <line x1={130} y1={64} x2={270} y2={64} stroke="#64748b" strokeWidth={4} />}

      <g fontSize={14} fill="#0f172a" fontWeight={600}>
        <text x={6} y={200}>Admisión</text>
        <text x={394} y={200} textAnchor="end">Escape</text>
        <text x={394} y={146} textAnchor="end">Muelle</text>
        <text x={394} y={296} textAnchor="end">Pistón</text>
        <text x={200} y={layout === "ohv" ? 356 : 26} textAnchor="middle">{layout === "dohc" ? "Dos árboles de levas" : "Árbol de levas"}</text>
      </g>
      <g stroke="#334155" strokeWidth={1} fill="none">
        <line x1={84} y1={196} x2={INTAKE_X - 4} y2={200} />
        <line x1={318} y1={196} x2={EXHAUST_X + 4} y2={200} />
        <line x1={346} y1={144} x2={EXHAUST_X + 2} y2={150} />
        <line x1={332} y1={292} x2={EXHAUST_X + 26} y2={286} />
      </g>
    </svg>
  );
}
