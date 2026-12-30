import type { Question } from "./content";

export type SensorId = "tps" | "rpm" | "temp";
export type InjectionState = { throttle: number; rpm: number; temperature: number; unplugged: SensorId | null };

export const initialState: InjectionState = { throttle: 30, rpm: 4000, temperature: 80, unplugged: null };

export const controls = {
  throttle: { label: "Acelerador", unit: "%", min: 0, max: 100, step: 5 },
  rpm: { label: "Régimen", unit: "rpm", min: 1500, max: 9000, step: 500 },
  temperature: { label: "Temperatura del motor", unit: "°C", min: 0, max: 100, step: 5 },
};

export const sensors: { id: SensorId; name: string; fallback: string }[] = [
  { id: "tps", name: "Posición del acelerador", fallback: "La central supone un acelerador fijo: la respuesta es mala." },
  { id: "rpm", name: "Régimen y posición del cigüeñal", fallback: "Sin esta señal no sabe cuándo inyectar: el motor no funciona." },
  { id: "temp", name: "Temperatura del motor", fallback: "La central supone motor caliente: cuesta arrancar y andar en frío." },
];

/* Modelo didáctico: duración del pulso del inyector en milisegundos. */
export function pulse({ throttle, temperature, unplugged }: InjectionState) {
  if (unplugged === "rpm") return 0;
  const load = unplugged === "tps" ? 30 : throttle;
  const temp = unplugged === "temp" ? 80 : temperature;
  const enrichment = temp < 70 ? 1 + (70 - temp) / 100 : 1;
  return Math.round((1.5 + load * 0.065) * enrichment * 10) / 10;
}

export const modelNote = "Los milisegundos son de un modelo de práctica, no de una moto real.";

export const challenges: { text: string; done: (s: InjectionState) => boolean }[] = [
  { text: "Mostrá un arranque en frío: todos los sensores conectados, 20 °C o menos y acelerador al mínimo.", done: (s) => !s.unplugged && s.temperature <= 20 && s.throttle === 0 },
  { text: "Conseguí un pulso de 8 ms o más con todos los sensores conectados.", done: (s) => !s.unplugged && pulse(s) >= 8 },
  { text: "Desconectá el sensor que deja al motor sin funcionar.", done: (s) => s.unplugged === "rpm" },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Qué cambia respecto del carburador", paragraphs: ["El carburador deja que la depresión arrastre la nafta. La inyección la empuja a presión y una central decide cuánta y cuándo, usando información del motor."] },
  { title: "Sensores, central, inyector", paragraphs: ["Los sensores informan posición del acelerador, régimen, temperaturas y aire que entra. La central calcula y abre el inyector durante unos milisegundos: cuanto más tiempo abre, más nafta."] },
  { title: "El combustible", paragraphs: ["Una bomba eléctrica, en general dentro del tanque, manda la nafta a través de un filtro hasta el inyector. Un regulador mantiene la presión."] },
  { title: "Cuando algo falla", paragraphs: ["La central detecta señales fuera de rango, enciende la luz de falla, guarda un código y, en algunos casos, usa un valor de reemplazo para que puedas llegar al taller."] },
];

export const quiz: Question[] = [
  { prompt: "¿Quién decide cuánta nafta inyectar?", options: [
    { text: "La central electrónica", correct: true, feedback: "Calcula con los datos de los sensores." },
    { text: "El flotador", feedback: "Es del carburador." },
    { text: "La bomba", feedback: "Solo da caudal y presión." } ] },
  { prompt: "Para inyectar más nafta, la central…", options: [
    { text: "Mantiene el inyector abierto más tiempo", correct: true, feedback: "La presión está regulada; cambia el tiempo." },
    { text: "Agranda el inyector", feedback: "El inyector no cambia de tamaño." },
    { text: "Cierra la mariposa", feedback: "Eso reduce el aire." } ] },
  { prompt: "¿Dónde suele estar la bomba de nafta?", options: [
    { text: "Dentro del tanque", correct: true, feedback: "La nafta además la refrigera." },
    { text: "En la culata", feedback: "Ahí no va." },
    { text: "En el escape", feedback: "Sería peligroso." } ] },
  { prompt: "En frío, la central…", options: [
    { text: "Enriquece la mezcla", correct: true, feedback: "Cumple el papel del starter." },
    { text: "Empobrece la mezcla", feedback: "Parte de la nafta se condensa: hace falta más." },
    { text: "Corta la chispa", feedback: "No arrancaría." } ] },
  { prompt: "Se enciende la luz de falla. ¿Qué hacés?", options: [
    { text: "Leer los códigos y verificar el circuito señalado", correct: true, feedback: "El código orienta, no reemplaza la medición." },
    { text: "Cambiar la central", feedback: "Es raro que sea la causa." },
    { text: "Tapar la luz", feedback: "La falla sigue." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto con inyección arranca bien en caliente, pero en las mañanas frías cuesta mucho y se para. La luz de falla está encendida.",
  steps: [
    { prompt: "¿Qué hacés primero?", options: [
      { text: "Leer el código de falla", correct: true, feedback: "Indica por dónde empezar." },
      { text: "Desarmar el inyector", feedback: "Todavía no hay motivo." },
      { text: "Cambiar la bomba", feedback: "En caliente funciona bien." } ] },
    { data: "El código señala el sensor de temperatura del motor. Con el motor frío, el conector está sulfatado.", prompt: "¿Qué corresponde?", options: [
      { text: "Limpiar y asegurar el conector, medir el sensor contra la tabla del manual y borrar el código", correct: true, feedback: "Sin ese dato, la central no enriquece en frío." },
      { text: "Puentear los cables del sensor", feedback: "Le daría un dato falso a la central." },
      { text: "Subir el ralentí", feedback: "No resuelve la señal." } ] },
  ],
};
