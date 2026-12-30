import type { Question } from "./content";

export type StartFault = "ninguna" | "bateria" | "rele" | "rueda-libre";
export type StartState = { pressed: boolean; neutral: boolean; clutch: boolean; fault: StartFault };

export const initialStart: StartState = { pressed: false, neutral: true, clutch: false, fault: "ninguna" };

export const faults: { id: StartFault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "bateria", name: "Batería baja" },
  { id: "rele", name: "Relé quemado" },
  { id: "rueda-libre", name: "Rueda libre gastada" },
];

/* `relay`: el relé cierra; `motor`: gira el motor de arranque; `crank`: gira el cigüeñal. */
export function starting({ pressed, neutral, clutch, fault }: StartState) {
  const allowed = neutral || clutch;
  const relay = pressed && allowed && fault !== "rele";
  const motor = relay && fault !== "bateria";
  const crank = motor && fault !== "rueda-libre";
  const text = !pressed
    ? "Botón sin pulsar."
    : !allowed
      ? "La seguridad no deja arrancar: hay una marcha puesta y el embrague está suelto."
      : fault === "rele"
        ? "Silencio: el relé no cierra el circuito de potencia."
        : fault === "bateria"
          ? "Se oye un clac: el relé cierra, pero no hay energía para mover el motor de arranque."
          : fault === "rueda-libre"
            ? "El motor de arranque gira y zumba, pero no arrastra al cigüeñal."
            : "El relé cierra, el motor de arranque gira y arrastra al cigüeñal.";
  return { relay, motor, crank, text };
}

export const challenges: { text: string; done: (s: StartState) => boolean }[] = [
  { text: "Arrancá con una marcha puesta, respetando la seguridad.", done: (s) => !s.neutral && starting(s).crank },
  { text: "Hacé que gire el motor de arranque sin mover el cigüeñal.", done: (s) => starting(s).motor && !starting(s).crank },
  { text: "Conseguí el “clac”: relé cerrado y motor de arranque quieto.", done: (s) => starting(s).relay && !starting(s).motor },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Dar el primer giro", paragraphs: ["El motor de combustión no arranca solo: algo tiene que moverlo. Puede ser un motor eléctrico, una palanca de patada o, en una emergencia, empujando."] },
  { title: "Relé", paragraphs: ["El arranque consume mucha corriente. El botón acciona un relé, y el relé cierra el circuito grueso entre la batería y el motor de arranque."] },
  { title: "Rueda libre", paragraphs: ["Une el arranque con el cigüeñal mientras lo arrastra y lo suelta cuando el motor ya funciona."] },
  { title: "Seguridades", paragraphs: ["Muchas motos exigen punto muerto o embrague apretado, y miran también la pata lateral. No las anules."] },
];

export const quiz: Question[] = [
  { prompt: "¿Para qué está el relé de arranque?", options: [
    { text: "Para manejar una corriente grande con un botón chico", correct: true, feedback: "El botón solo activa la bobina del relé." }, { text: "Para cargar la batería", feedback: "Eso hace el alternador." }, { text: "Para dar la chispa", feedback: "Es del encendido." } ] },
  { prompt: "¿Qué hace la rueda libre?", options: [
    { text: "Arrastra el cigüeñal y se suelta cuando el motor arranca", correct: true, feedback: "Evita que el motor arrastre al arranque." }, { text: "Permite ir en punto muerto", feedback: "No es de la caja." }, { text: "Frena el cigüeñal", feedback: "Al contrario." } ] },
  { prompt: "Se oye un clac y nada más. ¿Qué es lo primero a revisar?", options: [
    { text: "Batería y bornes", correct: true, feedback: "El relé actúa, pero falta corriente." }, { text: "La bujía", feedback: "No impide que gire el arranque." }, { text: "La cadena", feedback: "Con punto muerto no influye." } ] },
  { prompt: "Con una marcha puesta, ¿qué suele pedir la moto para arrancar?", options: [
    { text: "El embrague apretado", correct: true, feedback: "Y, según el modelo, la pata levantada." }, { text: "El freno de atrás suelto", feedback: "No es la condición habitual." }, { text: "Acelerar a fondo", feedback: "Nunca es necesario." } ] },
  { prompt: "¿Qué alternativa mecánica tienen algunas motos?", options: [
    { text: "La patada", correct: true, feedback: "Una palanca hace girar el motor." }, { text: "El tensor", feedback: "Es de la distribución." }, { text: "El termostato", feedback: "Es de refrigeración." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Al pulsar el arranque se oye un zumbido, pero el motor no gira. A veces, al segundo intento, arranca.",
  steps: [
    { prompt: "¿Qué está fallando?", options: [
      { text: "La unión entre el arranque y el cigüeñal: la rueda libre", correct: true, feedback: "El motor eléctrico gira, así que la energía llega." }, { text: "El relé", feedback: "Si no cerrara, no habría zumbido." }, { text: "El botón", feedback: "La orden está llegando." } ] },
    { prompt: "¿Qué recomendás?", options: [
      { text: "Desmontar la tapa correspondiente y revisar rueda libre y engranajes según el manual", correct: true, feedback: "Seguir insistiendo agrava el desgaste." }, { text: "Cambiar la batería", feedback: "El arranque ya gira." }, { text: "Puentear el relé", feedback: "No resuelve nada y es peligroso." } ] },
  ],
};
