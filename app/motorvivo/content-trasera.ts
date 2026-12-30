import type { Question } from "./content";

export type RearState = { load: "piloto" | "acompanante" | "equipaje"; preload: number; rebound: number };

export const initialRear: RearState = { load: "acompanante", preload: 1, rebound: 3 };
export const TRAVEL = 120;
export const loads: { id: RearState["load"]; name: string; weight: number }[] = [
  { id: "piloto", name: "Solo piloto", weight: 0 },
  { id: "acompanante", name: "Con acompañante", weight: 18 },
  { id: "equipaje", name: "Acompañante y equipaje", weight: 30 },
];

/* Modelo de práctica. `sag`: cuánto se hunde con la carga, en mm. */
export function rear({ load, preload, rebound }: RearState) {
  const weight = loads.find((l) => l.id === load)!.weight;
  const sag = 42 + weight - (preload - 1) * 7;
  const height = sag > 45 ? "Muy hundida" : sag < 30 ? "Muy alta" : "Correcta";
  const needed = load === "piloto" ? 2 : load === "acompanante" ? 3 : 4;
  const motion = rebound < needed ? "Rebota" : rebound > needed + 1 ? "Se queda abajo" : "Controlada";
  return { sag, height, motion };
}

export const modelNote = "Modelo de práctica: se buscan entre 30 y 45 mm de hundimiento sobre 120 mm de recorrido. Tu moto puede pedir otros valores.";

export const challenges: { text: string; done: (s: RearState) => boolean }[] = [
  { text: "Dejá la moto correcta y controlada para ir solo.", done: (s) => s.load === "piloto" && rear(s).height === "Correcta" && rear(s).motion === "Controlada" },
  { text: "Ajustala para viajar con acompañante y equipaje.", done: (s) => s.load === "equipaje" && rear(s).height === "Correcta" && rear(s).motion === "Controlada" },
  { text: "Mostrá una trasera que rebota.", done: (s) => rear(s).motion === "Rebota" },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Basculante y amortiguador", paragraphs: ["La rueda trasera se mueve en el extremo de un brazo oscilante. Puede llevar dos amortiguadores o uno solo, a veces con bieletas que lo hacen progresivo."] },
  { title: "Precarga", paragraphs: ["Se aumenta con más carga para que la moto no quede hundida. El hundimiento con el piloto se llama SAG."] },
  { title: "Rebote", paragraphs: ["Controla la velocidad con que la suspensión se estira. Muy abierto, rebota; muy cerrado, no vuelve a tiempo entre baches."] },
];

export const quiz: Question[] = [
  { prompt: "Subís con acompañante. ¿Qué ajustás primero?", options: [
    { text: "Aumentar la precarga", correct: true, feedback: "Recupera altura." }, { text: "Bajar la precarga", feedback: "Se hundiría más." }, { text: "Inflar el doble", feedback: "No se ajusta así." } ] },
  { prompt: "¿Qué controla el rebote?", options: [
    { text: "La velocidad de extensión", correct: true, feedback: "Es el hidráulico al estirarse." }, { text: "La altura de la moto", feedback: "Eso es más de la precarga." }, { text: "El freno trasero", feedback: "Es otro sistema." } ] },
  { prompt: "¿Qué es el SAG?", options: [
    { text: "Cuánto se hunde la suspensión con la carga", correct: true, feedback: "Sirve para ajustar la precarga." }, { text: "El recorrido total", feedback: "Es solo una parte." }, { text: "La presión del neumático", feedback: "No es de la suspensión." } ] },
  { prompt: "Una moto que sigue oscilando después de un bache tiene…", options: [
    { text: "Poco control de rebote o amortiguador gastado", correct: true, feedback: "El hidráulico no frena el resorte." }, { text: "Demasiada compresión de motor", feedback: "No tiene relación." }, { text: "La cadena floja", feedback: "No produce eso." } ] },
  { prompt: "Con dos amortiguadores, los ajustes deben ser…", options: [
    { text: "Iguales a ambos lados", correct: true, feedback: "Para que la rueda trabaje derecha." }, { text: "Distintos", feedback: "Torcería el basculante." }, { text: "No importa", feedback: "Sí importa." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Un cliente dice que la cola de la moto rebota varias veces después de cada bache.",
  steps: [
    { prompt: "¿Qué comprobás?", options: [
      { text: "Fugas en el amortiguador, ajuste de rebote y juego en el basculante", correct: true, feedback: "Son las causas principales." }, { text: "La mezcla del carburador", feedback: "No influye." }, { text: "La batería", feedback: "No influye." } ] },
    { data: "El vástago del amortiguador está mojado de aceite y cambiar el ajuste no produce diferencia.", prompt: "¿Qué recomendás?", options: [
      { text: "Reparar o reemplazar el amortiguador", correct: true, feedback: "Sin aceite no amortigua." }, { text: "Subir la precarga al máximo", feedback: "No repone el control hidráulico." }, { text: "Limpiarlo y entregar", feedback: "Volverá a perder." } ] },
  ],
};
