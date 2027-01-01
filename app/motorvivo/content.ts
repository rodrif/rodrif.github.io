import type { FigureId } from "./figure-ids.ts";
export type Lesson = { slug: string; title: string; summary: string; available?: boolean; caseOnly?: boolean };

export type Track = "comun" | "auto" | "moto";
export type Section = { slug: string; title: string; summary: string; /* Sin `track`, es de moto. */ track?: Track; lessons?: Lesson[] };

export const tracks: { id: Track; title: string; text: string }[] = [
  { id: "comun", title: "Base común", text: "Para empezar de cero. Sirve igual para moto y para auto, y con esto ya podés medir." },
  { id: "auto", title: "Auto", text: "Electrónica, escáner y redes. Conviene haber hecho antes la base común." },
  { id: "moto", title: "Moto", text: "De las partes de la moto al diagnóstico de fallas." },
];

export type Question = {
  data?: string;
  prompt: string;
  options: { text: string; feedback: string; correct?: boolean }[];
};

export const sections: Section[] = [
  {
    slug: "primeros-pasos",
    title: "Primeros pasos en el taller",
    summary: "Buscar una falla, entender la electricidad y usar el tester.",
    track: "comun",
    lessons: [
      { slug: "buscar-fallas", title: "Cómo se busca una falla", summary: "Descartar antes de cambiar.", available: true },
      { slug: "electricidad-basica", title: "Electricidad sin fórmulas", summary: "Tensión, corriente, resistencia y masa.", available: true },
      { slug: "tester", title: "El tester", summary: "Dónde va cada punta y qué dice el número.", available: true },
      { slug: "leer-circuitos", title: "Leer un circuito", summary: "Conectores, colores, fusibles y relés.", available: true },
      { slug: "tipos-de-falla", title: "Cortado, a masa o mal contacto", summary: "Las tres fallas de un cable.", available: true },
      { slug: "osciloscopio", title: "El osciloscopio", summary: "Ver una tensión que cambia.", available: true },
    ],
  },
  {
    slug: "auto-electronica",
    title: "Electrónica y escáner",
    summary: "Centrales, sensores, códigos y datos en vivo.",
    track: "auto",
    lessons: [
      { slug: "centrales-y-sensores", title: "Centrales, sensores y actuadores", summary: "Leer, decidir y ordenar.", available: true },
      { slug: "escaner", title: "El escáner", summary: "Qué dice y qué no dice un código.", available: true },
    ],
  },
  {
    slug: "auto-redes",
    title: "Redes del auto",
    summary: "CAN, los 60 Ω y la red de carrocería.",
    track: "auto",
    lessons: [
      { slug: "can", title: "La red CAN", summary: "Dos cables que comparten todos.", available: true },
      { slug: "carroceria", title: "La red de carrocería", summary: "El tablero como intermediario y la línea K.", available: true },
    ],
  },
  {
    slug: "auto-sistemas",
    title: "Sistemas del auto",
    summary: "Acelerador electrónico, ABS, dirección y cuatro cilindros.",
    track: "auto",
    lessons: [
      { slug: "acelerador-electronico", title: "El acelerador electrónico", summary: "Dos señales que se vigilan.", available: true },
      { slug: "abs-ruedas", title: "El ABS y sus ruedas", summary: "Contar pulsos para no patinar.", available: true },
      { slug: "direccion-electrica", title: "La dirección eléctrica", summary: "Un motor que ayuda a girar.", available: true },
      { slug: "cuatro-cilindros", title: "Cuando falla un cilindro", summary: "Cruzar piezas para encontrar la culpable.", available: true },
      { slug: "mezcla-sensores", title: "La mezcla y sus sensores", summary: "Qué cuenta la corrección.", available: true },
    ],
  },
  {
    slug: "conoce-tu-moto",
    title: "Conocé tu moto",
    summary: "Partes, tipos de moto y mandos.",
    lessons: [
      { slug: "partes", title: "Las partes de la moto", summary: "Qué es cada cosa y qué revisar.", available: true },
      { slug: "tipos", title: "Tipos de moto", summary: "Cuál sirve para cada uso.", available: true },
      { slug: "mandos", title: "Los mandos", summary: "Manos, pies y arranque.", available: true },
    ],
  },
  {
    slug: "motor-4-tiempos",
    title: "Motor de 4 tiempos",
    summary: "El ciclo, las piezas, la compresión y la potencia.",
    lessons: [
      { slug: "ciclo", title: "El ciclo de 4 tiempos", summary: "Cómo la nafta se convierte en giro.", available: true },
      { slug: "piezas", title: "Las piezas del motor", summary: "Qué es y qué hace cada una.", available: true },
      { slug: "cilindrada", title: "Cilindrada y compresión", summary: "Las medidas que definen un motor.", available: true },
      { slug: "par-potencia", title: "Par y potencia", summary: "Cómo leer las curvas.", available: true },
      { slug: "cilindros", title: "Cuántos cilindros", summary: "Disposiciones y equilibrado.", available: true },
      { slug: "caso-final", title: "Caso final: la 125 sin fuerza", summary: "Diagnosticá con todo lo que aprendiste.", available: true, caseOnly: true },
    ],
  },
  {
    slug: "distribucion",
    title: "Distribución",
    summary: "Válvulas, árbol de levas y reglaje.",
    lessons: [
      { slug: "levas", title: "Levas y mando", summary: "Cómo se abren las válvulas.", available: true },
      { slug: "diagrama", title: "El diagrama de distribución", summary: "Cuándo abren y cierran.", available: true },
      { slug: "reglaje", title: "Reglaje de válvulas", summary: "La holgura justa.", available: true },
    ],
  },
  {
    slug: "dos-tiempos-y-rotativo",
    title: "2 tiempos y rotativo",
    summary: "Lumbreras, láminas, escape y Wankel.",
    lessons: [
      { slug: "dos-tiempos", title: "El motor de 2 tiempos", summary: "Un ciclo por vuelta.", available: true },
      { slug: "lumbreras", title: "Lumbreras y escape", summary: "Cómo respira un 2T.", available: true },
      { slug: "rotativo", title: "El motor rotativo", summary: "El Wankel por dentro.", available: true },
    ],
  },
  {
    slug: "refrigeracion",
    title: "Refrigeración",
    summary: "Aire, líquido y aceite.",
    lessons: [
      { slug: "aire", title: "Refrigeración por aire", summary: "Aletas y viento.", available: true },
      { slug: "liquido", title: "Refrigeración líquida", summary: "Bomba, radiador y termostato.", available: true },
      { slug: "aceite", title: "El aceite que enfría", summary: "La otra función del aceite.", available: true },
    ],
  },
  {
    slug: "lubricacion",
    title: "Lubricación",
    summary: "Aceites y su recorrido por el motor.",
    lessons: [
      { slug: "aceites", title: "Aceites y viscosidad", summary: "Cómo fluye y cuál usar.", available: true },
      { slug: "engrase", title: "El circuito de engrase", summary: "Cárter húmedo y seco.", available: true },
      { slug: "cambio", title: "Control y cambio de aceite", summary: "Nivel, plazos y pasos.", available: true },
    ],
  },
  {
    slug: "alimentacion",
    title: "Alimentación",
    summary: "Carburador, inyección y emisiones.",
    lessons: [
      { slug: "mezcla", title: "La mezcla", summary: "Aire y nafta en su punto.", available: true },
      { slug: "carburador", title: "El carburador", summary: "Venturi y circuitos.", available: true },
      { slug: "inyeccion", title: "Inyección electrónica", summary: "Sensores y central.", available: true },
      { slug: "emisiones", title: "Emisiones", summary: "Lo que sale por el escape.", available: true },
    ],
  },
  {
    slug: "electricidad",
    title: "Electricidad",
    summary: "Carga, batería, encendido y luces.",
    lessons: [
      { slug: "circuito", title: "El circuito eléctrico", summary: "Tensión, corriente y masa.", available: true },
      { slug: "bateria", title: "La batería", summary: "Medir antes de cambiar.", available: true },
      { slug: "carga", title: "El sistema de carga", summary: "Alternador y regulador.", available: true },
      { slug: "encendido", title: "Encendido", summary: "La chispa a tiempo.", available: true },
      { slug: "luces", title: "Luces", summary: "Ver y que te vean.", available: true },
    ],
  },
  {
    slug: "transmision",
    title: "Transmisión",
    summary: "Embrague, caja, cadena y arranque.",
    lessons: [
      { slug: "embrague", title: "El embrague", summary: "Unir y separar.", available: true },
      { slug: "caja", title: "La caja de cambios", summary: "Fuerza o velocidad.", available: true },
      { slug: "cadena", title: "La cadena", summary: "Holgura y cuidados.", available: true },
      { slug: "arranque", title: "El arranque", summary: "El primer giro.", available: true },
    ],
  },
  {
    slug: "chasis-y-frenos",
    title: "Chasis, suspensión y frenos",
    summary: "Geometría, horquilla, ruedas y frenos.",
    lessons: [
      { slug: "geometria", title: "Chasis y geometría", summary: "Ágil o estable.", available: true },
      { slug: "horquilla", title: "La horquilla", summary: "Suspensión delantera.", available: true },
      { slug: "trasera", title: "Suspensión trasera", summary: "Precarga y rebote.", available: true },
      { slug: "ruedas", title: "Ruedas y neumáticos", summary: "El contacto con el piso.", available: true },
      { slug: "frenos", title: "Frenos y ABS", summary: "Detenerse con control.", available: true },
    ],
  },
  {
    slug: "taller",
    title: "Taller y mantenimiento",
    summary: "Plan periódico y herramientas.",
    lessons: [
      { slug: "plan", title: "Plan de mantenimiento", summary: "Qué toca y cuándo.", available: true },
      { slug: "apriete", title: "Herramientas y apriete", summary: "Al par justo.", available: true },
      { slug: "usada", title: "Comprar una usada", summary: "Revisar antes de pagar.", available: true },
    ],
  },
  {
    slug: "diagnostico",
    title: "Diagnóstico de fallas",
    summary: "No arranca, recalienta, humea, no carga.",
    lessons: [
      { slug: "no-arranca", title: "No arranca", summary: "Gira, pero no enciende.", available: true, caseOnly: true },
      { slug: "recalienta", title: "Recalienta", summary: "Sube la temperatura en el tráfico.", available: true, caseOnly: true },
      { slug: "humea", title: "Echa humo", summary: "Una nube azul.", available: true, caseOnly: true },
      { slug: "no-carga", title: "No carga", summary: "La batería se vacía.", available: true, caseOnly: true },
    ],
  },
  {
    slug: "medir-la-moto",
    title: "Medir la moto",
    summary: "Arranque, luces, carga, encendido y motor, con instrumentos.",
    lessons: [
      { slug: "circuito-arranque", title: "Seguir el circuito de arranque", summary: "Con clic o sin clic.", available: true },
      { slug: "circuito-luces", title: "Seguir las luces y los giros", summary: "Qué comparten y qué no.", available: true },
      { slug: "medir-carga", title: "Medir la carga", summary: "¿Genera, sale y llega?", available: true },
      { slug: "medir-encendido", title: "Medir el encendido", summary: "Del captador a la chispa.", available: true },
      { slug: "medir-motor", title: "Medir el motor", summary: "Compresión, fugas, holgura y desgaste.", available: true },
    ],
  },
  {
    slug: "moto-a-inyeccion",
    title: "Diagnosticar la inyección",
    summary: "Luz de falla, sensores, nafta y escáner.",
    lessons: [
      { slug: "luz-de-falla", title: "La luz de falla", summary: "Contar parpadeos y medir pines.", available: true },
      { slug: "sensores-moto", title: "Los sensores de la moto", summary: "Qué valor es sano y quién miente.", available: true },
      { slug: "nafta-ralenti", title: "La nafta y el ralentí", summary: "Lo que la central no ve.", available: true },
      { slug: "escaner-moto", title: "El escáner en la moto", summary: "Comparar con la realidad.", available: true },
    ],
  },
];

