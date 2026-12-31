import { useRef } from "react";
import { GROUND, allConnectors, parts, allWires, type PartId, type System } from "../circuit.ts";
import { pointName, type BikeState, type observe } from "../bike.ts";

type Observed = ReturnType<typeof observe>;
/* Lo que el tablero necesita saber para dibujar, sea cual sea la moto. */
export type BoardBike = Pick<BikeState, "unplugged" | "headlight" | "key" | "start" | "clutch" | "flash" | "turn" | "brakeFront" | "brakeRear" | "horn"> & { blown: PartId[] };
export type BoardStatus = Omit<Observed, "starts" | "backfire" | "weak" | "noise" | "smoke" | "ping" | "fastBlink" | "glare" | "charge"> & { fi?: { mil: boolean; pump: boolean; injecting: boolean; jumper: boolean; tilted: boolean } };
import { boards, type BoardLayout } from "../board-layout.ts";
import { PartIcon } from "./part-icons.tsx";
import { focusViewBox, meterPort, type Positions, type Pt, wirePoints, wrap } from "./geometry.ts";

export type Selection = { kind: "part"; id: PartId } | { kind: "wire"; id: string } | null;
export type Color = "red" | "black";

export type BoardProps = {
  bike: BoardBike;
  status: BoardStatus;
  pos: Positions;
  probes: Record<Color, string | null>;
  tips: Record<Color, Pt | null>;
  selection: Selection;
  hover: string | null;
  onHover: (point: string | null) => void;
  onPin: (point: string) => void;
  onSelectPart: (id: PartId) => void;
  onSelectWire: (id: string) => void;
  onDragStart: (color: Color, x: number, y: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: () => void;
  focus?: PartId | null;
  system?: System;
};

const METER_LABEL_Y = (l: { height: number }) => l.height - 12;
const INK = "#0f172a";

function iconGlow(part: PartId, status: BoardStatus, headlight: "alta" | "baja") {
  if (part === "stop") return status.stop !== "apagada" ? status.stop : status.tail === "apagada" ? "apagada" : "débil";
  if (part === "faro") return headlight === "alta" ? status.high : status.lowBeam;
  if (part === "luzTablero") return status.dash;
  if (part === "testigoAlta") return status.highLamp;
  if (part === "testigoGiro") return status.turnLamp;
  if (part === "giroDI" || part === "giroDD" || part === "giroTI" || part === "giroTD") return status.turns[part];
  return undefined;
}

function pressedOf(part: PartId, bike: BoardBike) {
  if (part === "frenoDel") return bike.brakeFront;
  if (part === "frenoTras") return bike.brakeRear;
  if (part === "botonBocina") return bike.horn;
  return undefined;
}
const LINE = "#334155";
const CENTRALS: PartId[] = ["fiCentral", "auCentral", "auAbs", "auEps"];
const ICON_W = 40;
const ICON_H = 36;

/* Nombre arriba y dibujo debajo cuando el conector está abajo; al revés cuando está arriba. */
function boxArt(part: PartId, layout: BoardLayout) {
  const box = layout.boxes[part]!;
  const name = parts[part].name;
  if (part === "fusible15") {
    const lines = wrap(name, 9);
    const scale = 1.3;
    const blockH = (lines.length - 1) * 17 + 14;
    const top = box.y + (box.h - blockH) / 2 + 12;
    return {
      icon: { x: box.x + 10, y: box.y + 9, scale },
      labels: lines.map((text, i) => ({ text, x: box.x + 68, y: top + i * 17, anchor: "start" as const })),
    };
  }
  /* En las centrales del auto hay pines a todo lo ancho: el dibujo va al costado del nombre. */
  if (part === "auCentral" || part === "auAbs" || part === "auEps")
    return { icon: { x: box.x + box.w / 2 - 130, y: box.y + 8, scale: 1.05 }, labels: [{ text: name, x: box.x + box.w / 2 - 78, y: box.y + 32, anchor: "start" as const }] };
  const lines = wrap(name, box.w >= 150 ? 22 : 13);
  const labelBlock = (lines.length - 1) * 17 + 14;
  const bottomSide = box.side === "bottom";
  const labelTop = bottomSide ? box.y + 8 : box.y + box.h - 8 - labelBlock;
  const areaTop = bottomSide ? labelTop + labelBlock + 8 : box.y + 8;
  const areaBottom = bottomSide ? box.y + box.h - 8 : labelTop - 8;
  const areaH = areaBottom - areaTop;
  const scale = Math.min(1.6, areaH / ICON_H, (box.w - 12) / ICON_W);
  const cx = box.x + box.w / 2;
  const cy = areaTop + areaH / 2;
  return {
    icon: { x: cx - (ICON_W * scale) / 2, y: cy - (ICON_H * scale) / 2, scale },
    labels: lines.map((text, i) => ({ text, x: cx, y: labelTop + 12 + i * 17, anchor: "middle" as const })),
  };
}

export function Board(p: BoardProps) {
  const L = boards[p.system ?? "arranque"];
  const METER_PORT = meterPort(L);
  const svgRef = useRef<SVGSVGElement>(null);
  const toBoard = (clientX: number, clientY: number): Pt => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(matrix.inverse());
    return { x: local.x, y: local.y };
  };
  const isUnplugged = (id: string) => p.bike.unplugged.includes(id);
  const pinPoints = Object.keys(p.pos).filter((point) => point !== GROUND);

  return (
    <svg
      ref={svgRef}
      viewBox={p.focus ? focusViewBox(p.focus, p.pos, 40, L) : `0 0 ${L.width} ${L.height}`}
      role="group"
      aria-label="Tablero del circuito"
      className={p.focus ? `block h-auto max-h-[420px] w-full select-none ${p.focus === "fiCentral" ? "min-w-[1000px]" : ""}` : "block h-auto w-full min-w-[900px] select-none md:min-w-0"}
      onPointerMove={(e) => {
        const at = toBoard(e.clientX, e.clientY);
        p.onDragMove(at.x, at.y);
      }}
      onPointerUp={() => p.onDragEnd()}
      onPointerLeave={() => p.onDragEnd()}
    >
      <rect x={0} y={0} width={L.width} height={L.height} rx={18} fill="#f8fafc" />

      {/* Uniones internas del relé: van por debajo de su carcasa. */}
      {allWires
        .filter((w) => w.internal && L.paths[w.id])
        .map((w) => (
          <Wire key={w.id} id={w.id} pos={p.pos} layout={L} selected={p.selection?.kind === "wire" && p.selection.id === w.id} onSelect={p.onSelectWire} />
        ))}

      {(Object.keys(L.boxes) as PartId[]).map((part) => {
        const box = L.boxes[part]!;
        const selected = p.selection?.kind === "part" && p.selection.id === part;
        const art = boxArt(part, L);
        const lamp = part === "testigo" && p.status.lamp;
        return (
          <g key={part} role="button" tabIndex={0} aria-label={parts[part].name} onClick={() => p.onSelectPart(part)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && p.onSelectPart(part)} style={{ cursor: "pointer" }}>
            <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} fill={lamp ? "#fefce8" : "#ffffff"} stroke={selected ? "#2563eb" : LINE} strokeWidth={selected ? 4 : 2} />
            <g transform={`translate(${art.icon.x}, ${art.icon.y}) scale(${art.icon.scale})`}>
              <PartIcon part={part} state={{ relay: p.status.relay, lamp: p.status.lamp, motor: p.status.motor, key: p.bike.key, start: p.bike.start, clutch: p.bike.clutch, blown: p.bike.blown.includes(part), glow: iconGlow(part, p.status, p.bike.headlight), headlight: p.bike.headlight, spark: p.status.spark, flash: p.bike.flash, turn: p.bike.turn, pressed: pressedOf(part, p.bike), horn: p.status.horn, fi: p.status.fi }} />
            </g>
            {/* El manual nombra los pines de las centrales por su número. */}
            {CENTRALS.includes(part) &&
              Object.entries(box.pins).map(([pin, x]) => (
                <text key={pin} x={x} y={box.y + box.h - 14} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>
                  {pin}
                </text>
              ))}
            {art.labels.map((label, i) => (
              <text key={i} x={label.x} y={label.y} textAnchor={label.anchor} fontSize={14} fontWeight={700} fill={INK}>
                {label.text}
              </text>
            ))}
          </g>
        );
      })}

      <line x1={40} y1={L.chassisY} x2={L.width - 40} y2={L.chassisY} stroke="#475569" strokeWidth={8} strokeLinecap="round" />
      <text x={40} y={L.chassisY + 28} fontSize={15} fontWeight={700} fill={INK}>
        Masa (chasis)
      </text>
      {L.boxes.motor && <line x1={630} y1={L.boxes.motor.y + L.boxes.motor.h} x2={630} y2={L.chassisY} stroke="#475569" strokeWidth={5} />}
      {L.boxes.neutro && <line x1={1080} y1={L.boxes.neutro.y + L.boxes.neutro.h} x2={1080} y2={L.chassisY} stroke="#475569" strokeWidth={5} />}

      {allConnectors.map((c) => {
        const box = L.boxes[c.part];
        if (!box) return null;
        const top = box.side === "top";
        const edge = top ? box.y : box.y + box.h;
        /* La central tiene pines en los dos tableros: acá van los de este. */
        const pins = c.pins.filter((pin) => box.pins[pin] !== undefined);
        const loomY = p.pos[`${c.part}.${pins[0]}~`].y;
        const xs = pins.map((pin) => box.pins[pin]);
        const left = Math.min(...xs) - 12;
        const right = Math.max(...xs) + 12;
        const separated = isUnplugged(c.id);
        return (
          <rect
            key={c.id}
            x={left}
            y={Math.min(edge, loomY)}
            width={right - left}
            height={Math.abs(loomY - edge)}
            rx={4}
            fill={separated ? "#fff7ed" : "#e2e8f0"}
            fillOpacity={0.9}
            stroke={separated ? "#b45309" : LINE}
            strokeWidth={2}
            strokeDasharray={separated ? "5 4" : undefined}
          />
        );
      })}

      {L.splice && <circle cx={L.splice[0]} cy={L.splice[1]} r={6} fill={INK} />}

      {allConnectors.map((c) => {
        const box = L.boxes[c.part];
        if (!box) return null;
        return c.pins.filter((pin) => box.pins[pin] !== undefined).map((pin) => {
          const node = `${c.part}.${pin}`;
          const used = allWires.some((w) => L.paths[w.id] && (w.from.replace("*", "") === node || w.to.replace("*", "") === node));
          if (used) return null;
          const loom = p.pos[`${c.part}.${pin}~`];
          const up = box.side === "top";
          const end = { x: loom.x, y: loom.y + (up ? -20 : 20) };
          return (
            <g key={`stub-${node}`}>
              <line x1={loom.x} y1={loom.y} x2={end.x} y2={end.y} stroke={LINE} strokeWidth={3} strokeLinecap="round" />
              <circle cx={end.x} cy={end.y} r={3.5} fill={LINE} />
              <title>Sigue en otro circuito</title>
            </g>
          );
        });
      })}

      {allWires
        .filter((w) => !w.internal && L.paths[w.id])
        .map((w) => (
          <Wire key={w.id} id={w.id} pos={p.pos} layout={L} selected={p.selection?.kind === "wire" && p.selection.id === w.id} onSelect={p.onSelectWire} />
        ))}

      {pinPoints.map((point) => (
        <Pin key={point} point={point} at={p.pos[point]} active={p.hover === point} onPin={p.onPin} onHover={p.onHover} />
      ))}
      <Pin point={GROUND} at={p.pos[GROUND]} active={p.hover === GROUND} onPin={p.onPin} onHover={p.onHover} />

      {/* Números de los pines: la referencia está debajo del primer plano. */}
      {p.focus &&
        Object.keys(parts[p.focus].pins).map((pin, i) => {
          if (!p.pos[`${p.focus}.${pin}~`]) return null;
          const loom = p.pos[`${p.focus}.${pin}~`];
          const y = loom.y + (L.boxes[p.focus!]!.side === "top" ? -16 : 16);
          return (
            <g key={`numero-${pin}`} pointerEvents="none">
              <circle cx={loom.x + 15} cy={y} r={9} fill="#0f172a" stroke="#ffffff" strokeWidth={2} />
              <text x={loom.x + 15} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#ffffff">
                {p.focus === "fiCentral" ? pin : i + 1}
              </text>
            </g>
          );
        })}

      {(["red", "black"] as Color[]).map((color) => {
        const tip = p.tips[color];
        const port = METER_PORT[color];
        const fill = color === "red" ? "#dc2626" : "#111827";
        const sign = color === "red" ? "+" : "−";
        return (
          <g key={color}>
            <g
              role="presentation"
              style={{ cursor: "grab", touchAction: "none" }}
              onPointerDown={(e) => {
                try {
                  e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                } catch {}
                p.onDragStart(color, port.x, port.y);
              }}
            >
              <rect x={port.x - 16} y={port.y - 9} width={32} height={18} rx={4} fill={fill} stroke="#ffffff" strokeWidth={2} />
              <text x={port.x} y={port.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff">
                {sign}
              </text>
            </g>
            {tip && (
              <>
                <path d={`M ${tip.x} ${tip.y} C ${tip.x} ${tip.y + 80}, ${port.x} ${port.y - 90}, ${port.x} ${port.y}`} fill="none" stroke={fill} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                <g
                  role="presentation"
                  style={{ cursor: "grab", touchAction: "none" }}
                  onPointerDown={(e) => {
                    try {
                      e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                    } catch {}
                    const at = toBoard(e.clientX, e.clientY);
                    p.onDragStart(color, at.x, at.y);
                  }}
                >
                  <circle cx={tip.x} cy={tip.y} r={16} fill="transparent" />
                  <circle cx={tip.x} cy={tip.y} r={10} fill={fill} stroke="#ffffff" strokeWidth={2.5} />
                  <text x={tip.x} y={tip.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff">
                    {sign}
                  </text>
                </g>
              </>
            )}
          </g>
        );
      })}
      <text x={METER_PORT.red.x - 40} y={METER_PORT.red.y + 5} textAnchor="end" fontSize={14} fontWeight={700} fill={INK}>
        Multímetro
      </text>
      {!p.focus && !/^(fi|au)-/.test(p.system ?? "") && (
        <text x={L.width / 2 - 60} y={METER_LABEL_Y(L)} textAnchor="middle" fontSize={13} fill={INK}>
          Los cables cortos siguen en otro circuito
        </text>
      )}
    </svg>
  );
}

function Pin({ point, at, active, onPin, onHover }: { point: string; at: Pt; active: boolean; onPin: (point: string) => void; onHover: (point: string | null) => void }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={pointName(point)}
      onClick={() => onPin(point)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPin(point);
        }
      }}
      onFocus={() => onHover(point)}
      onBlur={() => onHover(null)}
      onMouseEnter={() => onHover(point)}
      onMouseLeave={() => onHover(null)}
      style={{ cursor: "pointer" }}
    >
      <circle cx={at.x} cy={at.y} r={12} fill="transparent" />
      <circle cx={at.x} cy={at.y} r={5.5} fill="#ffffff" stroke={INK} strokeWidth={2} />
      {active && <circle cx={at.x} cy={at.y} r={10} fill="none" stroke="#2563eb" strokeWidth={2.5} />}
    </g>
  );
}

