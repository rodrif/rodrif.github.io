import type { FaultId, PartId } from "./circuit.ts";
import { replacePart, type BikeState } from "./bike.ts";

/* Desarme por pasos. Los límites y las medidas de fábrica son del manual; lo que mide cada falla es de práctica. */
export type OpenStep = "tapa" | "levas" | "culata" | "valvulas" | "cilindro" | "piston";

/* `minutes` cubre sacar y volver a poner; `price`, las juntas y retenes que van siempre nuevos. */
export const STEPS: Record<OpenStep, { name: string; needs: OpenStep | null; minutes: number; price: number; off: string; on: string }> = {
  tapa: { name: "Tapa de culata", needs: null, minutes: 10, price: 5, off: "Saqué la tapa de culata", on: "Puse la tapa de culata con junta nueva" },
  levas: { name: "Árbol de levas y cadena", needs: "tapa", minutes: 25, price: 5, off: "Trabé el tensor y saqué el árbol de levas", on: "Puse el árbol de levas, alineé las marcas y reglé las válvulas" },
  culata: { name: "Culata", needs: "levas", minutes: 25, price: 25, off: "Saqué la culata", on: "Puse la culata con junta nueva" },
  valvulas: { name: "Válvulas y resortes", needs: "culata", minutes: 40, price: 15, off: "Desarmé las válvulas en el banco", on: "Armé las válvulas con retenes nuevos" },
  cilindro: { name: "Cilindro", needs: "culata", minutes: 20, price: 10, off: "Saqué el cilindro", on: "Puse el cilindro con junta nueva" },
  piston: { name: "Pistón y segmentos", needs: "cilindro", minutes: 15, price: 5, off: "Saqué el pistón y los segmentos", on: "Puse el pistón con trabas nuevas" },
};
export const STEP_IDS = Object.keys(STEPS) as OpenStep[];

export const canOpen = (open: OpenStep[], step: OpenStep) => !open.includes(step) && (STEPS[step].needs === null || open.includes(STEPS[step].needs));
/* Para poner una pieza no puede faltar otra que va antes: la culata espera a las válvulas y al cilindro. */
export const canClose = (open: OpenStep[], step: OpenStep) => open.includes(step) && !open.some((s) => STEPS[s].needs === step);
/* Todo lo que hay que sacar para llegar a un paso, en orden. */
export function pathTo(step: OpenStep | null): OpenStep[] {
  return step === null ? [] : [...pathTo(STEPS[step].needs), step];
}
export const missing = (open: OpenStep[], step: OpenStep | null) => pathTo(step).filter((s) => !open.includes(s));

/* Hasta dónde hay que abrir para hacer cada trabajo. */
export const REACH: Partial<Record<PartId, OpenStep | null>> = {
  reglajeAdm: null,
  reglajeEsc: null,
  distribucion: "levas",
  tensor: "levas",
  levas: "levas",
  juntaCulata: "culata",
  culata: "culata",
  camara: "culata",
  valvulaAdm: "valvulas",
  valvulaEsc: "valvulas",
  retenes: "valvulas",
  guias: "valvulas",
  segmentos: "piston",
  piston: "piston",
  cilindro: "piston",
};

/* Lo que se renueva o se ajusta sí o sí al armar cada paso. Puede arreglar la falla aunque nadie la haya encontrado. */
export const RENEWS: Record<OpenStep, PartId[]> = { tapa: [], levas: ["distribucion", "reglajeAdm", "reglajeEsc"], culata: ["juntaCulata"], valvulas: ["retenes"], cilindro: [], piston: [] };
/* Trabajos grandes que incluyen a otros más chicos. */
export const COVERS: Partial<Record<PartId, PartId[]>> = { cilindro: ["piston", "segmentos"], piston: ["segmentos"], culata: ["juntaCulata"], guias: ["retenes"] };

