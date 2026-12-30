import type { Question } from "./content";

export type ExhaustState = { ratio: number; catalystTemp: number; catalyst: boolean };

export const initialExhaust: ExhaustState = { ratio: 13.8, catalystTemp: 100, catalyst: true };

export const controls = {
  ratio: { label: "Mezcla aire : nafta", min: 12, max: 17, step: 0.1 },
  catalystTemp: { label: "Temperatura del catalizador (°C)", min: 50, max: 600, step: 50 },
};

export const LIGHT_OFF = 300;

export type Level = "bajo" | "medio" | "alto";
export const gases = ["CO", "HC", "NOx"] as const;

const level = (value: number): Level => (value >= 70 ? "alto" : value >= 30 ? "medio" : "bajo");

/* Modelo didáctico, en escala relativa de 0 a 100. */
export function exhaust({ ratio, catalystTemp, catalyst }: ExhaustState) {
  const rich = Math.max(0, 14.7 - ratio);
  const lean = Math.max(0, ratio - 14.7);
  const raw = {
    CO: Math.min(100, 35 + rich * 30 - lean * 8),
    HC: Math.min(100, 35 + rich * 20 + Math.max(0, lean - 1.3) * 30),
    NOx: Math.max(10, 75 - rich * 25 - Math.max(0, lean - 1) * 20),
  };
  const working = catalyst && catalystTemp >= LIGHT_OFF;
  const window = ratio >= 14.5 && ratio <= 14.9;
  const efficiency = {
    CO: working ? (ratio >= 14.5 ? 0.9 : 0.4) : 0,
    HC: working ? (ratio >= 14.5 ? 0.9 : 0.4) : 0,
    NOx: working ? (ratio <= 14.9 ? 0.9 : 0.2) : 0,
  };
  const values = Object.fromEntries(
    gases.map((gas) => {
      const value = Math.round(raw[gas] * (1 - efficiency[gas]));
      return [gas, { value, level: level(value) }];
    }),
  ) as Record<(typeof gases)[number], { value: number; level: Level }>;
  return { values, working, window };
}

export const modelNote = "Los valores son relativos, de práctica. No son mediciones ni límites legales.";

export const challenges: { text: string; done: (s: ExhaustState) => boolean }[] = [
  { text: "Dejá los tres gases en nivel bajo.", done: (s) => gases.every((g) => exhaust(s).values[g].level === "bajo") },
  { text: "Mostrá un escape con CO alto.", done: (s) => exhaust(s).values.CO.level === "alto" },
  { text: "Con mezcla entre 14,5 y 14,9, mostrá por qué contamina un motor recién arrancado.", done: (s) => exhaust(s).window && s.catalyst && s.catalystTemp < LIGHT_OFF },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Qué sale por el escape", paragraphs: ["Además de dióxido de carbono y agua salen monóxido de carbono (CO), muy tóxico; hidrocarburos sin quemar (HC) y óxidos de nitrógeno (NOx), que se forman a alta temperatura. Nunca dejes un motor en marcha en un lugar cerrado."] },
  { title: "El catalizador de tres vías", paragraphs: ["Es un panal con metales nobles. Convierte CO en dióxido de carbono, HC en agua y dióxido de carbono, y NOx en nitrógeno.", "Trabaja bien solo caliente y con la mezcla muy cerca de la ideal."] },
  { title: "La sonda lambda", paragraphs: ["Mide el oxígeno en el escape. Con ese dato, la inyección corrige la mezcla continuamente: es el lazo cerrado."] },
  { title: "Las normas", paragraphs: ["En la Unión Europea, Euro 5 limita para motos con motor de chispa el CO a 1000 mg/km, los HC a 100 y los NOx a 60. Euro 5+, desde 2024-2025, suma un diagnóstico a bordo que también vigila el catalizador. En otros países las exigencias pueden ser distintas."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué gas es especialmente peligroso en un taller cerrado?", options: [
    { text: "Monóxido de carbono", correct: true, feedback: "No se huele y puede ser mortal." },
    { text: "Nitrógeno", feedback: "Es la mayor parte del aire." },
    { text: "Vapor de agua", feedback: "No es tóxico." } ] },
  { prompt: "¿Cuándo funciona el catalizador?", options: [
    { text: "Cuando alcanza temperatura", correct: true, feedback: "En frío casi no convierte." },
    { text: "Desde el primer segundo", feedback: "Necesita calentarse." },
    { text: "Solo con el motor apagado", feedback: "Necesita gases calientes." } ] },
  { prompt: "¿Qué mide la sonda lambda?", options: [
    { text: "El oxígeno del escape", correct: true, feedback: "Con eso la central corrige la mezcla." },
    { text: "La presión de aceite", feedback: "No está en ese circuito." },
    { text: "Las vueltas del motor", feedback: "Para eso hay otro sensor." } ] },
  { prompt: "¿Qué gas favorecen las temperaturas muy altas de combustión?", options: [
    { text: "Óxidos de nitrógeno", correct: true, feedback: "El nitrógeno del aire se oxida." },
    { text: "Plomo", feedback: "Venía de aditivos de la nafta." },
    { text: "Vapor de nafta del tanque", feedback: "No se forma en la combustión." } ] },
  { prompt: "¿Qué puede dañar un catalizador?", options: [
    { text: "Fallas de encendido que mandan nafta al escape", correct: true, feedback: "La nafta se quema dentro y lo sobrecalienta." },
    { text: "Usar la moto en ruta", feedback: "Es una condición normal." },
    { text: "Cambiar el aceite", feedback: "Es mantenimiento." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto con inyección y catalizador no pasa el control de gases: el CO está alto. Gasta más que antes.",
  steps: [
    { prompt: "¿Qué revisás primero?", options: [
      { text: "Códigos de falla, filtro de aire y señal de la sonda lambda", correct: true, feedback: "Hay que saber por qué la mezcla está rica antes de culpar al catalizador." },
      { text: "Cambiar el catalizador directamente", feedback: "Es caro y puede volver a fallar si no se corrige la causa." },
      { text: "Sacar el catalizador", feedback: "Empeora las emisiones y es ilegal en muchos lugares." } ] },
    { data: "La sonda lambda no cambia su señal aunque se acelere. Tiene el cable quemado contra el escape.", prompt: "¿Qué hacés?", options: [
      { text: "Reparar o cambiar la sonda, asegurar el cable y volver a medir", correct: true, feedback: "Sin sonda, la central no corrige la mezcla." },
      { text: "Borrar el código y entregar", feedback: "Va a volver a aparecer." },
      { text: "Desconectar la luz de falla", feedback: "Oculta el problema." } ] },
  ],
};
