import type { Question } from "./content";

export type Sump = "humedo" | "seco";
export type OilFault = "ninguna" | "sin-aceite" | "filtro-tapado" | "bomba";

export const sumps: { id: Sump; name: string; text: string }[] = [
  { id: "humedo", name: "Cárter húmedo", text: "El aceite se guarda en el cárter. La bomba lo aspira por un tamiz, lo pasa por el filtro y lo manda a presión; vuelve cayendo por su peso." },
  { id: "seco", name: "Cárter seco", text: "El aceite se guarda en un depósito aparte. Una bomba vacía el cárter hacia el depósito y otra manda el aceite a presión. El motor puede ser más bajo y el cigüeñal no chapotea." },
];

export const faults: { id: OilFault; name: string; lamp: boolean; effect: string }[] = [
  { id: "ninguna", name: "Sin fallas", lamp: false, effect: "El aceite llega a presión a las piezas y vuelve." },
  { id: "sin-aceite", name: "Nivel muy bajo", lamp: true, effect: "La bomba aspira aire y las piezas quedan sin película." },
  { id: "filtro-tapado", name: "Filtro tapado", lamp: false, effect: "Muchos filtros tienen una válvula de paso: el aceite sigue circulando, pero sin filtrar." },
  { id: "bomba", name: "Bomba rota", lamp: true, effect: "No hay presión. Seguir en marcha puede fundir el motor." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "En el 2 tiempos", paragraphs: ["El aceite entra con la mezcla, premezclado o con una bomba dosificadora, y se quema."] },
  { title: "En el 4 tiempos", paragraphs: ["El aceite recircula: una bomba lo manda a presión al cigüeñal, las bielas, el árbol de levas y, muchas veces, la caja."] },
  { title: "Bomba y filtro", paragraphs: ["La bomba suele ser de engranajes o de rotores. Una válvula de descarga limita la presión. El filtro, de papel plegado, retiene partículas y se cambia en el plazo indicado."] },
  { title: "La luz de presión", paragraphs: ["Si se enciende con el motor en marcha, detené la moto de forma segura y apagá el motor. No sigas hasta saber la causa."] },
];

export const quiz: Question[] = [
  { prompt: "¿Dónde se guarda el aceite en un cárter húmedo?", options: [
    { text: "En el cárter del motor", correct: true, feedback: "Ahí lo aspira la bomba." },
    { text: "En un depósito aparte", feedback: "Eso es cárter seco." },
    { text: "En el radiador", feedback: "Es un intercambiador, no el depósito." } ] },
  { prompt: "¿Qué distingue al cárter seco?", options: [
    { text: "Tiene depósito separado y bomba de recuperación", correct: true, feedback: "El cárter se vacía continuamente." },
    { text: "No usa aceite", feedback: "Sí lo usa." },
    { text: "Es un motor 2T", feedback: "Es un sistema de 4T." } ] },
  { prompt: "¿Qué retiene el filtro?", options: [
    { text: "Partículas que dañarían los cojinetes", correct: true, feedback: "Por eso se cambia." },
    { text: "El agua del radiador", feedback: "Es otro circuito." },
    { text: "La nafta del tanque", feedback: "Tiene su propio filtro." } ] },
  { prompt: "Se enciende la luz de presión en marcha. ¿Qué hacés?", options: [
    { text: "Parar con seguridad y apagar el motor", correct: true, feedback: "Sin presión, el daño es rápido." },
    { text: "Acelerar para que circule más", feedback: "Aumenta el daño." },
    { text: "Seguir hasta el taller lejano", feedback: "El motor puede fundirse." } ] },
  { prompt: "¿Qué limita la presión de la bomba?", options: [
    { text: "Una válvula de descarga", correct: true, feedback: "Devuelve el exceso." },
    { text: "El termostato de agua", feedback: "Es de refrigeración." },
    { text: "La bujía", feedback: "No interviene." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Entra una moto porque la luz de presión de aceite se encendió en el camino. El cliente la apagó y la trajo en camioneta.",
  steps: [
    { prompt: "¿Qué revisás primero, sin arrancarla?", options: [
      { text: "El nivel de aceite y si hay pérdidas", correct: true, feedback: "Lo más simple y probable." },
      { text: "La compresión", feedback: "No explica la luz de presión." },
      { text: "Arrancarla y acelerar para ver", feedback: "Riesgo de dañar el motor." } ] },
    { data: "El nivel es correcto y no hay pérdidas.", prompt: "¿Cómo seguís?", options: [
      { text: "Medir la presión con un manómetro según el manual y revisar sensor, bomba y tamiz", correct: true, feedback: "Separa una falla del sensor de una falta real de presión." },
      { text: "Quitar la luz del tablero", feedback: "Oculta el aviso." },
      { text: "Poner aceite mucho más espeso", feedback: "Puede tapar el síntoma sin reparar." } ] },
  ],
};
