import type { PartId } from "../circuit.ts";

export type IconState = {
  relay: boolean;
  lamp: boolean;
  motor: "quieto" | "lento" | "gira";
  key: boolean;
  start: boolean;
  clutch: boolean;
  blown: boolean;
};

const INK = "#0f172a";
const LINE = "#334155";

/* Dibujo en 40 x 36 unidades, con el origen arriba a la izquierda. */
export function PartIcon({ part, state }: { part: PartId; state: IconState }) {
  switch (part) {
    case "bateria":
      return (
        <g aria-hidden>
          <rect x={4} y={10} width={32} height={22} rx={3} fill="#d1d5db" stroke={INK} strokeWidth={1.5} />
          <rect x={9} y={5} width={8} height={5} fill={INK} />
          <rect x={23} y={5} width={8} height={5} fill={INK} />
          <path d="M9 21 H17 M13 17 V25" stroke="#b91c1c" strokeWidth={2.5} />
          <path d="M24 21 H32" stroke={INK} strokeWidth={2.5} />
        </g>
      );
    case "rele":
      return (
        <g aria-hidden>
          <rect x={2} y={6} width={14} height={24} rx={3} fill="#fde68a" stroke={LINE} strokeWidth={1.5} />
          <path d="M5 11 L9 14 L5 17 L9 20 L5 23 L9 26" fill="none" stroke={LINE} strokeWidth={1.4} />
          <circle cx={29} cy={27} r={2.5} fill={INK} />
          <line x1={20} y1={18} x2={state.relay ? 29 : 37} y2={state.relay ? 27 : 12} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case "fusible15":
    case "fusible10":
      return (
        <g aria-hidden>
          <rect x={14} y={0} width={12} height={5} fill="#94a3b8" stroke={LINE} />
          <rect x={14} y={31} width={12} height={5} fill="#94a3b8" stroke={LINE} />
          <rect x={11} y={5} width={18} height={26} rx={3} fill="#fef3c7" stroke="#92400e" strokeWidth={1.5} />
          {state.blown ? (
            <path d="M14 18 H17 M23 18 H26" stroke="#b91c1c" strokeWidth={2.2} strokeLinecap="round" />
          ) : (
            <path d="M14 18 H26" stroke="#b45309" strokeWidth={2.2} strokeLinecap="round" />
          )}
        </g>
      );
    case "llave": {
      const angle = state.key ? 90 : -90;
      const rad = (angle * Math.PI) / 180;
      return (
        <g aria-hidden>
          <circle cx={20} cy={18} r={14} fill="#f8fafc" stroke={LINE} strokeWidth={1.8} />
          <line x1={20} y1={18} x2={20 + 9 * Math.cos(rad)} y2={18 + 9 * Math.sin(rad)} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={20} cy={18} r={2.5} fill={INK} />
        </g>
      );
    }
    case "boton":
      return (
        <g aria-hidden>
          <circle cx={20} cy={22} r={14} fill="#e2e8f0" stroke={LINE} strokeWidth={1.8} />
          <circle cx={20} cy={state.start ? 19 : 15} r={9} fill={state.start ? "#b91c1c" : "#ef4444"} stroke="#7f1d1d" strokeWidth={1.5} />
        </g>
      );
    case "testigo":
      return (
        <g aria-hidden>
          {state.lamp && <circle cx={20} cy={16} r={18} fill="#fde047" opacity={0.35} />}
          <circle cx={20} cy={16} r={12} fill={state.lamp ? "#fde047" : "#e2e8f0"} stroke={LINE} strokeWidth={1.8} />
          <path d="M14 20 L17 12 L20 20 L23 12 L26 20" fill="none" stroke={LINE} strokeWidth={1.2} />
          <rect x={14} y={28} width={12} height={6} fill="#94a3b8" stroke={LINE} />
        </g>
      );
    case "motor": {
      const spin = state.motor === "gira" ? "mv-gira" : state.motor === "lento" ? "mv-lento" : "";
      return (
        <g aria-hidden>
          <style>{`@keyframes mvSpin { to { transform: rotate(360deg); } } .mv-gira { animation: mvSpin 0.5s linear infinite; } .mv-lento { animation: mvSpin 1.6s linear infinite; } @media (prefers-reduced-motion: reduce) { .mv-gira, .mv-lento { animation: none; } }`}</style>
          <circle cx={20} cy={18} r={15} fill="#e2e8f0" stroke={LINE} strokeWidth={2} />
          <g className={spin} style={{ transformOrigin: "20px 18px" }}>
            <line x1={20} y1={18} x2={20} y2={6} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <circle cx={20} cy={18} r={3} fill={INK} />
          </g>
        </g>
      );
    }
    case "diodo":
      return (
        <g aria-hidden>
          <path d="M10 5 L30 5 L20 25 Z" fill="#fef08a" stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
          <line x1={10} y1={28} x2={30} y2={28} stroke={INK} strokeWidth={3} />
        </g>
      );
    case "embrague": {
      const tip = state.clutch ? { x: 34, y: 6 } : { x: 26, y: 14 };
      return (
        <g aria-hidden>
          <rect x={24} y={20} width={14} height={9} rx={2} fill="#e2e8f0" stroke={LINE} />
          <circle cx={10} cy={18} r={4} fill={INK} />
          <line x1={10} y1={18} x2={tip.x} y2={tip.y} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    }
    case "neutro":
      return (
        <g aria-hidden>
          <circle cx={20} cy={18} r={15} fill="#ecfccb" stroke="#3f6212" strokeWidth={1.8} />
          <text x={20} y={24} textAnchor="middle" fontSize={18} fontWeight={700} fill={INK}>
            N
          </text>
        </g>
      );
    default:
      return null;
  }
}
