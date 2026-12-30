import type { Question } from "./content";

/* Grados de cigüeñal después del PMS en que abre cada lumbrera. */
export type Ports = { exhaust: number; transfer: number };

export const initialPorts: Ports = { exhaust: 100, transfer: 115 };

export const controls: { key: keyof Ports; label: string; help: string; min: number; max: number }[] = [
  { key: "exhaust", label: "Apertura del escape", help: "Grados después del PMS. Menos grados es una lumbrera más alta.", min: 80, max: 110 },
  { key: "transfer", label: "Apertura de los transfers", help: "Grados después del PMS.", min: 105, max: 135 },
];

export const STEP = 5;

export const measure = ({ exhaust, transfer }: Ports) => ({
  exhaustDuration: 2 * (180 - exhaust),
  transferDuration: 2 * (180 - transfer),
  lead: transfer - exhaust,
});

export const warning = (ports: Ports) =>
  measure(ports).lead <= 0 ? "Los transfers abren antes o junto con el escape: los gases quemados pueden entrar al cárter." : null;

export const exampleNote = "Valores de ejemplo para entender la relación. No sirven para modificar un motor.";

export const challenges: { text: string; done: (p: Ports) => boolean }[] = [
  {
    text: "Motor elástico: escape de 150° o menos, abriendo al menos 20° antes que los transfers.",
    done: (p) => measure(p).exhaustDuration <= 150 && measure(p).lead >= 20,
  },
  {
    text: "Motor para girar alto: escape de 190° o más, con al menos 30° de adelanto.",
    done: (p) => measure(p).exhaustDuration >= 190 && measure(p).lead >= 30,
  },
  {
    text: "Lográ 180° de escape con 120° de transfers.",
    done: (p) => measure(p).exhaustDuration === 180 && measure(p).transferDuration === 120,
  },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Un diagrama simétrico",
    paragraphs: ["Como el pistón abre y cierra las lumbreras, lo que abre a ciertos grados del PMI cierra a los mismos grados después. La lumbrera más alta abre primero y cierra última."],
  },
  {
    title: "El tubo de escape",
    paragraphs: ["El escape de expansión, con sus conos y su panza, usa ondas de presión: primero ayuda a sacar los gases y después devuelve al cilindro parte de la mezcla que se escapaba. Funciona bien solo en un rango de vueltas."],
  },
  {
    title: "Válvulas de escape",
    paragraphs: ["Para ensanchar ese rango, muchas motos tienen una válvula que baja el borde superior de la lumbrera de escape a bajas vueltas y la abre por completo arriba. En la admisión suelen usarse láminas."],
  },
];

export const quiz: Question[] = [
  {
    prompt: "El escape abre a 90° después del PMS. ¿Cuánto permanece abierto?",
    options: [
      { text: "180°", correct: true, feedback: "De 90° a 270°: es simétrico respecto del PMI." },
      { text: "90°", feedback: "Falta la parte en que el pistón vuelve a subir." },
      { text: "270°", feedback: "Cierra a 270°, pero abrió a 90°." },
    ],
  },
  {
    prompt: "¿Qué pasa al subir la lumbrera de escape?",
    options: [
      { text: "Abre antes y queda abierta más grados", correct: true, feedback: "Favorece las altas vueltas y resta abajo." },
      { text: "Aumenta la cilindrada", feedback: "La cilindrada depende de diámetro y carrera." },
      { text: "Abre más tarde", feedback: "Es al revés." },
    ],
  },
  {
    prompt: "¿Para qué sirve el tubo de expansión?",
    options: [
      { text: "Para usar ondas de presión que mejoran el llenado", correct: true, feedback: "Extrae gases y devuelve mezcla." },
      { text: "Solo para hacer menos ruido", feedback: "El silenciador es otra parte." },
      { text: "Para enfriar el aceite", feedback: "No es su función." },
    ],
  },
  {
    prompt: "¿Qué hace una válvula de escape a bajas vueltas?",
    options: [
      { text: "Baja la altura efectiva de la lumbrera", correct: true, feedback: "Se pierde menos mezcla." },
      { text: "Cierra la admisión", feedback: "Está en el escape." },
      { text: "Corta la chispa", feedback: "No interviene en el encendido." },
    ],
  },
  {
    prompt: "¿Qué elemento del cárter deja entrar la mezcla e impide que vuelva?",
    options: [
      { text: "La válvula de láminas", correct: true, feedback: "Se abre por la depresión y se cierra con la presión." },
      { text: "El segmento", feedback: "Sella el pistón contra el cilindro." },
      { text: "El tensor", feedback: "Es de la distribución de un 4T." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una 2T con válvula de escape anda bien abajo, pero arriba quedó sin fuerza. La compresión es correcta.",
  steps: [
    {
      prompt: "¿Qué revisás primero?",
      options: [
        { text: "Que la válvula de escape se mueva y abra del todo", correct: true, feedback: "Si queda trabada abajo, el motor respira como a bajas vueltas." },
        { text: "Las válvulas de admisión de la culata", feedback: "No tiene." },
        { text: "El árbol de levas", feedback: "No tiene." },
      ],
    },
    {
      data: "La válvula está pegada con carbón en posición baja.",
      prompt: "¿Qué corresponde?",
      options: [
        { text: "Desmontarla, limpiarla, revisar su mando y comprobar que recorra todo", correct: true, feedback: "El carbón es habitual por el aceite quemado." },
        { text: "Sacarla y dejar el hueco", feedback: "Deja fugas y cambia el motor." },
        { text: "Agregar más aceite", feedback: "Formaría más carbón." },
      ],
    },
  ],
};
