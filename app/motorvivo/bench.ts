import { solve, type Element } from "./simulador/solver.ts";

/* Banco del tester: batería, fusible, llave, lámpara y chapa, con una falla a la vez. */
export type BenchFault = "sana" | "fusible" | "cortado" | "corto" | "masa" | "contacto";
export type BenchPoint = "bateria" | "fusible" | "llave" | "entrada" | "salida" | "masa";
export type BenchState = { key: boolean; mode: "V" | "Ω"; red: BenchPoint | null; black: BenchPoint | null; fault: BenchFault };
export const benchPoints: { id: BenchPoint; name: string }[] = [
  { id: "bateria", name: "Batería +" },
  { id: "fusible", name: "Después del fusible" },
  { id: "llave", name: "Después de la llave" },
  { id: "entrada", name: "Entrada de la lámpara" },
  { id: "salida", name: "Salida de la lámpara" },
  { id: "masa", name: "Chapa (masa)" },
];
export const benchFaults: { id: BenchFault; name: string; why: string }[] = [
  { id: "sana", name: "Ninguna", why: "Todo está sano." },
  { id: "fusible", name: "Fusible quemado", why: "Había tensión antes del fusible y no después. No hay ningún cable tocando la chapa." },
  { id: "cortado", name: "Cable cortado entre la llave y la lámpara", why: "La tensión sale de la llave y no llega a la lámpara. Sin llave, ese cable marca OL." },
  { id: "corto", name: "Cable a masa después de la llave", why: "El cable toca la chapa, y por eso se quemó el fusible. Sin llave, contra la chapa marca casi 0." },
  { id: "masa", name: "Cable de masa cortado", why: "La tensión llega, atraviesa la lámpara y queda en la salida: ahí marca 12 V en lugar de 0." },
  { id: "contacto", name: "Masa con mal contacto", why: "La lámpara prende apenas. En su salida se pierden varios voltios." },
];
const LAMP = 7;
const BATTERY = 12.6;
const DIRTY = 12;

function elements(s: BenchState, cold: boolean): Element[] {
  const els: Element[] = [];
  const r = (a: string, b: string, ohms: number) => els.push({ kind: "r", id: `${els.length}`, a, b, ohms });
  if (!cold) els.push({ kind: "v", id: "bat", a: "bateria", b: "masa", volts: BATTERY, ohms: 0.02 });
  /* Con un corto, el fusible ya se quemó. */
  if (s.fault !== "fusible" && s.fault !== "corto") r("bateria", "fusible", 0.02);
  if (s.key) r("fusible", "llave", 0.02);
  if (s.fault !== "cortado") r("llave", "entrada", 0.05);
  if (s.fault === "corto") r("llave", "masa", 0.05);
  r("entrada", "salida", LAMP);
  if (s.fault !== "masa") r("salida", "masa", s.fault === "contacto" ? DIRTY : 0.05);
  return els;
}
export function benchLight(s: BenchState): "apagada" | "débil" | "encendida" {
  const v = solve(elements(s, false), "masa").volts;
  const across = v("entrada") - v("salida");
  return across > 10 ? "encendida" : across > 2 ? "débil" : "apagada";
}
export type BenchReading = { kind: "V"; value: number } | { kind: "Ω"; value: number } | { kind: "OL" } | { kind: "tension" } | { kind: "faltan" };
export function benchMeasure(s: BenchState): BenchReading {
  const { red, black } = s;
  if (!red || !black) return { kind: "faltan" };
  const v = solve(elements(s, false), "masa").volts;
  const at = (p: BenchPoint) => (p === "masa" ? 0 : v(p));
  if (s.mode === "V") return { kind: "V", value: at(red) - at(black) };
  if (red === black) return { kind: "Ω", value: 0 };
  if (Math.abs(at(red)) > 0.05 || Math.abs(at(black)) > 0.05) return { kind: "tension" };
  const amps = 1e-4;
  const o = solve([...elements(s, true), { kind: "r", id: "tester", a: red, b: black, ohms: 1e7 }, { kind: "i", id: "prueba", a: red, b: black, amps }], "masa").volts;
  const ohms = ((red === "masa" ? 0 : o(red)) - (black === "masa" ? 0 : o(black))) / amps;
  return ohms > 1e6 ? { kind: "OL" } : { kind: "Ω", value: Math.max(0, ohms) };
}

/* Sensor de temperatura visto por una central: 5 V a través de una resistencia interna. */
export type WireState = "sano" | "cortado" | "masa" | "miente";
export function sensorView(real: number, wire: WireState) {
  const ohmsAt = (t: number) => 2500 * Math.exp(3600 * (1 / (t + 273.15) - 1 / 293.15));
  const PULL = 1700;
  const ohms = wire === "miente" ? ohmsAt(20) : ohmsAt(real);
  const volts = wire === "cortado" ? 5 : wire === "masa" ? 0 : (5 * ohms) / (ohms + PULL);
  const code = volts > 4.8 ? "alta" : volts < 0.1 ? "baja" : null;
  const believes = volts >= 4.8 ? -40 : volts <= 0.1 ? 180 : wire === "miente" ? 20 : real;
  /* Ante un dato imposible, enciende el ventilador para cuidar el motor. */
  return { volts, code, believes, fan: code !== null || believes >= 95 } as const;
}
