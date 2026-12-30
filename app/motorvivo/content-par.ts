import type { Question } from "./content";

export type MotorKey = "tranquila" | "deportiva";
export type DynoState = { motor: MotorKey; rpm: number };

export const rpmRange = { min: 1500, max: 7000, step: 100 };
export const initialDyno: DynoState = { motor: "tranquila", rpm: 3000 };

export const motors: Record<MotorKey, { name: string; description: string; torqueRpm: number; powerRpm: number; points: [number, number][] }> = {
  tranquila: {
    name: "Tranquila",
    description: "De mayor cilindrada, con fuerza desde abajo.",
    torqueRpm: 2500,
    powerRpm: 6000,
    points: [[1500, 18], [2500, 21], [3500, 20], [4500, 19], [5500, 17.5], [6000, 16.5], [6500, 14], [7000, 12]],
  },
  deportiva: {
    name: "Deportiva",
    description: "De menor cilindrada, con la fuerza concentrada arriba.",
    torqueRpm: 5000,
    powerRpm: 6000,
    points: [[1500, 7], [2500, 9], [3500, 12], [4500, 16], [5000, 18], [5500, 17.6], [6000, 16.5], [6500, 14], [7000, 11.5]],
  },
};

export function torqueAt(motor: MotorKey, rpm: number) {
  const { points } = motors[motor];
  const next = points.findIndex(([r]) => r >= rpm);
  if (next <= 0) return points[next === 0 ? 0 : points.length - 1][1];
  const [r0, t0] = points[next - 1];
  const [r1, t1] = points[next];
  return t0 + ((t1 - t0) * (rpm - r0)) / (r1 - r0);
}

export const powerAt = (motor: MotorKey, rpm: number) => (torqueAt(motor, rpm) * rpm) / 9549;

export function zone({ motor, rpm }: DynoState) {
  const { torqueRpm, powerRpm } = motors[motor];
  if (rpm < torqueRpm)
    return { name: "Por debajo del par máximo", text: "Si una subida te frena, las vueltas bajan, el par también y el motor puede calarse. Conviene bajar un cambio." };
  if (rpm <= powerRpm)
    return { name: "Zona útil", text: "Si una subida te frena, las vueltas bajan hacia donde hay más par y el motor responde." };
  return { name: "Pasada la potencia máxima", text: "La potencia cae aunque el motor gire más rápido. Conviene subir un cambio." };
}

export const curvesNote =
  "Son curvas de ejemplo, no de una moto real, con el acelerador a fondo. Las dos motos llegan a la misma potencia máxima (unos 10,4 kW, cerca de 14 CV).";

