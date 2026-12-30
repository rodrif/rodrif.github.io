import type { Question } from "./content";

export type GearState = { gear: number; rpm: number; front: number; rear: number };

export const PRIMARY = 2.5;
export const ratios = [2.8, 1.9, 1.45, 1.17, 1];
export const WHEEL_M = 1.9;
export const ENGINE_NM = 10;
export const initialGear: GearState = { gear: 3, rpm: 3000, front: 15, rear: 42 };

export const controls = {
  rpm: { label: "Régimen del motor", unit: "rpm", min: 1500, max: 8000, step: 500 },
  front: { label: "Piñón delantero", unit: "dientes", min: 13, max: 17, step: 1 },
  rear: { label: "Corona trasera", unit: "dientes", min: 36, max: 48, step: 1 },
};

export function drive({ gear, rpm, front, rear }: GearState) {
  const total = PRIMARY * ratios[gear - 1] * (rear / front);
  const wheelRpm = rpm / total;
  return { total, wheelRpm, speed: (wheelRpm * WHEEL_M * 60) / 1000, torque: ENGINE_NM * total };
}

export const modelNote = "Moto de ejemplo, sin pérdidas, con un par fijo de 10 Nm. Las relaciones no son de un modelo real.";

export const challenges: { text: string; done: (s: GearState) => boolean }[] = [
  { text: "Circulá a 60 km/h o más con el motor a 4000 rpm o menos.", done: (s) => s.rpm <= 4000 && drive(s).speed >= 60 },
  { text: "Conseguí 150 Nm o más en la rueda, como para salir en una subida.", done: (s) => drive(s).torque >= 150 },
  { text: "Cambiando piñones, superá los 105 km/h en quinta a 6000 rpm.", done: (s) => s.gear === 5 && s.rpm === 6000 && drive(s).speed > 105 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Relación", paragraphs: ["Es la cantidad de dientes del engranaje movido dividida por la del que mueve. Con relación 3, el de salida gira tres veces más lento y entrega tres veces más par."] },
  { title: "Marchas", paragraphs: ["Las marchas bajas tienen relación grande: mucha fuerza y poca velocidad. Las altas, al revés. Así el motor puede trabajar en su zona útil."] },
  { title: "Toda la cadena", paragraphs: ["El giro pasa por la transmisión primaria, la caja y la final. La reducción total es el producto de las tres.", "Los scooters suelen usar un variador: dos poleas y una correa que cambian la relación solos."] },
];

export const quiz: Question[] = [
  { prompt: "Un piñón de 15 mueve una corona de 45. ¿Cuál es la relación?", options: [
    { text: "3", correct: true, feedback: "45 ÷ 15." }, { text: "30", feedback: "Se dividen, no se restan." }, { text: "0,33", feedback: "Conducido sobre conductor." } ] },
  { prompt: "¿Qué marcha da más fuerza en la rueda?", options: [
    { text: "Primera", correct: true, feedback: "Tiene la mayor relación." }, { text: "Última", feedback: "Prioriza la velocidad." }, { text: "Todas igual", feedback: "Cambia la relación." } ] },
  { prompt: "Si ponés un piñón delantero con menos dientes…", options: [
    { text: "Gana fuerza y pierde velocidad a igual régimen", correct: true, feedback: "La relación final aumenta." }, { text: "Gana velocidad", feedback: "Es al revés." }, { text: "No cambia nada", feedback: "Cambia la relación final." } ] },
  { prompt: "¿Qué usa un scooter automático para variar la relación?", options: [
    { text: "Un variador con correa", correct: true, feedback: "Las poleas cambian de diámetro útil." }, { text: "Una palanca al pie", feedback: "No la tiene." }, { text: "Dos cadenas", feedback: "No es así." } ] },
  { prompt: "Al bajar un cambio a la misma velocidad, el motor…", options: [
    { text: "Sube de vueltas", correct: true, feedback: "La relación es mayor." }, { text: "Baja de vueltas", feedback: "Es al subir de marcha." }, { text: "Se mantiene igual", feedback: "Cambió la relación." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Al acelerar en segunda, el cambio se sale solo y queda como en punto muerto.",
  steps: [
    { prompt: "¿Qué descartás primero por fuera?", options: [
      { text: "El recorrido de la palanca: varillaje, juego y que nada la toque", correct: true, feedback: "Un mando trabado puede no dejar entrar bien la marcha." }, { text: "La presión de aceite de freno", feedback: "No tiene relación." }, { text: "El carburador", feedback: "No saca cambios." } ] },
    { data: "El mando externo está bien y el problema ocurre solo en segunda.", prompt: "¿Qué sospechás?", options: [
      { text: "Desgaste en los engranajes, tetones u horquilla de segunda: hay que abrir y revisar", correct: true, feedback: "La falla localizada apunta a esas piezas." }, { text: "La cadena muy tensa", feedback: "Afectaría a todas las marchas." }, { text: "Falta de compresión", feedback: "No saca cambios." } ] },
  ],
};