export type Gauge = "vista" | "calibre" | "micrometro" | "interior" | "laminas";
export const GAUGES: Record<Gauge, { name: string; note: string }> = {
  vista: { name: "Mirar", note: "Limpiar la pieza y buscar marcas, roturas o desgaste." },
  calibre: { name: "Calibre", note: "Aprecia 0,05 mm. Sirve para largos y anchos." },
  micrometro: { name: "Micrómetro", note: "Aprecia 0,01 mm. Mide por fuera." },
  interior: { name: "Reloj de interiores", note: "Aprecia 0,01 mm. Mide agujeros." },
  laminas: { name: "Láminas", note: "Miden una separación: qué lámina entra justa." },
};

export type Piece = "levas" | "tensor" | "culata" | "junta" | "valvula-adm" | "valvula-esc" | "guias" | "cilindro" | "piston" | "segmentos";
export const PIECES: Record<Piece, { name: string; step: OpenStep }> = {
  levas: { name: "Árbol de levas", step: "levas" },
  tensor: { name: "Tensor", step: "levas" },
  culata: { name: "Culata", step: "culata" },
  junta: { name: "Junta de culata", step: "culata" },
  "valvula-adm": { name: "Válvula de admisión", step: "valvulas" },
  "valvula-esc": { name: "Válvula de escape", step: "valvulas" },
  guias: { name: "Guías y retenes", step: "valvulas" },
  cilindro: { name: "Cilindro", step: "cilindro" },
  piston: { name: "Pistón", step: "piston" },
  segmentos: { name: "Segmentos", step: "piston" },
};

/* Desgaste de cada falla sobre la moto sana. */
type Wear = Partial<{ camIn: number; warp: number; seatIn: number; seatEx: number; guideEx: number; bore: number; skirt: number; groove: number; ring: number; ringOil: number }>;
const WEAR: Partial<Record<FaultId, Wear>> = {
  "leva-gastada": { camIn: 0.42 },
  "culata-alabeada": { warp: 0.1 },
  "valvula-adm": { seatIn: 0.9 },
  "valvula-esc": { seatEx: 1 },
  "valvula-adm-leve": { seatIn: 0.7 },
  "valvula-esc-leve": { seatEx: 0.75 },
  guias: { guideEx: 0.06 },
  "cilindro-gastado": { bore: 0.16 },
  "piston-gastado": { skirt: 0.14, groove: 0.1 },
  segmentos: { ring: 0.4, ringOil: 0.6 },
  "segmentos-rotos": { ring: 0.6 },
};
const wearOf = (f: FaultId | null): Wear => (f ? (WEAR[f] ?? {}) : {});

const BORE = 57.3;
/* El cilindro se gasta arriba, donde trabajan los segmentos, y casi nada abajo. */
const boreAt = (f: FaultId | null, share: number) => {
  const wear = wearOf(f).bore ?? 0;
  return [BORE + wear * share, BORE + wear * share * 0.85];
};
/* La abertura se mide con el segmento dentro del cilindro, abajo, donde no hay desgaste. */
const ringGap = (f: FaultId | null, base: number, wear = 0) => base + wear + Math.PI * (boreAt(f, 0.1)[0] - BORE);

/* `labels`: una por lectura. `oversize`: medida que sube al rectificar. */
export type Dimension = { kind: "medida"; piece: Piece; name: string; gauge: Gauge; standard: string; limit: number; worn: "mayor" | "menor"; labels: string[]; read: (f: FaultId | null) => number[]; oversize?: boolean };
export type Look = { kind: "vista"; piece: Piece; name: string; read: (f: FaultId | null) => string };

const face = (own: string, f: FaultId | null) => (f === `valvula-${own}` ? "el borde está quemado y le falta material" : f === `valvula-${own}-leve` ? "la marca de contacto es despareja y ancha" : "la marca de contacto es pareja en toda la vuelta");

