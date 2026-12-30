import type { Question } from "./content";

export type BikeTypeId = "deportiva" | "naked" | "gran-turismo" | "custom" | "trail" | "enduro" | "scooter";

export const bikeTypes: { id: BikeTypeId; name: string; text: string; strong: string; weak: string }[] = [
  { id: "deportiva", name: "Deportiva", text: "Inspirada en la competición, con carenado y motor que rinde arriba.", strong: "Prestaciones, frenos y agilidad.", weak: "Comodidad y respuesta a bajas vueltas." },
  { id: "naked", name: "Naked", text: "Sin carenado, con la mecánica a la vista.", strong: "Versátil y simple.", weak: "Poca protección contra el viento." },
  { id: "gran-turismo", name: "Gran turismo", text: "Gran carenado, equipaje y lugar para dos.", strong: "Viajes largos con acompañante.", weak: "Peso y tamaño." },
  { id: "custom", name: "Custom", text: "Asiento bajo, piernas adelante y mucho énfasis en la estética.", strong: "Imagen y paseo tranquilo.", weak: "Aerodinámica y, a menudo, comodidad." },
  { id: "trail", name: "Trail", text: "Suspensiones largas y manillar ancho, para ruta y algo de tierra.", strong: "Ruta, ciudad y caminos.", weak: "Altura; no es para campo exigente." },
  { id: "enduro", name: "Enduro", text: "Liviana, de campo, con luces para poder circular por la calle.", strong: "Senderos y terreno difícil.", weak: "Viajes largos y confort." },
  { id: "scooter", name: "Scooter", text: "Mecánica tapada, plataforma para los pies y, en general, cambio automático.", strong: "Ciudad, protección de la ropa y lugar para guardar.", weak: "Ruedas chicas y ruta." },
];

export const clients: { text: string; answer: BikeTypeId; why: string }[] = [
  { text: "“Voy al trabajo de traje, por el centro, y quiero llevar una mochila sin ponérmela.”", answer: "scooter", why: "Protege la ropa, es automático y tiene lugar para guardar." },
  { text: "“Quiero recorrer el país con mi pareja y bastante equipaje, por asfalto.”", answer: "gran-turismo", why: "Está pensada para dos, con carga y protección." },
  { text: "“Vivo en las afueras: hago asfalto toda la semana y caminos de tierra el finde.”", answer: "trail", why: "Cómoda en ruta y con suspensiones para caminos." },
  { text: "“Quiero hacer senderos con piedras y barro, y poder llegar hasta ahí por la calle.”", answer: "enduro", why: "Es de campo y puede circular por la calle." },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Para qué se usa",
    paragraphs: [
      "Cada tipo de moto resuelve mejor un uso y resigna otras cosas. Las categorías se mezclan: una moto puede pertenecer a más de una.",
    ],
  },
  {
    title: "De calle y ruta",
    paragraphs: [
      "Deportivas, naked, gran turismo, custom y scooters están pensadas sobre todo para asfalto. Cambian la postura, la protección y el carácter del motor.",
    ],
  },
  {
    title: "Mixtas y de campo",
    paragraphs: [
      "La trail combina ruta y caminos. Las de campo se dividen en trial, que se maneja de pie a muy baja velocidad; cross, para circuitos de tierra; y enduro, parecida al cross pero con luces.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Qué caracteriza a una naked?",
    options: [
      { text: "No tiene carenado", correct: true, feedback: "Por eso la mecánica queda a la vista." },
      { text: "Tiene grandes maletas", feedback: "Eso es propio de una gran turismo." },
      { text: "Solo sirve en tierra", feedback: "Es una moto de calle." },
    ],
  },
  {
    prompt: "¿Qué resigna una deportiva?",
    options: [
      { text: "Comodidad", correct: true, feedback: "La postura prioriza el manejo y la aerodinámica." },
      { text: "Frenos", feedback: "Suele tener muy buenos frenos." },
      { text: "Potencia", feedback: "Es justamente lo que busca." },
    ],
  },
  {
    prompt: "¿Cuál suele tener cambio automático?",
    options: [
      { text: "El scooter", correct: true, feedback: "Usa en general un variador." },
      { text: "La enduro", feedback: "Usa caja de cambios manual." },
      { text: "La deportiva", feedback: "Usa caja de cambios manual en general." },
    ],
  },
  {
    prompt: "¿Qué diferencia a una enduro de una de cross?",
    options: [
      { text: "La enduro tiene luces y puede circular por la calle", correct: true, feedback: "La de cross es para circuito." },
      { text: "La de cross tiene carenado completo", feedback: "Ninguna lo tiene." },
      { text: "La enduro no tiene suspensión", feedback: "Las dos tienen suspensiones largas." },
    ],
  },
  {
    prompt: "¿En qué moto de campo se maneja de pie y muy despacio para superar obstáculos?",
    options: [
      { text: "Trial", correct: true, feedback: "Es muy chica y liviana." },
      { text: "Custom", feedback: "Es de calle y se maneja sentado." },
      { text: "Gran turismo", feedback: "Es grande y de ruta." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Un cliente con una deportiva se queja de dolor de muñecas y espalda. La usa solo para ir y venir del trabajo, en ciudad.",
  steps: [
    {
      prompt: "¿Qué le explicás?",
      options: [
        { text: "Que la postura de una deportiva carga las muñecas y la espalda, sobre todo a baja velocidad", correct: true, feedback: "No es una falla: es el diseño para otro uso." },
        { text: "Que el motor está roto", feedback: "El síntoma es del cuerpo, no del motor." },
        { text: "Que le falta aire a los neumáticos", feedback: "No explica la postura." },
      ],
    },
    {
      prompt: "Quiere cambiar de moto para ese uso. ¿Qué le sugerís?",
      options: [
        { text: "Una naked o un scooter", correct: true, feedback: "Postura más erguida y cómodos en ciudad." },
        { text: "Una de cross", feedback: "No está hecha para circular por la calle." },
        { text: "Otra deportiva más grande", feedback: "Tendría el mismo problema." },
      ],
    },
  ],
};
