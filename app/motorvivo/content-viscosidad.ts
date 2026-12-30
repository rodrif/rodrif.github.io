import type { Question } from "./content";

export const oils: { id: string; name: string; cold: number; hot: number }[] = [
  { id: "sae10", name: "SAE 10W (monogrado fino)", cold: 1, hot: 1 },
  { id: "sae50", name: "SAE 50 (monogrado grueso)", cold: 5, hot: 5 },
  { id: "10w40", name: "SAE 10W-40 (multigrado)", cold: 1, hot: 4 },
];

/* Modelo didáctico: viscosidad relativa, mayor es más espeso. No son valores reales. */
export function viscosity(oil: { cold: number; hot: number }, temperature: number) {
  const thin = Math.min(Math.max(temperature, -10), 100);
  const f = (thin + 10) / 110;
  const coldValue = 20 + oil.cold * 16;
  const hotValue = 4 + oil.hot * 4;
  return Math.round(coldValue + (hotValue - coldValue) * Math.pow(f, 0.5));
}

export function verdict(value: number, temperature: number) {
  if (temperature <= 20 && value > 60) return "Muy espeso para arrancar: tarda en llegar a las piezas.";
  if (temperature >= 80 && value < 16) return "Muy fino en caliente: la película puede romperse.";
  return "Fluye y mantiene película en esta condición.";
}

export const modelNote = "La escala es relativa y de práctica. Usá el aceite que indica el manual de tu moto.";

export const challenges: { text: string; done: (s: { oil: string; temperature: number }) => boolean }[] = [
  { text: "Mostrá un arranque en frío en el que el aceite sea demasiado espeso.", done: ({ oil, temperature }) => temperature <= 20 && viscosity(oils.find((o) => o.id === oil)!, temperature) > 60 },
  { text: "Mostrá un motor caliente en el que el aceite sea demasiado fino.", done: ({ oil, temperature }) => temperature >= 80 && viscosity(oils.find((o) => o.id === oil)!, temperature) < 16 },
  { text: "Elegí un aceite que sirva a 100 °C y también arrancando a 0 °C: ponelo a 0 °C.", done: ({ oil, temperature }) => oil === "10w40" && temperature === 0 },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Para qué está el aceite", paragraphs: ["Forma una película que separa las piezas, ayuda a sacar calor, arrastra suciedad, neutraliza ácidos y ayuda a sellar los segmentos."] },
  { title: "Viscosidad", paragraphs: ["Es la resistencia a fluir. En la escala SAE, un número mayor es un aceite más viscoso. Todos se afinan al calentarse."] },
  { title: "Multigrado", paragraphs: ["Un 10W-40 es fluido en frío, para llegar rápido a las piezas, y se mantiene con cuerpo en caliente. La W viene de invierno en inglés."] },
  { title: "Motos y embrague", paragraphs: ["Muchas motos de 4 tiempos usan el mismo aceite en motor, caja y embrague. Un aceite de auto con aditivos antifricción puede hacer patinar el embrague. Seguí la norma que pide el manual, por ejemplo JASO MA."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué es la viscosidad?", options: [
    { text: "La resistencia a fluir", correct: true, feedback: "Más viscoso, más lento al verter." },
    { text: "El color", feedback: "El color no la indica." },
    { text: "La cantidad", feedback: "No depende del volumen." } ] },
  { prompt: "Al calentarse, el aceite…", options: [
    { text: "Se hace más fino", correct: true, feedback: "La viscosidad baja." },
    { text: "Se hace más espeso", feedback: "Es al revés." },
    { text: "No cambia", feedback: "Cambia mucho." } ] },
  { prompt: "¿Qué ventaja tiene un multigrado?", options: [
    { text: "Protege en frío y en caliente", correct: true, feedback: "Varía menos con la temperatura." },
    { text: "No hace falta cambiarlo", feedback: "Se degrada igual." },
    { text: "Sirve como refrigerante líquido", feedback: "No va en el radiador de agua." } ] },
  { prompt: "El aceite detergente se oscureció. ¿Qué significa?", options: [
    { text: "Que está reteniendo suciedad; el cambio lo marca el plazo del manual", correct: true, feedback: "El color solo no alcanza para juzgarlo." },
    { text: "Que hay que desarmar el motor", feedback: "No por el color." },
    { text: "Que es de mala calidad", feedback: "Puede ser al contrario." } ] },
  { prompt: "¿Qué función no cumple el aceite?", options: [
    { text: "Encender la mezcla", correct: true, feedback: "La enciende la bujía." },
    { text: "Sacar calor", feedback: "Sí la cumple." },
    { text: "Limpiar", feedback: "Sí la cumple." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Después de un cambio de aceite, el motor sube de vueltas al acelerar fuerte pero la moto casi no gana velocidad.",
  steps: [
    { prompt: "¿Qué pasa?", options: [
      { text: "El embrague patina", correct: true, feedback: "Las vueltas suben sin transmitirse." },
      { text: "Falta compresión", feedback: "El motor no subiría tan fácil." },
      { text: "Se pinchó una rueda", feedback: "No explica que suban las vueltas." } ] },
    { data: "El cliente puso aceite de auto con aditivos antifricción. El cable del embrague tiene el juego correcto.", prompt: "¿Qué hacés?", options: [
      { text: "Cambiarlo por el aceite para moto que pide el manual y probar; si sigue, revisar los discos", correct: true, feedback: "Primero se corrige la causa probable." },
      { text: "Agregar más aceite", feedback: "No quita los aditivos." },
      { text: "Apretar al máximo el cable", feedback: "Dejaría el embrague peor." } ] },
  ],
};
