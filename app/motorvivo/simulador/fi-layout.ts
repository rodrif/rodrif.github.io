import type { BoardLayout } from "./board-layout.ts";

const TOP = 152;
type Path = [number, number][];
const straight = (x: number, low: number): Path => [[x, TOP], [x, low]];
const branch = (from: number, to: number, lane: number, low: number): Path => [[from, TOP], [from, lane], [to, lane], [to, low]];

/* La central va arriba, con cada pin sobre la pieza que le corresponde: casi todos los cables bajan derecho. */
const LOW_A = 416;
export const fiSensorBoard: BoardLayout = {
  width: 1490,
  height: 650,
  chassisY: 610,
  groundX: 960,
  boxes: {
    fiCentral: { x: 40, y: 30, w: 1410, h: 98, side: "bottom", pins: { 6: 80, 5: 140, 27: 200, 14: 260, 4: 320, 24: 440, 26: 685, 3: 890, 12: 1045, 23: 1125, 21: 1245, 32: 1300, 20: 1355, 31: 1410 } },
    fiUnidad: { x: 40, y: 440, w: 320, h: 120, side: "top", pins: { VCC: 80, THL: 140, PB: 200, TA: 260, SG: 320 } },
    fiTemperatura: { x: 395, y: 440, w: 160, h: 120, side: "top", pins: { 1: 440, 2: 510 } },
    fiInclinacion: { x: 590, y: 440, w: 190, h: 120, side: "top", pins: { 1: 625, 2: 685, 3: 745 } },
    fiOxigeno: { x: 815, y: 440, w: 150, h: 120, side: "top", pins: { 1: 890 } },
    fiCaptador: { x: 1000, y: 440, w: 170, h: 120, side: "top", pins: { P: 1045, M: 1125 } },
    fiRalenti: { x: 1210, y: 440, w: 240, h: 120, side: "top", pins: { "1A": 1245, "1B": 1300, "2A": 1355, "2B": 1410 } },
  },
  paths: {
    "fi-amarillo-rojo": straight(80, LOW_A),
    "fi-amarillo-rojo-inclinacion": branch(80, 625, 230, LOW_A),
    "fi-amarillo": straight(140, LOW_A),
    "fi-verde-claro-amarillo": straight(200, LOW_A),
    "fi-gris-azul": straight(260, LOW_A),
    "fi-verde-blanco": straight(320, LOW_A),
    "fi-verde-blanco-temperatura": branch(320, 510, 320, LOW_A),
    "fi-verde-blanco-inclinacion": branch(320, 745, 320, LOW_A),
    "fi-amarillo-azul": straight(440, LOW_A),
    "fi-rojo-azul": straight(685, LOW_A),
    "fi-negro-blanco": straight(890, LOW_A),
    "fi-azul-amarillo": straight(1045, LOW_A),
    "fi-blanco-amarillo": straight(1125, LOW_A),
    "fi-azul-blanco": straight(1245, LOW_A),
    "fi-azul-negro": straight(1300, LOW_A),
    "fi-marron-blanco": straight(1355, LOW_A),
    "fi-marron-negro": straight(1410, LOW_A),
  },
};

const LOW_B = 456;
const FLOOR = 690;
const TRUNK = 330;
const feed = (to: number): Path => branch(265, to, TRUNK, LOW_B);
const earth = (pin: number, gap: number): Path => [[pin, LOW_B], [pin, 436], [gap, 436], [gap, FLOOR]];
export const fiPowerBoard: BoardLayout = {
  width: 1530,
  height: 730,
  chassisY: FLOOR,
  groundX: 1050,
  boxes: {
    fiLlave: { x: 40, y: 30, w: 260, h: 98, side: "bottom", pins: { BAT1: 90, BAT2: 150, VO2: 210, VO1: 265 } },
    fiFusible10: { x: 325, y: 30, w: 140, h: 98, side: "bottom", pins: { 1: 360, 2: 425 } },
    fiCentral: { x: 600, y: 30, w: 890, h: 98, side: "bottom", pins: { 18: 640, 15: 725, 30: 775, 1: 900, 16: 1015, 11: 1170, 8: 1335, 2: 1395, 9: 1430, 10: 1465 } },
    fiBateria: { x: 40, y: 480, w: 145, h: 120, side: "top", pins: { "+": 75, "-": 150 } },
    fiFusible15: { x: 215, y: 480, w: 125, h: 120, side: "top", pins: { 1: 240, 2: 310 } },
    fiRegulador: { x: 360, y: 480, w: 165, h: 120, side: "top", pins: { B: 395, S: 445, G: 495 } },
    fiMil: { x: 555, y: 480, w: 115, h: 120, side: "top", pins: { 1: 580, 2: 640 } },
    fiConector: { x: 690, y: 480, w: 205, h: 120, side: "top", pins: { 2: 725, 3: 775, 1: 825, 4: 870 } },
    fiInyector: { x: 925, y: 480, w: 120, h: 120, side: "top", pins: { 1: 950, 2: 1015 } },
    fiBobina: { x: 1070, y: 480, w: 130, h: 120, side: "top", pins: { 1: 1100, 2: 1170 } },
    fiBomba: { x: 1235, y: 480, w: 130, h: 120, side: "top", pins: { 1: 1265, 2: 1335 } },
  },
  paths: {
    "fi-positivo": [[75, LOW_B], [75, 412], [240, 412], [240, LOW_B]],
    "fi-negativo": earth(150, 200),
    "fi-rojo-blanco-regulador": [[310, LOW_B], [310, 412], [395, 412], [395, LOW_B]],
    "fi-rojo-blanco-llave": [[310, LOW_B], [310, 380], [150, 380], [150, TOP]],
    "fi-rojo": [[445, LOW_B], [445, 285], [90, 285], [90, TOP]],
    "fi-verde-regulador": earth(495, 540),
    "fi-negro-rojo": [[210, TOP], [210, 190], [360, 190], [360, TOP]],
    "fi-negro": branch(425, 580, 235, LOW_B),
    "fi-blanco-azul": [[640, LOW_B], [640, TOP]],
    "fi-negro-azul-central": [[265, TOP], [265, TRUNK], [900, TRUNK], [900, TOP]],
    "fi-negro-azul-conector": feed(825),
    "fi-negro-azul-inyector": feed(950),
    "fi-negro-azul-bobina": feed(1100),
    "fi-negro-azul-bomba": feed(1265),
    "fi-azul": [[725, LOW_B], [725, TOP]],
    "fi-amarillo-escaner": [[775, LOW_B], [775, TOP]],
    "fi-verde-negro-conector": earth(870, 910),
    "fi-rosa-blanco": [[1015, LOW_B], [1015, TOP]],
    "fi-rosa-azul": [[1170, LOW_B], [1170, TOP]],
    "fi-marron": [[1335, LOW_B], [1335, TOP]],
    "fi-verde-negro": straight(1395, FLOOR),
    "fi-verde-9": straight(1430, FLOOR),
    "fi-verde-10": straight(1465, FLOOR),
  },
};
