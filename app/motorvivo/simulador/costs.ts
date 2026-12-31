import { carModules, type CarModule } from "./car-net.ts";
import type { PartId } from "./circuit.ts";
import { missing, REACH, STEPS, type OpenStep } from "./teardown.ts";

/* Costos de práctica en créditos, no en pesos. Los minutos también son orientativos. */
export const MINUTE_COST = 2;
export const MEASURE_MIN = 1;
export const UNPLUG_MIN = 1;
export const WIRE = { price: 10, minutes: 20 };

export const partCosts: Record<PartId, { price: number; minutes: number }> = {
  fiCentral: { price: 420, minutes: 20 },
  fiUnidad: { price: 160, minutes: 20 },
  fiTemperatura: { price: 45, minutes: 20 },
  fiInclinacion: { price: 70, minutes: 15 },
  fiOxigeno: { price: 110, minutes: 20 },
  fiCaptador: { price: 90, minutes: 60 },
  fiInyector: { price: 95, minutes: 25 },
  fiBomba: { price: 240, minutes: 30 },
  fiBobina: { price: 70, minutes: 25 },
  fiMil: { price: 8, minutes: 20 },
  fiConector: { price: 20, minutes: 15 },
  fiRegulador: { price: 140, minutes: 20 },
  fiLlave: { price: 130, minutes: 30 },
  fiRalenti: { price: 130, minutes: 25 },
  fiManguera: { price: 25, minutes: 20 },
  fiBateria: { price: 220, minutes: 10 },
  fiFusible15: { price: 3, minutes: 2 },
  fiFusible10: { price: 3, minutes: 2 },
  bateria: { price: 220, minutes: 10 },
  rele: { price: 90, minutes: 10 },
  fusible15: { price: 3, minutes: 2 },
  llave: { price: 130, minutes: 30 },
  fusible10: { price: 3, minutes: 2 },
  boton: { price: 60, minutes: 20 },
  embrague: { price: 25, minutes: 10 },
  diodo: { price: 15, minutes: 5 },
  neutro: { price: 35, minutes: 25 },
  testigo: { price: 5, minutes: 15 },
  motor: { price: 350, minutes: 30 },
  fusible5: { price: 3, minutes: 2 },
  frenoDel: { price: 20, minutes: 10 },
  frenoTras: { price: 20, minutes: 15 },
  stop: { price: 5, minutes: 10 },
  destellador: { price: 45, minutes: 15 },
  conmutador: { price: 80, minutes: 30 },
  giroDI: { price: 4, minutes: 5 },
  giroDD: { price: 4, minutes: 5 },
  giroTI: { price: 4, minutes: 5 },
  giroTD: { price: 4, minutes: 5 },
  testigoGiro: { price: 5, minutes: 15 },
  botonBocina: { price: 40, minutes: 20 },
  bocina: { price: 60, minutes: 15 },
  alternador: { price: 280, minutes: 90 },
  regulador: { price: 140, minutes: 20 },
  conmutadorFaro: { price: 80, minutes: 30 },
  faro: { price: 12, minutes: 15 },
  luzTablero: { price: 6, minutes: 20 },
  testigoAlta: { price: 5, minutes: 15 },
  icm: { price: 160, minutes: 20 },
  captador: { price: 90, minutes: 60 },
  bobinaEnc: { price: 70, minutes: 25 },
  bujia: { price: 10, minutes: 5 },
  reglajeAdm: { price: 0, minutes: 25 },
  reglajeEsc: { price: 0, minutes: 25 },
  valvulaAdm: { price: 60, minutes: 60 },
  valvulaEsc: { price: 70, minutes: 60 },
  segmentos: { price: 60, minutes: 20 },
  juntaCulata: { price: 0, minutes: 5 },
  distribucion: { price: 0, minutes: 15 },
  tensor: { price: 60, minutes: 20 },
  retenes: { price: 0, minutes: 5 },
  camara: { price: 0, minutes: 20 },
  levas: { price: 120, minutes: 10 },
  culata: { price: 40, minutes: 60 },
  guias: { price: 40, minutes: 60 },
  piston: { price: 120, minutes: 20 },
  cilindro: { price: 200, minutes: 120 },
};

/* Pruebas de motor, en minutos: C compresión, F fugas, G holgura, M marcas. */
export type EngineTest = "C" | "F" | "G" | "M";
export const TEST_MINUTES: Record<EngineTest, number> = { C: 10, F: 15, G: 10, M: 10 };

/* Costo de cada nivel de pista, en créditos. */
export const HINT_PRICES = [5, 10, 15];

export type Item = { kind: "medir" | "desconectar" } | { kind: "desarme"; step: OpenStep } | { kind: "pieza-medida" } | { kind: "caja-pines" | "manometro" | "caudal" | "escaner" } | { kind: "prueba"; test: EngineTest } | { kind: "pista"; level: number } | { kind: "pieza"; part: PartId } | { kind: "modulo"; module: CarModule } | { kind: "cable" };

export function invoice(items: Item[]) {
  let minutes = 0;
  let materials = 0;
  let hints = 0;
  for (const item of items) {
    if (item.kind === "pista") {
      hints += HINT_PRICES[item.level];
      continue;
    }
    const cost =
      item.kind === "pieza" ? partCosts[item.part] : item.kind === "modulo" ? carModules[item.module] : item.kind === "cable" ? WIRE : item.kind === "desarme" ? STEPS[item.step] : item.kind === "pieza-medida" ? { price: 0, minutes: 3 } : item.kind === "caja-pines" || item.kind === "caudal" || item.kind === "escaner" ? { price: 0, minutes: 10 } : item.kind === "manometro" ? { price: 0, minutes: 20 } : item.kind === "prueba" ? { price: 0, minutes: TEST_MINUTES[item.test] } : { price: 0, minutes: item.kind === "medir" ? MEASURE_MIN : UNPLUG_MIN };
    minutes += cost.minutes;
    materials += cost.price;
  }
  return { minutes, labour: minutes * MINUTE_COST, materials, hints, total: minutes * MINUTE_COST + materials + hints };
}

export const costNote = "Precios y tiempos de práctica, en créditos.";

/* Lo que cobra un trabajo: abrir lo que falte para llegar, y la pieza. */
export const repairItems = (part: PartId, open: OpenStep[]): Item[] => [...missing(open, REACH[part] ?? null).map((step): Item => ({ kind: "desarme", step })), { kind: "pieza", part }];