export const CHECKS = {
  "leva-adm": { kind: "medida", piece: "levas", name: "Altura del lóbulo de admisión", gauge: "micrometro", standard: "32,994 a 33,234", limit: 32.96, worn: "menor", labels: [""], read: (f) => [33.12 - (wearOf(f).camIn ?? 0)] },
  "leva-esc": { kind: "medida", piece: "levas", name: "Altura del lóbulo de escape", gauge: "micrometro", standard: "32,880 a 33,120", limit: 32.85, worn: "menor", labels: [""], read: () => [33.01] },
  "ver-levas": { kind: "vista", piece: "levas", name: "Superficie de los lóbulos", read: (f) => (f === "leva-gastada" ? "el lóbulo de admisión está picado" : "los dos lóbulos están lisos") },
  "ver-tensor": { kind: "vista", piece: "tensor", name: "Eje del tensor, empujándolo con el dedo", read: (f) => (f === "tensor" ? "se mete hacia adentro" : "queda firme") },
  alabeo: { kind: "medida", piece: "culata", name: "Alabeo de la cara de la culata", gauge: "laminas", standard: "sin luz bajo la regla", limit: 0.05, worn: "mayor", labels: [""], read: (f) => [0.02 + (wearOf(f).warp ?? 0)] },
  "ver-camara": { kind: "vista", piece: "culata", name: "Cámara de combustión", read: (f) => (f === "carbonilla" ? "tiene una costra gruesa de carbonilla" : "tiene una capa fina de hollín") },
  "ver-junta": { kind: "vista", piece: "junta", name: "Marcas en la junta", read: (f) => (f === "junta-culata" || f === "culata-alabeada" ? "está quemada en un costado, por donde pasó el gas" : "está marcada pareja, sin quemaduras") },
  "ver-adm": { kind: "vista", piece: "valvula-adm", name: "Cara de la válvula de admisión", read: (f) => face("adm", f) },
  "asiento-adm": { kind: "medida", piece: "valvula-adm", name: "Ancho del asiento de admisión", gauge: "calibre", standard: "0,9 a 1,1", limit: 1.5, worn: "mayor", labels: [""], read: (f) => [1 + (wearOf(f).seatIn ?? 0)] },
  "vastago-adm": { kind: "medida", piece: "valvula-adm", name: "Vástago de admisión", gauge: "micrometro", standard: "4,975 a 4,990", limit: 4.92, worn: "menor", labels: [""], read: () => [4.98] },
  "resorte-adm": { kind: "medida", piece: "valvula-adm", name: "Largo libre del resorte de admisión", gauge: "calibre", standard: "38,4", limit: 37.5, worn: "menor", labels: [""], read: () => [38.3] },
  "ver-esc": { kind: "vista", piece: "valvula-esc", name: "Cara de la válvula de escape", read: (f) => face("esc", f) },
  "asiento-esc": { kind: "medida", piece: "valvula-esc", name: "Ancho del asiento de escape", gauge: "calibre", standard: "0,9 a 1,1", limit: 1.5, worn: "mayor", labels: [""], read: (f) => [1 + (wearOf(f).seatEx ?? 0)] },
  "vastago-esc": { kind: "medida", piece: "valvula-esc", name: "Vástago de escape", gauge: "micrometro", standard: "4,955 a 4,970", limit: 4.9, worn: "menor", labels: [""], read: () => [4.96] },
  "resorte-esc": { kind: "medida", piece: "valvula-esc", name: "Largo libre del resorte de escape", gauge: "calibre", standard: "38,4", limit: 37.5, worn: "menor", labels: [""], read: () => [38.3] },
  "guia-adm": { kind: "medida", piece: "guias", name: "Interior de la guía de admisión", gauge: "interior", standard: "5,000 a 5,012", limit: 5.04, worn: "mayor", labels: [""], read: () => [5.01] },
  "guia-esc": { kind: "medida", piece: "guias", name: "Interior de la guía de escape", gauge: "interior", standard: "5,000 a 5,012", limit: 5.04, worn: "mayor", labels: [""], read: (f) => [5.01 + (wearOf(f).guideEx ?? 0)] },
  "ver-retenes": { kind: "vista", piece: "guias", name: "Goma de los retenes", read: (f) => (f === "retenes" ? "está dura y agrietada" : "está flexible y sin cortes") },
  "cil-arriba": { kind: "medida", piece: "cilindro", name: "Diámetro del cilindro, arriba", gauge: "interior", standard: "57,300 a 57,310", limit: 57.4, worn: "mayor", labels: ["X", "Y"], read: (f) => boreAt(f, 1), oversize: true },
  "cil-medio": { kind: "medida", piece: "cilindro", name: "Diámetro del cilindro, al medio", gauge: "interior", standard: "57,300 a 57,310", limit: 57.4, worn: "mayor", labels: ["X", "Y"], read: (f) => boreAt(f, 0.55), oversize: true },
  "cil-abajo": { kind: "medida", piece: "cilindro", name: "Diámetro del cilindro, abajo", gauge: "interior", standard: "57,300 a 57,310", limit: 57.4, worn: "mayor", labels: ["X", "Y"], read: (f) => boreAt(f, 0.1), oversize: true },
  "ver-cilindro": { kind: "vista", piece: "cilindro", name: "Pared del cilindro", read: (f) => (f === "cilindro-gastado" ? "se siente un escalón arriba, pasando la uña" : "está lisa, sin rayas ni escalón") },
  falda: { kind: "medida", piece: "piston", name: "Diámetro del pistón, a 10 mm de la base", gauge: "micrometro", standard: "57,280 a 57,295", limit: 57.2, worn: "menor", labels: [""], read: (f) => [57.28 - (wearOf(f).skirt ?? 0)], oversize: true },
  ranura: { kind: "medida", piece: "piston", name: "Holgura entre segmento y ranura", gauge: "laminas", standard: "0,030 a 0,060", limit: 0.1, worn: "mayor", labels: ["superior", "secundario"], read: (f) => [0.05 + (wearOf(f).groove ?? 0), 0.04 + (wearOf(f).groove ?? 0) * 0.6] },
  abertura: { kind: "medida", piece: "segmentos", name: "Abertura de los segmentos, dentro del cilindro", gauge: "laminas", standard: "0,10 a 0,25", limit: 0.4, worn: "mayor", labels: ["superior", "secundario"], read: (f) => [ringGap(f, 0.2, wearOf(f).ring), ringGap(f, 0.22, (wearOf(f).ring ?? 0) * 0.8)] },
  "abertura-aceite": { kind: "medida", piece: "segmentos", name: "Abertura del segmento de aceite", gauge: "laminas", standard: "0,20 a 0,70", limit: 0.85, worn: "mayor", labels: [""], read: (f) => [ringGap(f, 0.45, wearOf(f).ringOil)] },
  "ver-segmentos": { kind: "vista", piece: "segmentos", name: "Estado de los segmentos", read: (f) => (f === "segmentos-rotos" ? "el superior está partido" : "están enteros y giran libres en la ranura") },
} satisfies Record<string, Dimension | Look>;
export type CheckId = keyof typeof CHECKS;
export const CHECK_IDS = Object.keys(CHECKS) as CheckId[];
export const checkOf = (id: CheckId): Dimension | Look => CHECKS[id];
export const gaugeOf = (id: CheckId): Gauge => {
  const c = checkOf(id);
  return c.kind === "vista" ? "vista" : c.gauge;
};