export const challenges: { text: string; done: (state: DynoState) => boolean }[] = [
  {
    text: "Con la moto tranquila, ubicá el régimen de par máximo.",
    done: ({ motor, rpm }) => motor === "tranquila" && rpm === motors.tranquila.torqueRpm,
  },
  {
    text: "Con la moto deportiva, ubicá el régimen de potencia máxima.",
    done: ({ motor, rpm }) => motor === "deportiva" && rpm === motors.deportiva.powerRpm,
  },
  {
    text: "Conseguí al menos 8 kW girando por debajo de 4500 rpm.",
    done: ({ motor, rpm }) => rpm < 4500 && powerAt(motor, rpm) >= 8,
  },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Par: la fuerza de giro",
    paragraphs: [
      "El par es el esfuerzo de giro que la combustión hace sobre el cigüeñal a través del pistón y la biela. Se parece a la fuerza que un ciclista hace sobre el pedal. Se mide en newton metro (Nm).",
    ],
  },
  {
    title: "Potencia: fuerza por velocidad",
    paragraphs: [
      "La potencia combina el par con el régimen de giro: indica cuánto trabajo hace el motor en un tiempo dado. Se mide en kilovatios (kW) o caballos (CV). 1 kW son unos 1,36 CV.",
      "Para calcularla en kW: par en Nm × rpm ÷ 9549.",
    ],
  },
  {
    title: "Las curvas",
    paragraphs: [
      "En un banco de potencia se mide el motor a distintos regímenes y se dibujan las curvas. El par no es constante: depende de lo bien que se llene el cilindro a cada régimen.",
      "La potencia máxima aparece a más vueltas que el par máximo.",
    ],
  },
  {
    title: "La zona útil",
    paragraphs: [
      "Va desde el régimen de par máximo hasta el de potencia máxima. Cuanto más ancha es, menos hay que usar el cambio.",
      "Dos motores con la misma potencia máxima pueden sentirse muy distintos. Por eso un solo número no describe a una moto.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Qué indica el par?",
    options: [
      { text: "La fuerza de giro sobre el cigüeñal", correct: true, feedback: "Es el esfuerzo que llega desde el pistón por la biela." },
      { text: "La velocidad máxima de la moto", feedback: "La velocidad depende además de la transmisión, el peso y el aire." },
      { text: "La cantidad de cilindros", feedback: "Eso es parte del diseño del motor, no una medida de fuerza." },
    ],
  },
  {
    prompt: "Un motor entrega 20 Nm a 4000 rpm. ¿Qué potencia da en ese punto?",
    options: [
      { text: "Unos 8,4 kW", correct: true, feedback: "20 × 4000 ÷ 9549 = 8,4 kW." },
      { text: "Unos 80 kW", feedback: "Revisá la división por 9549." },
      { text: "20 kW", feedback: "Ese número es el par; la potencia también depende de las rpm." },
    ],
  },
  {
    prompt: "¿Dónde está la potencia máxima respecto del par máximo?",
    options: [
      { text: "A menos vueltas", feedback: "La potencia sigue creciendo un tiempo después de que el par empieza a bajar." },
      { text: "A más vueltas", correct: true, feedback: "Aunque el par baje un poco, hay más combustiones por minuto." },
      { text: "Siempre en el mismo régimen", feedback: "Mirá las curvas: los picos no coinciden." },
    ],
  },
  {
    prompt: "¿Qué motor obliga a usar más el cambio?",
    options: [
      { text: "El de zona útil angosta", correct: true, feedback: "Hay que mantener las vueltas dentro de un rango chico." },
      { text: "El de zona útil ancha", feedback: "Ese responde en un rango amplio sin cambiar." },
      { text: "Los dos por igual", feedback: "El ancho de la zona útil cambia mucho la forma de manejar." },
    ],
  },
  {
    prompt: "Vas subiendo por debajo del par máximo y la moto pierde velocidad. ¿Qué conviene?",
    options: [
      { text: "Bajar un cambio", correct: true, feedback: "Suben las vueltas y el motor vuelve a su zona útil." },
      { text: "Subir un cambio", feedback: "Las vueltas bajarían todavía más." },
      { text: "Mantener y esperar", feedback: "Al bajar las vueltas hay menos par y el motor puede calarse." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Un cliente dice que su moto anda bien en ciudad, pero en ruta le falta fuerza y no llega a la velocidad de antes.",
  steps: [
    {
      data: "En el banco, el par coincide con la curva del manual hasta 4500 rpm. Desde ahí cae mucho antes de lo normal.",
      prompt: "¿Qué indica esa forma de la curva?",
      options: [
        { text: "Que a altas vueltas el motor no se llena o no evacua bien", correct: true, feedback: "La falla aparece cuando el motor necesita mover más aire por minuto." },
        { text: "Que el motor no tiene compresión", feedback: "Una compresión muy baja se notaría en todo el rango." },
        { text: "Que la cilindrada disminuyó", feedback: "La cilindrada depende de las medidas y no cambia solo a altas vueltas." },
      ],
    },
    {
      prompt: "¿Qué revisás primero, por ser lo más simple?",
      options: [
        { text: "El filtro de aire y que el escape no esté obstruido", correct: true, feedback: "Se revisan sin abrir el motor. Si están bien, seguí con la alimentación y la distribución." },
        { text: "Desarmar el cigüeñal", feedback: "Primero se descarta lo simple y accesible." },
        { text: "Cambiar los neumáticos", feedback: "La curva del banco ya muestra que el motor entrega menos." },
      ],
    },
  ],
};
