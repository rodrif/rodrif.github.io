import { useRef } from "react";
import { GROUND, connectors, parts, wires, type PartId } from "../circuit.ts";
import { pointName, type BikeState } from "../bike.ts";
import { BOARD, boxes } from "../board-layout.ts";
import { PartIcon } from "./part-icons.tsx";
import { METER_PORT, type Positions, type Pt, wirePoints, wrap } from "./geometry.ts";

export type Selection = { kind: "part"; id: PartId } | { kind: "wire"; id: string } | null;
export type Color = "red" | "black";

export type BoardProps = {
  bike: BikeState;
  status: { relay: boolean; lamp: boolean; motor: "quieto" | "lento" | "gira" };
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
};

export function Board(p: BoardProps) {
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
  const unplugged = p.bike.unplugged;
  const isUnplugged = (id: string) => unplugged.includes(id);
  const pinPoints = Object.keys(p.pos).filter((point) => point !== GROUND);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${BOARD.width} ${BOARD.height}`}
      role="group"
      aria-label="Tablero del circuito de arranque"
      className="block h-auto w-full min-w-[900px] touch-none select-none md:min-w-0"
      onPointerMove={(e) => {
        const at = toBoard(e.clientX, e.clientY);
        p.onDragMove(at.x, at.y);
      }}
      onPointerUp={() => p.onDragEnd()}
      onPointerLeave={() => p.onDragEnd()}
    >
      <rect x={0} y={0} width={BOARD.width} height={BOARD.height} rx={18} fill="#f8fafc" />

      {/* Uniones internas del relé: van por debajo de su carcasa. */}
      {wires
        .filter((w) => w.internal)
        .map((w) => (
          <Wire key={w.id} id={w.id} pos={p.pos} selected={p.selection?.kind === "wire" && p.selection.id === w.id} onSelect={p.onSelectWire} />
        ))}

      {(Object.keys(boxes) as PartId[]).map((part) => {
        const box = boxes[part];
        const selected = p.selection?.kind === "part" && p.selection.id === part;
        const lines = wrap(parts[part].name, box.w >= 150 ? 22 : 13);
        const lineStep = 17;
        const labelBottom = box.y + box.h - 8;
        const labelTop = labelBottom - (lines.length - 1) * lineStep;
        const lamp = part === "testigo" && p.status.lamp;
        const bodyFill = part === "testigo" && lamp ? "#fefce8" : "#ffffff";
        return (
          <g key={part} role="button" tabIndex={0} aria-label={parts[part].name} onClick={() => p.onSelectPart(part)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && p.onSelectPart(part)} style={{ cursor: "pointer" }}>
            <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} fill={bodyFill} stroke={selected ? "#2563eb" : LINE} strokeWidth={selected ? 4 : 2} />
            <g transform={`translate(${box.x + box.w / 2 - 20}, ${box.y + 4})`}>
              <PartIcon part={part} state={{ relay: p.status.relay, lamp: p.status.lamp, motor: p.status.motor, key: p.bike.key, start: p.bike.start, clutch: p.bike.clutch, blown: p.bike.blown.includes(part) }} />
            </g>
            {lines.map((line, i) => (
              <text key={i} x={box.x + box.w / 2} y={labelTop + i * lineStep} textAnchor="middle" fontSize={14} fontWeight={700} fill={INK}>
                {line}
              </text>
            ))}
          </g>
        );
      })}

      <line x1={40} y1={BOARD.chassisY} x2={1160} y2={BOARD.chassisY} stroke="#475569" strokeWidth={8} strokeLinecap="round" />
      <text x={40} y={BOARD.chassisY + 28} fontSize={15} fontWeight={700} fill={INK}>
        Masa (chasis)
      </text>
      <line x1={630} y1={boxes.motor.y + boxes.motor.h} x2={630} y2={BOARD.chassisY} stroke="#475569" strokeWidth={5} />
      <line x1={1080} y1={boxes.neutro.y + boxes.neutro.h} x2={1080} y2={BOARD.chassisY} stroke="#475569" strokeWidth={5} />

      {connectors.map((c) => {
        const box = boxes[c.part];
        const top = box.side === "top";
        const edge = top ? box.y : box.y + box.h;
        const loomY = p.pos[`${c.part}.${c.pins[0]}~`].y;
        const xs = c.pins.map((pin) => box.pins[pin]);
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

      {wires
        .filter((w) => !w.internal)
        .map((w) => (
          <Wire key={w.id} id={w.id} pos={p.pos} selected={p.selection?.kind === "wire" && p.selection.id === w.id} onSelect={p.onSelectWire} />
        ))}

      {pinPoints.map((point) => {
        const at = p.pos[point];
        return <Pin key={point} point={point} at={at} active={p.hover === point} onPin={p.onPin} onHover={p.onHover} />;
      })}
      <Pin point={GROUND} at={p.pos[GROUND]} active={p.hover === GROUND} onPin={p.onPin} onHover={p.onHover} />

      {(["red", "black"] as Color[]).map((color) => {
        const tip = p.tips[color];
        const port = METER_PORT[color];
        const fill = color === "red" ? "#dc2626" : "#111827";
        const sign = color === "red" ? "+" : "−";
        return (
          <g key={color}>
            <rect x={port.x - 14} y={port.y - 8} width={28} height={16} rx={3} fill={fill} />
            {tip && (
              <>
                <path d={`M ${tip.x} ${tip.y} C ${tip.x} ${tip.y + 80}, ${port.x} ${port.y - 90}, ${port.x} ${port.y}`} fill="none" stroke={fill} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                <g
                  role="presentation"
                  onPointerDown={(e) => {
                    try {
                      e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                    } catch {}
                    const at = toBoard(e.clientX, e.clientY);
                    p.onDragStart(color, at.x, at.y);
                  }}
                  style={{ cursor: "grab" }}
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
    </svg>
  );
}

const INK = "#0f172a";
const LINE = "#334155";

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

function Wire({ id, pos, selected, onSelect }: { id: string; pos: Positions; selected: boolean; onSelect: (id: string) => void }) {
  const wire = wires.find((w) => w.id === id);
  if (!wire) return null;
  const pts = wirePoints(id, pos);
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
