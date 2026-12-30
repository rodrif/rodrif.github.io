import type { PartId, System } from "./circuit.ts";

type Box = { x: number; y: number; w: number; h: number; side: "bottom" | "top"; pins: Record<string, number> };
export type BoardLayout = { width: number; height: number; chassisY: number; groundX: number; boxes: Partial<Record<PartId, Box>>; paths: Record<string, [number, number][]> };

/* `side`: lado de la pieza por donde salen los pines. */
export const PIN_GAP = 24;

const startBoxes: Partial<Record<PartId, Box>> = {
  llave: { x: 40, y: 30, w: 160, h: 98, side: "bottom", pins: { BAT1: 80, BAT2: 160 } },
  fusible10: { x: 260, y: 30, w: 140, h: 98, side: "bottom", pins: { 1: 300, 2: 360 } },
  boton: { x: 460, y: 30, w: 160, h: 98, side: "bottom", pins: { IG: 500, ST: 580 } },
  testigo: { x: 700, y: 30, w: 160, h: 98, side: "bottom", pins: { 1: 740, 2: 820 } },
  bateria: { x: 40, y: 402, w: 180, h: 120, side: "top", pins: { "+": 80, "-": 180 } },
  rele: { x: 270, y: 402, w: 260, h: 80, side: "top", pins: { B: 300, M: 345, F: 400, "S+": 450, "S-": 500 } },
  fusible15: { x: 290, y: 540, w: 160, h: 60, side: "top", pins: { 1: 330, 2: 410 } },
  motor: { x: 560, y: 402, w: 140, h: 120, side: "top", pins: { "+": 630 } },
  diodo: { x: 730, y: 402, w: 100, h: 90, side: "top", pins: { A: 755, K: 805 } },
  embrague: { x: 860, y: 402, w: 120, h: 90, side: "top", pins: { 1: 890, 2: 950 } },
  neutro: { x: 1020, y: 402, w: 140, h: 120, side: "top", pins: { 1: 1080 } },
};

/* Recorrido de cada cable entre los pines del lado del cableado. */
const startPaths: Record<string, [number, number][]> = {
  negativo: [[180, 378], [180, 350], [245, 350], [245, 640]],
  positivo: [[80, 378], [80, 320], [300, 320], [300, 378]],
  potencia: [[345, 378], [345, 335], [630, 335], [630, 378]],
  "fusible-entrada": [[330, 482], [330, 516]],
  "fusible-salida": [[410, 516], [410, 482]],
  rojo: [[400, 378], [400, 290], [80, 290], [80, 152]],
  "rojo-negro": [[160, 152], [160, 180], [300, 180], [300, 152]],
  "negro-boton": [[360, 152], [360, 180], [500, 180], [500, 152]],
  "negro-testigo": [[360, 152], [360, 205], [740, 205], [740, 152]],
  "amarillo-rojo": [[580, 152], [580, 240], [450, 240], [450, 378]],
  "verde-rojo-embrague": [[500, 378], [500, 270], [890, 270], [890, 378]],
  "verde-rojo-diodo": [[500, 378], [500, 302], [755, 302], [755, 378]],
  "verde-claro-diodo": [[805, 378], [805, 335], [1080, 335], [1080, 378]],
  "verde-claro-testigo": [[820, 152], [820, 240], [1080, 240], [1080, 378]],
  verde: [[950, 378], [950, 350], [1000, 350], [1000, 640]],
};

