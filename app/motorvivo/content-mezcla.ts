import type { Question } from "./content";

export const STOICH = 14.9;
export const range = { min: 9, max: 20, step: 0.1 };

export function mixture(ratio: number) {
  if (ratio < 12) return { name: "Muy rica", text: "Sobra nafta: humo negro, bujía con hollín y más consumo." };
  if (ratio < 14.4) return { name: "Rica", text: "Algo más de nafta: el motor trabaja más fresco, con más consumo y más CO." };
  if (ratio <= 15.4) return { name: "Cerca de la ideal", text: "Alrededor de 14,9 kg de aire por cada kg de nafta, la combustión puede ser completa." };
  return { name: "Pobre", text: "Sobra aire: sube la temperatura y el riesgo de detonación." };
}

export const challenges: { text: string; done: (ratio: number) => boolean }[] = [
  { text: "Armá la mezcla ideal: entre 14,7 y 15,1 a 1.", done: (r) => r >= 14.7 && r <= 15.1 },
  { text: "Armá una mezcla muy rica.", done: (r) => r < 12 },
  { text: "Armá una mezcla que haga calentar el motor.", done: (r) => r > 15.4 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Aire y nafta", paragraphs: ["La combustión necesita oxígeno del aire. Para quemar 1 kg de nafta hacen falta unos 14,9 kg de aire. Esa es la mezcla estequiométrica."] },
  { title: "Rica y pobre", paragraphs: ["Con menos aire que el ideal la mezcla es rica: gasta más y deja monóxido de carbono. Con más aire es pobre: gasta menos, pero calienta más y puede detonar."] },
  { title: "No siempre la misma", paragraphs: ["El motor pide más riqueza al arrancar en frío, al acelerar y para dar toda su potencia, y menos a velocidad constante."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué significa 14,9 a 1?", options: [
    { text: "14,9 kg de aire por 1 kg de nafta", correct: true, feedback: "Es una relación en peso." },
    { text: "14,9 litros de nafta por litro de aire", feedback: "Es al revés y en peso." },
    { text: "La relación de compresión", feedback: "Es otra medida." } ] },
  { prompt: "Una mezcla rica tiene…", options: [
    { text: "Más nafta que la ideal", correct: true, feedback: "Menos aire por cada kg de nafta." },
    { text: "Más aire que la ideal", feedback: "Eso es pobre." },
    { text: "Más aceite", feedback: "No se refiere al aceite." } ] },
  { prompt: "¿Qué riesgo trae una mezcla pobre?", options: [
    { text: "Sobrecalentamiento y detonación", correct: true, feedback: "Puede dañar el pistón." },
    { text: "Hollín en la bujía", feedback: "Eso es típico de la rica." },
    { text: "Que sobre aceite", feedback: "No tiene relación." } ] },
  { prompt: "¿Cuándo pide más nafta?", options: [
    { text: "Al arrancar en frío", correct: true, feedback: "Parte se condensa en las paredes frías." },
    { text: "A velocidad constante en caliente", feedback: "Ahí pide menos." },
    { text: "Con el motor apagado", feedback: "No consume." } ] },
  { prompt: "¿Qué gas aumenta con mezcla rica?", options: [
    { text: "Monóxido de carbono", correct: true, feedback: "Falta oxígeno para quemar del todo." },
    { text: "Oxígeno", feedback: "Sobra cuando es pobre." },
    { text: "Vapor de aceite", feedback: "No depende de la mezcla." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto con carburador gasta más que antes, echa humo negro y la bujía sale cubierta de hollín seco.",
  steps: [
    { prompt: "¿Cómo está la mezcla?", options: [
      { text: "Rica", correct: true, feedback: "Hollín y humo negro indican exceso de nafta o falta de aire." },
      { text: "Pobre", feedback: "La bujía saldría muy clara." },
      { text: "Ideal", feedback: "No habría hollín." } ] },
    { prompt: "¿Qué revisás primero?", options: [
      { text: "Filtro de aire y que el starter no haya quedado accionado", correct: true, feedback: "Son causas simples de mezcla rica." },
      { text: "Cambiar el pistón", feedback: "No hay indicios de eso." },
      { text: "Cambiar el surtidor por uno más grande", feedback: "Enriquecería más." } ] },
  ],
};
