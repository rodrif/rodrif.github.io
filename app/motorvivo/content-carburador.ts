import type { Question } from "./content";

/* Apertura del acelerador de 0 a 100 %. Zonas orientativas. */
export function circuit(throttle: number) {
  if (throttle <= 10) return { id: "baja" as const, name: "Circuito de baja", text: "Con el acelerador casi cerrado, la nafta sale por un orificio propio después de la campana. El tornillo de baja ajusta la riqueza." };
  if (throttle <= 70) return { id: "aguja" as const, name: "Aguja y chimenea", text: "La campana sube y la aguja cónica sale de la chimenea, dejando pasar cada vez más nafta." };
  return { id: "alta" as const, name: "Surtidor de alta", text: "La aguja ya casi no estorba: el calibre de alta fija cuánta nafta pasa." };
}

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "El efecto Venturi", paragraphs: ["Al pasar por un estrechamiento el aire se acelera y baja su presión. La presión atmosférica sobre la cuba empuja entonces la nafta por el surtidor, y la corriente la pulveriza."] },
  { title: "Cuba y flotador", paragraphs: ["La cuba guarda un poco de nafta. Un flotador cierra una válvula de aguja cuando el nivel llega a su punto, como en un tanque de agua."] },
  { title: "Los circuitos", paragraphs: ["El de baja alimenta el ralentí. A medio gas manda la aguja de la campana y a fondo el surtidor de alta. Los tornillos de ralentí y de baja no son lo mismo: uno fija las vueltas y el otro la riqueza."] },
  { title: "Arranque y aceleración", paragraphs: ["El starter enriquece la mezcla para arrancar en frío y se quita apenas el motor se sostiene. Algunos carburadores tienen además una bomba que agrega nafta al abrir de golpe."] },
];

export const quiz: Question[] = [
  { prompt: "¿Por qué sale nafta por el surtidor?", options: [
    { text: "Porque baja la presión en el venturi", correct: true, feedback: "La presión sobre la cuba la empuja." },
    { text: "Porque la bombea la campana", feedback: "La campana regula el paso." },
    { text: "Porque la bujía la atrae", feedback: "No interviene." } ] },
  { prompt: "¿Qué controla el flotador?", options: [
    { text: "El nivel de nafta en la cuba", correct: true, feedback: "Cierra la aguja de entrada." },
    { text: "La apertura del acelerador", feedback: "Eso es la campana o mariposa." },
    { text: "La chispa", feedback: "No tiene relación." } ] },
  { prompt: "¿Qué hace el tornillo de ralentí?", options: [
    { text: "Fija el tope de la campana y las vueltas mínimas", correct: true, feedback: "No confundir con el de baja." },
    { text: "Cambia el surtidor de alta", feedback: "Ese se cambia, no se regula con tornillo." },
    { text: "Regula el nivel de la cuba", feedback: "Lo hace el flotador." } ] },
  { prompt: "¿Para qué es el starter?", options: [
    { text: "Para enriquecer la mezcla en frío", correct: true, feedback: "Compensa la nafta que se condensa." },
    { text: "Para mover el motor", feedback: "Eso es el arranque eléctrico o la patada." },
    { text: "Para acelerar a fondo", feedback: "No es su función." } ] },
  { prompt: "Con el acelerador a fondo, ¿qué fija la nafta que pasa?", options: [
    { text: "El surtidor de alta", correct: true, feedback: "La aguja ya dejó el paso libre." },
    { text: "El tornillo de baja", feedback: "Influye solo al principio." },
    { text: "El starter", feedback: "Debe estar quitado." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto guardada varios meses arranca solo con el starter puesto y se apaga apenas se lo quita. Acelerada anda bastante bien.",
  steps: [
    { prompt: "¿Qué circuito sospechás?", options: [
      { text: "El de baja, probablemente tapado", correct: true, feedback: "La nafta vieja deja depósitos en conductos muy finos." },
      { text: "El surtidor de alta", feedback: "Acelerada anda bien." },
      { text: "El encendido completo", feedback: "Con starter arranca." } ] },
    { prompt: "¿Qué hacés?", options: [
      { text: "Vaciar la cuba, limpiar el surtidor y los conductos de baja y poner nafta fresca", correct: true, feedback: "Sin meter alambres que agranden los calibres." },
      { text: "Subir el ralentí y entregar", feedback: "Disimula la obstrucción." },
      { text: "Dejar el starter puesto siempre", feedback: "Ensucia la bujía y gasta de más." } ] },
  ],
};