/* Pistón y cilindro a la primera sobremedida del manual. */
export const OVERSIZE = 0.25;
const mm = (v: number, digits = 2) => v.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/* Fuera de límite se decide con lo que muestra el instrumento, a dos decimales. */
const outside = (c: Dimension, f: FaultId | null) => c.read(f).some((v) => (c.worn === "mayor" ? Math.round(v * 100) > Math.round(c.limit * 100) : Math.round(v * 100) < Math.round(c.limit * 100)));

/* Lo que permite descartar: el aspecto, o si pasa el límite. Con otro instrumento no se descarta nada. */
export function verdict(f: FaultId | null, id: CheckId, gauge: Gauge): string {
  if (gauge !== gaugeOf(id)) return "sin valor";
  const c = checkOf(id);
  return c.kind === "vista" ? c.read(f) : outside(c, f) ? "fuera" : "dentro";
}

export function checkText(f: FaultId | null, id: CheckId, oversized = false): string {
  const c = checkOf(id);
  if (c.kind === "vista") return c.read(f);
  const add = c.oversize && oversized ? OVERSIZE : 0;
  return `${c.read(f).map((v, i) => `${c.labels[i] ? `${c.labels[i]} ` : ""}${mm(v + add)}`).join(" · ")} mm`;
}

/* Lo que pide el manual para comparar. La primera sobremedida corre los dos valores. */
export function specText(id: CheckId, oversized = false): string | null {
  const c = checkOf(id);
  if (c.kind === "vista") return null;
  const limit = `límite ${mm(c.limit + (c.oversize && oversized ? OVERSIZE : 0))} mm`;
  return c.oversize && oversized ? `Rectificado a +0,25 mm; ${limit}` : `De fábrica: ${c.standard}${/\d/.test(c.standard) ? " mm" : ""}; ${limit}`;
}

