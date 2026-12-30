import type { Question } from "./content";

export type ControlId = "embrague" | "freno-delantero" | "acelerador" | "cambio" | "freno-trasero" | "arranque" | "corte" | "giros" | "bocina" | "luces";

export const bikeControls: { id: ControlId; name: string; where: string; role: string }[] = [
  { id: "embrague", name: "Embrague", where: "Maneta izquierda", role: "Separa el motor de la rueda para arrancar y cambiar." },
  { id: "freno-delantero", name: "Freno delantero", where: "Maneta derecha", role: "Es el que más frena. Se aprieta de forma progresiva." },
  { id: "acelerador", name: "Acelerador", where: "Puño derecho", role: "Se gira hacia vos para acelerar y vuelve solo al soltarlo." },
  { id: "cambio", name: "Palanca de cambios", where: "Pie izquierdo", role: "En el patrón habitual, primera hacia abajo y las demás hacia arriba; el punto muerto está entre primera y segunda." },
  { id: "freno-trasero", name: "Freno trasero", where: "Pie derecho", role: "Acompaña al delantero y ayuda a estabilizar." },
  { id: "arranque", name: "Botón de arranque", where: "Piña derecha", role: "Acciona el motor de arranque." },
  { id: "corte", name: "Corte de motor", where: "Piña derecha", role: "Apaga el motor en una emergencia. Si está en corte, la moto no arranca." },
  { id: "giros", name: "Luces de giro", where: "Piña izquierda", role: "Avisan que vas a doblar o cambiar de carril." },
  { id: "bocina", name: "Bocina", where: "Piña izquierda", role: "Avisa tu presencia." },
  { id: "luces", name: "Luz alta y baja", where: "Piña izquierda", role: "Cambia el alcance del faro." },
];

/* Secuencia para arrancar en una moto con cambios. */
export const startSequence: { id: string; text: string }[] = [
  { id: "contacto", text: "Poner el contacto con la llave" },
  { id: "corte", text: "Verificar que el corte de motor esté en marcha" },
  { id: "neutro", text: "Poner punto muerto" },
  { id: "embrague", text: "Apretar el embrague" },
  { id: "boton", text: "Pulsar el botón de arranque sin acelerar de más" },
];

export const variationNote =
  "Es la disposición habitual de una moto con cambios. Hay variaciones según el modelo: en la mayoría de los scooters automáticos la maneta izquierda es el freno trasero y no hay palanca de cambios. Seguí el manual.";

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Manos",
    paragraphs: [
      "A la izquierda está el embrague y, a la derecha, el freno delantero y el acelerador. Las piñas son los grupos de botones junto a cada puño.",
    ],
  },
  {
    title: "Pies",
    paragraphs: ["Con el pie izquierdo se cambian las marchas y con el derecho se acciona el freno trasero."],
  },
  {
    title: "Antes de arrancar",
    paragraphs: [
      "Para arrancar: contacto, corte de motor en marcha, punto muerto y embrague apretado. Muchas motos tienen seguridades que impiden el arranque si la pata lateral está bajada con un cambio puesto, o si no se aprieta el embrague.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Dónde está el freno delantero?",
    options: [
      { text: "En la maneta derecha", correct: true, feedback: "Junto al acelerador." },
      { text: "En la maneta izquierda", feedback: "En una moto con cambios, ahí está el embrague." },
      { text: "En el pie derecho", feedback: "Ese es el freno trasero." },
    ],
  },
  {
    prompt: "¿Con qué se cambian las marchas?",
    options: [
      { text: "Con el pie izquierdo y el embrague", correct: true, feedback: "Se aprieta el embrague y se mueve la palanca." },
      { text: "Con el pie derecho", feedback: "Ahí está el freno trasero." },
      { text: "Con el puño derecho", feedback: "Ese es el acelerador." },
    ],
  },
  {
    prompt: "¿Dónde suele estar el punto muerto?",
    options: [
      { text: "Entre primera y segunda", correct: true, feedback: "Es el patrón habitual: 1, N, 2, 3…" },
      { text: "Después de la última marcha", feedback: "No en el patrón habitual." },
      { text: "Debajo de primera", feedback: "Primera es la posición más baja." },
    ],
  },
  {
    prompt: "La moto tiene contacto pero no arranca al pulsar el botón. ¿Qué mirás primero?",
    options: [
      { text: "El corte de motor, el punto muerto y la pata lateral", correct: true, feedback: "Son causas simples y muy comunes." },
      { text: "El cigüeñal", feedback: "Primero se descarta lo simple." },
      { text: "La presión de los neumáticos", feedback: "No afecta al arranque." },
    ],
  },
  {
    prompt: "En un scooter automático típico, ¿qué es la maneta izquierda?",
    options: [
      { text: "El freno trasero", correct: true, feedback: "No tiene embrague manual." },
      { text: "El embrague", feedback: "El embrague del scooter es automático." },
      { text: "El acelerador", feedback: "El acelerador es el puño derecho." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Un cliente llama: “Ayer andaba perfecto y hoy aprieto el botón y no hace nada”. El tablero enciende.",
  steps: [
    {
      prompt: "¿Qué le pedís que mire primero?",
      options: [
        { text: "Que el corte de motor no haya quedado en posición de apagado", correct: true, feedback: "Es fácil tocarlo sin querer y no cuesta nada revisarlo." },
        { text: "Que desarme el arranque", feedback: "Antes se revisa lo que se puede ver sin herramientas." },
        { text: "Que cambie la batería", feedback: "El tablero enciende; no hay pruebas de que sea la batería." },
      ],
    },
    {
      data: "El corte está bien. La moto está apoyada en la pata lateral y con un cambio puesto.",
      prompt: "¿Qué le indicás?",
      options: [
        { text: "Poner punto muerto, apretar el embrague y levantar la pata lateral", correct: true, feedback: "La seguridad impide arrancar en esa condición." },
        { text: "Empujarla en bajada", feedback: "Es riesgoso y no resuelve la causa." },
        { text: "Puentear la seguridad", feedback: "Nunca se anula un sistema de seguridad." },
      ],
    },
  ],
};
