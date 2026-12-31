/* Qué lección hace falta para cada caso, y al revés. */
export type Sim = "red" | "sistemas" | "carburador" | "inyeccion";
export const simLinks: Record<Sim, { href: string; name: string }> = {
  red: { href: "/motorvivo/simulador/auto", name: "Auto: red CAN" },
  sistemas: { href: "/motorvivo/simulador/sistemas", name: "Auto: sistemas" },
  carburador: { href: "/motorvivo/simulador", name: "Moto a carburador" },
  inyeccion: { href: "/motorvivo/simulador/inyeccion", name: "Moto a inyección" },
};
const BASE = ["buscar-fallas", "electricidad-basica", "tester", "leer-circuitos", "tipos-de-falla"];
const NET = [...BASE, "osciloscopio", "centrales-y-sensores", "escaner", "can"];
/* Lecciones que alcanzan para un caso. Los otros simuladores todavía tienen solo la base. */
export function lessonsFor(sim: Sim, id: string): { lessons: string[]; complete: boolean } {
  if (sim === "red") return { lessons: Number(id) > 8 ? [...NET, "carroceria"] : NET, complete: true };
  if (sim === "sistemas") return { lessons: [...BASE, "osciloscopio", "centrales-y-sensores", "escaner"], complete: false };
  return { lessons: BASE, complete: false };
}
/* La que explica el corazón del caso: se enlaza en el informe. */
export const mainLesson = (sim: Sim, id: string) => lessonsFor(sim, id).lessons.at(-1)!;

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
};