/* Medir con el instrumento que no corresponde: explica por qué y no da un dato útil. */
export function wrongGauge(id: CheckId, gauge: Gauge): string | null {
  const right = gaugeOf(id);
  if (gauge === right) return null;
  if (right === "vista") return "Acá no hay una medida que tomar: hay que mirar la pieza.";
  if (gauge === "vista") return "A simple vista no se ven centésimas: hay que medir.";
  if (gauge === "calibre") return right === "laminas" ? "El calibre no entra en esa separación." : "El calibre aprecia 0,05 mm: no alcanza para saber si pasó el límite.";
  if (gauge === "laminas") return "Las láminas miden separaciones, no diámetros ni largos.";
  if (gauge === "interior") return "El reloj de interiores mide agujeros.";
  return "El micrómetro mide por fuera y acá no entra.";
}

/* Abrir y cerrar: al cerrar se renueva lo que el paso trae nuevo; el que lo arregla se devuelve. */
export function openStep(s: BikeState, step: OpenStep): BikeState {
  return { ...s, open: [...s.open, step], oil: false, start: false };
}

export function closeStep(s: BikeState, step: OpenStep): { state: BikeState; cured: PartId | null } {
  let state: BikeState = { ...s, open: s.open.filter((x) => x !== step) };
  let cured: PartId | null = null;
  for (const part of RENEWS[step]) {
    const r = replacePart(state, part);
    state = r.state;
    cured = cured ?? (r.needed ? part : null);
  }
  return { state, cured };
}

/* Un trabajo: sacar lo que haga falta, cambiar la pieza, cubrir lo que va adentro y volver a armar. */
export function doJob(s: BikeState, part: PartId): { state: BikeState; needed: boolean; cured: PartId | null; steps: OpenStep[] } {
  const steps = missing(s.open, REACH[part] ?? null);
  const main = replacePart(s, part);
  let state = main.state;
  let cured: PartId | null = null;
  for (const other of COVERS[part] ?? []) {
    const r = replacePart(state, other);
    state = r.state;
    cured = cured ?? (r.needed ? other : null);
  }
  for (const step of steps) {
    for (const renewed of RENEWS[step]) {
      const r = replacePart(state, renewed);
      state = r.state;
      cured = cured ?? (r.needed ? renewed : null);
    }
  }
  return { state: part === "cilindro" ? { ...state, oversize: true } : state, needed: main.needed, cured, steps };
}
