import type { Question } from "./content";

export type Check = { id: string; label: string; minutes: number; result: string; requires?: string };

export const story =
  "Llega al taller una moto de 125 cm³, monocilíndrica de 4 tiempos, con muchos kilómetros. El dueño dice que perdió fuerza, cuesta arrancarla en frío, consume aceite y echa humo azul. Elegí qué revisar y, cuando tengas pruebas, diagnosticá.";

export const manualData = "Dato del manual de esta moto: compresión 12 bar.";

export const checks: Check[] = [
  { id: "aceite", label: "Mirar el nivel de aceite", minutes: 2, result: "Está por debajo del mínimo. No se ven pérdidas por fuera del motor." },
  { id: "bujia", label: "Sacar y mirar la bujía", minutes: 10, result: "Está negra y aceitosa." },
  { id: "chispa", label: "Comprobar la chispa", minutes: 5, result: "Hay chispa y se ve normal." },
  { id: "filtro", label: "Revisar el filtro de aire", minutes: 10, result: "Está limpio." },
  { id: "combustible", label: "Comprobar que llegue combustible", minutes: 10, result: "Llega con normalidad." },
  { id: "holgura", label: "Medir la holgura de las válvulas", minutes: 30, result: "Está dentro de lo que pide el manual." },
  { id: "compresion", label: "Medir la compresión", minutes: 15, result: "Marca 7 bar." },
  {
    id: "humeda",
    label: "Repetir la compresión con un poco de aceite en el cilindro",
    minutes: 5,
    requires: "compresion",
    result: "Sube a 10,5 bar. El aceite mejora por un momento el sellado entre pistón y cilindro.",
  },
  {
    id: "fugas",
    label: "Hacer la prueba de fugas en el PMS de compresión",
    minutes: 20,
    result: "Se escucha aire por la boca de llenado de aceite. Nada por el escape ni por la admisión.",
  },
];

/* Un diagnóstico correcto solo vale con la compresión medida y al menos una prueba que ubique la fuga. */
export const hasEvidence = (done: string[]) => done.includes("compresion") && (done.includes("humeda") || done.includes("fugas"));

export const missingEvidence =
  "Puede ser, pero todavía no lo demostraste. Antes de desarmar, medí la compresión y averiguá por dónde se escapa.";

export const diagnoses: { text: string; feedback: string; correct?: boolean }[] = [
  {
    text: "La válvula de escape no cierra",
    feedback: "En ese caso el aire saldría por el escape y el aceite en el cilindro casi no cambiaría la compresión.",
  },
  {
    text: "Segmentos o cilindro gastados",
    correct: true,
    feedback: "La compresión es baja, mejora con aceite y el aire pasa al cárter. Por el mismo lugar el aceite sube a la cámara y se quema.",
  },
  {
    text: "Solo los retenes de las guías de válvula",
    feedback: "Pueden dar humo azul, pero no explican la compresión baja.",
  },
  {
    text: "Falla de encendido",
    feedback: "No explica el consumo de aceite ni el humo azul.",
  },
];

export const repair: Question = {
  prompt: "¿Qué le proponés al cliente?",
  options: [
    { text: "Usar un aceite más espeso y seguir andando", feedback: "Disimula por un tiempo, pero el desgaste sigue." },
    { text: "Cambiar solamente la bujía", feedback: "Se va a volver a ensuciar, porque el aceite sigue llegando a la cámara." },
    {
      text: "Desarmar, medir cilindro, pistón y segmentos, y según las medidas cambiar segmentos o rectificar",
      correct: true,
      feedback: "Las medidas contra el manual deciden la reparación y el presupuesto.",
    },
  ],
};