export const strokes = [
  {
    name: "Admisión",
    piston: "Baja",
    intake: "Abierta",
    exhaust: "Cerrada",
    text: "El pistón baja y aspira la mezcla de aire y nafta por la válvula de admisión.",
  },
  {
    name: "Compresión",
    piston: "Sube",
    intake: "Cerrada",
    exhaust: "Cerrada",
    text: "Con las dos válvulas cerradas, el pistón sube y aprieta la mezcla en la cámara de combustión.",
  },
  {
    name: "Combustión",
    piston: "Baja",
    intake: "Cerrada",
    exhaust: "Cerrada",
    text: "La bujía da la chispa, la mezcla se quema y los gases empujan el pistón. Es el único tiempo que produce trabajo.",
  },
  {
    name: "Escape",
    piston: "Sube",
    intake: "Cerrada",
    exhaust: "Abierta",
    text: "El pistón sube y expulsa los gases quemados por la válvula de escape.",
  },
];

export const theory: { title: string; paragraphs: string[]; figure?: FigureId }[] = [
  {
    title: "Qué hace un motor",
    paragraphs: [
      "Un motor de combustión transforma la energía de la nafta en movimiento. Dentro del cilindro se quema una mezcla de aire y nafta: los gases se calientan, aumentan la presión y empujan el pistón.",
      "El pistón solo sube y baja. La biela transmite ese movimiento al cigüeñal, que lo convierte en el giro que después llega a la rueda trasera.",
    ],
  },
  {
    title: "Las piezas que vas a ver",
    paragraphs: [
      "El cilindro es el tubo por donde se desliza el pistón. Los segmentos son aros que sellan el espacio entre los dos.",
      "La culata cierra el cilindro por arriba. En ella están la bujía, que produce la chispa, la válvula de admisión, que deja entrar la mezcla, y la válvula de escape, que deja salir los gases quemados.",
      "El bulón une el pistón con la biela. El cigüeñal gira dentro del cárter, y el aceite que queda en el fondo lubrica las piezas que se mueven.",
      "El árbol de levas gira y empuja cada válvula para abrirla. El resorte la vuelve a cerrar. El aire y la nafta llegan por el conducto de admisión, y los gases quemados salen por el conducto de escape. La cámara de combustión es el espacio arriba del pistón donde se comprime y se quema la mezcla.",
    ],
  },
  {
    title: "Puntos muertos y carrera",
    paragraphs: [
      "El punto más alto que alcanza el pistón se llama punto muerto superior (PMS) y el más bajo, punto muerto inferior (PMI). El recorrido entre ambos es la carrera.",
      "Cada carrera corresponde a media vuelta del cigüeñal, es decir, 180°.",
    ],
  },
  {
    title: "Los cuatro tiempos",
    paragraphs: [
      "El ciclo se completa en cuatro carreras: admisión, compresión, combustión y escape. Son dos vueltas del cigüeñal, 720°, y después todo vuelve a empezar.",
      "Solo la combustión produce trabajo. Muchos la llaman \"explosión\", pero la mezcla se quema de forma progresiva. En los otros tres tiempos el motor sigue girando gracias a la energía acumulada en el volante de inercia y, si tiene varios cilindros, al empuje de los demás.",
    ],
    figure: "cuatro-tiempos",
  },
];

