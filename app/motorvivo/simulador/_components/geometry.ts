import { GROUND, connectors, wires, type PartId } from "../circuit.ts";
import { BOARD, PIN_GAP, boxes, paths } from "../board-layout.ts";

export type Pt = { x: number; y: number };
export type Positions = Record<string, Pt>;

export const UNPLUG_SHIFT = 14;
export const SNAP_RADIUS = 40;
export const CHASSIS_DOT: Pt = { x: 600, y: BOARD.chassisY };
export const METER_PORT: Record<"red" | "black", Pt> = { red: { x: 1120, y: 668 }, black: { x: 1170, y: 668 } };

const connectorOf = (part: string, pin: string) => connectors.find((c) => c.part === part && c.pins.includes(pin));

/* Cada pin tiene dos puntos: el de la pieza en su borde y el del cableado a PIN_GAP. */
export function pointPositions(unplugged: string[]): Positions {
  const out: Positions = { [GROUND]: CHASSIS_DOT };
  for (const [part, box] of Object.entries(boxes) as [PartId, (typeof boxes)[PartId]][]) {
    const top = box.side === "top";
    const edge = top ? box.y : box.y + box.h;
    for (const [pin, x] of Object.entries(box.pins)) {
      const connector = connectorOf(part, pin);
      const shift = connector && unplugged.includes(connector.id) ? UNPLUG_SHIFT : 0;
      out[`${part}.${pin}`] = { x, y: edge };
      out[`${part}.${pin}~`] = { x, y: top ? edge - PIN_GAP - shift : edge + PIN_GAP + shift };
    }
  }
  return out;
}

const loomId = (node: string) => (node === GROUND ? GROUND : node.endsWith("*") ? node.slice(0, -1) : `${node}~`);

/* Recorrido de cada cable, con sus extremos sobre los puntos del cableado. */
export function wirePoints(id: string, pos: Positions): Pt[] {
  const base = paths[id].map(([x, y]) => ({ x, y }));
  if (id === "fusible-entrada") return [pos["rele.B"], ...base.slice(0, -1), pos["fusible15.1~"]];
  if (id === "fusible-salida") return [pos["fusible15.2~"], ...base.slice(1), pos["rele.F"]];
  const wire = wires.find((w) => w.id === id);
  if (!wire) return base;
  const first = wire.from === GROUND ? base[0] : pos[loomId(wire.from)];
  const last = wire.to === GROUND ? base[base.length - 1] : pos[loomId(wire.to)];
  return [first, ...base.slice(1, -1), last];
}

export function nearestPoint(pos: Positions, x: number, y: number): string | null {
  let best: string | null = null;
  let bestDistance = SNAP_RADIUS;
  for (const [point, p] of Object.entries(pos)) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= bestDistance) {
      best = point;
      bestDistance = d;
    }
  }
  return best;
}

/* Parte un texto en líneas de hasta `max` caracteres. */
export function wrap(text: string, max: number) {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(" ")) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > max && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}
