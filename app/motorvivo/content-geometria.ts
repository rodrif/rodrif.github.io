import type { Question } from "./content";

export type Geometry = { rake: number; wheelbase: number };

export const initialGeometry: Geometry = { rake: 27, wheelbase: 1400 };
export const WHEEL_RADIUS = 300;
export const OFFSET = 35;

export const controls = {
  rake: { label: "Ángulo de dirección (desde la vertical)", unit: "°", min: 22, max: 34, step: 1 },
  wheelbase: { label: "Distancia entre ejes", unit: "mm", min: 1250, max: 1650, step: 25 },
};

/* Avance en mm según la geometría de la dirección. */
export function trail({ rake }: Geometry) {
  const a = (rake * Math.PI) / 180;
  return Math.round((WHEEL_RADIUS * Math.sin(a) - OFFSET) / Math.cos(a));
}

export function character(g: Geometry) {
  const score = (g.rake - 27) * 25 + (g.wheelbase - 1425);
  if (score <= -90) return { name: "Ágil", text: "Gira con facilidad, pero es más nerviosa a alta velocidad." };
  if (score >= 90) return { name: "Estable", text: "Mantiene bien la línea recta, pero cuesta más meterla en las curvas." };
  return { name: "Equilibrada", text: "Un punto medio entre agilidad y aplomo." };
}

export const modelNote = "Modelo simplificado, con rueda y desplazamiento de horquilla fijos. En una moto real influyen muchas más cosas.";

export const challenges: { text: string; done: (g: Geometry) => boolean }[] = [
  { text: "Armá una moto ágil, como una deportiva de circuito corto.", done: (g) => character(g).name === "Ágil" },
  { text: "Armá una moto muy estable, como una custom.", done: (g) => g.rake >= 31 && g.wheelbase >= 1550 },
  { text: "Lográ un avance de entre 90 y 100 mm.", done: (g) => trail(g) >= 90 && trail(g) <= 100 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "El chasis", paragraphs: ["Une dirección, motor y suspensiones. Puede ser de cuna simple o desdoblada, que rodea el motor, o abierto, como en muchos ciclomotores y scooters. En varios diseños el motor forma parte de la estructura."] },
  { title: "Ángulo y avance", paragraphs: ["El ángulo de dirección es la inclinación de la columna. El avance es la distancia en el suelo entre donde apunta ese eje y donde apoya la rueda: ayuda a que la rueda vuelva sola al centro."] },
  { title: "Distancia entre ejes", paragraphs: ["Más larga, más aplomo en recta. Más corta, giros más rápidos. Cada tipo de moto busca su equilibrio."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué recibe la pipa de dirección?", options: [
    { text: "La horquilla", correct: true, feedback: "Gira sobre sus rodamientos." }, { text: "El escape", feedback: "Se sujeta en otra parte." }, { text: "La corona", feedback: "Va en la rueda trasera." } ] },
  { prompt: "Más distancia entre ejes suele dar…", options: [
    { text: "Más estabilidad en recta", correct: true, feedback: "A cambio de menos agilidad." }, { text: "Más potencia", feedback: "No cambia el motor." }, { text: "Giros más rápidos", feedback: "Es al revés." } ] },
  { prompt: "¿Para qué sirve el avance?", options: [
    { text: "Para que la dirección tienda a centrarse", correct: true, feedback: "La rueda va como arrastrada detrás del eje de giro." }, { text: "Para frenar más", feedback: "No es un freno." }, { text: "Para adelantar la chispa", feedback: "Ese es el avance del encendido." } ] },
  { prompt: "¿Qué chasis es típico de un scooter?", options: [
    { text: "Uno abierto, que deja el paso libre", correct: true, feedback: "Permite apoyar los pies y subir fácil." }, { text: "Una doble viga de aluminio", feedback: "Es propio de deportivas." }, { text: "Ninguno", feedback: "Todos tienen." } ] },
  { prompt: "Después de una caída la moto tira hacia un lado. ¿Qué se verifica?", options: [
    { text: "Alineación de ruedas, horquilla y chasis", correct: true, feedback: "Con medición, no a ojo." }, { text: "Solo el aceite", feedback: "No explica que tire." }, { text: "La bujía", feedback: "No tiene relación." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Tras pegar contra un cordón, el manillar queda torcido cuando la moto va derecha.",
  steps: [
    { prompt: "¿Qué hacés primero?", options: [
      { text: "Inspeccionar llanta, horquilla, tijas y alineación antes de usarla", correct: true, feedback: "El golpe puede haber dañado varias piezas." }, { text: "Acostumbrarse a manejar así", feedback: "Es inseguro." }, { text: "Doblar el manillar para el otro lado", feedback: "Oculta el problema." } ] },
    { data: "Las tijas están giradas respecto de las barras; llanta y barras están derechas al medirlas.", prompt: "¿Qué corresponde?", options: [
      { text: "Aflojar, alinear y apretar al par del manual; probar y revisar rodamientos de dirección", correct: true, feedback: "El par correcto es importante." }, { text: "Soldar el chasis", feedback: "No hay indicios de daño ahí." }, { text: "Cambiar el neumático", feedback: "No está torcido por eso." } ] },
  ],
};
