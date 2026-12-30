import type { Question } from "./content";

export type PartId =
  | "carter"
  | "ciguenal"
  | "biela"
  | "bulon"
  | "piston"
  | "segmentos"
  | "cilindro"
  | "junta"
  | "culata"
  | "valvulas"
  | "bujia";

export const parts: { id: PartId; name: string; role: string; symptom: string }[] = [
  { id: "bujia", name: "Bujía", role: "Produce la chispa que enciende la mezcla.", symptom: "Cuesta arrancar o el motor falla." },
  { id: "valvulas", name: "Válvulas", role: "Abren y cierran el paso de la admisión y del escape.", symptom: "Si no cierran bien, se pierde compresión." },
  { id: "culata", name: "Culata", role: "Cierra el cilindro, forma la cámara de combustión y aloja las válvulas y la bujía.", symptom: "Si recalienta se puede deformar y dejar de sellar." },
  { id: "junta", name: "Junta de culata", role: "Sella la unión entre la culata y el cilindro.", symptom: "Fugas de compresión, aceite o refrigerante." },
  { id: "segmentos", name: "Segmentos", role: "Sellan entre pistón y cilindro, controlan el aceite y pasan calor a la pared.", symptom: "Poca compresión y humo azulado." },
  { id: "piston", name: "Pistón", role: "Recibe la presión de los gases y la transmite a la biela.", symptom: "Golpeteo si tiene holgura; rayas si se gripa." },
  { id: "bulon", name: "Bulón", role: "Es el pasador que une el pistón con la biela. Se sujeta con seguros.", symptom: "Golpeteo metálico en la parte alta del motor." },
  { id: "cilindro", name: "Cilindro", role: "Guía al pistón y evacua parte del calor.", symptom: "El desgaste o las rayas causan poca compresión y consumo de aceite." },
  { id: "biela", name: "Biela", role: "Une el pistón con el cigüeñal y transmite la fuerza.", symptom: "Golpeteo que aumenta al acelerar." },
  { id: "ciguenal", name: "Cigüeñal", role: "Convierte el sube y baja en giro.", symptom: "Ruido sordo y vibración si sus rodamientos están gastados." },
  { id: "carter", name: "Cárter", role: "Sostiene y protege el cigüeñal. En muchas motos de 4 tiempos también guarda el aceite.", symptom: "Pérdidas de aceite por juntas o golpes." },
];

export const assembly: { name: string; done: string; hint: string }[] = [
  { name: "Cigüeñal y biela", done: "El cigüeñal, con su biela, queda apoyado dentro del cárter.", hint: "Se empieza por abajo: primero va lo que gira dentro del cárter." },
  { name: "Segmentos", done: "Los segmentos se colocan en las ranuras del pistón, con sus aberturas sin alinear.", hint: "El pistón se prepara en el banco antes de montarlo." },
  { name: "Pistón", done: "El pistón se presenta sobre el pie de la biela.", hint: "Antes del bulón tiene que estar el pistón en su lugar." },
  { name: "Bulón", done: "El bulón une pistón y biela y se traba con sus seguros.", hint: "El pistón todavía está suelto: hay que sujetarlo a la biela." },
  { name: "Cilindro", done: "El cilindro baja sobre el pistón, comprimiendo los segmentos con cuidado.", hint: "El pistón ya está sujeto: ahora hay que encerrarlo." },
  { name: "Junta de culata", done: "La junta nueva se apoya sobre el cilindro.", hint: "Entre el cilindro y la culata va algo que selle." },
  { name: "Culata", done: "La culata, con sus válvulas, se monta y se aprieta en cruz y por pasos.", hint: "Hay que cerrar el cilindro." },
  { name: "Bujía", done: "La bujía se enrosca primero a mano y se ajusta al final.", hint: "Es lo que va al final." },
];

