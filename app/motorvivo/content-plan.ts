import type { Question } from "./content";

/* Plan de ejemplo. Cada tarea vence por kilómetros o por tiempo (meses), lo que llegue primero. */
export const tasks: { id: string; name: string; km: number; months: number }[] = [
  { id: "aceite", name: "Cambiar aceite", km: 4000, months: 12 },
  { id: "cadena", name: "Lubricar y regular la cadena", km: 500, months: 1 },
  { id: "filtro-aire", name: "Cambiar filtro de aire", km: 12000, months: 24 },
  { id: "bujia", name: "Cambiar bujía", km: 8000, months: 24 },
  { id: "valvulas", name: "Revisar holgura de válvulas", km: 8000, months: 24 },
  { id: "frenos-liquido", name: "Cambiar líquido de frenos", km: 20000, months: 24 },
];

export const scenarios: { id: string; name: string; km: number; months: number }[] = [
  { id: "diario", name: "Uso diario: 4.200 km y 5 meses desde el último servicio", km: 4200, months: 5 },
  { id: "guardada", name: "Casi sin uso: 300 km y 26 meses", km: 300, months: 26 },
  { id: "viajero", name: "Viajero: 12.500 km y 8 meses", km: 12500, months: 8 },
];

export const due = (scenario: { km: number; months: number }) =>
  tasks.filter((task) => scenario.km >= task.km || scenario.months >= task.months).map((task) => task.id);

export const planNote = "Plan de ejemplo. El de tu moto está en el manual: puede pedir otros plazos y más tareas, como controlar presión, luces y niveles.";

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Prevenir", paragraphs: ["El mantenimiento cambia o ajusta las cosas antes de que fallen. Lo define el fabricante en un plan."] },
  { title: "Kilómetros o tiempo", paragraphs: ["Se hace lo que llegue primero. Una moto guardada también envejece: aceite, líquidos, neumáticos y batería."] },
  { title: "Antes de cada salida", paragraphs: ["Un control rápido: neumáticos, frenos, luces, niveles, cadena y que no haya pérdidas."] },
];

export const quiz: Question[] = [
  { prompt: "El aceite toca cada 4.000 km o 12 meses. Pasaron 14 meses y 900 km. ¿Se cambia?", options: [
    { text: "Sí, ya venció por tiempo", correct: true, feedback: "Manda lo que llegue primero." }, { text: "No, faltan kilómetros", feedback: "El plazo de tiempo ya pasó." }, { text: "Solo se completa", feedback: "Completar no renueva el aceite." } ] },
  { prompt: "¿Dónde está el plan de tu moto?", options: [
    { text: "En el manual del fabricante", correct: true, feedback: "Es la referencia." }, { text: "En el color del aceite", feedback: "No alcanza." }, { text: "Es igual para todas", feedback: "Varía mucho." } ] },
  { prompt: "¿Qué controlás antes de salir?", options: [
    { text: "Neumáticos, frenos, luces y pérdidas", correct: true, feedback: "Son minutos." }, { text: "La holgura de válvulas", feedback: "Es de taller y por plazos." }, { text: "El interior del cilindro", feedback: "No es un control diario." } ] },
  { prompt: "El líquido de frenos…", options: [
    { text: "Se cambia por tiempo aunque se use poco", correct: true, feedback: "Absorbe humedad." }, { text: "Dura toda la vida", feedback: "Se degrada." }, { text: "Se completa con aceite", feedback: "Nunca." } ] },
  { prompt: "Usás la moto en caminos de polvo. El filtro de aire…", options: [
    { text: "Se revisa más seguido", correct: true, feedback: "El uso exigido acorta los plazos." }, { text: "Se saca", feedback: "Entraría polvo al motor." }, { text: "No cambia nada", feedback: "Se tapa antes." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una clienta trae una moto guardada casi dos años: “tiene pocos kilómetros, solo quiero usarla”.",
  steps: [
    { prompt: "¿Qué le explicás?", options: [
      { text: "Que el tiempo también cuenta y hay que revisar antes de usarla", correct: true, feedback: "Se degradan fluidos, gomas y batería." }, { text: "Que con pocos kilómetros está como nueva", feedback: "No es así." }, { text: "Que solo hace falta nafta", feedback: "La nafta vieja puede ser parte del problema." } ] },
    { prompt: "¿Qué incluís?", options: [
      { text: "Combustible, aceite, líquido de frenos, batería, neumáticos, cadena y una prueba", correct: true, feedback: "Seguridad y arranque." }, { text: "Solo lavado", feedback: "No revisa nada crítico." }, { text: "Cambiar el motor", feedback: "No hay motivo." } ] },
  ],
};
