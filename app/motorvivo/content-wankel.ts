import type { Question } from "./content";

/* `psi`: dirección (grados, antihorario, 0 = derecha) hacia la que mira el centro de una cara del rotor.
   La bujía está abajo (270°) y las lumbreras arriba (90°). */
export function chamberPhase(psi: number) {
  const a = ((psi % 360) + 360) % 360;
  if (a >= 90 && a < 180) return "Admisión";
  if (a >= 180 && a < 270) return "Compresión";
  if (a >= 270) return "Combustión";
  return "Escape";
}

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Un rotor en lugar de pistones",
    paragraphs: ["El motor Wankel usa un rotor de tres lados que gira dentro de una carcasa con forma parecida a un ocho ancho. Los tres vértices tocan siempre la pared y forman tres cámaras."],
  },
  {
    title: "Tres cámaras, cuatro fases",
    paragraphs: [
      "Al girar, cada cámara cambia de tamaño y pasa por admisión, compresión, combustión y escape. El rotor destapa las lumbreras, así que no hay válvulas.",
      "Por cada vuelta del rotor, el eje excéntrico da tres vueltas y hay tres combustiones: una por vuelta del eje.",
    ],
  },
  {
    title: "A favor y en contra",
    paragraphs: ["Tiene pocas piezas móviles, no tiene movimiento de vaivén y casi no vibra. Sus puntos débiles son los sellos del rotor, una cámara alargada que quema peor, el consumo y la contaminación. En motos es muy poco común."],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Cuántas cámaras forma el rotor?",
    options: [
      { text: "Tres", correct: true, feedback: "Una por cada cara." },
      { text: "Una", feedback: "Cada cara trabaja por separado." },
      { text: "Cuatro", feedback: "Cuatro son las fases." },
    ],
  },
  {
    prompt: "El rotor da una vuelta. ¿Cuántas da el eje excéntrico?",
    options: [
      { text: "Tres", correct: true, feedback: "La relación es de 3 a 1." },
      { text: "Una", feedback: "El eje gira más rápido que el rotor." },
      { text: "Media", feedback: "Es al revés." },
    ],
  },
  {
    prompt: "¿Qué abre y cierra las lumbreras?",
    options: [
      { text: "El propio rotor", correct: true, feedback: "Como el pistón en un 2T." },
      { text: "Un árbol de levas", feedback: "No tiene." },
      { text: "Resortes de válvula", feedback: "No tiene válvulas." },
    ],
  },
  {
    prompt: "¿Por qué casi no vibra?",
    options: [
      { text: "No tiene piezas que vayan y vengan", correct: true, feedback: "Se equilibra con masas en el eje." },
      { text: "Porque no tiene combustión", feedback: "Sí la tiene." },
      { text: "Porque gira muy despacio", feedback: "Puede girar rápido." },
    ],
  },
  {
    prompt: "¿Cuál es un punto débil del Wankel?",
    options: [
      { text: "El desgaste de los sellos del rotor", correct: true, feedback: "Trabajan calientes y rozando." },
      { text: "La cantidad de válvulas", feedback: "No tiene." },
      { text: "Las bielas", feedback: "No tiene bielas." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto con motor rotativo cuesta arrancar, sobre todo en caliente, y perdió potencia.",
  steps: [
    {
      prompt: "¿Qué comprobás?",
      options: [
        { text: "La compresión de las tres cámaras", correct: true, feedback: "Un sello gastado baja la compresión." },
        { text: "La holgura de válvulas", feedback: "No tiene válvulas." },
        { text: "La tensión de la cadena de distribución", feedback: "No tiene distribución." },
      ],
    },
    {
      data: "Las lecturas son bajas y desparejas entre cámaras.",
      prompt: "¿Qué indica?",
      options: [
        { text: "Sellos del rotor gastados o dañados: hay que abrir y medir según el manual", correct: true, feedback: "También se revisa la pared de la carcasa." },
        { text: "Segmentos de pistón gastados", feedback: "No hay pistones." },
        { text: "Solo una bujía sucia", feedback: "La bujía no baja la compresión." },
      ],
    },
  ],
};
