import { GROUND, allConnectors, allWires, type PartId, type System } from "../circuit.ts";
import { PIN_GAP, boards, type BoardLayout } from "../board-layout.ts";

export type Pt = { x: number; y: number };
export type Positions = Record<string, Pt>;

export const UNPLUG_SHIFT = 14;
export const SNAP_RADIUS = 40;
export const layoutOf = (system: System = "arranque"): BoardLayout => boards[system];
export const meterPort = (layout: BoardLayout): Record<"red" | "black", Pt> => ({ red: { x: layout.width - 80, y: layout.height - 12 }, black: { x: layout.width - 30, y: layout.height - 12 } });

const connectorOf = (part: string, pin: string) => allConnectors.find((c) => c.part === part && c.pins.includes(pin));

/* Cada pin tiene dos puntos: el de la pieza en su borde y el del cableado a PIN_GAP. */
export function pointPositions(unplugged: string[], layout: BoardLayout = boards.arranque): Positions {
  const out: Positions = { [GROUND]: { x: layout.groundX, y: layout.chassisY } };
  for (const [part, box] of Object.entries(layout.boxes) as [PartId, NonNullable<BoardLayout["boxes"][PartId]>][]) {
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
export function wirePoints(id: string, pos: Positions, layout: BoardLayout = boards.arranque): Pt[] {
  const route = layout.paths[id];
  if (!route) return [];
  const base = route.map(([x, y]) => ({ x, y }));
  const at = (node: string, fallback: Pt) => pos[node] ?? fallback;
  if (id === "fusible-entrada") return [at("rele.B", base[0]), ...base.slice(0, -1), at("fusible15.1~", base[base.length - 1])];
  if (id === "fusible-salida") return [at("fusible15.2~", base[0]), ...base.slice(1), at("rele.F", base[base.length - 1])];
  const wire = allWires.find((w) => w.id === id);
  if (!wire) return base;
  const first = wire.from === GROUND ? base[0] : at(loomId(wire.from), base[0]);
  const last = wire.to === GROUND ? base[base.length - 1] : at(loomId(wire.to), base[base.length - 1]);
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

/* Recorte del tablero alrededor de una pieza, con sus pines. El relé incluye el fusible principal. */
export function focusViewBox(part: PartId, pos: Positions, margin = 40, layout: BoardLayout = boards.arranque): string {
  const parts: PartId[] = part === "rele" ? ["rele", "fusible15"] : [part];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const include = (x: number, y: number) => {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  };
  for (const p of parts) {
    const b = layout.boxes[p];
    if (!b) continue;
    include(b.x, b.y);
    include(b.x + b.w, b.y + b.h);
    for (const pin of Object.keys(b.pins)) {
      include(pos[`${p}.${pin}`].x, pos[`${p}.${pin}`].y);
      include(pos[`${p}.${pin}~`].x, pos[`${p}.${pin}~`].y);
    }
  }
  return `${x0 - margin} ${y0 - margin} ${x1 - x0 + 2 * margin} ${y1 - y0 + 2 * margin}`;
}
