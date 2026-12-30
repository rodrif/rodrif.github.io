import type { Question } from "./content";

export type Timing = { aaa: number; rca: number; aae: number; rce: number };

export const initialTiming: Timing = { aaa: 20, rca: 50, aae: 50, rce: 20 };

export const controls: { key: keyof Timing; label: string; help: string; min: number; max: number }[] = [
  { key: "aaa", label: "AAA", help: "La admisión abre antes del PMS", min: 0, max: 40 },
  { key: "rca", label: "RCA", help: "La admisión cierra después del PMI", min: 20, max: 80 },
  { key: "aae", label: "AAE", help: "El escape abre antes del PMI", min: 20, max: 80 },
  { key: "rce", label: "RCE", help: "El escape cierra después del PMS", min: 0, max: 40 },
];

export const STEP = 5;

export const durations = ({ aaa, rca, aae, rce }: Timing) => ({
  intake: 180 + aaa + rca,
  exhaust: 180 + aae + rce,
  overlap: aaa + rce,
});

export const exampleNote = "Los valores son de ejemplo y sirven para entender el diagrama. Cada motor tiene los suyos en el manual.";

export const challenges: { text: string; done: (timing: Timing) => boolean }[] = [
  {
    text: "Motor tranquilo: cruce de 10° a 20° y admisión abierta no más de 230°.",
    done: (t) => durations(t).overlap >= 10 && durations(t).overlap <= 20 && durations(t).intake <= 230,
  },
  {
    text: "Motor para girar alto: cruce de 60° o más, y admisión y escape de 270° o más.",
    done: (t) => durations(t).overlap >= 60 && durations(t).intake >= 270 && durations(t).exhaust >= 270,
  },
  {
    text: "Lográ 240° de admisión con 20° de cruce.",
    done: (t) => durations(t).intake === 240 && durations(t).overlap === 20,
  },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "El ciclo real",
    paragraphs: [
      "En la lección del ciclo, las válvulas abrían y cerraban justo en los puntos muertos. En un motor real abren antes y cierran después, para aprovechar la inercia de los gases y llenar mejor el cilindro.",
    ],
  },
  {
    title: "Las cuatro cotas",
    paragraphs: [
      "AAA: avance a la apertura de la admisión. RCA: retraso al cierre de la admisión. AAE: avance a la apertura del escape. RCE: retraso al cierre del escape. Se miden en grados de cigüeñal.",
      "La admisión dura 180° + AAA + RCA. El escape dura 180° + AAE + RCE.",
    ],
  },
  {
    title: "El cruce",
    paragraphs: [
      "Cerca del punto muerto superior, al final del escape, las dos válvulas quedan abiertas a la vez. Es el cruce, y dura AAA + RCE. Las válvulas están apenas levantadas, así que el pistón no las toca.",
      "Los motores pensados para girar alto usan más apertura y más cruce, porque tienen menos tiempo para llenar. A cambio suelen andar peor abajo. El perfil de las levas fija estos valores.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "AAA = 10° y RCA = 40°. ¿Cuánto dura la admisión?",
    options: [
      { text: "230°", correct: true, feedback: "180 + 10 + 40." },
      { text: "180°", feedback: "Esa es la duración teórica." },
      { text: "50°", feedback: "Faltan los 180° de la carrera." },
    ],
  },
  {
    prompt: "¿Qué es el cruce de válvulas?",
    options: [
      { text: "El momento en que admisión y escape están abiertas a la vez", correct: true, feedback: "Ocurre cerca del PMS, entre el escape y la admisión." },
      { text: "El choque entre dos válvulas", feedback: "En el cruce no se tocan." },
      { text: "El momento en que las dos están cerradas", feedback: "Eso pasa en compresión y combustión." },
    ],
  },
  {
    prompt: "¿Por qué se retrasa el cierre de la admisión?",
    options: [
      { text: "Porque la inercia de la mezcla sigue llenando el cilindro", correct: true, feedback: "Aunque el pistón ya empiece a subir." },
      { text: "Para gastar menos aceite", feedback: "No tiene relación." },
      { text: "Para que salte la chispa", feedback: "La chispa depende del encendido." },
    ],
  },
  {
    prompt: "¿En qué momento abre la válvula de escape?",
    options: [
      { text: "Antes del PMI, al final de la combustión", correct: true, feedback: "Así los gases empiezan a salir solos por su presión." },
      { text: "Justo en el PMS", feedback: "Mucho antes: abre cerca del final de la carrera de trabajo." },
      { text: "Durante la compresión", feedback: "Se perdería la mezcla." },
    ],
  },
  {
    prompt: "Más cruce de válvulas suele favorecer…",
    options: [
      { text: "El rendimiento a altas vueltas", correct: true, feedback: "A cambio, el motor anda peor abajo." },
      { text: "Un ralentí más parejo", feedback: "Suele pasar lo contrario." },
      { text: "Una cilindrada mayor", feedback: "La cilindrada no cambia." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Después de cambiar la cadena de distribución, una moto arranca con dificultad, tiene poca fuerza y da explosiones en la admisión.",
  steps: [
    {
      prompt: "¿Qué es lo primero que verificás?",
      options: [
        { text: "Que las marcas del cigüeñal y del árbol de levas coincidan", correct: true, feedback: "La falla apareció justo después de armar la distribución." },
        { text: "La presión de los neumáticos", feedback: "No afecta al motor." },
        { text: "El nivel de nafta", feedback: "No explica que empezara tras ese trabajo." },
      ],
    },
    {
      data: "Con el pistón en el PMS, la marca del árbol de levas está un diente corrida.",
      prompt: "¿Qué hacés?",
      options: [
        { text: "Volver a poner a punto, girar el motor a mano dos vueltas y confirmar las marcas y la compresión", correct: true, feedback: "Girar a mano permite detectar un choque antes de dar arranque." },
        { text: "Corregirlo con la holgura de válvulas", feedback: "La holgura no corrige un diente de diferencia." },
        { text: "Adelantar el encendido", feedback: "El problema es el momento de las válvulas." },
      ],
    },
  ],
};
