import type { Question } from "./content";

export type AirState = { speed: number; ambient: number; dirty: boolean; fan: boolean };

export const initialAir: AirState = { speed: 40, ambient: 20, dirty: false, fan: false };

export const controls = {
  speed: { label: "Velocidad de la moto", unit: "km/h", min: 0, max: 100, step: 5 },
  ambient: { label: "Temperatura del aire", unit: "°C", min: 0, max: 45, step: 5 },
};

/* Modelo didáctico: no corresponde a un motor real. La turbina asegura un mínimo de aire. */
export function headTemperature({ speed, ambient, dirty, fan }: AirState) {
  const flow = fan ? Math.max(speed, 45) : speed;
  const rise = (6000 / (flow + 30)) * (dirty ? 1.4 : 1);
  return Math.round(ambient + rise);
}

export const HOT = 160;

export const status = (temperature: number) =>
  temperature > HOT ? { name: "Recalentando", text: "El motor no logra sacar el calor." } : { name: "Temperatura normal", text: "El aire se lleva el calor suficiente." };

export const modelNote = "Las temperaturas son de un modelo de práctica, no de una moto real.";

export const challenges: { text: string; done: (s: AirState) => boolean }[] = [
  { text: "Hacé recalentar el motor.", done: (s) => headTemperature(s) > HOT },
  { text: "Parado en el semáforo y sin turbina, con 30 °C o más, mirá qué pasa: velocidad 0 y motor recalentando.", done: (s) => !s.fan && s.speed === 0 && s.ambient >= 30 && headTemperature(s) > HOT },
  { text: "Con las aletas sucias y 35 °C o más, mantené la temperatura normal.", done: (s) => s.dirty && s.ambient >= 35 && headTemperature(s) <= HOT },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Por qué se refrigera", paragraphs: ["Solo una parte del calor de la combustión se convierte en movimiento. El resto sale por el escape o queda en el motor, y hay que sacarlo para que las piezas y el aceite no se dañen."] },
  { title: "Aletas", paragraphs: ["El cilindro y la culata tienen aletas que aumentan la superficie en contacto con el aire. La culata, que es la zona más caliente, lleva más.", "La separación ronda el centímetro. En las motos de campo es mayor para que el barro no las tape."] },
  { title: "Depende del aire", paragraphs: ["Con la moto parada casi no pasa aire. No conviene dejarla mucho en ralentí ni acelerar en vacío, y hay que mantener las aletas limpias.", "Muchos scooters, con el motor tapado, usan una turbina movida por el cigüeñal que sopla aire a través de una carcasa."] },
];

export const quiz: Question[] = [
  { prompt: "¿Para qué sirven las aletas?", options: [
    { text: "Para aumentar la superficie que entrega calor al aire", correct: true, feedback: "Más superficie, más intercambio." },
    { text: "Para guardar aceite", feedback: "Están por fuera." },
    { text: "Para hacer menos ruido", feedback: "No es su función." } ] },
  { prompt: "¿Qué parte lleva más aletas?", options: [
    { text: "La culata", correct: true, feedback: "Es donde se quema la mezcla." },
    { text: "La tapa del embrague", feedback: "No es la zona más caliente." },
    { text: "El tanque", feedback: "No pertenece al motor." } ] },
  { prompt: "¿Cuándo sufre más un motor por aire?", options: [
    { text: "Parado en el tráfico un día de calor", correct: true, feedback: "Casi no pasa aire." },
    { text: "A velocidad constante en una mañana fría", feedback: "Es una buena condición." },
    { text: "Apagado", feedback: "No produce calor." } ] },
  { prompt: "¿Qué hace la turbina de un scooter?", options: [
    { text: "Sopla aire sobre el motor aunque esté tapado", correct: true, feedback: "La mueve el cigüeñal." },
    { text: "Comprime la mezcla", feedback: "No es un turbo." },
    { text: "Carga la batería", feedback: "Eso lo hace el alternador." } ] },
  { prompt: "Las aletas tienen barro seco. ¿Qué pasa?", options: [
    { text: "Disipan menos calor", correct: true, feedback: "El barro las aísla del aire." },
    { text: "Disipan más", feedback: "Es al revés." },
    { text: "Nada", feedback: "La superficie útil disminuye." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto refrigerada por aire pierde fuerza y el motor hace ruido después de 20 minutos de tráfico pesado.",
  steps: [
    { prompt: "¿Qué revisás primero?", options: [
      { text: "Nivel de aceite y limpieza de las aletas", correct: true, feedback: "El aceite también saca calor." },
      { text: "El nivel de refrigerante", feedback: "No tiene circuito líquido." },
      { text: "La presión de los neumáticos", feedback: "No explica el calentamiento del motor." } ] },
    { data: "El aceite está en el mínimo y hay barro entre las aletas.", prompt: "¿Qué hacés?", options: [
      { text: "Limpiar las aletas, completar el aceite correcto y explicar que evite ralentí prolongado", correct: true, feedback: "Se corrige la causa y el hábito." },
      { text: "Tapar las aletas", feedback: "Empeoraría." },
      { text: "Usar nafta de menor octanaje", feedback: "Aumenta el riesgo de detonación." } ] },
  ],
};
