import type { Question } from "./content";

export type Tyre = { width: number; profile: number; rim: number; pressure: number; tread: number };

export const initialTyre: Tyre = { width: 120, profile: 70, rim: 17, pressure: 1.6, tread: 4 };
export const SPEC_PRESSURE = 2.2;
export const MIN_TREAD = 1.6;

export const controls = {
  width: { label: "Ancho", unit: "mm", min: 80, max: 200, step: 10 },
  profile: { label: "Perfil", unit: "%", min: 50, max: 100, step: 5 },
  rim: { label: "Llanta", unit: "pulgadas", min: 10, max: 21, step: 1 },
  pressure: { label: "Presión en frío", unit: "bar", min: 1, max: 3.4, step: 0.1 },
  tread: { label: "Profundidad del dibujo", unit: "mm", min: 0, max: 6, step: 0.2 },
};

export const dimensions = ({ width, profile, rim }: Tyre) => {
  const sidewall = (width * profile) / 100;
  return { sidewall: Math.round(sidewall), diameter: Math.round(rim * 25.4 + 2 * sidewall) };
};

export function condition({ pressure, tread }: Tyre) {
  const air =
    pressure < SPEC_PRESSURE - 0.15
      ? { name: "Presión baja", text: "Se deforma de más, calienta, gasta los bordes y vuelve pesada la dirección." }
      : pressure > SPEC_PRESSURE + 0.15
        ? { name: "Presión alta", text: "Apoya menos, se gasta en el centro y absorbe peor." }
        : { name: "Presión correcta", text: "La huella apoya como prevé el fabricante." };
  const wear =
    tread < MIN_TREAD - 0.01
      ? { name: "Gastado: cambiar", text: "Sin dibujo suficiente no desaloja el agua." }
      : { name: "Con dibujo", text: "Controlá también cortes, grietas y la fecha de fabricación." };
  return { air, wear };
}

export const specNote = "Manual de ejemplo: 2,2 bar en frío. El mínimo de 1,6 mm es una referencia habitual; seguí el manual y la norma de tu país.";

export const challenges: { text: string; done: (t: Tyre) => boolean }[] = [
  { text: "Armá un neumático 160/60-17.", done: (t) => t.width === 160 && t.profile === 60 && t.rim === 17 },
  { text: "Poné la presión del manual de ejemplo, con el dibujo en buen estado.", done: (t) => Math.abs(t.pressure - SPEC_PRESSURE) <= 0.05 && t.tread >= MIN_TREAD },
  { text: "Mostrá un neumático que ya hay que cambiar.", done: (t) => t.tread < MIN_TREAD - 0.01 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Llantas", paragraphs: ["Pueden ser de radios o de aleación. Las de radios comunes suelen llevar cámara; las de aleación permiten neumáticos sin cámara (marcados TL)."] },
  { title: "Cómo se lee la medida", paragraphs: ["En 160/60-17: 160 es el ancho en milímetros, 60 es la altura del flanco como porcentaje del ancho y 17 es el diámetro de la llanta en pulgadas.", "Además figuran el índice de carga y el código de velocidad."] },
  { title: "Cuidado diario", paragraphs: ["La presión se mide en frío y según el manual. El dibujo desaloja el agua. Son los dos únicos puntos de contacto con el piso: revisalos seguido."] },
];

export const quiz: Question[] = [
  { prompt: "En 120/70-17, ¿qué es el 70?", options: [
    { text: "La altura del flanco, 70 % del ancho", correct: true, feedback: "Es el perfil." }, { text: "El ancho en milímetros", feedback: "El ancho es 120." }, { text: "La presión", feedback: "No figura así." } ] },
  { prompt: "¿Cuándo se mide la presión?", options: [
    { text: "Con el neumático frío", correct: true, feedback: "Al rodar, sube con la temperatura." }, { text: "Después de un viaje", feedback: "Daría de más." }, { text: "Con la moto en marcha", feedback: "No se puede." } ] },
  { prompt: "¿Qué significa TL?", options: [
    { text: "Sin cámara (tubeless)", correct: true, feedback: "La llanta también debe ser apta." }, { text: "Para todo terreno", feedback: "No indica eso." }, { text: "Trasero", feedback: "Se indica de otra forma." } ] },
  { prompt: "¿Para qué sirve el dibujo?", options: [
    { text: "Para desalojar agua y suciedad", correct: true, feedback: "Ayuda a mantener el contacto." }, { text: "Para bajar la presión", feedback: "No influye." }, { text: "Solo por estética", feedback: "Cumple una función." } ] },
  { prompt: "Un desgaste muy marcado solo en el centro puede indicar…", options: [
    { text: "Presión alta o mucho uso en recta", correct: true, feedback: "Apoya sobre todo en el centro." }, { text: "Presión baja", feedback: "Suele gastar más los bordes." }, { text: "Bujía sucia", feedback: "No tiene relación." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto vibra en el manillar a cierta velocidad, después de haber cambiado el neumático delantero.",
  steps: [
    { prompt: "¿Qué revisás primero?", options: [
      { text: "Balanceo, asentado del talón y sentido de giro", correct: true, feedback: "La vibración empezó tras el montaje." }, { text: "El carburador", feedback: "La vibración no coincide con eso." }, { text: "La batería", feedback: "No tiene relación." } ] },
    { data: "El neumático está bien asentado y en el sentido correcto, pero falta el contrapeso en la llanta.", prompt: "¿Qué hacés?", options: [
      { text: "Balancear la rueda y volver a probar", correct: true, feedback: "Luego se confirma que no quede juego ni golpe en la llanta." }, { text: "Bajar la presión", feedback: "No corrige el desbalanceo." }, { text: "Endurecer la horquilla", feedback: "Solo disimula." } ] },
  ],
};
