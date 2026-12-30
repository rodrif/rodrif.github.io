import type { PartId } from "./circuit.ts";

/* Tablero de 1200 x 680. `side`: lado de la pieza por donde salen los pines. */
export const BOARD = { width: 1200, height: 680, chassisY: 640 };
export const PIN_GAP = 24;

export const boxes: Record<PartId, { x: number; y: number; w: number; h: number; side: "bottom" | "top"; pins: Record<string, number> }> = {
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
export const paths: Record<string, [number, number][]> = {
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
