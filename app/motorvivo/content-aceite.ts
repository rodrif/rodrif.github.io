import type { Question } from "./content";

export type OilSetup = { level: "normal" | "bajo"; radiator: boolean; jet: boolean };

export const initialOil: OilSetup = { level: "normal", radiator: false, jet: false };

/* Modelo didáctico en régimen exigido. */
export function temperatures({ level, radiator, jet }: OilSetup) {
  const low = level === "bajo" ? 30 : 0;
  return {
    oil: 130 + low - (radiator ? 25 : 0) + (jet ? 5 : 0),
    piston: 290 + low - (radiator ? 10 : 0) - (jet ? 40 : 0),
  };
}

export const modelNote = "Las temperaturas son de un modelo de práctica, no de un motor real.";

export const route: { id: string; name: string; text: string }[] = [
  { id: "carter", name: "Cárter", text: "El aceite se junta abajo. Las aletas del cárter ya entregan parte del calor al aire." },
  { id: "bomba", name: "Bomba", text: "Aspira el aceite y lo manda a presión." },
  { id: "radiador", name: "Radiador de aceite", text: "Es un intercambiador aceite-aire, presente en algunos motores." },
  { id: "culata", name: "Culata", text: "Baña levas, válvulas y asientos, donde saca mucho calor." },
  { id: "piston", name: "Chorro al pistón", text: "Un inyector rocía aceite por debajo del pistón para enfriar su cabeza." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "El aceite también enfría", paragraphs: ["En un 4 tiempos, el aceite que lubrica también lleva calor desde la culata, las válvulas, los cilindros y los pistones hasta el cárter."] },
  { title: "Ayudas", paragraphs: ["Algunos motores agregan un radiador de aceite. Otros rocían aceite debajo del pistón, una de las piezas que más calor recibe.", "Con ese chorro el pistón trabaja más fresco y baja el riesgo de detonación; el calor pasa al aceite."] },
  { title: "Cuidarlo", paragraphs: ["Si falta aceite, hay menos para repartir el calor y para lubricar. Controlá el nivel como indica el manual y respetá el tipo y el plazo de cambio."] },
];

export const quiz: Question[] = [
  { prompt: "Además de lubricar, el aceite…", options: [
    { text: "Saca calor de piezas internas", correct: true, feedback: "Llega donde el aire no llega." },
    { text: "Enciende la mezcla", feedback: "Eso lo hace la bujía." },
    { text: "Regula la holgura", feedback: "Solo en sistemas hidráulicos." } ] },
  { prompt: "¿Para qué es el chorro bajo el pistón?", options: [
    { text: "Para enfriar la cabeza del pistón", correct: true, feedback: "Es una zona muy exigida." },
    { text: "Para mezclarlo con la nafta", feedback: "No debe quemarse en un 4T." },
    { text: "Para limpiar la bujía", feedback: "No llega a la bujía." } ] },
  { prompt: "¿Qué hace un radiador de aceite?", options: [
    { text: "Entrega calor del aceite al aire", correct: true, feedback: "Es un intercambiador aceite-aire." },
    { text: "Filtra la nafta", feedback: "No tiene relación." },
    { text: "Da presión", feedback: "La presión la da la bomba." } ] },
  { prompt: "¿Qué pasa con el nivel bajo?", options: [
    { text: "Sube la temperatura y se arriesga la lubricación", correct: true, feedback: "Hay menos aceite para absorber y repartir calor." },
    { text: "El motor se enfría", feedback: "Es al revés." },
    { text: "Solo cambia el consumo de nafta", feedback: "El daño puede ser grave." } ] },
  { prompt: "¿En qué motor el aceite recircula desde el cárter?", options: [
    { text: "En el de 4 tiempos", correct: true, feedback: "En el 2T clásico se quema con la mezcla." },
    { text: "En el 2T con mezcla", feedback: "Ese aceite no vuelve al depósito." },
    { text: "En ninguno", feedback: "El 4T lo recircula." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Después de un viaje largo con calor, un cliente nota olor fuerte y ruido en un motor refrigerado por aire y aceite.",
  steps: [
    { prompt: "¿Qué comprobás primero?", options: [
      { text: "El nivel de aceite, siguiendo el procedimiento del manual", correct: true, feedback: "Es rápido y el riesgo de seguir sin aceite es alto." },
      { text: "El nivel de refrigerante líquido", feedback: "No tiene." },
      { text: "El faro", feedback: "No tiene relación." } ] },
    { data: "El aceite está muy por debajo del mínimo y el radiador de aceite está húmedo en una unión.", prompt: "¿Qué corresponde?", options: [
      { text: "Reparar la pérdida, completar o cambiar el aceite y verificar que no haya daño antes de entregar", correct: true, feedback: "Completar sin reparar repite el problema." },
      { text: "Solo completar y entregar", feedback: "La pérdida sigue." },
      { text: "Anular el radiador sin revisar", feedback: "Se perdería refrigeración." } ] },
  ],
};
