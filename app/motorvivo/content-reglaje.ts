import type { Question } from "./content";

/* Holguras en centésimas de milímetro. */
export type Clearances = { intake: number; exhaust: number };

export const valves: { key: keyof Clearances; name: string; spec: number }[] = [
  { key: "intake", name: "Admisión", spec: 10 },
  { key: "exhaust", name: "Escape", spec: 15 },
];

export const TOLERANCE = 2;
export const MAX_CLEARANCE = 40;
/* Cuánto se alarga cada válvula en caliente, en este ejemplo. */
export const growth: Clearances = { intake: 6, exhaust: 10 };
export const initialClearances: Clearances = { intake: 25, exhaust: 2 };

export function effect(value: number, spec: number) {
  if (value > spec + TOLERANCE)
    return { name: "Holgura excesiva", text: "La válvula abre tarde y menos tiempo. Se oye un golpeteo y las piezas se castigan." };
  if (value < spec - TOLERANCE)
    return { name: "Holgura insuficiente", text: "En caliente la válvula puede quedar abierta. Se pierde compresión y la válvula y su asiento se queman." };
  return { name: "Holgura correcta", text: "La válvula abre a tiempo y cierra bien cuando el motor toma temperatura." };
}

export const dataNote = "Manual de ejemplo, con el motor frío: admisión 0,10 mm y escape 0,15 mm, con una tolerancia de ±0,02 mm. Usá siempre los valores de tu moto.";

export const challenges: { text: string; done: (c: Clearances) => boolean }[] = valves.map(({ key, name }) => ({
  text: `Dejá la holgura de ${name.toLowerCase()} dentro de lo que pide el manual.`,
  done: (c) => Math.abs(c[key] - valves.find((v) => v.key === key)!.spec) <= TOLERANCE,
}));

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Por qué hay holgura",
    paragraphs: ["Las piezas se dilatan al calentarse. Con el motor frío se deja un pequeño espacio entre el mando y la válvula, para que en caliente pueda cerrar del todo."],
  },
  {
    title: "Si está mal",
    paragraphs: [
      "Si sobra holgura, la válvula abre tarde y menos, y se oye un golpeteo.",
      "Si falta, la válvula no cierra bien: baja la compresión y la válvula se quema. No hace ruido, y por eso es más traicionera.",
    ],
  },
  {
    title: "Cómo se regla",
    paragraphs: [
      "Se mide con el motor frío, el pistón en el PMS de compresión y una sonda (galga) del espesor indicado.",
      "Con tornillo: se afloja la contratuerca, se gira el tornillo hasta que la galga pasa con un leve roce y se aprieta la contratuerca sin que el tornillo se mueva. Después se vuelve a medir, porque al apretar puede cambiar.",
      "Según el motor, se ajusta con tornillo y contratuerca en el balancín, o cambiando pastillas calibradas. Algunos usan empujadores hidráulicos y no se reglan.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Cuándo se mide la holgura en esta moto de ejemplo?",
    options: [
      { text: "Con el motor frío", correct: true, feedback: "El dato del manual está dado en frío." },
      { text: "Recién apagado, caliente", feedback: "La dilatación cambia la medida." },
      { text: "Con el motor en marcha", feedback: "No se puede ni se debe." },
    ],
  },
  {
    prompt: "¿En qué posición se pone el pistón para medir?",
    options: [
      { text: "PMS de compresión", correct: true, feedback: "Las dos válvulas están cerradas." },
      { text: "PMS del cruce", feedback: "Ahí las levas están accionando las válvulas." },
      { text: "A mitad de la admisión", feedback: "La admisión está abierta." },
    ],
  },
  {
    prompt: "¿Qué holgura puede quemar la válvula?",
    options: [
      { text: "La insuficiente", correct: true, feedback: "La válvula no apoya bien en el asiento y no evacua el calor." },
      { text: "La excesiva", feedback: "Hace ruido, pero la válvula sí cierra." },
      { text: "Ninguna", feedback: "La falta de holgura es muy dañina." },
    ],
  },
  {
    prompt: "La sonda del valor indicado no entra. ¿Qué significa?",
    options: [
      { text: "Que la holgura es menor que la indicada", correct: true, feedback: "Hay que aflojar el ajuste o poner una pastilla más fina." },
      { text: "Que sobra holgura", feedback: "Si sobrara, la sonda entraría floja." },
      { text: "Que está perfecta", feedback: "Perfecta es cuando pasa con un leve roce." },
    ],
  },
  {
    prompt: "¿Cómo se ajusta un accionamiento directo con pastillas?",
    options: [
      { text: "Cambiando la pastilla por otra de distinto espesor", correct: true, feedback: "Están calibradas en varias medidas." },
      { text: "Limando la leva", feedback: "La leva no se modifica." },
      { text: "Estirando el resorte", feedback: "El resorte no regula la holgura." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto con mucho kilometraje arranca mal en caliente y perdió fuerza. El dueño cuenta que nunca le reglaron las válvulas.",
  steps: [
    {
      prompt: "¿Qué revisás con el motor frío?",
      options: [
        { text: "La holgura de válvulas y la compresión", correct: true, feedback: "Son las dos medidas que apuntan directo al síntoma." },
        { text: "La cadena de transmisión", feedback: "No influye en el arranque." },
        { text: "Las luces", feedback: "No tienen relación." },
      ],
    },
    {
      data: "El escape tiene 0,00 mm de holgura. La compresión está baja y en la prueba de fugas sale aire por el escape.",
      prompt: "¿Qué hacés?",
      options: [
        { text: "Reglar y volver a medir; si sigue la fuga, desmontar la culata y revisar válvula y asiento", correct: true, feedback: "Si la válvula ya se quemó, reglarla no alcanza." },
        { text: "Solo reglar y entregar sin medir", feedback: "No sabés si la válvula quedó dañada." },
        { text: "Cambiar los segmentos", feedback: "El aire sale por el escape, no pasa al cárter." },
      ],
    },
  ],
};
