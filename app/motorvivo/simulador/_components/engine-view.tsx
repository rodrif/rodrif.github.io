"use client";

import { useEffect, useState } from "react";
import { engineBoxes } from "../board-layout.ts";
import { parts, type PartId } from "../circuit.ts";
import type { LeakPath, Marks } from "../mech.ts";
import type { OpenStep } from "../teardown.ts";

const LINE = "#334155";
const CRANK = { x: 300, y: 454, r: 36, rod: 110 };
const LIFT = 14;
/* Ciclo de 720°: 0 es el pistón arriba en compresión. Quieto se deja en admisión, con una válvula abierta. */
const PARKED = 430;
const DEG_PER_SECOND = 420;
const CAM = "M288 92A12 12 0 0 0 312 92L305 75A6 6 0 0 0 295 75Z";

const lift = (angle: number, from: number, to: number) => (angle > from && angle < to ? Math.sin(((angle - from) / (to - from)) * Math.PI) * LIFT : 0);

function useCrank(turning: boolean, tdc: boolean, reduced: boolean) {
  const [angle, setAngle] = useState(PARKED);
  useEffect(() => {
    if (!turning || reduced) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = ((now - last) / 1000) * DEG_PER_SECOND;
      last = now;
      setAngle((a) => (a + delta) % 720);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [turning, reduced]);
  if (turning && !reduced) return angle;
  return tdc ? 0 : PARKED;
}

type Zone = { part: PartId; first: boolean; x: number; y: number; w: number; h: number };
const ZONES = (Object.entries(engineBoxes) as [PartId, { x: number; y: number; w: number; h: number }][]).flatMap(([part, b]): Zone[] =>
  /* Hay un retén y una guía por válvula: la segunda zona es la de escape. */
  part === "retenes" || part === "guias" ? [{ part, ...b, first: true }, { part, ...b, x: b.x + 140, first: false }] : [{ part, ...b, first: true }],
);

/* Con qué paso sale del motor cada parte. */
const LEAVES: Partial<Record<PartId, OpenStep>> = {
  reglajeAdm: "levas",
  reglajeEsc: "levas",
  levas: "levas",
  distribucion: "levas",
  retenes: "culata",
  guias: "culata",
  valvulaAdm: "culata",
  valvulaEsc: "culata",
  camara: "culata",
  culata: "culata",
  juntaCulata: "culata",
  cilindro: "cilindro",
  piston: "piston",
  segmentos: "piston",
};

const PUFFS: Record<Exclude<LeakPath, "ninguna">, [number, number, number, number][]> = {
  carburador: [[58, 214, -1, 0]],
  escape: [[530, 214, 1, 0]],
  respiradero: [[112, 446, -1, 0]],
  junta: [[160, 272, -1, 0], [440, 272, 1, 0]],
};

function Valve({ x, open, exhaust, rocker }: { x: number; open: number; exhaust?: boolean; rocker: boolean }) {
  const side = exhaust ? 1 : -1;
  return (
    <g>
      <rect x={x - 8} y={142} width={16} height={40} fill="#b45309" stroke={LINE} />
      <g transform={`translate(0 ${open})`}>
        <path d={`M${x - 3.5} 96V226Q${x - 5} 240 ${x - 26} 248H${x + 26}Q${x + 5} 240 ${x + 3.5} 226V96Z`} fill={exhaust ? "#a8a29e" : "#cbd5e1"} stroke={LINE} strokeWidth={1.5} />
        <rect x={x - 15} y={101} width={30} height={5} rx={2} fill="#64748b" stroke={LINE} />
      </g>
      {/* Resorte entre el platillo y la culata. */}
      <path
        d={Array.from({ length: 5 }, (_, i) => {
          const top = 106 + open;
          const step = (142 - top) / 4;
          return `${i ? "L" : "M"}${x + (i % 2 ? 13 : -13)} ${top + i * step}`;
        }).join("")}
        fill="none"
        stroke="#475569"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <rect x={x - 9} y={131} width={18} height={11} rx={3} fill="#1e293b" />
      {/* Balancín con su tornillo de ajuste. */}
      {rocker && (
        <g transform={`rotate(${side * open * 1.1} ${x - side * 34} 72)`}>
          <path d={`M${x - side * 58} 80L${x - side * 34} 66L${x + side * 8} 72V82L${x - side * 34} 80Z`} fill="#94a3b8" stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
          <rect x={x - 4} y={58} width={8} height={34} fill="#e2e8f0" stroke={LINE} />
          <rect x={x - 8} y={64} width={16} height={7} fill="#64748b" stroke={LINE} />
          <circle cx={x - side * 34} cy={73} r={5} fill="#f8fafc" stroke={LINE} strokeWidth={1.5} />
        </g>
      )}
    </g>
  );
}

export function EngineView({
  turning,
  tdc,
  reduced,
  selected,
  leak,
  marks,
  spark,
  open = [],
  onSelect,
}: {
  turning: boolean;
  tdc: boolean;
  reduced: boolean;
  selected: PartId | null;
  /* Lo que ya se midió. Sin la prueba, el dibujo no delata nada. */
  leak: LeakPath | null;
  marks: Marks | null;
  spark: boolean;
  /* Pasos ya desarmados: esas piezas no se dibujan. */
  open?: OpenStep[];
  onSelect: (part: PartId) => void;
}) {
  const angle = useCrank(turning, tdc, reduced);
  const rad = (angle * Math.PI) / 180;
  const pin = { x: CRANK.x + CRANK.r * Math.sin(rad), y: CRANK.y - CRANK.r * Math.cos(rad) };
  const wrist = pin.y - Math.sqrt(CRANK.rod ** 2 - (pin.x - CRANK.x) ** 2);
  const top = wrist - 40;
  const cam = angle / 2 + (marks === "corridas" ? 24 : 0);
  const slack = marks === "cadena floja" || open.includes("levas") ? 22 : 0;
  const on = (step: OpenStep) => !open.includes(step);
  const firing = spark && turning && angle < 60;

  return (
    <svg viewBox="0 0 690 580" role="group" aria-label="Corte del motor" className="mx-auto block h-auto max-h-[640px] w-full select-none">
      <rect width={690} height={580} rx={16} fill="#f8fafc" />

      {on("culata") && (
        <>
          {/* Conductos: carburador a la izquierda, escape a la derecha. */}
          <path d="M74 196H176Q214 196 208 244H254Q258 176 176 164H74Z" transform="translate(0 20)" fill="#dbeafe" stroke={LINE} strokeWidth={1.5} />
          <path d="M526 196H424Q386 196 392 244H346Q342 176 424 164H526Z" transform="translate(0 20)" fill="#fde2d5" stroke={LINE} strokeWidth={1.5} />
          <rect x={74} y={174} width={34} height={52} rx={4} fill="#93c5fd" stroke={LINE} strokeWidth={1.5} />
          <text x={91} y={166} textAnchor="middle" fontSize={14} fontWeight={600} fill="#0f172a">
            Carburador
          </text>
          <text x={500} y={176} textAnchor="middle" fontSize={14} fontWeight={600} fill="#0f172a">
            Escape
          </text>

          {/* Culata. */}
          <path d="M160 122H440V180H424Q352 180 346 250Q300 212 254 250Q248 180 176 180H160Z" fill="#e2e8f0" stroke={LINE} strokeWidth={2} />
          <path d="M160 216H176Q206 216 206 262H160Z M440 216H424Q394 216 394 262H440Z" fill="#e2e8f0" stroke={LINE} strokeWidth={2} />
          {on("tapa") && <path d="M172 122V58Q172 40 192 40H408Q428 40 428 58V122" fill="none" stroke={LINE} strokeWidth={3} />}

          <path d={`M206 ${Math.min(262, top)}Q206 250 254 250Q300 212 346 250Q394 250 394 ${Math.min(262, top)}V${top}H206Z`} fill={firing ? "#fdba74" : "#fef9c3"} />
        </>
      )}

      {on("cilindro") && (
        <>
          {/* Cilindro con aletas. */}
          {[290, 312, 334, 356, 378].map((y) => (
            <path key={y} d={`M150 ${y}H206M394 ${y}H450`} stroke="#94a3b8" strokeWidth={8} />
          ))}
          <rect x={184} y={282} width={22} height={126} fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} />
          <rect x={394} y={282} width={22} height={126} fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} />
        </>
      )}

      {/* Cárter, cigüeñal y respiradero. */}
      <path d="M184 408H206V418H394V408H416Q424 556 300 556Q176 556 184 408Z" fill="#e2e8f0" stroke={LINE} strokeWidth={2} />
      <path d="M190 440H124V454H192" fill="#e2e8f0" stroke={LINE} strokeWidth={1.5} />
      <text x={86} y={478} textAnchor="middle" fontSize={14} fontWeight={600} fill="#0f172a">
        Respiradero
      </text>
      <g transform={`rotate(${angle} ${CRANK.x} ${CRANK.y})`}>
        <path d={`M${CRANK.x - 16} ${CRANK.y - 36}L${CRANK.x - 44} ${CRANK.y + 14}A48 48 0 0 0 ${CRANK.x + 44} ${CRANK.y + 14}L${CRANK.x + 16} ${CRANK.y - 36}Z`} fill="#94a3b8" stroke={LINE} strokeWidth={2} />
      </g>
      <line x1={pin.x} y1={pin.y} x2={CRANK.x} y2={wrist} stroke={LINE} strokeWidth={18} strokeLinecap="round" />
      <line x1={pin.x} y1={pin.y} x2={CRANK.x} y2={wrist} stroke="#cbd5e1" strokeWidth={13} strokeLinecap="round" />
      <circle cx={pin.x} cy={pin.y} r={11} fill="#f8fafc" stroke={LINE} strokeWidth={2} />
      <circle cx={CRANK.x} cy={CRANK.y} r={9} fill="#475569" />

      {on("piston") && (
        <>
          {/* Pistón con tres segmentos. */}
          <path d={`M208 ${top}H392V${top + 72}H350Q300 ${top + 54} 250 ${top + 72}H208Z`} fill="#f1f5f9" stroke={LINE} strokeWidth={2} />
          {[8, 17, 26].map((d) => (
            <line key={d} x1={206} y1={top + d} x2={394} y2={top + d} stroke="#0f172a" strokeWidth={3.5} />
          ))}
          <circle cx={CRANK.x} cy={wrist} r={8} fill="#cbd5e1" stroke={LINE} strokeWidth={2} />
        </>
      )}

      {on("culata") && (
        <>
          <path d="M160 262H206V282H160ZM394 262H440V282H394Z" fill="#e2e8f0" stroke={LINE} />
          <path d="M160 272H206M394 272H440" stroke="#b91c1c" strokeWidth={6} />
          <Valve x={230} open={on("levas") ? lift(angle, 350, 560) : 0} rocker={on("levas")} />
          <Valve x={370} open={on("levas") ? lift(angle, 160, 370) : 0} exhaust rocker={on("levas")} />
        </>
      )}
      {on("levas") && (
        <g transform={`rotate(${angle / 2} 300 92)`}>
          {/* Una leva por válvula; el giro de cada una coincide con su apertura. */}
          <path d={CAM} transform="rotate(88 300 92)" fill="#94a3b8" stroke={LINE} strokeWidth={1.5} />
          <path d={CAM} transform="rotate(-87 300 92)" fill="#64748b" stroke={LINE} strokeWidth={1.5} />
          <circle cx={300} cy={92} r={5} fill="#f8fafc" stroke={LINE} />
        </g>
      )}

      {on("culata") && (
        <>
          {/* Bujía, al centro de la cámara. */}
          <rect x={294} y={150} width={12} height={40} rx={2} fill="#f8fafc" stroke={LINE} strokeWidth={1.5} />
          <rect x={290} y={186} width={20} height={9} fill="#94a3b8" stroke={LINE} strokeWidth={1.5} />
          <rect x={294} y={195} width={12} height={32} fill="#cbd5e1" stroke={LINE} strokeWidth={1.5} />
          <path d="M300 227V233M306 227V240H299" fill="none" stroke="#0f172a" strokeWidth={2} />
          {firing && <circle cx={300} cy={237} r={9} fill="#facc15" opacity={0.8} />}
        </>
      )}

      {/* Mando de la distribución, visto de costado. */}
      <text x={608} y={36} textAnchor="middle" fontSize={14} fontWeight={600} fill="#0f172a">
        Distribución
      </text>
      <path d={`M568 100Q${568 - slack} 270 588 440`} fill="none" stroke="#475569" strokeWidth={6} strokeDasharray="7 3" />
      <path d={`M648 100Q${648 + slack} 270 628 440`} fill="none" stroke="#475569" strokeWidth={6} strokeDasharray="7 3" />
      <path d="M554 190Q576 270 562 350" fill="none" stroke="#1d4ed8" strokeWidth={7} strokeLinecap="round" />
      <rect x={530} y={258} width={34} height={20} rx={4} fill="#93c5fd" stroke={LINE} strokeWidth={1.5} />
      <circle cx={608} cy={440} r={20} fill="#cbd5e1" stroke={LINE} strokeWidth={5} strokeDasharray="6 4" />
      {on("levas") && <circle cx={608} cy={100} r={40} fill="#cbd5e1" stroke={LINE} strokeWidth={5} strokeDasharray="6 4" />}
      <path d="M654 94L666 88V112L654 106Z" fill="#dc2626" />
      {on("levas") && (
        <>
          <line x1={608} y1={100} x2={640} y2={100} stroke="#dc2626" strokeWidth={4} strokeLinecap="round" transform={`rotate(${cam} 608 100)`} />
          <circle cx={608} cy={100} r={6} fill={LINE} />
        </>
      )}

      {/* Fugas encontradas con aire comprimido. */}
      {leak &&
        open.length === 0 &&
        leak !== "ninguna" &&
        PUFFS[leak].map(([x, y, dx]) => (
          <g key={x} fill="none" stroke="#0284c7" strokeWidth={4} strokeLinecap="round">
            {[-12, 0, 12].map((o) => (
              <path key={o} d={`M${x} ${y + o}q${dx * 8} -7 ${dx * 16} 0t${dx * 16} 0`} className={reduced ? undefined : "animate-pulse"} />
            ))}
          </g>
        ))}

      {ZONES.filter((z) => !open.includes(LEAVES[z.part] ?? "tapa") || !LEAVES[z.part]).map((z) => (
        <rect
          key={`${z.part}-${z.first}`}
          x={z.x}
          y={z.y}
          width={z.w}
          height={z.h}
          rx={8}
          role={z.first ? "button" : undefined}
          tabIndex={z.first ? 0 : undefined}
          aria-label={z.first ? parts[z.part].name : undefined}
          aria-pressed={z.first ? selected === z.part : undefined}
          fill={selected === z.part ? "#2563eb" : "transparent"}
          fillOpacity={0.12}
          stroke={selected === z.part ? "#2563eb" : "transparent"}
          strokeWidth={3}
          className="cursor-pointer outline-none hover:stroke-blue-400 focus-visible:stroke-blue-700"
          onClick={() => onSelect(z.part)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            onSelect(z.part);
          }}
        >
          <title>{parts[z.part].name}</title>
        </rect>
      ))}
    </svg>
  );
}
