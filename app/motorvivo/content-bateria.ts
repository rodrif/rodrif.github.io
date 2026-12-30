import type { Question } from "./content";

export type Situation = "reposo" | "arranque" | "marcha";
export type Health = "buena" | "descargada" | "gastada";

export const situations: { id: Situation; name: string }[] = [
  { id: "reposo", name: "Motor apagado" },
  { id: "arranque", name: "Dando arranque" },
  { id: "marcha", name: "Motor acelerado" },
];
export const healths: { id: Health; name: string }[] = [
  { id: "buena", name: "Batería A" },
  { id: "descargada", name: "Batería B" },
  { id: "gastada", name: "Batería C" },
];

/* Valores de práctica para una batería de 12 V. */
export const readings: Record<Health, Record<Situation, number>> = {
  buena: { reposo: 12.7, arranque: 10.8, marcha: 14.2 },
  descargada: { reposo: 11.9, arranque: 8.9, marcha: 14.0 },
  gastada: { reposo: 12.6, arranque: 7.8, marcha: 14.3 },
};

export const solutions: Record<Health, string> = {
  buena: "Batería sana y cargada.",
  descargada: "Descargada: cargarla y volver a probar; buscar por qué se descargó.",
  gastada: "Gastada: en reposo parece bien, pero se derrumba con la carga. Hay que reemplazarla.",
};

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Para qué está", paragraphs: ["Alimenta el arranque y los consumos con el motor detenido. En marcha, el sistema de carga la repone."] },
  { title: "Medir en reposo no alcanza", paragraphs: ["Una batería de 12 V cargada marca unos 12,6 a 12,8 V en reposo. Pero una batería gastada puede marcar bien y caerse cuando el arranque le pide corriente.", "Como orientación, durante el arranque no debería bajar de unos 9,5 a 10 V."] },
  { title: "Seguridad", paragraphs: ["Desconectá primero el negativo y conectalo último. Evitá chispas cerca de la batería: al cargarse puede desprender gas inflamable. Respetá el cargador indicado para cada tipo, en especial en baterías de litio."] },
];

export const quiz: Question[] = [
  { prompt: "¿Cuánto marca aproximadamente una batería de 12 V cargada en reposo?", options: [
    { text: "12,7 V", correct: true, feedback: "Alrededor de 12,6 a 12,8 V." }, { text: "6 V", feedback: "Sería una batería de 6 V." }, { text: "18 V", feedback: "No es normal." } ] },
  { prompt: "¿Qué prueba detecta mejor una batería gastada?", options: [
    { text: "Medir mientras se da arranque", correct: true, feedback: "Bajo carga se nota." }, { text: "Mirar el color de la carcasa", feedback: "No indica su estado." }, { text: "Medir solo en reposo", feedback: "Puede engañar." } ] },
  { prompt: "¿Qué borne se desconecta primero?", options: [
    { text: "El negativo", correct: true, feedback: "Evita un corto con la herramienta contra el chasis." }, { text: "El positivo", feedback: "Hay riesgo de chispa si la llave toca el chasis." }, { text: "Cualquiera", feedback: "El orden importa." } ] },
  { prompt: "Con el motor acelerado se leen 14,2 V. ¿Qué indica?", options: [
    { text: "Que el sistema está cargando", correct: true, feedback: "La tensión supera la de reposo." }, { text: "Que la batería está gastada", feedback: "No se deduce de esa lectura." }, { text: "Un cortocircuito", feedback: "La tensión caería." } ] },
  { prompt: "¿Qué precaución corresponde al cargar?", options: [
    { text: "Sin chispas y con el cargador adecuado al tipo", correct: true, feedback: "El gas puede inflamarse." }, { text: "Usar siempre la máxima corriente", feedback: "Daña la batería." }, { text: "Cargar cerca de la nafta", feedback: "Es peligroso." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto hace un “clac” al apretar el arranque y el tablero se apaga. Las luces funcionaban hace un rato.",
  steps: [
    { prompt: "¿Qué hacés primero?", options: [
      { text: "Revisar que los bornes estén limpios y apretados y medir la batería", correct: true, feedback: "Un borne flojo da exactamente ese síntoma." }, { text: "Cambiar el motor de arranque", feedback: "Primero lo simple." }, { text: "Cambiar la bujía", feedback: "No apagaría el tablero." } ] },
    { data: "Los bornes están firmes. En reposo marca 12,6 V y al dar arranque cae a 7,5 V.", prompt: "¿Cuál es el diagnóstico?", options: [
      { text: "Batería gastada", correct: true, feedback: "Se derrumba bajo carga. Confirmalo con una batería cargada y en buen estado." }, { text: "Falta de nafta", feedback: "No cambia la tensión." }, { text: "Sistema de encendido", feedback: "No explica la caída." } ] },
  ],
};
