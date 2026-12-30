import type { Question } from "./content";

export type ClutchFault = "ninguna" | "gastado" | "sin-juego" | "flojo";
export type ClutchState = { lever: number; load: "suave" | "fondo"; fault: ClutchFault };

export const initialClutch: ClutchState = { lever: 0, load: "suave", fault: "ninguna" };

export const faults: { id: ClutchFault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "gastado", name: "Discos gastados" },
  { id: "sin-juego", name: "Cable sin juego" },
  { id: "flojo", name: "Cable muy flojo" },
];

/* Modelo didáctico. `lever`: 0 suelta, 100 apretada. Devuelve cuánto aprietan los discos (0 a 1). */
export function clutch({ lever, load, fault }: ClutchState) {
  const effective = fault === "sin-juego" ? lever + 35 : fault === "flojo" ? lever - 45 : lever;
  const grip = Math.min(1, Math.max(0, (70 - effective) / 40));
  const capacity = fault === "gastado" ? grip * 0.6 : grip;
  const demand = load === "fondo" ? 0.9 : 0.4;
  const state = grip === 0 ? "Desacoplado" : capacity >= demand ? "Acoplado" : grip === 1 ? "Patina" : "Punto de fricción";
  return { grip, state };
}

export const challenges: { text: string; done: (s: ClutchState) => boolean }[] = [
  { text: "Con el embrague sano, buscá el punto de fricción.", done: (s) => s.fault === "ninguna" && clutch(s).state === "Punto de fricción" },
  { text: "Hacé que patine con la maneta completamente suelta.", done: (s) => s.lever === 0 && clutch(s).state === "Patina" },
  { text: "Mostrá un embrague que sigue arrastrando con la maneta apretada a fondo.", done: (s) => s.lever === 100 && clutch(s).grip > 0 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Para qué está", paragraphs: ["Une o separa el motor de la caja. Permite arrancar desde parado con suavidad y cambiar de marcha."] },
  { title: "Discos", paragraphs: ["La campana recibe el giro del motor y lleva discos con material de fricción. La maza, unida a la caja, lleva discos lisos intercalados. Unos resortes aprietan el conjunto.", "Al apretar la maneta se separan los discos y deja de transmitirse el giro."] },
  { title: "Juego del mando", paragraphs: ["La maneta necesita un pequeño recorrido libre. Sin juego, el embrague no termina de acoplar; con demasiado, no termina de separar. El valor está en el manual."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué pasa al apretar la maneta del embrague?", options: [
    { text: "Se separan los discos", correct: true, feedback: "El motor queda desacoplado de la caja." }, { text: "Se frena la rueda", feedback: "Para eso están los frenos." }, { text: "Se apaga el motor", feedback: "El motor sigue girando." } ] },
  { prompt: "¿Quién aprieta los discos con la maneta suelta?", options: [
    { text: "Los resortes", correct: true, feedback: "Empujan el plato de presión." }, { text: "El cable", feedback: "El cable los libera." }, { text: "La cadena", feedback: "Está después de la caja." } ] },
  { prompt: "El motor sube de vueltas y la moto casi no acelera. ¿Qué pasa?", options: [
    { text: "El embrague patina", correct: true, feedback: "Parte del giro no se transmite." }, { text: "El embrague no desacopla", feedback: "Eso se nota al cambiar o al parar." }, { text: "La cadena está tensa", feedback: "No produce ese síntoma." } ] },
  { prompt: "En un embrague multidisco en baño de aceite, ¿qué aceite usás?", options: [
    { text: "El que indica el manual para motos con embrague húmedo", correct: true, feedback: "Algunos aditivos lo hacen patinar." }, { text: "Cualquier aceite de auto", feedback: "Puede traer antifricción." }, { text: "Grasa", feedback: "No se usa ahí." } ] },
  { prompt: "La moto quiere avanzar con la maneta a fondo. ¿Qué revisás primero?", options: [
    { text: "El juego del cable o mando", correct: true, feedback: "Si sobra, no llega a separar." }, { text: "La presión de los neumáticos", feedback: "No influye." }, { text: "La bujía", feedback: "No influye." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Al acelerar fuerte en cuarta, las vueltas suben de golpe pero la velocidad casi no cambia.",
  steps: [
    { prompt: "¿Qué verificás primero?", options: [
      { text: "El juego de la maneta y qué aceite se usó", correct: true, feedback: "Se revisa sin desarmar." }, { text: "Desarmar la caja", feedback: "Todavía no hay motivo." }, { text: "La cadena de distribución", feedback: "No produce ese síntoma." } ] },
    { data: "El juego es correcto y el aceite es el indicado. La moto tiene muchos kilómetros.", prompt: "¿Qué corresponde?", options: [
      { text: "Desarmar el embrague y medir discos y resortes contra el manual", correct: true, feedback: "El desgaste se confirma midiendo." }, { text: "Quitar todo el juego del cable", feedback: "Patinaría más." }, { text: "Poner un aceite más espeso", feedback: "No repone el material gastado." } ] },
  ],
};
