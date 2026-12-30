import type { Question } from "./content";

export type Fault = "ninguna" | "termostato-cerrado" | "termostato-abierto" | "ventilador" | "bomba";

export const faults: { id: Fault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "termostato-cerrado", name: "Termostato trabado cerrado" },
  { id: "termostato-abierto", name: "Termostato trabado abierto" },
  { id: "ventilador", name: "Ventilador quemado" },
  { id: "bomba", name: "Bomba sin girar" },
];

export const THERMOSTAT_OPEN = 85;
export const FAN_ON = 100;
export const FAN_OFF = 92;
export const OVERHEAT = 115;

/* Modelo didáctico: avanza un paso de simulación (un segundo) y devuelve el nuevo estado. */
export function step({ temp, fan }: { temp: number; fan: boolean }, moving: boolean, fault: Fault) {
  const open = fault === "termostato-abierto" || (fault !== "termostato-cerrado" && temp >= THERMOSTAT_OPEN);
  const fanOn = fault !== "ventilador" && (temp >= FAN_ON || (fan && temp > FAN_OFF));
  const pumping = fault !== "bomba";
  const airflow = (moving ? 1 : 0.15) + (fanOn ? 0.8 : 0);
  const radiator = open && pumping ? 0.06 * airflow : 0;
  const next = temp + 3 - radiator * (temp - 20) - 0.01 * (temp - 20);
  return { temp: Math.min(next, 140), fan: fanOn, open, pumping };
}

export const modelNote = "Las temperaturas y los tiempos son de un modelo de práctica, acelerado. Cada moto tiene sus valores.";

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "El circuito", paragraphs: ["Una bomba centrífuga empuja el refrigerante por el cilindro y la culata, donde toma calor. Después pasa al radiador, que lo entrega al aire, y vuelve a la bomba."] },
  { title: "El termostato", paragraphs: ["Es una válvula con una cápsula de cera a la salida de la culata. En frío está cerrada y el líquido da vueltas sin pasar por el radiador, para calentar rápido. Alrededor de 85 a 90 °C abre."] },
  { title: "Ventilador, tapón y vaso", paragraphs: ["Con la moto parada o con mucho calor, un sensor enciende el electroventilador.", "El tapón mantiene presión, lo que sube el punto de ebullición. Lo que sobra al dilatarse va al vaso de expansión y vuelve al enfriar. Nunca abras el tapón con el motor caliente."] },
  { title: "El líquido", paragraphs: ["No es agua sola: lleva glicol contra el congelamiento y la ebullición, y anticorrosivos para el aluminio. La concentración habitual es de 25 a 50 %, mezclado con agua destilada o ya preparado."] },
];

export const quiz: Question[] = [
  { prompt: "Con el motor frío, ¿qué hace el termostato?", options: [
    { text: "Cierra el paso al radiador", correct: true, feedback: "Así el motor calienta rápido." },
    { text: "Enciende el ventilador", feedback: "Eso lo manda un sensor o termocontacto." },
    { text: "Apaga la bomba", feedback: "La bomba sigue moviendo el líquido." } ] },
  { prompt: "¿Dónde entrega el calor el refrigerante?", options: [
    { text: "En el radiador", correct: true, feedback: "Las aletas lo pasan al aire." },
    { text: "En el vaso de expansión", feedback: "Es una reserva." },
    { text: "En la bomba", feedback: "Solo lo mueve." } ] },
  { prompt: "¿Por qué no abrir el tapón en caliente?", options: [
    { text: "El líquido puede salir hirviendo", correct: true, feedback: "Al perder presión, hierve de golpe." },
    { text: "Se pierde la chispa", feedback: "No tiene relación." },
    { text: "Se descarga la batería", feedback: "No tiene relación." } ] },
  { prompt: "Un termostato trabado abierto provoca…", options: [
    { text: "Que el motor tarde en calentar o no llegue a temperatura", correct: true, feedback: "El radiador enfría desde el arranque." },
    { text: "Recalentamiento inmediato", feedback: "Eso ocurre si queda cerrado." },
    { text: "Que hierva el vaso en frío", feedback: "No sucede en frío." } ] },
  { prompt: "¿Qué líquido corresponde usar?", options: [
    { text: "Refrigerante apto para aluminio", correct: true, feedback: "Protege contra corrosión, hielo y ebullición." },
    { text: "Agua de la canilla", feedback: "Deja sarro y corroe." },
    { text: "Aceite de motor", feedback: "El circuito no es para aceite." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto refrigerada por líquido marca temperatura alta a los pocos minutos de andar. El nivel de refrigerante está bien y no hay pérdidas.",
  steps: [
    { data: "Con el motor muy caliente, el radiador sigue frío.", prompt: "¿Qué sospechás?", options: [
      { text: "No circula líquido por el radiador: termostato cerrado o bomba", correct: true, feedback: "El calor no está llegando al radiador." },
      { text: "El ventilador gira al revés", feedback: "El radiador igual estaría caliente." },
      { text: "Las aletas están dobladas", feedback: "El radiador estaría caliente, no frío." } ] },
    { prompt: "¿Cómo seguís?", options: [
      { text: "Dejar enfriar, probar el termostato y revisar el giro de la bomba", correct: true, feedback: "Siempre con el circuito frío y sin presión." },
      { text: "Abrir el tapón enseguida y agregar agua fría", feedback: "Riesgo de quemaduras y de dañar el motor." },
      { text: "Sacar el termostato y entregar", feedback: "El motor quedaría mal regulado." } ] },
  ],
};
