import type { Question } from "./content";

export type ChainState = { slack: number; worn: boolean };

export const initialChain: ChainState = { slack: 45, worn: false };
export const slackRange = { min: 5, max: 70, step: 5 };
export const spec = { min: 25, max: 35 };

export const specNote = "Manual de ejemplo: holgura de 25 a 35 mm, medida en el punto que indica el fabricante. Usá la de tu moto.";

export function chainState({ slack, worn }: ChainState) {
  if (worn) return { name: "Gastada", text: "Eslabones estirados y dientes en punta: cambiá juntos cadena, piñón y corona." };
  if (slack < spec.min) return { name: "Muy tensa", text: "Fuerza rodamientos y se estira antes, sobre todo cuando la suspensión se comprime." };
  if (slack > spec.max) return { name: "Muy floja", text: "Golpea, produce tirones y puede saltar de la corona." };
  return { name: "Correcta", text: "Tiene el juego justo para acompañar a la suspensión." };
}

export const challenges: { text: string; done: (s: ChainState) => boolean }[] = [
  { text: "Regulá la cadena sana según el manual de ejemplo.", done: (s) => !s.worn && s.slack >= spec.min && s.slack <= spec.max },
  { text: "Mostrá una cadena peligrosamente tensa: 15 mm de holgura o menos.", done: (s) => s.slack <= 15 },
  { text: "Mostrá una holgura que permita que la cadena salte: 55 mm o más.", done: (s) => s.slack >= 55 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "La transmisión final", paragraphs: ["Lleva el giro de la caja a la rueda trasera. Lo más común es la cadena, con un piñón delante y una corona atrás. También hay correas y cardán."] },
  { title: "Cuidado", paragraphs: ["Limpiala y lubricala con productos para cadenas, sobre todo después de la lluvia. Hacelo con el motor apagado: nunca gires la rueda con el motor en marcha."] },
  { title: "Holgura y desgaste", paragraphs: ["La cadena necesita cierto juego. Se regula desplazando la rueda trasera, cuidando que quede alineada.", "Si está estirada o los dientes se ven en punta, se cambian las tres piezas juntas."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué es el paso de una cadena?", options: [
    { text: "La distancia entre los ejes de dos rodillos", correct: true, feedback: "Debe coincidir con los piñones." }, { text: "La cantidad de eslabones", feedback: "Eso es el largo." }, { text: "El ancho de la corona", feedback: "No es el paso." } ] },
  { prompt: "¿Qué pasa con una cadena demasiado tensa?", options: [
    { text: "Castiga rodamientos y se desgasta antes", correct: true, feedback: "Necesita juego para la suspensión." }, { text: "Salta de la corona", feedback: "Eso le pasa a la floja." }, { text: "Nada", feedback: "Es dañino." } ] },
  { prompt: "Los dientes de la corona están en punta. ¿Qué cambiás?", options: [
    { text: "Cadena, piñón y corona juntos", correct: true, feedback: "Las piezas gastadas arruinan las nuevas." }, { text: "Solo la cadena", feedback: "Se gastaría enseguida." }, { text: "Solo la corona", feedback: "La cadena vieja la dañaría." } ] },
  { prompt: "En un eslabón de enganche con clip, el extremo abierto va…", options: [
    { text: "En contra del sentido de avance de la cadena", correct: true, feedback: "Así es difícil que se salga." }, { text: "A favor del avance", feedback: "Podría engancharse y salirse." }, { text: "Hacia cualquier lado", feedback: "La posición importa." } ] },
  { prompt: "¿Cómo se lubrica la cadena?", options: [
    { text: "Con el motor apagado, girando la rueda a mano", correct: true, feedback: "Así no atrapa dedos ni trapos." }, { text: "Con una marcha puesta y el motor en marcha", feedback: "Es muy peligroso." }, { text: "No se lubrica", feedback: "No tiene circuito de aceite." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto da tirones a baja velocidad y se oye un golpeteo atrás.",
  steps: [
    { prompt: "¿Qué revisás primero?", options: [
      { text: "Holgura, estado y alineación de la cadena, con el motor apagado", correct: true, feedback: "Es lo más probable y visible." }, { text: "Los segmentos", feedback: "No producen golpeteo atrás." }, { text: "El faro", feedback: "No tiene relación." } ] },
    { data: "La holgura cambia mucho al girar la rueda: en un punto queda tensa y en otro floja.", prompt: "¿Qué indica?", options: [
      { text: "Estiramiento desparejo: cambiar el kit de transmisión", correct: true, feedback: "Regular no corrige eslabones estirados." }, { text: "Que hay que tensar al máximo", feedback: "El punto tenso quedaría forzado." }, { text: "Que falta aire", feedback: "No explica la variación." } ] },
  ],
};