/* Tablero de luces: cada color ocupa su propia altura entre las dos filas de piezas. */
const lightBoxes: Partial<Record<PartId, Box>> = {
  llave: { x: 30, y: 30, w: 150, h: 98, side: "bottom", pins: { BAT1: 65, BAT2: 145 } },
  fusible5: { x: 200, y: 30, w: 120, h: 98, side: "bottom", pins: { 1: 235, 2: 285 } },
  fusible10: { x: 340, y: 30, w: 120, h: 98, side: "bottom", pins: { 1: 375, 2: 425 } },
  frenoDel: { x: 480, y: 30, w: 150, h: 98, side: "bottom", pins: { 1: 520, 2: 590 } },
  frenoTras: { x: 650, y: 30, w: 150, h: 98, side: "bottom", pins: { 1: 690, 2: 760 } },
  botonBocina: { x: 820, y: 30, w: 140, h: 98, side: "bottom", pins: { BAT3: 855, HO: 910 } },
  conmutador: { x: 980, y: 30, w: 180, h: 98, side: "bottom", pins: { I: 1025, C: 1075, D: 1130 } },
  testigoGiro: { x: 1180, y: 30, w: 150, h: 98, side: "bottom", pins: { 1: 1220, 2: 1290 } },
  destellador: { x: 30, y: 502, w: 170, h: 120, side: "top", pins: { B: 60, L: 110, E: 165 } },
  giroDI: { x: 225, y: 502, w: 120, h: 120, side: "top", pins: { 1: 260, 2: 310 } },
  giroDD: { x: 375, y: 502, w: 120, h: 120, side: "top", pins: { 1: 405, 2: 460 } },
  stop: { x: 530, y: 502, w: 140, h: 120, side: "top", pins: { F: 565, G: 630 } },
  giroTI: { x: 700, y: 502, w: 120, h: 120, side: "top", pins: { 1: 735, 2: 785 } },
  giroTD: { x: 850, y: 502, w: 120, h: 120, side: "top", pins: { 1: 885, 2: 935 } },
  bocina: { x: 1010, y: 502, w: 130, h: 120, side: "top", pins: { 1: 1045, 2: 1100 } },
};

const TOP = 152;
const LOW = 478;
const CHASSIS = 690;
const down = (from: number, to: number, lane: number): [number, number][] => [[from, TOP], [from, lane], [to, lane], [to, LOW]];
const across = (from: number, to: number, lane: number): [number, number][] => [[from, TOP], [from, lane], [to, lane], [to, TOP]];
const toGround = (pin: number, gap: number): [number, number][] => [[pin, LOW], [pin, 445], [gap, 445], [gap, CHASSIS]];
const toSplice = (pin: number): [number, number][] => [[pin, LOW], [pin, 412], [685, 412]];

const lightPaths: Record<string, [number, number][]> = {
  "rojo-negro": across(145, 375, 180),
  "rojo-negro-5": across(145, 235, 180),
  "negro-freno-del": across(425, 520, 206),
  "negro-freno-tras": across(425, 690, 206),
  "negro-bocina": across(425, 855, 206),
  "freno-del": down(590, 565, 236),
  "freno-tras": down(760, 565, 236),
  "naranja-del": down(1025, 260, 268),
  "naranja-tras": down(1025, 735, 268),
  "naranja-testigo": across(1025, 1220, 268),
  "celeste-del": down(1130, 405, 300),
  "celeste-tras": down(1130, 885, 300),
  "celeste-testigo": across(1130, 1290, 300),
  gris: [[110, LOW], [110, 332], [1075, 332], [1075, TOP]],
  "negro-azul": down(285, 60, 364),
  "verde-claro-bocina": down(910, 1045, 364),
  "verde-destellador": toGround(165, 212),
  "verde-giro-di": toGround(310, 360),
  "verde-giro-dd": toGround(460, 512),
  "verde-stop": toSplice(630),
  "verde-giro-ti": toSplice(785),
  "verde-giro-td": toSplice(935),
  "verde-trasero": [[685, 412], [685, CHASSIS]],
  "negro-verde": toGround(1100, 1165),
};

export const boards: Record<System, BoardLayout> = {
  arranque: { width: 1200, height: 680, chassisY: 640, groundX: 600, boxes: startBoxes, paths: startPaths },
  luces: { width: 1360, height: 730, chassisY: CHASSIS, groundX: 600, boxes: lightBoxes, paths: lightPaths },
};
