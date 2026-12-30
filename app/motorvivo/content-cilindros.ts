import type { Question } from "./content";

/* `fires`: ángulo de cigüeñal (0-720) en que explota cada cilindro, en el orden en que se dibujan.
   El punto muerto superior de cada pistón es `fire % 360`. */
export const layouts: {
  id: string;
  name: string;
  fires: number[];
  firing: string;
  first: string;
  second: string;
  rocking: string;
  text: string;
}[] = [
  {
    id: "mono", name: "Monocilíndrico", fires: [0],
    firing: "Una explosión cada 720°.",
    first: "Sin compensar", second: "Sin compensar", rocking: "No tiene",
    text: "Simple, liviano y económico. Necesita contrapesos, volante y a menudo un árbol de equilibrado.",
  },
  {
    id: "doble-360", name: "2 en línea a 360°", fires: [0, 360],
    firing: "Regular: una explosión cada 360°.",
    first: "Sin compensar", second: "Sin compensar", rocking: "No tiene",
    text: "Los pistones suben y bajan juntos. Explota parejo, pero vibra como un monocilíndrico grande.",
  },
  {
    id: "doble-180", name: "2 en línea a 180°", fires: [0, 180],
    firing: "Irregular: a 180° y después a 540°.",
    first: "Compensado", second: "Sin compensar", rocking: "Sí",
    text: "Un pistón sube mientras el otro baja. Las fuerzas principales se anulan, pero el motor tiende a balancearse.",
  },
  {
    id: "v90", name: "2 en V a 90°", fires: [0, 270],
    firing: "Irregular: a 270° y después a 450°.",
    first: "Compensado con contrapesos", second: "Sin compensar", rocking: "Casi nulo",
    text: "Las dos bielas comparten muñequilla. Es suave para ser de dos cilindros, aunque ocupa más a lo largo.",
  },
  {
    id: "boxer", name: "2 bóxer", fires: [0, 360],
    firing: "Regular: una explosión cada 360°.",
    first: "Compensado", second: "Compensado", rocking: "Leve",
    text: "Cilindros opuestos cuyos pistones se mueven como espejo. Muy suave y con el peso bajo, pero ancho.",
  },
  {
    id: "tres", name: "3 en línea a 120°", fires: [0, 240, 480],
    firing: "Regular: una explosión cada 240°.",
    first: "Compensado", second: "Compensado", rocking: "Sí",
    text: "Entrega pareja en un motor compacto. El balanceo se corrige con un árbol de equilibrado.",
  },
  {
    id: "cuatro", name: "4 en línea", fires: [0, 540, 180, 360],
    firing: "Regular: una explosión cada 180°.",
    first: "Compensado", second: "Sin compensar", rocking: "No tiene",
    text: "Muy extendido en motos grandes: gira parejo y alto. Es más ancho, pesado y complejo.",
  },
];

export const layoutNote =
  "Dibujo esquemático: los cilindros se muestran en fila, incluso en los motores en V y bóxer. El equilibrado es teórico; cada fabricante lo corrige con contrapesos y árboles.";

export const theory: { title: string; paragraphs: string[] }[] = [
  {
    title: "Por qué repartir la cilindrada",
    paragraphs: [
      "Una misma cilindrada puede estar en uno o en varios cilindros. Con más cilindros los pistones son más livianos, el motor puede girar más alto y las explosiones se reparten mejor. A cambio, es más pesado, caro y complejo.",
    ],
  },
  {
    title: "Uniformidad y volante",
    paragraphs: [
      "Cada cilindro explota una vez cada dos vueltas. Con un solo cilindro, el giro es irregular. El volante de inercia guarda energía en la combustión y la devuelve en los otros tiempos.",
      "Un volante grande da un ralentí estable, pero el motor acelera más lento. Uno chico hace lo contrario.",
    ],
  },
  {
    title: "Vibraciones",
    paragraphs: [
      "Los pistones frenan y arrancan en cada carrera, y eso genera fuerzas de inercia. Las de primer orden se repiten una vez por vuelta y las de segundo orden, dos veces.",
      "Según cómo se ubiquen cilindros y muñequillas, esas fuerzas se anulan entre sí o no. A veces se anulan pero actúan en distintos puntos, y el motor tiende a balancearse.",
    ],
  },
];

export const quiz: Question[] = [
  {
    prompt: "¿Cada cuántos grados explota un 4 cilindros en línea?",
    options: [
      { text: "Cada 180°", correct: true, feedback: "720° del ciclo divididos entre 4 cilindros." },
      { text: "Cada 360°", feedback: "Así explota un bicilíndrico a 360°." },
      { text: "Cada 720°", feedback: "Ese es el intervalo de un monocilíndrico." },
    ],
  },
  {
    prompt: "¿Para qué sirve el volante de inercia?",
    options: [
      { text: "Para suavizar el giro", correct: true, feedback: "Guarda energía y la devuelve en los tiempos que no producen trabajo." },
      { text: "Para producir la chispa", feedback: "La chispa la produce el sistema de encendido." },
      { text: "Para aumentar la cilindrada", feedback: "No cambia el volumen de los cilindros." },
    ],
  },
  {
    prompt: "¿Qué pasa con un volante más pesado?",
    options: [
      { text: "El motor acelera más rápido", feedback: "Cuanta más masa, más cuesta cambiarle la velocidad." },
      { text: "El ralentí es más estable y acelera más lento", correct: true, feedback: "Resiste los cambios de velocidad, para bien y para mal." },
      { text: "Sube la compresión", feedback: "La compresión depende del cilindro y la cámara." },
    ],
  },
  {
    prompt: "En un bóxer de dos cilindros, ¿cómo se mueven los pistones?",
    options: [
      { text: "En espejo: se alejan y se acercan a la vez", correct: true, feedback: "Así las fuerzas de uno compensan las del otro." },
      { text: "Los dos en el mismo sentido", feedback: "Eso pasa en el bicilíndrico en línea a 360°." },
      { text: "Uno queda quieto", feedback: "Los dos están unidos al cigüeñal." },
    ],
  },
  {
    prompt: "¿Qué es una ventaja de repartir la cilindrada en más cilindros?",
    options: [
      { text: "Explosiones más repartidas", correct: true, feedback: "El giro es más parejo." },
      { text: "Menos piezas", feedback: "Hay más pistones, válvulas y bielas." },
      { text: "Mantenimiento más simple", feedback: "Más cilindros suele significar más trabajo." },
    ],
  },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Llega una moto de 4 cilindros en línea que vibra en ralentí, suena despareja y tiene menos fuerza.",
  steps: [
    {
      data: "Después de un minuto en marcha, tres tubos de escape están calientes a la salida de la culata y el segundo está mucho más frío. No los toques: medilo con un termómetro infrarrojo.",
      prompt: "¿Qué significa?",
      options: [
        { text: "El segundo cilindro no está haciendo combustión", correct: true, feedback: "Sin combustión, por ese escape no salen gases calientes." },
        { text: "El segundo cilindro refrigera mejor", feedback: "Una diferencia tan grande indica una falla." },
        { text: "El aceite está viejo", feedback: "No explica que se enfríe un solo escape." },
      ],
    },
    {
      prompt: "¿Qué comprobás primero en ese cilindro?",
      options: [
        { text: "La chispa y el estado de la bujía y su cable o bobina", correct: true, feedback: "Es rápido. Si hay chispa, seguí con el combustible y la compresión." },
        { text: "Rectificar los cuatro cilindros", feedback: "No se repara sin diagnosticar antes." },
        { text: "Ajustar la cadena", feedback: "No influye en la combustión de un cilindro." },
      ],
    },
  ],
};
