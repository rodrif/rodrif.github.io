import type { FaultId } from "./circuit.ts";

/* Estado mecánico del motor. Del manual: compresión y holguras. El resto son valores de práctica. */
export const COMPRESSION = 1402;
export const GAPS = { adm: 0.08, esc: 0.12 };
export type Valve = keyof typeof GAPS;
export const START_MIN = 750;
export const POWER_MIN = 1100;

export type LeakPath = "ninguna" | "carburador" | "escape" | "respiradero" | "junta";
export type Marks = "alineadas" | "corridas" | "cadena floja";
type Mech = {
  /* Compresión en seco y con aceite en el cilindro, en kPa. */
  dry: number;
  wet: number;
  leak: { percent: number; path: LeakPath };
  gaps: Record<Valve, number>;
  marks: Marks;
  noise: boolean;
  smoke: boolean;
  ping: boolean;
  backfire: boolean;
  weak: boolean;
};

const SOUND: Mech = { dry: COMPRESSION, wet: 1450, leak: { percent: 5, path: "ninguna" }, gaps: GAPS, marks: "alineadas", noise: false, smoke: false, ping: false, backfire: false, weak: false };

const FAULTS: Partial<Record<FaultId, Partial<Mech>>> = {
  "apretada-adm": { dry: 860, wet: 880, leak: { percent: 35, path: "carburador" }, gaps: { ...GAPS, adm: 0 } },
  "apretada-esc": { dry: 900, wet: 920, leak: { percent: 30, path: "escape" }, gaps: { ...GAPS, esc: 0 } },
  "floja-adm": { gaps: { ...GAPS, adm: 0.3 }, noise: true },
  "floja-esc": { gaps: { ...GAPS, esc: 0.35 }, noise: true },
  "valvula-adm": { dry: 560, wet: 580, leak: { percent: 60, path: "carburador" } },
  "valvula-esc": { dry: 380, wet: 400, leak: { percent: 80, path: "escape" } },
  "valvula-adm-leve": { dry: 930, wet: 950, leak: { percent: 30, path: "carburador" } },
  "valvula-esc-leve": { dry: 880, wet: 900, leak: { percent: 35, path: "escape" } },
  segmentos: { dry: 1130, wet: 1370, leak: { percent: 25, path: "respiradero" }, smoke: true },
  "segmentos-rotos": { dry: 520, wet: 960, leak: { percent: 65, path: "respiradero" } },
  "junta-culata": { dry: 830, wet: 940, leak: { percent: 40, path: "junta" } },
  distribucion: { dry: 690, wet: 710, marks: "corridas", backfire: true },
  tensor: { marks: "cadena floja", noise: true },
  retenes: { smoke: true },
  carbonilla: { dry: 1750, wet: 1790, ping: true },
  "cilindro-gastado": { dry: 1120, wet: 1350, leak: { percent: 28, path: "respiradero" }, smoke: true },
  "piston-gastado": { dry: 1140, wet: 1360, leak: { percent: 24, path: "respiradero" }, smoke: true },
  "culata-alabeada": { dry: 850, wet: 960, leak: { percent: 38, path: "junta" } },
  guias: { smoke: true },
  "leva-gastada": { weak: true },
};

export const mechanics = (fault: FaultId | null): Mech => ({ ...SOUND, ...(fault ? FAULTS[fault] : undefined) });
export const isMechanical = (fault: FaultId) => fault in FAULTS;
export const MECHANICAL = Object.keys(FAULTS) as FaultId[];

/* Con el acelerador cerrado entra poco aire y la medida engaña. */
const CLOSED_THROTTLE = 0.65;
export function pressure(fault: FaultId | null, { throttleOpen, oil }: { throttleOpen: boolean; oil: boolean }) {
  const m = mechanics(fault);
  return Math.round(((oil ? m.wet : m.dry) * (throttleOpen ? 1 : CLOSED_THROTTLE)) / 10) * 10;
}

/* Un manómetro no distingue una causa de otra: solo dice si es alta, normal o baja, y si el aceite la sube. */
export type Band = "alta" | "normal" | "baja";
export const band = (kpa: number): Band => (kpa > 1600 ? "alta" : kpa >= 1250 ? "normal" : "baja");
export const OIL_RISE = 100;
export const oilRaises = (fault: FaultId | null) => mechanics(fault).wet - mechanics(fault).dry > OIL_RISE;

export const BLADES = [0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.3];
export type Fit = "no entra" | "roza apenas" | "pasa floja";
export function feel(fault: FaultId | null, valve: Valve, blade: number): Fit {
  const gap = mechanics(fault).gaps[valve];
  return blade > gap + 0.001 ? "no entra" : blade > gap - 0.015 ? "roza apenas" : "pasa floja";
}
