import type { Question } from "./content";

export const steps: { id: string; text: string; hint: string }[] = [
  { id: "calentar", text: "Entibiar el motor unos minutos y apagarlo", hint: "El aceite tibio sale mejor. Cuidado con las quemaduras." },
  { id: "apoyar", text: "Dejar la moto firme y poner un recipiente debajo", hint: "Antes de abrir nada, asegurá la moto y pensá dónde va a caer." },
  { id: "drenar", text: "Sacar el tapón de drenaje y dejar escurrir", hint: "Primero hay que vaciar el aceite viejo." },
  { id: "filtro", text: "Cambiar el filtro y aceitar su junta", hint: "Con el aceite afuera, sigue el filtro." },
  { id: "tapon", text: "Poner el tapón con arandela nueva, al par indicado", hint: "Antes de cargar, el motor tiene que quedar cerrado." },
  { id: "cargar", text: "Cargar la cantidad y el tipo del manual", hint: "Ya está cerrado: falta el aceite nuevo." },
  { id: "arrancar", text: "Arrancar un minuto, mirar la luz y las pérdidas, y apagar", hint: "Hay que llenar el filtro y comprobar." },
  { id: "nivel", text: "Esperar, controlar el nivel y completar si falta", hint: "El nivel real se mira después de que circuló." },
];

export const levels: { id: string; label: string; advice: string }[] = [
  { id: "bajo", label: "Por debajo del mínimo", advice: "Completá con el aceite correcto y buscá por qué falta." },
  { id: "medio", label: "Entre mínimo y máximo", advice: "Está bien." },
  { id: "alto", label: "Por encima del máximo", advice: "Retirá el exceso: puede hacer espuma y forzar retenes." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "Controlar el nivel", paragraphs: ["Se mira con varilla o visor, con la moto en la posición que indica el manual: casi siempre derecha y sobre terreno plano, después de unos minutos de apagada. Algunos motores piden otro procedimiento."] },
  { title: "Cuándo cambiar", paragraphs: ["Por kilómetros o por tiempo, lo que llegue primero. El uso corto, con polvo o exigido puede pedir cambios más seguidos."] },
  { title: "Señales", paragraphs: ["Un aspecto lechoso indica agua o refrigerante; olor fuerte a nafta, combustible en el aceite; partículas metálicas, desgaste. Los tres merecen diagnóstico."] },
  { title: "El aceite usado", paragraphs: ["Contamina. Guardalo en un envase cerrado y entregalo en un punto de recolección."] },
];

export const quiz: Question[] = [
  { prompt: "¿Cómo se controla el nivel en la mayoría de las motos?", options: [
    { text: "Como indica el manual, normalmente derecha y en plano", correct: true, feedback: "Inclinada, la lectura engaña." },
    { text: "Apoyada en la pata lateral", feedback: "Suele dar una lectura falsa." },
    { text: "Acelerando", feedback: "El aceite está circulando." } ] },
  { prompt: "¿Qué indica un aceite lechoso?", options: [
    { text: "Que puede haber agua o refrigerante", correct: true, feedback: "Hay que encontrar por dónde entra." },
    { text: "Que es nuevo", feedback: "El nuevo es translúcido." },
    { text: "Que falta nafta", feedback: "No tiene relación." } ] },
  { prompt: "Sobra aceite. ¿Qué hacés?", options: [
    { text: "Retirar el exceso", correct: true, feedback: "Demasiado también daña." },
    { text: "Dejarlo, mejor que sobre", feedback: "Puede hacer espuma y forzar retenes." },
    { text: "Agregar agua", feedback: "Nunca." } ] },
  { prompt: "¿Para qué se entibia el motor antes de drenar?", options: [
    { text: "Para que el aceite salga mejor", correct: true, feedback: "Y arrastre más suciedad. Con cuidado." },
    { text: "Para que aumente la cantidad", feedback: "No cambia lo que hay que cargar." },
    { text: "Para ablandar el filtro", feedback: "No es el motivo." } ] },
  { prompt: "¿Qué hacés con el aceite usado?", options: [
    { text: "Entregarlo en un punto de recolección", correct: true, feedback: "Es un residuo contaminante." },
    { text: "Tirarlo al desagüe", feedback: "Contamina el agua." },
    { text: "Usarlo en la cadena", feedback: "Lleva suciedad que la desgasta." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "En una moto refrigerada por líquido, el visor muestra aceite color café con leche y el vaso de refrigerante está más bajo que la semana pasada.",
  steps: [
    { prompt: "¿Qué sospechás?", options: [
      { text: "El refrigerante está pasando al aceite", correct: true, feedback: "Las dos señales coinciden." },
      { text: "El aceite es demasiado nuevo", feedback: "No explica la baja del refrigerante." },
      { text: "El filtro de aire está sucio", feedback: "No mezcla líquidos." } ] },
    { prompt: "¿Qué hacés?", options: [
      { text: "No arrancarla; probar la estanqueidad y revisar retén de bomba de agua y junta de culata", correct: true, feedback: "Con agua en el aceite no hay buena película." },
      { text: "Cambiar el aceite y entregar", feedback: "Se volverá a mezclar." },
      { text: "Completar el refrigerante cada semana", feedback: "La fuga interna sigue." } ] },
  ],
};
