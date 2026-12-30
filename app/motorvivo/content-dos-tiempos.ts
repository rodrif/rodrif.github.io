import type { Question } from "./content";

/* Ángulos de cigüeñal de ejemplo; 0° es el PMS. */
export const portTiming = { exhaust: [100, 260], transfer: [120, 240], intake: [240, 360], spark: 345 };

const inside = (a: number, [from, to]: number[]) => a >= from && a < to;

export function phase(angle: number) {
  const a = ((angle % 360) + 360) % 360;
  const top = inside(a, portTiming.transfer)
    ? "Barrido: la mezcla entra por los transfers y empuja los gases quemados."
    : inside(a, portTiming.exhaust)
      ? "Escape: los gases salen por la lumbrera de escape."
      : a < 180
        ? "Combustión y expansión: los gases empujan el pistón."
        : "Compresión: con las lumbreras cerradas, el pistón aprieta la mezcla.";
  const bottom = inside(a, portTiming.intake)
    ? "El pistón sube y el cárter aspira mezcla por las láminas."
    : a < 180
      ? inside(a, portTiming.transfer)
        ? "El cárter envía la mezcla al cilindro por los transfers."
        : "El pistón baja y precomprime la mezcla en el cárter."
      : inside(a, portTiming.transfer)
        ? "Termina el paso de mezcla por los transfers."
        : "Admisión cerrada.";
  return { top, bottom };
}

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Un ciclo en una vuelta",
    paragraphs: ["El motor de 2 tiempos completa el ciclo en dos carreras: una vuelta del cigüeñal. Hay una combustión en cada vuelta, el doble que en un 4 tiempos al mismo régimen."],
  },
  {
    title: "Sin válvulas",
    paragraphs: ["No tiene árbol de levas ni válvulas de culata. El propio pistón abre y cierra unas ventanas en el cilindro llamadas lumbreras. Los conductos que llevan la mezcla del cárter al cilindro son los transfers."],
  },
  {
    title: "El cárter también trabaja",
    paragraphs: [
      "Mientras arriba se comprime, el cárter aspira mezcla. Cuando el pistón baja, la precomprime y la empuja hacia el cilindro.",
      "Por eso el cárter no puede tener aceite en baño: la lubricación la da el aceite que llega con la mezcla, ya sea premezclado o dosificado por una bomba.",
    ],
  },
  {
    title: "Ventajas y costos",
    paragraphs: ["Es simple, liviano y potente para su cilindrada. A cambio gasta y contamina más, porque parte de la mezcla se escapa sin quemar. No da el doble de potencia que un 4 tiempos: en la práctica, bastante menos."],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Cada cuántas vueltas del cigüeñal hay una combustión en un cilindro 2T?",
    options: [
      { text: "Cada vuelta", correct: true, feedback: "El ciclo entero entra en 360°." },
      { text: "Cada dos vueltas", feedback: "Eso es un 4 tiempos." },
      { text: "Cada media vuelta", feedback: "Cada media vuelta es una carrera." },
    ],
  },
  {
    prompt: "¿Qué abre y cierra las lumbreras del cilindro?",
    options: [
      { text: "El pistón", correct: true, feedback: "Al moverse las destapa y las tapa." },
      { text: "Un árbol de levas", feedback: "Un 2T de este tipo no lo tiene." },
      { text: "La bujía", feedback: "La bujía solo enciende." },
    ],
  },
  {
    prompt: "Al bajar, ¿qué lumbrera descubre primero el pistón?",
    options: [
      { text: "La de escape", correct: true, feedback: "Así baja la presión antes de que abran los transfers." },
      { text: "La de transferencia", feedback: "Entrarían gases quemados hacia el cárter." },
      { text: "Las dos juntas", feedback: "El escape se adelanta." },
    ],
  },
  {
    prompt: "¿Qué hace el cárter mientras el pistón sube?",
    options: [
      { text: "Aspira mezcla fresca", correct: true, feedback: "Aumenta su volumen y se genera depresión." },
      { text: "Guarda el aceite en baño", feedback: "No puede: es cámara de precompresión." },
      { text: "Expulsa los gases", feedback: "Los gases salen por el escape del cilindro." },
    ],
  },
  {
    prompt: "¿Por qué contamina más un 2T clásico?",
    options: [
      { text: "Se escapa mezcla sin quemar y se quema aceite", correct: true, feedback: "Escape y transfers están abiertos a la vez." },
      { text: "Porque tiene más válvulas", feedback: "No tiene válvulas de culata." },
      { text: "Porque gira dos veces por ciclo", feedback: "Gira una vez por ciclo." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una 2T quedó acelerada en ralentí, tarda en bajar de vueltas y la bujía se ve muy blanca.",
  steps: [
    {
      prompt: "¿Qué sospechás?",
      options: [
        { text: "Entra aire de más: la mezcla quedó pobre", correct: true, feedback: "Una fuga en el cárter o en la admisión mete aire sin nafta." },
        { text: "Sobra aceite", feedback: "Daría humo y bujía sucia." },
        { text: "La batería está baja", feedback: "No acelera el motor." },
      ],
    },
    {
      prompt: "¿Qué hacés?",
      options: [
        { text: "No exigir el motor y buscar fugas en retenes, juntas y tubo de admisión", correct: true, feedback: "Con mezcla pobre un 2T puede gripar." },
        { text: "Bajar el ralentí y entregar", feedback: "La causa sigue y el pistón está en riesgo." },
        { text: "Poner una bujía más caliente", feedback: "Empeoraría la temperatura." },
      ],
    },
  ],
};
