import type { Question } from "./content";

export type Part = { id: string; name: string; role: string; check: string };

/* `check` es qué mirar en una revisión. */
export const parts: Part[] = [
  { id: "rueda-delantera", name: "Rueda delantera", role: "Neumático y llanta. Apoya la moto y la dirige.", check: "Presión, dibujo y golpes en la llanta." },
  { id: "freno-delantero", name: "Freno delantero", role: "Disco y pinza. Hace la mayor parte de la frenada.", check: "Pastillas, estado del disco y pérdidas de líquido." },
  { id: "horquilla", name: "Horquilla", role: "Suspensión delantera: absorbe las irregularidades.", check: "Manchas de aceite en las barras." },
  { id: "manillar", name: "Manillar", role: "Dirige la moto y reúne varios mandos.", check: "Juego de los puños y las manetas." },
  { id: "faro", name: "Faro", role: "Ilumina el camino y hace visible la moto.", check: "Que enciendan las luces baja y alta." },
  { id: "tanque", name: "Tanque de nafta", role: "Guarda el combustible, sobre el chasis.", check: "Pérdidas y cierre de la tapa." },
  { id: "asiento", name: "Asiento", role: "Lleva al piloto y al acompañante.", check: "Que esté bien fijado." },
  { id: "motor", name: "Motor", role: "Produce la fuerza que mueve la moto.", check: "Nivel de aceite, pérdidas y ruidos." },
  { id: "chasis", name: "Chasis", role: "El esqueleto: une y sostiene todo.", check: "Fisuras, golpes y óxido." },
  { id: "escape", name: "Escape", role: "Saca los gases y reduce el ruido.", check: "Fijación, roturas y color del humo." },
  { id: "freno-trasero", name: "Freno trasero", role: "Disco o tambor. Ayuda a frenar y estabiliza.", check: "Pastillas o zapatas y recorrido del pedal." },
  { id: "rueda-trasera", name: "Rueda trasera", role: "Recibe la fuerza del motor y empuja la moto.", check: "Presión, dibujo y tensión de la cadena." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Una moto por dentro",
    paragraphs: [
      "Todas las motos comparten grupos de piezas: el motor, el chasis, las suspensiones, las ruedas, los frenos, los mandos y el sistema eléctrico.",
      "El chasis es el esqueleto. Sobre él van montados el motor, el tanque y el asiento, y a él se unen las suspensiones.",
    ],
  },
  {
    title: "El tren delantero y el trasero",
    paragraphs: [
      "Adelante, la horquilla sostiene la rueda y la amortigua. El manillar la hace girar.",
      "Atrás, la rueda motriz recibe la fuerza del motor, normalmente por cadena.",
    ],
  },
  {
    title: "Carenado o desnuda",
    paragraphs: [
      "Algunas motos tienen carenado: una carrocería que corta el viento y protege al piloto. Las que no lo tienen dejan la mecánica a la vista.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Qué pieza une y sostiene a todas las demás?",
    options: [
      { text: "El chasis", correct: true, feedback: "Es el esqueleto de la moto." },
      { text: "El tanque", feedback: "El tanque va montado sobre el chasis." },
      { text: "El motor", feedback: "El motor también va montado en el chasis." },
    ],
  },
  {
    prompt: "¿Qué hace la horquilla?",
    options: [
      { text: "Amortigua y sostiene la rueda delantera", correct: true, feedback: "Es la suspensión delantera y gira con el manillar." },
      { text: "Transmite la fuerza a la rueda trasera", feedback: "De eso se encarga la transmisión." },
      { text: "Saca los gases", feedback: "Eso lo hace el escape." },
    ],
  },
  {
    prompt: "¿Para qué sirve el carenado?",
    options: [
      { text: "Corta el viento y protege al piloto", correct: true, feedback: "Mejora la penetración en el aire." },
      { text: "Refrigera el aceite", feedback: "No es su función." },
      { text: "Frena la moto", feedback: "Para eso están los frenos." },
    ],
  },
  {
    prompt: "¿Qué rueda recibe la fuerza del motor?",
    options: [
      { text: "La trasera", correct: true, feedback: "Es la rueda motriz." },
      { text: "La delantera", feedback: "La delantera dirige y frena." },
      { text: "Las dos", feedback: "En una moto convencional solo tracciona una." },
    ],
  },
  {
    prompt: "Ves una mancha de aceite en una barra de la horquilla. ¿Qué es lo más probable?",
    options: [
      { text: "Un retén de la horquilla que pierde", correct: true, feedback: "Conviene repararlo pronto: el aceite puede llegar al freno." },
      { text: "Que falta nafta", feedback: "No tiene relación." },
      { text: "Que la cadena está floja", feedback: "La cadena está atrás." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Antes de entregar una moto usada, te piden una revisión visual. Ves aceite en la barra izquierda de la horquilla y en la pinza de freno de ese lado.",
  steps: [
    {
      prompt: "¿Qué es lo más urgente?",
      options: [
        { text: "El freno: el aceite en la pinza y el disco reduce la frenada", correct: true, feedback: "La moto no se entrega así." },
        { text: "Limpiar la moto y entregarla", feedback: "El aceite va a volver y el freno está comprometido." },
        { text: "Cambiar el faro", feedback: "No hay nada que indique una falla ahí." },
      ],
    },
    {
      prompt: "¿Qué reparación corresponde?",
      options: [
        { text: "Cambiar el retén, reponer el aceite de la horquilla y limpiar el disco; revisar o cambiar las pastillas", correct: true, feedback: "Las pastillas contaminadas suelen tener que cambiarse." },
        { text: "Agregar aceite y nada más", feedback: "La pérdida sigue." },
        { text: "Inflar más el neumático", feedback: "No tiene relación con la pérdida." },
      ],
    },
  ],
};