function Wire({ id, pos, layout, selected, onSelect }: { id: string; pos: Positions; layout: BoardLayout; selected: boolean; onSelect: (id: string) => void }) {
  const wire = allWires.find((w) => w.id === id);
  if (!wire) return null;
  const pts = wirePoints(id, pos, layout);
  const d = pts.map((q) => `${q.x},${q.y}`).join(" ");
  const width = wire.heavy ? 10 : 6;
  const [base, stripe] = wire.colors;
  const select = () => onSelect(id);
  return (
    <g role="button" tabIndex={0} aria-label={wire.name} onClick={select} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && select()} style={{ cursor: "pointer" }}>
      {selected && <polyline points={d} fill="none" stroke="#facc15" strokeWidth={width + 9} strokeLinejoin="round" strokeLinecap="round" opacity={0.8} />}
      <polyline points={d} fill="none" stroke={INK} strokeWidth={width + 3} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} />
      <polyline points={d} fill="none" stroke={base} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
      {stripe && <polyline points={d} fill="none" stroke={stripe} strokeWidth={Math.max(2, width / 3)} strokeDasharray="7 5" strokeLinejoin="round" />}
      <polyline points={d} fill="none" stroke="transparent" strokeWidth={20} pointerEvents="stroke" strokeLinejoin="round" />
    </g>
  );
}
