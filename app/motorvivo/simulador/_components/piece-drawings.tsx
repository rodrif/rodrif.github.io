import type { ReactNode } from "react";
import type { CheckId, Piece } from "../teardown.ts";

/* Piezas sobre la mesa. `active` marca dónde se apoya el instrumento; el daño se dibuja solo después de mirar. */
type Seen = Partial<Record<CheckId, string>>;
type Props = { active: CheckId | null; seen: Seen };

const LINE = "#334155";
const METAL = "#cbd5e1";
const LIGHT = "#e2e8f0";
const DARK = "#94a3b8";

function Dim({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [(-(y2 - y1) / length) * 8, ((x2 - x1) / length) * 8];
  return <path d={`M${x1} ${y1}L${x2} ${y2}M${x1 - nx} ${y1 - ny}L${x1 + nx} ${y1 + ny}M${x2 - nx} ${y2 - ny}L${x2 + nx} ${y2 + ny}`} stroke="#2563eb" strokeWidth={3.5} strokeLinecap="round" fill="none" />;
}
const Label = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0f172a">
    {children}
  </text>
);

function Camshaft({ active, seen }: Props) {
  const worn = seen["ver-levas"]?.includes("picado");
  /* Cada leva se ve de punta abajo y de costado arriba. */
  const lobe = (x: number, id: "leva-adm" | "leva-esc", name: string) => (
    <g>
      <path d={`M${x - 27} 182A27 27 0 0 0 ${x + 27} 182C${x + 27} 162 ${x + 12} 128 ${x} 128C${x - 12} 128 ${x - 27} 162 ${x - 27} 182Z`} fill={METAL} stroke={LINE} strokeWidth={2} />
      <circle cx={x} cy={182} r={11} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      {worn && id === "leva-adm" && <path d={`M${x - 8} 134l4 5M${x - 1} 131l2 6M${x + 7} 135l-3 5`} stroke="#b91c1c" strokeWidth={3} strokeLinecap="round" />}
      {active === id && <Dim x1={x + 40} y1={128} x2={x + 40} y2={209} />}
      <Label x={x} y={230}>{name}</Label>
    </g>
  );
  return (
    <>
      <rect x={42} y={52} width={236} height={18} fill={LIGHT} stroke={LINE} strokeWidth={2} />
      <rect x={26} y={34} width={20} height={54} rx={4} fill={DARK} stroke={LINE} strokeWidth={2} />
      <rect x={250} y={38} width={24} height={46} rx={4} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      <rect x={78} y={26} width={34} height={60} rx={3} fill={METAL} stroke={LINE} strokeWidth={2} />
      <rect x={196} y={26} width={34} height={60} rx={3} fill={METAL} stroke={LINE} strokeWidth={2} />
      <path d="M95 90V120M213 90V120" stroke={DARK} strokeWidth={2} strokeDasharray="4 4" />
      {lobe(95, "leva-adm", "Admisión")}
      {lobe(213, "leva-esc", "Escape")}
    </>
  );
}

function Tensioner({ seen }: Props) {
  const slips = seen["ver-tensor"]?.includes("adentro");
  const reach = slips ? 226 : 268;
  return (
    <>
      <rect x={80} y={84} width={96} height={72} rx={8} fill={METAL} stroke={LINE} strokeWidth={2} />
      <rect x={160} y={64} width={22} height={112} rx={5} fill={LIGHT} stroke={LINE} strokeWidth={2} />
      <circle cx={171} cy={78} r={5} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      <circle cx={171} cy={162} r={5} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      <rect x={52} y={102} width={30} height={36} rx={4} fill={DARK} stroke={LINE} strokeWidth={2} />
      <rect x={182} y={110} width={reach - 182} height={20} rx={3} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      <path d={`M${reach + 34} 120H${reach + 8}m9 -8l-9 8l9 8`} stroke="#2563eb" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label x={67} y={92}>Tapón</Label>
      <Label x={226} y={160}>Eje</Label>
    </>
  );
}

function Head({ active, seen }: Props) {
  const crust = seen["ver-camara"]?.includes("costra");
  return (
    <>
      <rect x={50} y={24} width={220} height={186} rx={14} fill={LIGHT} stroke={LINE} strokeWidth={2.5} />
      <circle cx={160} cy={117} r={76} fill={crust ? "#44403c" : "#d6d3d1"} stroke={LINE} strokeWidth={2} />
      {crust && <path d="M104 100q10 -12 18 0t18 4M190 160q12 -8 20 2M150 176q12 -8 22 0M196 74q8 8 18 6" stroke="#a8a29e" strokeWidth={4} fill="none" strokeLinecap="round" />}
      <circle cx={128} cy={112} r={32} fill={METAL} stroke={LINE} strokeWidth={2} />
      <circle cx={196} cy={112} r={27} fill="#a8a29e" stroke={LINE} strokeWidth={2} />
      <circle cx={163} cy={166} r={12} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      <circle cx={163} cy={166} r={4} fill={LINE} />
      {[[70, 44], [250, 44], [70, 190], [250, 190]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      ))}
      <text x={128} y={117} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0f172a">Adm.</text>
      <text x={196} y={117} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0f172a">Esc.</text>
      {active === "alabeo" && (
        <g transform="rotate(40 160 117)">
          <rect x={26} y={107} width={268} height={20} rx={3} fill="#93c5fd" fillOpacity={0.75} stroke="#1d4ed8" strokeWidth={2} />
          <text x={160} y={122} textAnchor="middle" fontSize={13} fontWeight={600} fill="#172554">Regla</text>
        </g>
      )}
      <Label x={160} y={231}>Culata, vista desde abajo</Label>
    </>
  );
}

