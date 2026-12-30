import type { Question } from "./content";

export const points: { id: string; name: string; finding: string; problem: boolean }[] = [
  { id: "neumaticos", name: "Neumáticos", finding: "Dibujo correcto, sin grietas.", problem: false },
  { id: "frenos", name: "Frenos", finding: "Pastillas con material; disco delantero con surcos profundos.", problem: true },
  { id: "horquilla", name: "Horquilla", finding: "Barra izquierda aceitosa.", problem: true },
  { id: "direccion", name: "Dirección", finding: "Gira suave, sin juego ni puntos duros.", problem: false },
  { id: "cadena", name: "Cadena y corona", finding: "Dientes en punta.", problem: true },
  { id: "arranque", name: "Arranque en frío", finding: "Arranca enseguida y sin humo.", problem: false },
  { id: "carroceria", name: "Carrocería y escape", finding: "Escape y manillar raspados de un lado.", problem: true },
  { id: "papeles", name: "Documentación", finding: "Los números de chasis y motor coinciden y no figuran deudas.", problem: false },
];

export const verdicts: { text: string; feedback: string; correct?: boolean }[] = [
  { text: "Comprar al precio pedido", feedback: "Hay varios gastos y posibles daños sin valorar." },
  { text: "Presupuestar los arreglos y verificar el golpe antes de ofrecer", correct: true, feedback: "Los problemas tienen costo y los raspones piden revisar horquilla y chasis." },
  { text: "Descartarla sin mirar nada más", feedback: "Puede convenir si el precio refleja los arreglos y no hay daño estructural." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Antes de ir", paragraphs: ["Definí para qué la querés y cuánto podés gastar, contando arreglos y mantenimiento."] },
  { title: "Revisar", paragraphs: ["Mirala de día y con el motor frío. Neumáticos, frenos, suspensión, dirección, transmisión, pérdidas y señales de golpes. Escuchá el motor y, si es posible, probala."] },
  { title: "Papeles", paragraphs: ["Los números de chasis y motor deben coincidir con la documentación. Verificá titularidad, deudas y multas según las normas de tu país."] },
];

export const quiz: Question[] = [
  { prompt: "¿Por qué conviene encontrarla con el motor frío?", options: [
    { text: "Para ver cómo arranca de verdad", correct: true, feedback: "Caliente puede disimular fallas." }, { text: "Para gastar menos nafta", feedback: "No es el motivo." }, { text: "Para que no suene", feedback: "Hay que escucharla." } ] },
  { prompt: "Raspones en un solo lado sugieren…", options: [
    { text: "Una posible caída", correct: true, feedback: "Hay que revisar alineación y piezas." }, { text: "Que se lavó mucho", feedback: "No explica un solo lado." }, { text: "Motor nuevo", feedback: "No tiene relación." } ] },
  { prompt: "Dientes de la corona en punta implican…", options: [
    { text: "Cambiar el kit de transmisión", correct: true, feedback: "Es un gasto a descontar." }, { text: "Solo engrasar", feedback: "El desgaste no vuelve atrás." }, { text: "Nada", feedback: "Puede saltar la cadena." } ] },
  { prompt: "¿Qué debe coincidir con los papeles?", options: [
    { text: "Los números de chasis y motor", correct: true, feedback: "Si no, no sigas." }, { text: "El color del casco", feedback: "No importa." }, { text: "La presión de los neumáticos", feedback: "No figura." } ] },
  { prompt: "Una moto recién lavada y brillante…", options: [
    { text: "Igual se revisa a fondo", correct: true, feedback: "La limpieza puede ocultar pérdidas." }, { text: "Garantiza buen estado", feedback: "No garantiza nada." }, { text: "Es seguro que está chocada", feedback: "Tampoco se puede afirmar." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Un amigo quiere señar una moto “impecable”. El motor ya está caliente cuando llegan.",
  steps: [
    { prompt: "¿Qué aconsejás?", options: [
      { text: "No señar y coordinar otra visita para arrancarla en frío", correct: true, feedback: "Puede estar ocultando un problema de arranque o humo." }, { text: "Señar antes de que la vendan", feedback: "La apuro no reemplaza la revisión." }, { text: "Confiar porque está limpia", feedback: "No es una prueba." } ] },
    { prompt: "En la segunda visita arranca bien, pero el número de motor no coincide. ¿Qué hacés?", options: [
      { text: "No comprar hasta que se aclare legalmente", correct: true, feedback: "Puede traer un problema serio." }, { text: "Pedir un descuento", feedback: "El precio no resuelve la irregularidad." }, { text: "Cambiar los papeles después", feedback: "No es tan simple ni seguro." } ] },
  ],
};
