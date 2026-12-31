import type { BoardLayout } from "./board-layout.ts";
import { auWires, CYLS, type AuPartId, type AuSystem } from "./au-circuit.ts";

type Path = [number, number][];
type Boxes = BoardLayout["boxes"];
const TOP = 152;
const LOW = 416;
const FLOOR = 640;
const central = (width: number, pins: Record<string, number>) => ({ x: 40, y: 30, w: width - 80, h: 98, side: "bottom" as const, pins });
const part = (x: number, w: number, pins: Record<string, number>) => ({ x, y: 440, w, h: 120, side: "top" as const, pins });

/* La mayoría de los cables baja derecho desde la central. Los demás dicen su recorrido en `special`. */
function board(system: AuSystem, width: number, boxes: Boxes, special: Record<string, Path> = {}): BoardLayout {
  const at = (end: string): [number, number] => {
    const [id, pin] = end.split(".");
    const b = boxes[id as AuPartId]!;
    return [b.pins[pin], b.side === "bottom" ? TOP : LOW];
  };
  const paths = Object.fromEntries(auWires.filter((w) => w.system === system).map((w) => [w.id, special[w.id] ?? [at(w.from), at(w.to)]]));
  return { width, height: 690, chassisY: FLOOR, groundX: width / 2, boxes, paths };
}
const via = (from: number, to: number, lane: number, start = LOW, end = LOW): Path => [[from, start], [from, lane], [to, lane], [to, end]];

const INY = (n: number) => 40 + (n - 1) * 132;
const BOB = (n: number) => 575 + (n - 1) * 152;

export const auBoards: Record<AuSystem, BoardLayout> = {
  "au-acelerador": board("au-acelerador", 1060, {
    auCentral: central(1060, { A26: 80, A18: 140, A36: 200, A25: 260, A19: 320, A35: 380, C20: 490, C12: 550, C21: 610, C43: 670, C3: 730, C4: 790, C1: 930 }),
    auPedal: part(40, 380, { 1: 80, 3: 140, 2: 200, 4: 260, 6: 320, 5: 380 }),
    auCuerpo: part(450, 380, { 1: 490, 2: 550, 3: 610, 4: 670, 5: 730, 6: 790 }),
    auCaja: part(860, 160, { DBW: 930 }),
  }),
  "au-abs": board("au-abs", 960, {
    auAbs: central(960, { 12: 100, 3: 180, 2: 325, 18: 405, 14: 550, 5: 630, 6: 775, 15: 855 }),
    ...Object.fromEntries((["DI", "DD", "TI", "TD"] as const).flatMap((w, i) => {
      const x = 45 + i * 225;
      return [[`auSensor${w}`, { ...part(x, 195, { P: x + 55, M: x + 135 }), h: 92 }], [`auMaza${w}`, { x, y: 540, w: 195, h: 84, side: "top", pins: {} }]];
    })),
  }),
  "au-direccion": board("au-direccion", 900, {
    auEps: central(900, { 1: 90, 2: 150, 3: 210, 4: 270, 5: 330, 14: 470, 15: 530, 16: 590, 11: 760 }),
    auPar: part(40, 340, { 6: 90, 4: 150, 3: 210, 1: 270, 5: 330 }),
    auMotorEps: part(420, 220, { 1: 470, 2: 530, 3: 590 }),
    auFusible70: part(680, 170, { S: 760 }),
  }),
  "au-encendido": board(
    "au-encendido",
    1400,
    {
      auCentral: central(1230, Object.fromEntries(CYLS.flatMap((n) => [[`C${4 + n}`, INY(n) + 28], [`C${14 + n}`, BOB(n) + 25]]))),
      ...Object.fromEntries(CYLS.flatMap((n) => [
        [`auIny${n}`, part(INY(n), 114, { 2: INY(n) + 28, 1: INY(n) + 86 })],
        [`auBob${n}`, part(BOB(n), 128, { 1: BOB(n) + 25, 3: BOB(n) + 65, 2: BOB(n) + 103 })],
      ])),
      auCaja: part(1200, 165, { IGP: 1240, BOB: 1320 }),
    },
    Object.fromEntries(CYLS.flatMap((n): [string, Path][] => [
      [`au-Iny${n}.1-Caja.IGP`, via(INY(n) + 86, 1240, 260)],
      [`au-Bob${n}.3-Caja.BOB`, via(BOB(n) + 65, 1320, 330)],
      [`au-Bob${n}.2-masa`, [[BOB(n) + 103, LOW], [BOB(n) + 103, 392], [BOB(n) + 140, 392], [BOB(n) + 140, FLOOR]]],
    ])),
  ),
  "au-sensores": board(
    "au-sensores",
    1200,
    {
      auCentral: central(1200, { B24: 75, B34: 145, B32: 290, B31: 345, B33: 400, C13: 540, C11: 600, C14: 660, C29: 760, C30: 820, C9: 880 }),
      auEct: part(40, 145, { 1: 75, 2: 145 }),
      auMaf: part(205, 275, { 1: 235, 2: 290, 3: 345, 4: 400, 5: 452 }),
      auMap: part(505, 195, { 1: 540, 2: 600, 3: 660 }),
      auAf: part(725, 240, { 1: 760, 2: 820, 3: 880, 4: 935 }),
      auCaja: part(990, 175, { ACG: 1030, LAF: 1120 }),
    },
    {
      "au-Central.B34-Maf.1": via(145, 235, 240, TOP),
      "au-Maf.5-Caja.ACG": via(452, 1030, 290),
      "au-Af.4-Caja.LAF": via(935, 1120, 350),
    },
  ),
};
