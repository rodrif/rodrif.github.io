import type { Question } from "./content";

export type ForkState = { braking: boolean; preload: number; oil: "fino" | "normal" | "grueso"; leaking: boolean };

export const initialFork: ForkState = { braking: false, preload: 3, oil: "normal", leaking: false };
export const TRAVEL = 120;

/* Modelo de práctica: `dive` es el recorrido usado en mm y `speed` la rapidez del movimiento. */
export function fork({ braking, preload, oil, leaking }: ForkState) {
  const rest = 45 - preload * 6;
  const dive = Math.max(5, Math.min(TRAVEL, rest + (braking ? 65 : 0) + (leaking ? 20 : 0)));
  const speed = oil === "fino" || leaking ? "rápido" : oil === "grueso" ? "lento" : "controlado";
  return { dive, speed, bottomed: dive >= 110 };
}

export const modelNote = "Recorridos de práctica. Los valores de precarga y aceite de cada moto están en su manual.";

export const challenges: { text: string; done: (s: ForkState) => boolean }[] = [
  { text: "Hacé que la horquilla llegue casi al tope al frenar.", done: (s) => s.braking && fork(s).bottomed },
  { text: "Reducí el hundimiento al frenar a 80 mm o menos, sin fugas.", done: (s) => s.braking && !s.leaking && fork(s).dive <= 80 },
  { text: "Lográ que se mueva lento usando otro aceite.", done: (s) => !s.leaking && fork(s).speed === "lento" },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Qué hace", paragraphs: ["Mantiene la rueda delantera apoyada y absorbe las irregularidades. Dos barras se deslizan dentro de dos botellas."] },
  { title: "Resorte y aceite", paragraphs: ["El resorte sostiene el peso. El aceite, al pasar por orificios pequeños, frena el movimiento para que no rebote. La precarga cambia la altura de partida, no la dureza del resorte."] },
  { title: "Retenes", paragraphs: ["Impiden que el aceite salga. Si pierden, la suspensión trabaja mal y el aceite puede llegar al freno."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué parte sostiene el peso?", options: [
    { text: "El resorte", correct: true, feedback: "El aceite controla el movimiento." }, { text: "El retén", feedback: "Solo sella." }, { text: "El manillar", feedback: "Dirige." } ] },
  { prompt: "¿Qué pasa al frenar fuerte?", options: [
    { text: "El peso pasa adelante y la horquilla se hunde", correct: true, feedback: "Es la transferencia de peso." }, { text: "La horquilla se estira", feedback: "Es al revés." }, { text: "Nada", feedback: "Se nota claramente." } ] },
  { prompt: "¿Qué cambia la precarga?", options: [
    { text: "La altura en la que queda la suspensión", correct: true, feedback: "No cambia la constante del resorte." }, { text: "La viscosidad del aceite", feedback: "Para eso se cambia el aceite." }, { text: "El diámetro de la rueda", feedback: "No tiene relación." } ] },
  { prompt: "Con un aceite demasiado fino…", options: [
    { text: "Se mueve rápido y puede rebotar", correct: true, feedback: "Opone poca resistencia." }, { text: "Se vuelve rígida", feedback: "Eso pasaría con uno muy grueso." }, { text: "Se pierde la dirección", feedback: "No es el efecto." } ] },
  { prompt: "Una barra con aceite por fuera indica…", options: [
    { text: "Un retén que pierde", correct: true, feedback: "Hay que repararlo antes de que llegue al freno." }, { text: "Exceso de presión de neumático", feedback: "No tiene relación." }, { text: "Que está bien lubricada", feedback: "No debe mojarse así." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "La horquilla golpea al frenar y una de las barras está aceitosa.",
  steps: [
    { prompt: "¿Qué revisás?", options: [
      { text: "El retén, la superficie de la barra y el estado del freno", correct: true, feedback: "Una barra rayada rompe el retén nuevo." }, { text: "La cadena", feedback: "No influye." }, { text: "El filtro de aire", feedback: "No influye." } ] },
    { data: "El retén está roto, la barra sana y hay aceite en la pinza.", prompt: "¿Qué hacés?", options: [
      { text: "Cambiar retenes, reponer el aceite en ambas barras a la medida del manual y descontaminar o cambiar pastillas", correct: true, feedback: "Las dos barras deben quedar iguales." }, { text: "Agregar aceite solo en la que pierde", feedback: "Seguirá perdiendo." }, { text: "Subir la precarga", feedback: "No repara la fuga." } ] },
  ],
};
