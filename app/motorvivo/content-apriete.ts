import type { Question } from "./content";

export const TOLERANCE = 1;
export const bolts: { id: string; name: string; torque: number; strip: number }[] = [
  { id: "drenaje", name: "Tapón de drenaje", torque: 25, strip: 35 },
  { id: "bujia", name: "Bujía", torque: 12, strip: 20 },
  { id: "eje", name: "Tuerca del eje trasero", torque: 90, strip: 130 },
];

export function result(applied: number, bolt: { torque: number; strip: number }) {
  if (applied >= bolt.strip) return { name: "Rosca dañada", text: "Te pasaste mucho: la rosca cedió." };
  if (applied > bolt.torque + TOLERANCE) return { name: "Demasiado apretado", text: "Se estira el tornillo y se castigan la rosca y la junta." };
  if (applied < bolt.torque - TOLERANCE) return { name: "Flojo", text: "Puede aflojarse o perder." };
  return { name: "Al par", text: "La llave hace clic: dejá de tirar." };
}

export const torqueNote = "Pares de ejemplo. Usá siempre el valor, la secuencia y las condiciones de tu manual.";

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Herramientas", paragraphs: ["Usá la medida exacta. Las llaves de estrella o de tubo abrazan mejor la cabeza que las fijas. Una herramienta gastada o de otra medida redondea las tuercas."] },
  { title: "El par", paragraphs: ["Es la fuerza de giro del apriete, en Nm. La llave dinamométrica avisa al llegar al valor elegido."] },
  { title: "Buenas prácticas", paragraphs: ["Empezá a roscar con la mano para no cruzar la rosca, sobre todo la bujía en una culata de aluminio. Cambiá arandelas y tuercas de seguridad cuando el manual lo pida."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué herramienta asegura el par indicado?", options: [
    { text: "La llave dinamométrica", correct: true, feedback: "Avisa al alcanzar el valor." }, { text: "Una pinza", feedback: "No mide." }, { text: "Un martillo", feedback: "No aprieta roscas." } ] },
  { prompt: "¿En qué unidad se expresa el par?", options: [
    { text: "Nm", correct: true, feedback: "Newton por metro." }, { text: "bar", feedback: "Es presión." }, { text: "rpm", feedback: "Es régimen." } ] },
  { prompt: "¿Cómo se empieza a colocar una bujía?", options: [
    { text: "A mano, sin forzar", correct: true, feedback: "Evita cruzar la rosca." }, { text: "Con la llave y fuerza", feedback: "Puede arruinar la culata." }, { text: "A golpes", feedback: "Nunca." } ] },
  { prompt: "Una tuerca redondeada suele deberse a…", options: [
    { text: "Herramienta de medida incorrecta o gastada", correct: true, feedback: "No apoya en las caras." }, { text: "Usar dinamométrica", feedback: "No es la causa." }, { text: "Exceso de aceite", feedback: "No redondea." } ] },
  { prompt: "“Más apretado es más seguro”. ¿Es cierto?", options: [
    { text: "No: el exceso también rompe", correct: true, feedback: "Daña roscas, tornillos y juntas." }, { text: "Sí, siempre", feedback: "Es un error común." }, { text: "Solo en el aluminio", feedback: "El aluminio es más delicado aún." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Al sacar el tapón de drenaje, gira sin salir y pierde aceite.",
  steps: [
    { prompt: "¿Qué pasó probablemente?", options: [
      { text: "La rosca está dañada, quizás por apretar de más", correct: true, feedback: "Es frecuente en cárteres de aluminio." }, { text: "El aceite es muy nuevo", feedback: "No afecta la rosca." }, { text: "El motor está fundido", feedback: "No hay indicio." } ] },
    { prompt: "¿Qué hacés?", options: [
      { text: "Informar al cliente y reparar la rosca con el método adecuado antes de cargar aceite", correct: true, feedback: "No se entrega con pérdida." }, { text: "Sellar con pegamento y entregar", feedback: "Puede soltarse en marcha." }, { text: "Apretar más fuerte", feedback: "Empeora el daño." } ] },
  ],
};
