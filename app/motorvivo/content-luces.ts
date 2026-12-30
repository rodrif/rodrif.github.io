import type { Question } from "./content";

export type Turn = "izquierda" | "apagado" | "derecha";
export type LightFault = "ninguna" | "giro-quemado" | "freno-quemado" | "masa-trasera";
export type Lights = { key: boolean; high: boolean; brake: boolean; turn: Turn; fault: LightFault };

export const initialLights: Lights = { key: false, high: false, brake: false, turn: "apagado", fault: "ninguna" };

export const faults: { id: LightFault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "giro-quemado", name: "Lámpara de giro delantera izquierda quemada" },
  { id: "freno-quemado", name: "Filamento de freno quemado" },
  { id: "masa-trasera", name: "Masa trasera suelta" },
];

/* Didáctico: con relé térmico, una lámpara menos hace parpadear más rápido. */
export function lightState({ key, high, brake, turn, fault }: Lights) {
  const rear = key && fault !== "masa-trasera";
  const side = key ? turn : "apagado";
  const fast = side === "izquierda" && fault === "giro-quemado";
  return {
    low: key && !high,
    high: key && high,
    position: rear,
    stop: rear && brake && fault !== "freno-quemado",
    frontLeft: side === "izquierda" && fault !== "giro-quemado",
    rearLeft: side === "izquierda" && fault !== "masa-trasera",
    frontRight: side === "derecha",
    rearRight: side === "derecha" && fault !== "masa-trasera",
    blinksPerMinute: side === "apagado" ? 0 : fast ? 170 : 85,
  };
}

export const challenges: { text: string; done: (s: Lights) => boolean }[] = [
  { text: "Circulá de noche con la luz alta.", done: (s) => lightState(s).high },
  { text: "Frená señalando un giro a la derecha, sin fallas.", done: (s) => s.fault === "ninguna" && lightState(s).stop && lightState(s).frontRight },
  { text: "Hacé parpadear rápido un giro.", done: (s) => lightState(s).blinksPerMinute > 120 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Faro", paragraphs: ["Un reflector ordena la luz. La alta llega lejos y la baja apunta hacia abajo para no encandilar. En una lámpara de dos filamentos, cada uno hace una función."] },
  { title: "Atrás", paragraphs: ["La luz de posición indica tu presencia y la de freno, más intensa, avisa que frenás. Suele sumarse la luz de la patente."] },
  { title: "Giros", paragraphs: ["Un relé abre y cierra el circuito. En muchas motos con lámparas comunes, si una se quema el parpadeo se acelera: es un aviso."] },
  { title: "Reemplazos", paragraphs: ["Usá el tipo y la potencia indicados. No toques con los dedos el vidrio de una halógena. No pongas LED en un faro que no está hecho para eso: puede encandilar."] },
];

export const quiz: Question[] = [
  { prompt: "Un giro parpadea mucho más rápido que el otro. ¿Qué sospechás?", options: [
    { text: "Una lámpara de ese lado no funciona", correct: true, feedback: "Cambia la carga que ve el relé." }, { text: "La batería nueva", feedback: "Afectaría a ambos lados." }, { text: "El termostato", feedback: "No es eléctrico de luces." } ] },
  { prompt: "¿Qué luz es más intensa?", options: [
    { text: "La de freno", correct: true, feedback: "Tiene que destacarse sobre la de posición." }, { text: "La de posición", feedback: "Es la más suave." }, { text: "Son iguales", feedback: "Se confundirían." } ] },
  { prompt: "¿Para qué sirve la luz baja?", options: [
    { text: "Para iluminar sin encandilar", correct: true, feedback: "Apunta hacia abajo." }, { text: "Para señalar un giro", feedback: "Son los giros." }, { text: "Para cargar la batería", feedback: "Consume." } ] },
  { prompt: "Fallan todas las luces traseras juntas. ¿Qué revisás?", options: [
    { text: "La masa y la alimentación comunes de atrás", correct: true, feedback: "Lo compartido es el primer sospechoso." }, { text: "Cambiar todas las lámparas", feedback: "Es raro que fallen a la vez." }, { text: "La bujía", feedback: "No tiene relación." } ] },
  { prompt: "Al cambiar una halógena…", options: [
    { text: "No se toca el vidrio", correct: true, feedback: "La grasa de los dedos la daña con el calor." }, { text: "Se lubrica el vidrio", feedback: "La quemaría." }, { text: "Se pone una de mayor potencia", feedback: "Sobrecarga el circuito." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Al frenar con el pedal no se enciende la luz de freno, pero con la maneta delantera sí.",
  steps: [
    { prompt: "¿Qué descartás?", options: [
      { text: "La lámpara: si enciende con la maneta, funciona", correct: true, feedback: "El problema está en la rama del pedal." }, { text: "El interruptor del pedal", feedback: "Es justamente el sospechoso." }, { text: "Nada, hay que cambiar todo", feedback: "La prueba ya acota." } ] },
    { prompt: "¿Qué revisás?", options: [
      { text: "El interruptor trasero, su regulación y sus conectores", correct: true, feedback: "Suele estar expuesto al agua y puede desajustarse." }, { text: "La batería", feedback: "La luz enciende con la maneta." }, { text: "El relé de giros", feedback: "Es otro circuito." } ] },
  ],
};
