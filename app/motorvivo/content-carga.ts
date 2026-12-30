import type { Question } from "./content";

export type ChargeFault = "ninguna" | "estator" | "rectificador" | "regulador";
export const rpmRange = { min: 0, max: 8000, step: 500 };

export const faults: { id: ChargeFault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "estator", name: "Bobinado cortado" },
  { id: "rectificador", name: "Rectificador dañado" },
  { id: "regulador", name: "Regulador sin regular" },
];

/* Modelo didáctico de un sistema de 12 V. */
export function batteryVolts(rpm: number, fault: ChargeFault) {
  if (rpm === 0) return 12.7;
  if (fault === "estator") return 12.2;
  const generated = Math.min(10.5 + rpm / 500, 18);
  if (fault === "rectificador") return Math.round(Math.min(Math.max(12.2, generated - 3), 12.9) * 10) / 10;
  const limit = fault === "regulador" ? 18 : 14.4;
  return Math.round(Math.max(12.4, Math.min(generated, limit)) * 10) / 10;
}

export function verdict(volts: number, rpm: number) {
  if (rpm === 0) return "Motor detenido: es la tensión de la batería.";
  if (volts > 15) return "Sobrecarga: puede dañar la batería y la electrónica.";
  if (volts >= 13.5) return "Carga correcta.";
  return "No carga lo suficiente: la batería se irá descargando.";
}

export const challenges: { text: string; done: (s: { rpm: number; fault: ChargeFault }) => boolean }[] = [
  { text: "Lográ una carga correcta con el sistema sano.", done: (s) => s.fault === "ninguna" && s.rpm > 0 && batteryVolts(s.rpm, s.fault) >= 13.5 && batteryVolts(s.rpm, s.fault) <= 15 },
  { text: "Mostrá una sobrecarga.", done: (s) => batteryVolts(s.rpm, s.fault) > 15 },
  { text: "Mostrá que a fondo, con una pieza rota, la batería no carga.", done: (s) => s.rpm >= 6000 && (s.fault === "estator" || s.fault === "rectificador") },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Generar", paragraphs: ["El alternador gira con el motor. Un campo magnético que se mueve frente a las bobinas induce una corriente alterna, cuya tensión sube con las vueltas."] },
  { title: "Rectificar y regular", paragraphs: ["La batería necesita corriente continua. Los diodos del rectificador la convierten y el regulador limita la tensión. En muchas motos van juntos, en una pieza con aletas."] },
  { title: "Cómo se comprueba", paragraphs: ["Con la batería cargada, se mide en sus bornes en ralentí y acelerando. En un sistema de 12 V suele verse entre 13,5 y 14,8 V; el valor exacto está en el manual."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué tipo de corriente produce el alternador?", options: [
    { text: "Alterna", correct: true, feedback: "Luego se rectifica." }, { text: "Continua regulada", feedback: "Eso es después del regulador-rectificador." }, { text: "Ninguna, solo almacena", feedback: "Almacena la batería." } ] },
  { prompt: "¿Qué hace el rectificador?", options: [
    { text: "Convierte alterna en continua", correct: true, feedback: "Usa diodos." }, { text: "Sube las revoluciones", feedback: "No mueve nada." }, { text: "Enciende la bujía", feedback: "Es del encendido." } ] },
  { prompt: "¿Para qué es el regulador?", options: [
    { text: "Para limitar la tensión", correct: true, feedback: "Evita la sobrecarga." }, { text: "Para regular el ralentí", feedback: "No es del motor." }, { text: "Para medir la batería", feedback: "Eso hace el multímetro." } ] },
  { prompt: "Se leen 17 V acelerando. ¿Qué pasa?", options: [
    { text: "Sobrecarga: falla el regulador o su conexión", correct: true, feedback: "Puede quemar lámparas y batería." }, { text: "Está todo bien", feedback: "Es demasiado." }, { text: "Falta carga", feedback: "Al contrario." } ] },
  { prompt: "¿Por qué el regulador tiene aletas?", options: [
    { text: "Para disipar calor", correct: true, feedback: "Trabaja caliente." }, { text: "Para generar más", feedback: "No genera." }, { text: "Para sujetar cables", feedback: "No es su función." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "A un cliente la batería nueva se le descargó en tres días de uso normal.",
  steps: [
    { prompt: "¿Qué medís?", options: [
      { text: "La tensión en bornes en ralentí y acelerando", correct: true, feedback: "Dice si el sistema carga." }, { text: "La holgura de válvulas", feedback: "No influye." }, { text: "La presión de aceite", feedback: "No influye." } ] },
    { data: "Acelerando se leen 12,3 V y no sube.", prompt: "¿Cómo seguís?", options: [
      { text: "Revisar conectores, medir el bobinado del alternador y el regulador-rectificador según el manual", correct: true, feedback: "Hay que ubicar qué parte no entrega." }, { text: "Cambiar la batería otra vez", feedback: "Se volverá a descargar." }, { text: "Poner un fusible mayor", feedback: "No resuelve la falta de carga." } ] },
  ],
};