function Gasket({ seen }: Props) {
  const burnt = seen["ver-junta"]?.includes("quemada");
  return (
    <>
      <path d="M64 24H256Q270 24 270 38V196Q270 210 256 210H64Q50 210 50 196V38Q50 24 64 24ZM160 43A74 74 0 1 0 160 191A74 74 0 1 0 160 43Z" fillRule="evenodd" fill="#b8a07a" stroke={LINE} strokeWidth={2} />
      <circle cx={160} cy={117} r={79} fill="none" stroke="#78716c" strokeWidth={4} />
      {[[70, 44], [250, 44], [70, 190], [250, 190]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      ))}
      {burnt && <path d="M232 98L271 92V138L233 132Q240 115 232 98Z" fill="#1c1917" stroke="#b91c1c" strokeWidth={2.5} />}
      <Label x={160} y={121}>Cilindro</Label>
    </>
  );
}

function ValvePart({ active, seen, own }: Props & { own: "adm" | "esc" }) {
  const look = seen[`ver-${own}`];
  const burnt = look?.includes("quemado");
  const uneven = look?.includes("despareja");
  const half = own === "adm" ? 48 : 42;
  const x = 112;
  return (
    <>
      <path d={`M${x - 6} 26H${x + 6}V150Q${x + 8} 176 ${x + half} 188V${burnt ? 192 : 200}${burnt ? `L${x + half - 10} 197L${x + half - 14} 208` : `L${x + half - 8} 208`}H${x - half + 8}L${x - half} 200V188Q${x - 8} 176 ${x - 6} 150Z`} fill={own === "esc" ? "#a8a29e" : METAL} stroke={LINE} strokeWidth={2} />
      {burnt && <path d={`M${x + half - 2} 184L${x + half - 18} 206`} stroke="#b91c1c" strokeWidth={5} strokeLinecap="round" />}
      {uneven && <path d={`M${x - half + 1} 192H${x - 6}`} stroke="#b91c1c" strokeWidth={9} />}
      {uneven && <path d={`M${x - 6} 194H${x + half - 1}`} stroke="#b91c1c" strokeWidth={3} />}
      {look?.includes("pareja en toda") && <path d={`M${x - half + 1} 194H${x + half - 1}`} stroke="#1c1917" strokeWidth={3} />}
      <path d={`M${x - 6} 34h12`} stroke={LINE} strokeWidth={3} />
      <path d={Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${i % 2 ? 262 : 214} ${56 + i * 15}`).join("")} fill="none" stroke="#475569" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <Label x={238} y={204}>Resorte</Label>
      <Label x={x} y={230}>Válvula</Label>
      {active === `vastago-${own}` && <Dim x1={x - 22} y1={100} x2={x + 22} y2={100} />}
      {active === `asiento-${own}` && <Dim x1={x - half - 12} y1={187} x2={x - half - 12} y2={202} />}
      {active === `resorte-${own}` && <Dim x1={282} y1={54} x2={282} y2={178} />}
    </>
  );
}

function Guides({ active, seen }: Props) {
  const hard = seen["ver-retenes"]?.includes("agrietada");
  const guide = (x: number, id: "guia-adm" | "guia-esc", name: string) => (
    <g>
      <path d={`M${x - 24} 96H${x - 9}V200H${x - 24}ZM${x + 9} 96H${x + 24}V200H${x + 9}Z`} fill="#d97706" stroke={LINE} strokeWidth={2} />
      <path d={`M${x - 40} 132H${x - 24}V200H${x - 40}ZM${x + 24} 132H${x + 40}V200H${x + 24}Z`} fill={LIGHT} stroke={LINE} strokeWidth={2} />
      <path d={`M${x - 30} 98V62Q${x - 30} 50 ${x - 18} 50H${x - 8}V72H${x - 16}V98ZM${x + 30} 98V62Q${x + 30} 50 ${x + 18} 50H${x + 8}V72H${x + 16}V98Z`} fill={hard ? "#57534e" : "#1e293b"} stroke={LINE} strokeWidth={1.5} />
      {hard && <path d={`M${x - 26} 60l8 6l-5 8M${x + 24} 58l-7 8l6 8`} stroke="#fca5a5" strokeWidth={2.5} fill="none" />}
      {active === id && <Dim x1={x - 9} y1={165} x2={x + 9} y2={165} />}
      <Label x={x} y={225}>{name}</Label>
    </g>
  );
  return (
    <>
      {guide(95, "guia-adm", "Admisión")}
      {guide(225, "guia-esc", "Escape")}
      <Label x={160} y={34}>Retenes</Label>
      <Label x={160} y={120}>Guías</Label>
    </>
  );
}

function CylinderPart({ active, seen }: Props) {
  const step = seen["ver-cilindro"]?.includes("escalón arriba");
  const levels: [CheckId, number][] = [["cil-arriba", 62], ["cil-medio", 116], ["cil-abajo", 172]];
  return (
    <>
      {[44, 66, 88, 110, 132, 154].map((y) => (
        <path key={y} d={`M42 ${y}H86M234 ${y}H278`} stroke={DARK} strokeWidth={9} />
      ))}
      <rect x={70} y={28} width={24} height={176} fill={METAL} stroke={LINE} strokeWidth={2} />
      <rect x={226} y={28} width={24} height={176} fill={METAL} stroke={LINE} strokeWidth={2} />
      <rect x={94} y={28} width={132} height={176} fill="#f1f5f9" stroke={LINE} strokeWidth={2} />
      {step && <path d="M94 46H89V92L94 100M226 46H231V92L226 100M94 46H226" stroke="#b91c1c" strokeWidth={3} fill="none" />}
      {levels.map(([id, y]) =>
        active === id ? <Dim key={id} x1={95} y1={y} x2={225} y2={y} /> : <path key={id} d={`M96 ${y}H224`} stroke={DARK} strokeWidth={1.5} strokeDasharray="5 5" />,
      )}
      <Label x={160} y={228}>Cilindro, en corte</Label>
    </>
  );
}

function PistonPart({ active }: Props) {
  return (
    <>
      <path d="M90 34H230V200H206Q160 178 114 200H90Z" fill="#f1f5f9" stroke={LINE} strokeWidth={2.5} />
      {[52, 72, 92].map((y, i) => (
        <rect key={y} x={90} y={y} width={140} height={i === 2 ? 11 : 8} fill="#475569" />
      ))}
      <circle cx={160} cy={136} r={18} fill={METAL} stroke={LINE} strokeWidth={2} />
      {active === "falda" && <Dim x1={88} y1={186} x2={232} y2={186} />}
      {active === "ranura" && <Dim x1={244} y1={50} x2={244} y2={62} />}
      <Label x={160} y={226}>Pistón</Label>
    </>
  );
}

function Rings({ active, seen }: Props) {
  const broken = seen["ver-segmentos"]?.includes("partido");
  const ring = (cx: number, cy: number, r: number, width: number, name: string, cut?: boolean) => (
    <g>
      {/* La abertura queda arriba. */}
      <path d={`M${cx + 6} ${cy - r}A${r} ${r} 0 1 1 ${cx - 6} ${cy - r}`} fill="none" stroke={LINE} strokeWidth={width} />
      <path d={`M${cx + 7} ${cy - r}A${r} ${r} 0 1 1 ${cx - 7} ${cy - r}`} fill="none" stroke={DARK} strokeWidth={width - 3.5} />
      {cut && <path d={`M${cx + r - 9} ${cy + 12}l18 8`} stroke="#f8fafc" strokeWidth={9} />}
      {cut && <path d={`M${cx + r - 12} ${cy + 5}l22 6M${cx + r - 14} ${cy + 20}l22 6`} stroke="#b91c1c" strokeWidth={3} strokeLinecap="round" />}
      <Label x={cx} y={cy + 5}>{name}</Label>
    </g>
  );
  return (
    <>
      {ring(82, 80, 50, 9, "Superior", broken)}
      {ring(222, 80, 50, 9, "Secundario")}
      {ring(152, 174, 46, 12, "Aceite")}
      {active === "abertura" && (
        <>
          <Dim x1={74} y1={18} x2={90} y2={18} />
          <Dim x1={214} y1={18} x2={230} y2={18} />
        </>
      )}
      {active === "abertura-aceite" && <Dim x1={144} y1={114} x2={160} y2={114} />}
    </>
  );
}

const DRAWINGS: Record<Piece, (p: Props) => ReactNode> = {
  levas: Camshaft,
  tensor: Tensioner,
  culata: Head,
  junta: Gasket,
  "valvula-adm": (p) => <ValvePart {...p} own="adm" />,
  "valvula-esc": (p) => <ValvePart {...p} own="esc" />,
  guias: Guides,
  cilindro: CylinderPart,
  piston: PistonPart,
  segmentos: Rings,
};

export function PieceDrawing({ piece, name, active, seen }: Props & { piece: Piece; name: string }) {
  return (
    <svg viewBox="0 0 320 240" role="img" aria-label={name} className="mx-auto block h-auto w-full max-w-md rounded-lg bg-slate-50">
      {DRAWINGS[piece]({ active, seen })}
    </svg>
  );
}
