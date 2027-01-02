import type { Question } from "./content";

/* Ángulos de cigüeñal. 0° es el PMS donde empieza la admisión. */
export const lessonTiming = { aaa: 10, rca: 40, aae: 40, rce: 10 };

export const layouts: { id: "ohv" | "ohc" | "dohc"; name: string; text: string; pros: string; cons: string }[] = [
  { id: "ohv", name: "OHV", text: "Árbol de levas en el cárter. La leva mueve una varilla y un balancín que abre la válvula.", pros: "Mando del árbol corto y simple.", cons: "Muchas piezas en movimiento: le cuesta girar alto." },
  { id: "ohc", name: "OHC", text: "Un árbol de levas en la culata, que actúa sobre las válvulas por balancines o directamente.", pros: "Menos piezas entre la leva y la válvula.", cons: "El mando tiene que llegar hasta la culata." },
  { id: "dohc", name: "DOHC", text: "Dos árboles en la culata: uno para la admisión y otro para el escape.", pros: "Permite girar alto con precisión.", cons: "Más piezas, más ancho y más caro." },
];

export const drives: { id: string; name: string; text: string }[] = [
  { id: "cadena", name: "Cadena", text: "La más usada. Necesita un patín y un tensor, que puede ser manual, automático o hidráulico. Si se estira, se corren los momentos de apertura." },
  { id: "correa", name: "Correa dentada", text: "Va por fuera y no se engrasa: el aceite la daña. Se cambia en el plazo que indica el fabricante, porque puede cortarse sin avisar." },
  { id: "engranajes", name: "Engranajes", text: "Muy precisos, pero complejos. Pueden ir en cascada o con ejes y engranajes cónicos." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Qué es la distribución",
    paragraphs: [
      "Es el conjunto que abre y cierra las válvulas en el momento justo. El árbol de levas gira y cada leva, con su forma de huevo, empuja una válvula. Un resorte la vuelve a cerrar.",
      "Algunos motores, como varios de Ducati, cierran la válvula con una segunda leva en lugar de resorte. Se llama distribución desmodrómica.",
    ],
  },
  {
    title: "La regla de 2 a 1",
    paragraphs: ["El árbol de levas gira a la mitad de velocidad que el cigüeñal: cada válvula abre una sola vez en las dos vueltas del ciclo. Por eso la rueda del árbol tiene el doble de dientes que el piñón del cigüeñal.", "Cadena, correa o engranajes unen las dos. La cadena lleva un patín, que la guía, y un tensor, que le quita la holgura. Al armar se hacen coincidir las marcas de puesta a punto: si no, las válvulas abren a destiempo."],
  },
  {
    title: "Dónde va el árbol",
    paragraphs: ["En los OHV está en el cárter. En los OHC y DOHC está en la culata, que es lo habitual hoy.", "Entre la leva y la válvula puede haber otras piezas. El balancín es una palanca: la leva levanta una punta y la otra baja la válvula. En un OHV, además, el taqué apoya sobre la leva y empuja una varilla que llega hasta el balancín. En muchos DOHC la leva empuja la válvula a través de un seguidor, sin balancín."],
  },
  {
    title: "Cuántas válvulas",
    paragraphs: ["Lo mínimo es una de admisión y una de escape. Con cuatro por cilindro entra y sale más gas a altas vueltas, y cada válvula es más liviana. Dos válvulas funcionan muy bien a bajas y medias vueltas."],
  },
];

export const quiz: Question[] = [
  {
    prompt: "El cigüeñal gira a 6000 rpm. ¿A cuántas gira el árbol de levas?",
    options: [
      { text: "3000 rpm", correct: true, feedback: "Siempre a la mitad." },
      { text: "6000 rpm", feedback: "Las válvulas abrirían el doble de veces." },
      { text: "12000 rpm", feedback: "Es al revés: gira más lento." },
    ],
  },
  {
    prompt: "¿Qué cierra la válvula en la mayoría de las motos?",
    options: [
      { text: "Un resorte", correct: true, feedback: "La leva la abre y el resorte la cierra." },
      { text: "La presión de la nafta", feedback: "La nafta no interviene." },
      { text: "El pistón", feedback: "Si el pistón toca una válvula, hay una avería grave." },
    ],
  },
  {
    prompt: "¿Dónde está el árbol de levas en un motor OHV?",
    options: [
      { text: "En el cárter", correct: true, feedback: "Por eso necesita varillas y balancines." },
      { text: "En la culata", feedback: "Eso es un OHC o DOHC." },
      { text: "En la caja de cambios", feedback: "No forma parte del cambio." },
    ],
  },
  {
    prompt: "¿Qué mando no debe tocar el aceite?",
    options: [
      { text: "La correa dentada", correct: true, feedback: "El aceite deteriora la goma, salvo en correas diseñadas para eso." },
      { text: "La cadena", feedback: "La cadena trabaja lubricada." },
      { text: "Los engranajes", feedback: "También trabajan lubricados." },
    ],
  },
  {
    prompt: "¿Para qué sirve el tensor?",
    options: [
      { text: "Para mantener la cadena sin holgura", correct: true, feedback: "Así los momentos de apertura no se corren." },
      { text: "Para cerrar las válvulas", feedback: "Eso lo hacen los resortes." },
      { text: "Para regular el ralentí", feedback: "No tiene relación." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto con distribución por cadena hace un ruido metálico, como un traqueteo, en un costado del motor. Se nota más en ralentí.",
  steps: [
    {
      prompt: "¿Qué sospechás de la distribución?",
      options: [
        { text: "Cadena floja o tensor que no trabaja", correct: true, feedback: "La cadena suelta golpea contra las guías." },
        { text: "Correa cortada", feedback: "Esta moto usa cadena, y con el mando cortado no andaría." },
        { text: "Poca nafta", feedback: "No produce un traqueteo." },
      ],
    },
    {
      data: "El tensor está a fondo de su recorrido.",
      prompt: "¿Qué corresponde hacer?",
      options: [
        { text: "Cambiar la cadena, revisar guías, piñones y tensor, y verificar las marcas de distribución", correct: true, feedback: "Si el tensor no tiene más recorrido, la cadena se estiró." },
        { text: "Poner aceite más espeso", feedback: "Puede tapar el ruido, pero la cadena sigue estirada." },
        { text: "Seguir andando hasta que se corte", feedback: "Si salta o se corta, las válvulas pueden chocar con el pistón." },
      ],
    },
  ],
};
