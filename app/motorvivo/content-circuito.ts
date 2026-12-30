import type { Question } from "./content";

export type CircuitFault = "ninguna" | "fusible" | "corto" | "masa";
export type CircuitState = { watts: number; closed: boolean; fault: CircuitFault };

export const VOLTS = 12;
export const FUSE_AMPS = 10;
export const lamps = [5, 21, 60, 130];
export const initialCircuit: CircuitState = { watts: 21, closed: false, fault: "ninguna" };

export const faults: { id: CircuitFault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "fusible", name: "Fusible quemado" },
  { id: "masa", name: "Masa suelta" },
  { id: "corto", name: "Cable pelado contra el chasis" },
];

export function solve({ watts, closed, fault }: CircuitState) {
  const short = fault === "corto";
  const amps = short ? Infinity : watts / VOLTS;
  const blown = fault === "fusible" || (closed && amps > FUSE_AMPS);
  const flowing = closed && !blown && fault !== "masa";
  const text = !closed
    ? "Llave abierta: el circuito está interrumpido."
    : short && blown
      ? "Cortocircuito: la corriente se disparó y el fusible cortó."
      : fault === "fusible"
        ? "El fusible está quemado: no pasa corriente."
        : blown
          ? "La lámpara pide más corriente que la que soporta el fusible, y este se quema."
          : fault === "masa"
            ? "Sin retorno a la batería no circula corriente."
            : "La corriente sale del positivo, pasa por la lámpara y vuelve por la masa.";
  return { amps: flowing ? amps : 0, lit: flowing, blown, resistance: (VOLTS * VOLTS) / watts, text };
}

export const challenges: { text: string; done: (s: CircuitState) => boolean }[] = [
  { text: "Encendé la lámpara de 60 W.", done: (s) => s.watts === 60 && solve(s).lit },
  { text: "Hacé que el fusible corte por un cortocircuito.", done: (s) => s.fault === "corto" && s.closed },
  { text: "Hacé que se queme el fusible sin ninguna falla en el cableado.", done: (s) => s.fault === "ninguna" && solve(s).blown },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Un camino cerrado", paragraphs: ["La corriente solo circula si hay un camino completo: sale de la batería, pasa por lo que consume y vuelve. En la moto, el retorno suele ser el chasis, llamado masa."] },
  { title: "Tensión, corriente y resistencia", paragraphs: ["La tensión (voltios) empuja, la corriente (amperios) es lo que circula y la resistencia (ohmios) se opone. Ley de Ohm: corriente = tensión ÷ resistencia.", "La potencia en vatios es tensión × corriente: una lámpara de 60 W a 12 V toma 5 A."] },
  { title: "Fusible", paragraphs: ["Es un punto débil a propósito. Si la corriente supera su valor, se funde y protege el cableado. Nunca lo reemplaces por un alambre ni por uno mayor."] },
  { title: "Componentes", paragraphs: ["El diodo deja pasar la corriente en un solo sentido. El relé y el transistor permiten que una corriente pequeña controle otra mayor."] },
];

export const quiz: Question[] = [
  { prompt: "Una lámpara de 24 W en 12 V, ¿qué corriente toma?", options: [
    { text: "2 A", correct: true, feedback: "24 ÷ 12 = 2." }, { text: "0,5 A", feedback: "Es al revés." }, { text: "288 A", feedback: "No se multiplica." } ] },
  { prompt: "¿Qué hace un fusible?", options: [
    { text: "Corta si la corriente es excesiva", correct: true, feedback: "Protege el cableado." }, { text: "Sube la tensión", feedback: "No genera nada." }, { text: "Guarda energía", feedback: "Eso hace la batería." } ] },
  { prompt: "¿Qué es la masa en una moto?", options: [
    { text: "El retorno por el chasis hacia el negativo", correct: true, feedback: "Si falla, el consumidor no funciona." }, { text: "El peso de la batería", feedback: "Es otro sentido de la palabra." }, { text: "El cable positivo", feedback: "Es el retorno." } ] },
  { prompt: "¿Qué hace un diodo?", options: [
    { text: "Deja pasar corriente en un solo sentido", correct: true, feedback: "Por eso rectifica." }, { text: "Mide la corriente", feedback: "Para eso es el amperímetro." }, { text: "Limita como un fusible que se repone", feedback: "No es su función." } ] },
  { prompt: "Para que un botón chico maneje el arranque se usa…", options: [
    { text: "Un relé", correct: true, feedback: "Una corriente pequeña cierra el circuito grande." }, { text: "Una resistencia", feedback: "Limitaría la corriente del arranque." }, { text: "Un fusible mayor", feedback: "No conmuta." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "La luz trasera de posición no enciende. La lámpara está sana y el fusible también.",
  steps: [
    { prompt: "¿Qué medís?", options: [
      { text: "Si llega tensión al portalámpara y si la masa tiene continuidad", correct: true, feedback: "Revisa las dos mitades del camino." }, { text: "La compresión del motor", feedback: "No es eléctrico." }, { text: "La resistencia de la bujía", feedback: "Es de otro circuito." } ] },
    { data: "Llegan 12 V al portalámpara con la llave puesta, pero entre la masa del portalámpara y el negativo hay circuito abierto.", prompt: "¿Qué reparás?", options: [
      { text: "La conexión de masa: limpiar, apretar o reponer el cable", correct: true, feedback: "Sin retorno no circula corriente." }, { text: "Poner un fusible mayor", feedback: "El fusible está bien." }, { text: "Cambiar la batería", feedback: "Hay tensión en el portalámpara." } ] },
  ],
};
