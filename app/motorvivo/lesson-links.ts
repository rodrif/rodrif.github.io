/* Qué lección hace falta para cada caso, y al revés. */
export type Sim = "red" | "sistemas" | "carburador" | "inyeccion";
export const simLinks: Record<Sim, { href: string; name: string }> = {
  red: { href: "/motorvivo/simulador/auto", name: "Auto: red CAN" },
  sistemas: { href: "/motorvivo/simulador/sistemas", name: "Auto: sistemas" },
  carburador: { href: "/motorvivo/simulador", name: "Moto a carburador" },
  inyeccion: { href: "/motorvivo/simulador/inyeccion", name: "Moto a inyección" },
};
const BASE = ["buscar-fallas", "electricidad-basica", "tester", "leer-circuitos", "tipos-de-falla"];
const AUTO = [...BASE, "osciloscopio", "centrales-y-sensores", "escaner"];
/* Lecciones propias de cada grupo de casos: [último caso del grupo, lecciones]. */
const GROUPS: Record<Sim, { base: string[]; own: [number, string[]][] }> = {
  red: { base: AUTO, own: [[8, ["can"]], [14, ["can", "carroceria"]]] },
  sistemas: { base: AUTO, own: [[3, ["acelerador-electronico"]], [5, ["abs-ruedas"]], [8, ["direccion-electrica"]], [13, ["cuatro-cilindros"]], [18, ["mezcla-sensores"]]] },
  carburador: { base: BASE, own: [[8, ["circuito-arranque"]], [16, ["circuito-luces"]], [24, ["medir-carga"]], [32, ["osciloscopio", "medir-encendido"]], [46, ["medir-motor"]]] },
  inyeccion: { base: [...BASE, "centrales-y-sensores"], own: [[8, ["luz-de-falla", "sensores-moto"]], [16, ["luz-de-falla", "nafta-ralenti"]], [20, ["luz-de-falla", "sensores-moto", "escaner-moto"]]] },
};
/* Lecciones que alcanzan para un caso, en orden de lectura. */
export function lessonsFor(sim: Sim, id: string): string[] {
  const { base, own } = GROUPS[sim];
  return [...base, ...(own.find(([last]) => Number(id) <= last) ?? own[own.length - 1])[1]];
}
/* La que explica el corazón del caso: se enlaza en el informe. */
export const mainLesson = (sim: Sim, id: string) => lessonsFor(sim, id).at(-1)!;

export const practice: Record<string, { sim: Sim; text: string }[]> = {
  "buscar-fallas": [{ sim: "carburador", text: "Casos 1 a 3" }, { sim: "red", text: "Caso 1" }],
  tester: [{ sim: "red", text: "Casos 1 y 2" }, { sim: "carburador", text: "Casos 1 a 8" }],
  "leer-circuitos": [{ sim: "carburador", text: "Casos 1 a 8" }, { sim: "red", text: "Caso 3" }],
  "tipos-de-falla": [{ sim: "red", text: "Casos 2 y 3" }, { sim: "carburador", text: "Casos 5 a 8" }],
  osciloscopio: [{ sim: "red", text: "Casos 4 y 5" }],
  "centrales-y-sensores": [{ sim: "red", text: "Caso 2" }],
  escaner: [{ sim: "red", text: "Casos 1 y 2" }],
  can: [{ sim: "red", text: "Casos 1 a 8" }],
  carroceria: [{ sim: "red", text: "Casos 9 a 14" }],
  "acelerador-electronico": [{ sim: "sistemas", text: "Casos 1 a 3" }],
  "abs-ruedas": [{ sim: "sistemas", text: "Casos 4 y 5" }],
  "direccion-electrica": [{ sim: "sistemas", text: "Casos 6 a 8" }],
  "cuatro-cilindros": [{ sim: "sistemas", text: "Casos 9 a 13" }],
  "mezcla-sensores": [{ sim: "sistemas", text: "Casos 14 a 18" }],
  "circuito-arranque": [{ sim: "carburador", text: "Casos 1 a 8" }],
  "circuito-luces": [{ sim: "carburador", text: "Casos 9 a 16" }],
  "medir-carga": [{ sim: "carburador", text: "Casos 17 a 24" }],
  "medir-encendido": [{ sim: "carburador", text: "Casos 25 a 32" }],
  "medir-motor": [{ sim: "carburador", text: "Casos 33 a 46" }],
  "luz-de-falla": [{ sim: "inyeccion", text: "Casos 1 a 8" }],
  "sensores-moto": [{ sim: "inyeccion", text: "Casos 1 a 8, 18 y 19" }],
  "nafta-ralenti": [{ sim: "inyeccion", text: "Casos 9 a 16" }],
  "escaner-moto": [{ sim: "inyeccion", text: "Casos 17 a 20" }],
};
