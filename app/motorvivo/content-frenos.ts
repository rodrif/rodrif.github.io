import type { Question } from "./content";

export type Braking = { front: number; rear: number; surface: "seco" | "mojado"; abs: boolean; speed: number };

export const initialBraking: Braking = { front: 30, rear: 20, surface: "seco", abs: false, speed: 60 };

export const controls = {
  front: { label: "Freno delantero", unit: "%", min: 0, max: 100, step: 5 },
  rear: { label: "Freno trasero", unit: "%", min: 0, max: 100, step: 5 },
  speed: { label: "Velocidad inicial", unit: "km/h", min: 30, max: 100, step: 10 },
};

/* Modelo didáctico: cada rueda tiene un límite de adherencia, en g. */
export function brake({ front, rear, surface, abs, speed }: Braking) {
  const grip = surface === "seco" ? 1 : 0.6;
  const wheel = (demand: number, limit: number) => {
    const over = demand > limit + 1e-9;
    if (!over) return { g: demand, locked: false, regulating: false };
    return abs ? { g: limit * 0.95, locked: false, regulating: true } : { g: limit * 0.7, locked: true, regulating: false };
  };
  const f = wheel((front / 100) * 0.9, 0.75 * grip);
  const r = wheel((rear / 100) * 0.5, 0.25 * grip);
  const g = f.g + r.g;
  const metres = g === 0 ? Infinity : (speed / 3.6) ** 2 / (2 * g * 9.81);
  return { front: f, rear: r, distance: metres };
}

export const modelNote = "Modelo simplificado, en recta: no sirve para calcular una frenada real. No incluye el tiempo de reacción.";

export const challenges: { text: string; done: (s: Braking) => boolean }[] = [
  { text: "En seco y desde 60 km/h, frená en 17 m o menos sin bloquear ninguna rueda.", done: (s) => s.surface === "seco" && s.speed === 60 && !brake(s).front.locked && !brake(s).rear.locked && brake(s).distance <= 17 },
  { text: "Sin ABS, bloqueá solo la rueda trasera.", done: (s) => !s.abs && brake(s).rear.locked && !brake(s).front.locked },
  { text: "En mojado, encendé el ABS y apretá los dos frenos a fondo sin que se bloquee ninguna rueda.", done: (s) => s.surface === "mojado" && s.front === 100 && s.rear === 100 && !brake(s).front.locked && !brake(s).rear.locked },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "De movimiento a calor", paragraphs: ["Frenar convierte la energía de movimiento en calor. El doble de velocidad pide unas cuatro veces más distancia."] },
  { title: "Freno de disco", paragraphs: ["La maneta o el pedal empujan líquido desde la bomba. En la pinza, los pistones aprietan las pastillas contra el disco. En el tambor, unas zapatas se abren contra la pared."] },
  { title: "Los dos frenos", paragraphs: ["Al frenar, el peso pasa adelante, así que el delantero puede hacer la mayor parte. Aplicalos de forma progresiva. Una rueda bloqueada agarra menos y puede provocar una caída."] },
  { title: "ABS", paragraphs: ["Sensores en las ruedas detectan que una va a bloquearse y una unidad suelta y vuelve a aplicar presión muy rápido. No crea adherencia: la distancia sigue dependiendo del piso y los neumáticos, y en curva tiene límites."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué freno puede hacer más fuerza en una frenada en recta?", options: [
    { text: "El delantero", correct: true, feedback: "El peso se traslada hacia adelante." }, { text: "El trasero", feedback: "La rueda trasera se descarga." }, { text: "Ninguno cambia", feedback: "La transferencia de peso importa." } ] },
  { prompt: "¿Qué evita el ABS?", options: [
    { text: "Que las ruedas se bloqueen", correct: true, feedback: "Modula la presión." }, { text: "Que se caliente el disco", feedback: "El calor se sigue generando." }, { text: "Que se gasten las pastillas", feedback: "Se gastan igual." } ] },
  { prompt: "¿Qué transmite la fuerza de la maneta a la pinza?", options: [
    { text: "El líquido de frenos", correct: true, feedback: "Es prácticamente incompresible." }, { text: "El aceite de motor", feedback: "Es otro circuito." }, { text: "El aire", feedback: "El aire en el circuito es una falla." } ] },
  { prompt: "Vas al doble de velocidad. La distancia de frenado es aproximadamente…", options: [
    { text: "Cuatro veces mayor", correct: true, feedback: "Crece con el cuadrado de la velocidad." }, { text: "El doble", feedback: "Es mucho más." }, { text: "Igual", feedback: "La velocidad influye mucho." } ] },
  { prompt: "En piso mojado conviene…", options: [
    { text: "Frenar antes y con suavidad", correct: true, feedback: "Hay menos adherencia." }, { text: "Apretar de golpe", feedback: "Facilita el bloqueo." }, { text: "Usar solo el trasero", feedback: "Se pierde gran parte de la frenada." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "La maneta delantera se siente esponjosa y llega casi hasta el puño.",
  steps: [
    { prompt: "¿Qué hacés?", options: [
      { text: "No usar la moto y revisar nivel, pérdidas y estado de pastillas", correct: true, feedback: "Es una falla de seguridad." }, { text: "Usar más el freno trasero", feedback: "No es una solución." }, { text: "Ajustar la maneta y entregar", feedback: "Oculta el problema." } ] },
    { data: "No hay pérdidas visibles, las pastillas tienen material y el líquido está oscuro y es viejo.", prompt: "¿Qué corresponde?", options: [
      { text: "Cambiar el líquido por el especificado y purgar el circuito; probar antes de entregar", correct: true, feedback: "Aire o líquido degradado vuelven esponjosa la maneta." }, { text: "Completar con aceite de motor", feedback: "Destruye los sellos." }, { text: "Lijar el disco", feedback: "No quita el aire." } ] },
  ],
};
