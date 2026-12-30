import type { Question } from "./content";

export type Engine = { bore: number; stroke: number; chamber: number; cylinders: number };

export const initialEngine: Engine = { bore: 60, stroke: 60, chamber: 20, cylinders: 1 };

export const controls = {
  bore: { label: "Diámetro", unit: "mm", min: 40, max: 100, step: 1 },
  stroke: { label: "Carrera", unit: "mm", min: 35, max: 90, step: 0.5 },
  chamber: { label: "Volumen de la cámara", unit: "cm³", min: 5, max: 80, step: 0.5 },
};

export const cylinderOptions = [1, 2, 4];

export function measure({ bore, stroke, chamber, cylinders }: Engine) {
  const unit = (Math.PI * bore * bore * stroke) / 4 / 1000;
  return { unit, total: unit * cylinders, ratio: (unit + chamber) / chamber };
}

export function shape({ bore, stroke }: Engine) {
  if (Math.abs(bore - stroke) <= 0.5) return { name: "Cuadrado", text: "Diámetro y carrera iguales." };
  return bore > stroke
    ? { name: "Supercuadrado", text: "El diámetro es mayor que la carrera. Admite con comodidad girar alto; es común en motos deportivas." }
    : { name: "De carrera larga", text: "La carrera es mayor que el diámetro. Es típico de motores tranquilos." };
}

export const HIGH_RATIO = 12;

export const highRatioWarning =
  "Compresión muy alta: aumenta el riesgo de detonación. El límite real depende del motor y del combustible.";

export const ratioNote =
  "Es la relación teórica. La real es menor, porque la compresión empieza recién cuando cierra la válvula de admisión.";

