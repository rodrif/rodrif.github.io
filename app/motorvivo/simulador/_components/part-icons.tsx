import type { PartId } from "../circuit.ts";

export type IconState = {
  relay: boolean;
  lamp: boolean;
  motor: "quieto" | "lento" | "gira";
  key: boolean;
  start: boolean;
  clutch: boolean;
  blown: boolean;
  glow?: "apagada" | "débil" | "encendida";
  flash?: boolean;
  turn?: "izquierda" | "centro" | "derecha";
  pressed?: boolean;
  horn?: "callada" | "suena apenas" | "suena";
  headlight?: "alta" | "baja";
  spark?: boolean;
  fi?: { mil: boolean; pump: boolean; injecting: boolean; jumper: boolean; tilted: boolean };
};

const GLOW_OPACITY = { apagada: 0.12, débil: 0.5, encendida: 1 } as const;

const INK = "#0f172a";
const LINE = "#334155";

/* Dibujo en 40 x 36 unidades, con el origen arriba a la izquierda. */
export function PartIcon({ part, state }: { part: PartId; state: IconState }) {
  switch (part) {
    case "bateria":
    case "fiBateria":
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
    case "fusible5":
    case "auCaja":
    case "auFusible70":
    case "fiFusible15":
    case "fiFusible10":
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
    case "fiLlave":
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
    case "stop": {
      const g = state.glow ?? "apagada";
      return (
        <g aria-hidden>
          <rect x={2} y={4} width={36} height={28} rx={6} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <circle cx={20} cy={18} r={12} fill="#dc2626" opacity={GLOW_OPACITY[g]} stroke="#7f1d1d" strokeWidth={1.2} />
        </g>
      );
    }
    case "giroDI":
    case "giroDD":
    case "giroTI":
    case "giroTD": {
      const g = state.glow ?? "apagada";
      return (
        <g aria-hidden>
          <circle cx={20} cy={18} r={13} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <circle cx={20} cy={18} r={10} fill="#f59e0b" opacity={GLOW_OPACITY[g]} stroke="#92400e" strokeWidth={1.2} />
        </g>
      );
    }
    case "testigoGiro": {
      const g = state.glow ?? "apagada";
      return (
        <g aria-hidden>
          <circle cx={20} cy={18} r={11} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <circle cx={20} cy={18} r={7} fill="#22c55e" opacity={GLOW_OPACITY[g]} stroke="#14532d" strokeWidth={1} />
        </g>
      );
    }
    case "frenoDel":
    case "frenoTras": {
      const tip = state.pressed ? { x: 34, y: 26 } : { x: 34, y: 14 };
      return (
        <g aria-hidden>
          <rect x={4} y={18} width={14} height={14} rx={2} fill="#e2e8f0" stroke={LINE} />
          <circle cx={10} cy={25} r={3} fill={INK} />
          <line x1={10} y1={25} x2={tip.x} y2={tip.y} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    }
    case "destellador": {
      const arm = state.flash ? 9 : 17;
      return (
        <g aria-hidden>
          <rect x={6} y={4} width={28} height={28} rx={3} fill="#fde68a" stroke={LINE} strokeWidth={1.5} />
          <path d="M11 9 L15 12 L11 15 L15 18 L11 21 L15 24 L11 27" fill="none" stroke={LINE} strokeWidth={1.2} />
          <line x1={22} y1={arm} x2={30} y2={state.flash ? 9 : 17} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    }
    case "conmutador": {
      const angle = state.turn === "izquierda" ? -40 : state.turn === "derecha" ? 40 : 0;
      const rad = (angle * Math.PI) / 180;
      return (
        <g aria-hidden>
          <circle cx={20} cy={20} r={15} fill="#e2e8f0" stroke={LINE} strokeWidth={1.8} />
          <line x1={20} y1={20} x2={20 + 11 * Math.sin(rad)} y2={20 - 11 * Math.cos(rad)} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={20} cy={20} r={2.5} fill={INK} />
        </g>
      );
    }
    case "botonBocina":
      return (
        <g aria-hidden>
          <circle cx={20} cy={22} r={14} fill="#e2e8f0" stroke={LINE} strokeWidth={1.8} />
          <circle cx={20} cy={state.pressed ? 19 : 15} r={9} fill={state.pressed ? "#7c2d12" : "#f97316"} stroke="#7c2d12" strokeWidth={1.5} />
        </g>
      );
    case "bocina": {
      const arcs = state.horn === "suena" ? 2 : state.horn === "suena apenas" ? 1 : 0;
      return (
        <g aria-hidden>
          <path d="M6 12 L16 12 L28 4 L28 32 L16 24 L6 24 Z" fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
          {arcs >= 1 && <path d="M32 12 Q35 18 32 24" fill="none" stroke="#0f172a" strokeWidth={2} strokeLinecap="round" />}
          {arcs >= 2 && <path d="M35 9 Q39 18 35 27" fill="none" stroke="#0f172a" strokeWidth={2} strokeLinecap="round" />}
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
    case "alternador":
      return (
        <g aria-hidden>
          <circle cx={20} cy={20} r={16} fill="#e2e8f0" stroke={LINE} strokeWidth={1.8} />
          <circle cx={20} cy={20} r={6} fill="#475569" />
          <g transform={state.glow === "encendida" ? "rotate(45 20 20)" : undefined}>
            <line x1={20} y1={8} x2={20} y2={32} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={8} y1={20} x2={32} y2={20} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        </g>
      );
    case "fiRegulador":
    case "regulador":
      return (
        <g aria-hidden>
          <rect x={5} y={8} width={30} height={24} rx={3} fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} />
          {[10, 15, 20, 25, 30].map((x) => (
            <line key={x} x1={x} y1={11} x2={x} y2={29} stroke={LINE} strokeWidth={1.2} />
          ))}
        </g>
      );
    case "conmutadorFaro":
      return (
        <g aria-hidden>
          <rect x={4} y={6} width={32} height={26} rx={5} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <line x1={13} y1={19} x2={13} y2={state.headlight === "alta" ? 11 : 27} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <text x={25} y={22} textAnchor="middle" fontSize={8} fontWeight={700} fill={INK}>
            {state.headlight === "alta" ? "HI" : "LO"}
          </text>
        </g>
      );
    case "faro": {
      const g = state.glow ?? "apagada";
      return (
        <g aria-hidden>
          <circle cx={20} cy={20} r={15} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <circle cx={20} cy={20} r={11} fill="#fef3c7" opacity={GLOW_OPACITY[g]} stroke="#92400e" strokeWidth={1} />
          <line x1={14} y1={17} x2={26} y2={17} stroke={INK} strokeWidth={1.4} />
          <line x1={14} y1={23} x2={26} y2={23} stroke={INK} strokeWidth={1.4} />
        </g>
      );
    }
    case "luzTablero": {
      const g = state.glow ?? "apagada";
      return (
        <g aria-hidden>
          <rect x={10} y={12} width={20} height={14} rx={3} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <rect x={14} y={16} width={12} height={6} rx={1} fill="#bfdbfe" opacity={GLOW_OPACITY[g]} />
        </g>
      );
    }
    case "testigoAlta": {
      const g = state.glow ?? "apagada";
      return (
        <g aria-hidden>
          <circle cx={20} cy={20} r={11} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <circle cx={20} cy={20} r={7} fill="#3b82f6" opacity={GLOW_OPACITY[g]} stroke="#1e3a8a" strokeWidth={1} />
        </g>
      );
    }
    case "icm":
      return (
        <g aria-hidden>
          <rect x={4} y={6} width={32} height={28} rx={3} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <rect x={12} y={12} width={16} height={10} rx={1} fill="#334155" />
          <circle cx={30} cy={27} r={4} fill="#f59e0b" stroke="#92400e" strokeWidth={1} />
        </g>
      );
    case "captador": {
      const turning = state.motor !== "quieto";
      return (
        <g aria-hidden>
          <circle cx={20} cy={20} r={13} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <circle cx={20} cy={20} r={7} fill="none" stroke={turning ? "#2563eb" : INK} strokeWidth={2.5} />
          <rect x={28} y={5} width={6} height={9} rx={1} fill="#475569" />
        </g>
      );
    }
    case "auBob1":
    case "auBob2":
    case "auBob3":
    case "auBob4":
    case "fiBobina":
    case "bobinaEnc":
      return (
        <g aria-hidden>
          <rect x={5} y={7} width={24} height={26} rx={3} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <line x1={9} y1={14} x2={25} y2={14} stroke={INK} strokeWidth={2} />
          <line x1={9} y1={20} x2={25} y2={20} stroke={INK} strokeWidth={2} />
          <line x1={9} y1={26} x2={25} y2={26} stroke={INK} strokeWidth={2} />
          <circle cx={33} cy={20} r={3} fill={INK} />
        </g>
      );
    case "bujia":
      return (
        <g aria-hidden>
          <rect x={16} y={0} width={8} height={11} rx={2} fill="#f8fafc" stroke={LINE} strokeWidth={1.2} />
          <rect x={11} y={11} width={18} height={7} rx={1} fill="#94a3b8" stroke={LINE} strokeWidth={1.2} />
          <rect x={14} y={18} width={12} height={12} fill="#cbd5e1" stroke={LINE} strokeWidth={1.2} />
          {[21, 24, 27].map((y) => (
            <line key={y} x1={14} y1={y} x2={26} y2={y} stroke={LINE} strokeWidth={1} />
          ))}
          <line x1={20} y1={30} x2={20} y2={33} stroke={INK} strokeWidth={2.2} />
          <path d="M26 30V39H19" fill="none" stroke={INK} strokeWidth={2} />
          {state.spark && (
            <>
              <circle cx={20} cy={36} r={7} fill="#fde047" opacity={0.55} />
              <polyline points="20,33 18,35 22,36 20,39" fill="none" stroke="#1d4ed8" strokeWidth={1.8} strokeLinejoin="round" />
            </>
          )}
        </g>
      );
    case "fiCentral":
    case "auCentral":
    case "auAbs":
    case "auEps":
      return (
        <g aria-hidden>
          <rect x={4} y={6} width={32} height={18} rx={2} fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} />
          {[10, 14, 18, 22, 26, 30].map((x) => (
            <line key={x} x1={x} y1={8} x2={x} y2={22} stroke={LINE} strokeWidth={1} />
          ))}
          <rect x={8} y={24} width={24} height={7} rx={1} fill={INK} />
        </g>
      );
    case "fiUnidad":
    case "auMap":
      return (
        <g aria-hidden>
          <rect x={6} y={8} width={28} height={20} rx={3} fill="#9ca3af" stroke={LINE} strokeWidth={1.5} />
          {[12, 20, 28].map((x) => (
            <circle key={x} cx={x} cy={30} r={2.5} fill="#e5e7eb" stroke={INK} strokeWidth={1} />
          ))}
        </g>
      );
    case "auEct":
    case "auAf":
    case "fiTemperatura":
    case "fiOxigeno":
      return (
        <g aria-hidden>
          <polygon points="12,4 28,4 33,10 28,16 12,16 7,10" fill={part === "fiOxigeno" ? "#cbd5e1" : "#b89b5e"} stroke={LINE} strokeWidth={1.2} />
          <rect x={17} y={16} width={6} height={12} fill="#94a3b8" stroke={LINE} />
          {[19, 22, 25].map((y) => (
            <line key={y} x1={17} y1={y} x2={23} y2={y} stroke={LINE} strokeWidth={1} />
          ))}
          {part === "fiOxigeno" ? (
            <>
              <rect x={18} y={28} width={4} height={4} fill="#64748b" stroke={LINE} />
              {[19, 21].map((x) => (
                <circle key={x} cx={x} cy={33} r={0.7} fill="#e2e8f0" />
              ))}
            </>
          ) : (
            <path d="M20 28 L20 34" stroke={INK} strokeWidth={2} />
          )}
        </g>
      );
    case "fiInclinacion":
      return (
        <g aria-hidden>
          <rect x={8} y={6} width={24} height={20} rx={3} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          <g transform={state.fi?.tilted ? "rotate(40 20 10)" : undefined}>
            <line x1={20} y1={10} x2={20} y2={24} stroke={INK} strokeWidth={2} />
            <circle cx={20} cy={24} r={2.5} fill={INK} />
          </g>
        </g>
      );
    case "auSensorDI":
    case "auSensorDD":
    case "auSensorTI":
    case "auSensorTD":
    case "fiCaptador":
      return (
        <g aria-hidden>
          <circle cx={16} cy={18} r={11} fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1={27} y1={18} x2={30} y2={18} transform={`rotate(${i * 36} 16 18)`} stroke={INK} strokeWidth={2.2} />
          ))}
          <rect x={28} y={6} width={8} height={10} rx={1} fill="#475569" />
        </g>
      );
    case "auIny1":
    case "auIny2":
    case "auIny3":
    case "auIny4":
    case "fiInyector":
      return (
        <g aria-hidden>
          <rect x={16} y={4} width={8} height={18} rx={2} fill="#334155" stroke={LINE} strokeWidth={1.2} />
          <rect x={18} y={22} width={4} height={6} fill="#94a3b8" stroke={LINE} />
          {state.fi?.injecting &&
            [
              [16, 32, 12, 34],
              [20, 32, 20, 35],
              [24, 32, 28, 34],
            ].map(([x1, y1, x2, y2]) => <line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2563eb" strokeWidth={1.6} strokeLinecap="round" />)}
        </g>
      );
    case "fiBomba":
      return (
        <g aria-hidden>
          <rect x={10} y={4} width={16} height={24} rx={3} fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} />
          <rect x={12} y={18} width={12} height={8} fill={state.fi?.pump ? "#22c55e" : "#e2e8f0"} />
          <rect x={26} y={20} width={8} height={5} fill="#94a3b8" stroke={LINE} />
          <path d="M30 26 Q31 30 30 31 Q29 30 30 26 Z" fill="#2563eb" />
        </g>
      );
    case "fiMil":
      return (
        <g aria-hidden>
          {state.fi?.mil && <circle cx={20} cy={18} r={18} fill="#fde047" opacity={0.35} />}
          <path d="M8 22 L8 14 L14 14 L16 10 L26 10 L28 14 L32 14 L32 22 L26 26 L14 26 Z" fill={state.fi?.mil ? "#f59e0b" : "#cbd5e1"} stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
        </g>
      );
    case "fiRalenti":
      return (
        <g aria-hidden>
          <rect x={5} y={10} width={18} height={18} rx={3} fill="#475569" stroke={LINE} strokeWidth={1.5} />
          <path d="M9 14H19M9 19H19M9 24H19" stroke="#f59e0b" strokeWidth={2} />
          <path d="M23 15H29L36 19L29 23H23Z" fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
        </g>
      );
    case "fiManguera":
      return (
        <g aria-hidden>
          <path d="M6 8V20Q6 29 16 29H34" fill="none" stroke={LINE} strokeWidth={7} strokeLinecap="round" />
          <path d="M6 8V20Q6 29 16 29H34" fill="none" stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case "auPedal":
      return (
        <g aria-hidden>
          <path d="M8 4L20 22" stroke={LINE} strokeWidth={4} strokeLinecap="round" />
          <rect x={14} y={14} width={12} height={20} rx={3} transform="rotate(-24 20 24)" fill="#475569" stroke={INK} strokeWidth={1.5} />
          <path d="M4 34H36" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case "auCuerpo":
      return (
        <g aria-hidden>
          <circle cx={18} cy={18} r={14} fill="#e2e8f0" stroke={LINE} strokeWidth={3} />
          <path d="M8 26L28 10" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={18} cy={18} r={2.5} fill={INK} />
          <rect x={31} y={10} width={8} height={16} rx={2} fill="#475569" />
        </g>
      );
    case "auMaf":
      return (
        <g aria-hidden>
          <path d="M3 10H37V28H3Z" fill="#dbeafe" stroke={LINE} strokeWidth={2} />
          <rect x={15} y={3} width={10} height={16} rx={2} fill="#475569" />
          <path d="M6 24H14M26 24H34" stroke="#2563eb" strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    case "auPar":
      return (
        <g aria-hidden>
          <path d="M2 27H38" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
          <path d="M9 24V30M15 24V30M21 24V30M27 24V30" stroke="#e2e8f0" strokeWidth={1.5} />
          <path d="M22 24V6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <circle cx={22} cy={16} r={5} fill="#f59e0b" stroke={INK} strokeWidth={1.5} />
        </g>
      );
    case "auMotorEps":
      return (
        <g aria-hidden>
          <rect x={5} y={8} width={24} height={20} rx={5} fill="#cbd5e1" stroke={LINE} strokeWidth={2} />
          <path d="M11 13V23M17 13V23M23 13V23" stroke="#64748b" strokeWidth={2} />
          <path d="M29 18H38" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "auMazaDI":
    case "auMazaDD":
    case "auMazaTI":
    case "auMazaTD":
      return (
        <g aria-hidden>
          <circle cx={20} cy={18} r={15} fill="#e2e8f0" stroke={LINE} strokeWidth={2} />
          <circle cx={20} cy={18} r={12} fill="none" stroke="#2563eb" strokeWidth={3.5} strokeDasharray="4 4" />
          <circle cx={20} cy={18} r={5} fill="#64748b" stroke={INK} strokeWidth={1.5} />
        </g>
      );
    case "fiConector":
      return (
        <g aria-hidden>
          <rect x={6} y={10} width={28} height={14} rx={3} fill="#b91c1c" stroke="#7f1d1d" strokeWidth={1.2} />
          {[11, 17, 23, 29].map((x) => (
            <rect key={x} x={x - 1.5} y={14} width={3} height={6} fill="#e5e7eb" />
          ))}
          {state.fi?.jumper && <path d="M11 14 V6 H29 V14" fill="none" stroke={INK} strokeWidth={2} />}
        </g>
      );
    default:
      return null;
  }
}