export const assemblyNote =
  "Es un armado simplificado: no incluye la distribución, otras juntas ni los pares de apriete. En una moto real seguí siempre el manual de servicio.";

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Tres grupos",
    paragraphs: [
      "Las piezas del motor se pueden pensar en tres grupos: la parte alta, la parte media y la parte baja.",
      "Arriba está la culata, con las válvulas y la bujía. En el medio, el cilindro, dentro del cual se mueve el pistón con sus segmentos. Abajo, el cárter con el cigüeñal.",
    ],
  },
  {
    title: "Piezas fijas y móviles",
    paragraphs: [
      "El cárter, el cilindro y la culata son fijos: forman la estructura y contienen la presión.",
      "El pistón, el bulón, la biela, el cigüeñal y las válvulas se mueven. Por eso necesitan lubricación y tienen holguras muy precisas.",
    ],
  },
  {
    title: "Sellar es clave",
    paragraphs: [
      "Para que el motor tenga fuerza, la mezcla no puede escaparse. Sellan los segmentos contra el cilindro, las válvulas contra sus asientos y la junta entre el cilindro y la culata.",
      "Cuando alguno falla, baja la compresión. Saber por dónde se escapa es la base del diagnóstico.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Qué pieza sella el espacio entre el pistón y el cilindro?",
    options: [
      { text: "La junta de culata", feedback: "La junta sella entre el cilindro y la culata." },
      { text: "Los segmentos", correct: true, feedback: "Son aros elásticos que apoyan contra la pared del cilindro." },
      { text: "El bulón", feedback: "El bulón une el pistón con la biela." },
    ],
  },
  {
    prompt: "¿Qué une el bulón?",
    options: [
      { text: "La biela con el cigüeñal", feedback: "Esa unión es el codo del cigüeñal." },
      { text: "La culata con el cilindro", feedback: "Se sujetan con espárragos o tornillos." },
      { text: "El pistón con la biela", correct: true, feedback: "La biela puede oscilar alrededor del bulón mientras el pistón sube y baja." },
    ],
  },
  {
    prompt: "¿Dónde van las válvulas en este motor?",
    options: [
      { text: "En la culata", correct: true, feedback: "La culata tiene los conductos de admisión y escape, y las válvulas los abren y cierran." },
      { text: "En el pistón", feedback: "El pistón solo sube y baja dentro del cilindro." },
      { text: "En el cárter", feedback: "En el cárter trabaja el cigüeñal." },
    ],
  },
  {
    prompt: "¿Cuál de estas piezas es fija?",
    options: [
      { text: "La biela", feedback: "La biela se mueve con el pistón y el cigüeñal." },
      { text: "El cilindro", correct: true, feedback: "El cilindro guía al pistón, pero no se mueve." },
      { text: "El cigüeñal", feedback: "El cigüeñal gira." },
    ],
  },
  {
    prompt: "Al armar el motor, ¿qué va entre el cilindro y la culata?",
    options: [
      { text: "Los segmentos", feedback: "Los segmentos van en las ranuras del pistón." },
      { text: "La bujía", feedback: "La bujía se enrosca en la culata." },
      { text: "La junta de culata", correct: true, feedback: "Sin ella se escaparían la compresión y los líquidos." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto de 4 tiempos echa humo azulado por el escape y el dueño dice que tiene que reponer aceite seguido.",
  steps: [
    {
      prompt: "¿Qué indica el humo azulado?",
      options: [
        { text: "Que hay agua en el cilindro", feedback: "El agua o el refrigerante suelen dar humo blanco." },
        { text: "Que se está quemando aceite", correct: true, feedback: "Coincide además con la reposición frecuente." },
        { text: "Que la mezcla es rica", feedback: "El exceso de nafta suele dar humo negro." },
      ],
    },
    {
      data: "No hay pérdidas de aceite por fuera. El humo aparece sobre todo al acelerar, no solo al arrancar.",
      prompt: "¿Qué prueba hacés?",
      options: [
        { text: "Medir la compresión, en seco y con un poco de aceite en el cilindro", correct: true, feedback: "Comparar las dos medidas ayuda a saber si la fuga está en los segmentos." },
        { text: "Cambiar la bujía", feedback: "No explica por qué se consume aceite." },
        { text: "Regular el ralentí", feedback: "No cambia la cantidad de aceite que llega a la cámara." },
      ],
    },
    {
      data: "El manual pide 12 bar. En seco da 8 bar y, con un poco de aceite en el cilindro, sube a 11 bar.",
      prompt: "¿Cuál es la falla más probable?",
      options: [
        { text: "Retenes de válvula gastados", feedback: "Suelen dar humo al arrancar o al soltar el acelerador, y no bajan la compresión." },
        { text: "Una válvula quemada", feedback: "El aceite en el cilindro no sella una válvula, así que la medida casi no subiría." },
        { text: "Segmentos o cilindro gastados", correct: true, feedback: "El aceite tapa por un momento la fuga entre pistón y cilindro, y la compresión sube. Hay que desarmar y medir ambos." },
      ],
    },
  ],
};