export const challenges: { text: string; done: (engine: Engine) => boolean }[] = [
  {
    text: "Armá un monocilíndrico de entre 120 y 130 cm³.",
    done: (e) => e.cylinders === 1 && measure(e).total >= 120 && measure(e).total <= 130,
  },
  {
    text: "Armá un monocilíndrico supercuadrado de entre 240 y 260 cm³.",
    done: (e) => e.cylinders === 1 && shape(e).name === "Supercuadrado" && measure(e).total >= 240 && measure(e).total <= 260,
  },
  {
    text: "Lográ una relación de compresión de entre 9,8 y 10,2 a 1.",
    done: (e) => measure(e).ratio >= 9.8 && measure(e).ratio <= 10.2,
  },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Diámetro y carrera",
    paragraphs: [
      "El diámetro (D) es el ancho del pistón, casi igual al del cilindro. La carrera (C) es la distancia que recorre entre el punto muerto superior y el inferior. Las dos se miden en milímetros.",
      "Si son iguales, el motor es cuadrado. Si la carrera es mayor, es de carrera larga. Si el diámetro es mayor, es supercuadrado.",
    ],
  },
  {
    title: "Cilindrada",
    paragraphs: [
      "La cilindrada unitaria es el volumen que barre el pistón: 3,14 × D² ÷ 4 × C. Con las medidas en milímetros, el resultado se divide por 1000 para obtener cm³.",
      "La cilindrada total es la unitaria multiplicada por la cantidad de cilindros. Cuanta más mezcla entra, más fuerza puede dar la combustión.",
    ],
  },
  {
    title: "Relación de compresión",
    paragraphs: [
      "Cuando el pistón está arriba queda un espacio libre: la cámara de combustión, con volumen V'. Si V es la cilindrada unitaria, la relación de compresión es (V + V') ÷ V'.",
      "Una relación de 10 a 1 significa que la mezcla termina ocupando la décima parte del volumen que tenía con el pistón abajo.",
    ],
  },
  {
    title: "El límite: la detonación",
    paragraphs: [
      "Comprimir más da más potencia, pero también sube la temperatura y la presión. Si es demasiado, parte de la mezcla se enciende sola. Eso se llama detonación y puede dañar gravemente el motor.",
      "Un combustible de mayor octanaje resiste más compresión antes de detonar.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "Un cilindro tiene 54 mm de diámetro y 54,5 mm de carrera. ¿Cuál es su cilindrada?",
    options: [
      { text: "Unos 125 cm³", correct: true, feedback: "3,14 × 54² ÷ 4 × 54,5 da cerca de 124.800 mm³, o sea 125 cm³." },
      { text: "Unos 150 cm³", feedback: "Revisá la cuenta: primero el área del pistón y después por la carrera." },
      { text: "Unos 500 cm³", feedback: "Falta dividir el diámetro al cuadrado por 4." },
    ],
  },
  {
    prompt: "Un motor tiene 4 cilindros de 150 cm³ cada uno. ¿Cuál es la cilindrada total?",
    options: [
      { text: "150 cm³", feedback: "Esa es la cilindrada unitaria." },
      { text: "600 cm³", correct: true, feedback: "Cilindrada unitaria por cantidad de cilindros." },
      { text: "450 cm³", feedback: "Son cuatro cilindros, no tres." },
    ],
  },
  {
    prompt: "La cilindrada unitaria es 9 veces el volumen de la cámara. ¿Cuál es la relación de compresión?",
    options: [
      { text: "9 a 1", feedback: "Falta sumar la cámara al volumen de arriba de la división." },
      { text: "8 a 1", feedback: "La cámara se suma, no se resta." },
      { text: "10 a 1", correct: true, feedback: "(9 + 1) ÷ 1 = 10." },
    ],
  },
  {
    prompt: "Un motor de 67 mm de diámetro y 42,5 mm de carrera es…",
    options: [
      { text: "Supercuadrado", correct: true, feedback: "El diámetro es mayor que la carrera." },
      { text: "Cuadrado", feedback: "Sería cuadrado si las dos medidas fueran iguales." },
      { text: "De carrera larga", feedback: "La carrera es la medida menor." },
    ],
  },
  {
    prompt: "Sin cambiar el pistón ni la carrera, ¿qué pasa si la cámara se hace más chica?",
    options: [
      { text: "Baja la compresión", feedback: "La mezcla termina en menos espacio, así que se comprime más." },
      { text: "Sube la compresión", correct: true, feedback: "Al bajar V', la división (V + V') ÷ V' da un número mayor." },
      { text: "Sube la cilindrada", feedback: "La cilindrada depende solo del diámetro, la carrera y los cilindros." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story:
    "Un cliente hizo rectificar la superficie de la culata de su monocilíndrica de 125 cm³ y la armaron con una junta más fina. Desde entonces se escucha un golpeteo metálico al acelerar en subida.",
  steps: [
    {
      prompt: "¿Qué sospechás primero?",
      options: [
        { text: "Que subió la relación de compresión y el motor detona", correct: true, feedback: "Las dos modificaciones achican la cámara de combustión." },
        { text: "Que aumentó la cilindrada", feedback: "No cambiaron ni el diámetro ni la carrera." },
        { text: "Que la cadena está floja", feedback: "La falla apareció con el trabajo en la culata." },
      ],
    },
    {
      data: "La cilindrada es 124,8 cm³. La cámara medía 14 cm³ y ahora mide 10 cm³.",
      prompt: "¿Cómo cambió la relación de compresión?",
      options: [
        { text: "De 9,9 a 1 pasó a 13,5 a 1", correct: true, feedback: "(124,8 + 14) ÷ 14 = 9,9 y (124,8 + 10) ÷ 10 = 13,5." },
        { text: "De 8,9 a 1 pasó a 12,5 a 1", feedback: "Falta sumar la cámara antes de dividir." },
        { text: "No cambió", feedback: "Si cambia el volumen de la cámara, cambia la relación." },
      ],
    },
    {
      prompt: "¿Qué solución proponés?",
      options: [
        { text: "Recuperar el volumen original de la cámara con la junta correcta y verificarlo", correct: true, feedback: "Hay que volver a la relación que indica el manual. Si el rectificado quitó demasiado material, puede ser necesario cambiar la culata." },
        { text: "Seguir usándola con nafta común", feedback: "La detonación puede perforar el pistón o dañar la junta." },
        { text: "Subir el ralentí", feedback: "No modifica la compresión." },
      ],
    },
  ],
};