export const simplification =
  "Este es el ciclo teórico. En un motor real, las válvulas abren antes y cierran después de los puntos muertos, y la chispa salta un poco antes de que el pistón llegue arriba. Lo vas a ver en Distribución.";

export const quiz: Question[] = [
  {
    prompt: "¿Cuántas vueltas da el cigüeñal para completar un ciclo?",
    options: [
      { text: "Una", feedback: "En una vuelta el pistón solo hace dos carreras: una baja y una sube." },
      { text: "Dos", correct: true, feedback: "Cuatro carreras del pistón equivalen a dos vueltas del cigüeñal, 720°." },
      { text: "Cuatro", feedback: "Son cuatro carreras, pero cada vuelta incluye dos." },
    ],
  },
  {
    prompt: "¿Cómo están las válvulas durante la compresión?",
    options: [
      { text: "Las dos cerradas", correct: true, feedback: "Si alguna quedara abierta, la mezcla se escaparía y no se podría comprimir." },
      { text: "Admisión abierta", feedback: "La admisión abre para que entre la mezcla, en el tiempo anterior." },
      { text: "Escape abierto", feedback: "El escape abre recién para sacar los gases quemados." },
    ],
  },
  {
    prompt: "¿En qué tiempo el motor produce trabajo?",
    options: [
      { text: "Admisión", feedback: "En la admisión el pistón baja, pero lo arrastra el cigüeñal." },
      { text: "Compresión", feedback: "Comprimir consume energía." },
      { text: "Combustión", correct: true, feedback: "La presión de los gases empuja el pistón. El volante de inercia guarda energía para los otros tres tiempos." },
    ],
  },
  {
    prompt: "¿Qué pieza convierte el sube y baja del pistón en giro?",
    options: [
      { text: "La biela y el cigüeñal", correct: true, feedback: "La biela une el pistón con el codo del cigüeñal y lo hace girar." },
      { text: "La bujía", feedback: "La bujía solo produce la chispa." },
      { text: "Las válvulas", feedback: "Las válvulas controlan la entrada y salida de gases." },
    ],
  },
  {
    prompt: "El pistón sube y la válvula de escape está abierta. ¿Qué tiempo es?",
    options: [
      { text: "Compresión", feedback: "En la compresión el pistón sube, pero con las dos válvulas cerradas." },
      { text: "Escape", correct: true, feedback: "El pistón barre los gases quemados hacia afuera." },
      { text: "Admisión", feedback: "En la admisión el pistón baja." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story:
    "Llega al taller una moto monocilíndrica de 4 tiempos que cuesta arrancar y perdió fuerza. Ya comprobaste que hay chispa y que llega combustible.",
  steps: [
    {
      prompt: "¿Qué medís ahora?",
      options: [
        { text: "La compresión del cilindro", correct: true, feedback: "Con chispa y combustible presentes, falta saber si el cilindro comprime bien." },
        { text: "La presión de los neumáticos", feedback: "No afecta al arranque del motor." },
        { text: "La tensión de la cadena", feedback: "Hay que mantenerla, pero no explica que cueste arrancar." },
      ],
    },
    {
      data: "La compresión da 6 bar y el manual de esta moto pide 12 bar. En la prueba de fugas, con el pistón en el punto muerto superior de compresión, se escucha aire por el caño de escape.",
      prompt: "¿Cuál es la falla más probable?",
      options: [
        { text: "Los segmentos están gastados", feedback: "En ese caso el aire pasaría al cárter y se escucharía en la tapa de llenado de aceite o el respiradero." },
        { text: "La válvula de escape no cierra bien", correct: true, feedback: "El aire sale por donde hay fuga. Antes de desarmar, revisá la holgura de la válvula; si está bien, puede estar quemada o mal asentada." },
        { text: "La válvula de admisión no cierra bien", feedback: "Esa fuga se escucharía por la admisión o el filtro de aire." },
        { text: "La bujía está gastada", feedback: "Puede dificultar el arranque, pero no baja la compresión." },
      ],
    },
  ],
};
