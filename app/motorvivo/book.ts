import type { TheoryBlock } from "./theory.ts";

export type ChapterSection = TheoryBlock & { id: string };
export type Chapter = { slug: string; title: string; summary: string; lessons?: string[]; intro?: string[]; sections?: ChapterSection[]; sources?: { text: string; url?: string }[] };

const redCan: Chapter = {
  slug: "red-can",
  title: "Red CAN y diagnóstico de redes",
  summary: "Cómo viajan los datos, por qué son 60 Ω, qué pasa cuando algo falla y cómo encontrarlo.",
  lessons: ["can", "carroceria"],
  intro: [
    "Este capítulo amplía las lecciones de redes. No hace falta para resolver los casos: es para quien quiera entender por qué funcionan las pruebas.",
    "Los valores marcados **(auto del simulador)** salen del manual de taller de un auto de 2009 a 2012 y pueden ser otros en el que tengas adelante. Los demás son generales de la red CAN de alta velocidad.",
  ],
  sections: [
    {
      id: "origen",
      title: "1. De un cable por dato a una red",
      paragraphs: [
        "Durante décadas, cada dato tuvo su cable. Si el tablero, la caja y la dirección necesitaban las vueltas del motor, salían tres cables del motor. Al sumar electrónica, los mazos se volvieron pesados, caros y difíciles de reparar.",
        "Bosch presentó CAN en los años ochenta para resolver eso. La idea es simple: un par de cables que recorre el auto, todos los módulos colgados de él, y reglas para que hablen sin pisarse. Hoy la usan autos, motos, camiones, máquinas agrícolas y ascensores.",
        "Un detalle cambia la forma de pensar el diagnóstico: en CAN los mensajes **no llevan dirección**. Nadie le habla a nadie en particular. El motor dice “las vueltas son 2.400” y el que lo necesita lo toma. Por eso no hay un cable “del motor al tablero” que revisar: hay un camino común.",
      ],
      figure: "bus",
    },
    {
      id: "senal",
      title: "2. La señal eléctrica",
      paragraphs: [
        "Un módulo tiene dos formas de dejar los cables. En reposo, que la norma llama **recesivo**, los suelta y los dos quedan cerca de 2,5 V. Al transmitir, en estado **dominante**, empuja CAN-H hacia 3,5 V y tira CAN-L hacia 1,5 V.",
        "El que escucha resta uno del otro. Si la diferencia supera **0,9 V**, lee un 0. Si está por debajo de **0,5 V**, lee un 1. En el medio no hay garantía, y ahí nacen las fallas que van y vienen.",
        "El nombre “dominante” se debe a que gana: si un módulo suelta los cables y otro los empuja, se ve dominante. Esa regla, que parece menor, es la que permite que todos compartan la red.",
      ],
      figure: "espejo",
      note: "Un motor de arranque o una bobina meten ruido en los cables cercanos. Como los dos van trenzados, el ruido entra casi igual en ambos, y al restarlos desaparece. Por eso, al reparar un cable CAN, hay que conservar el trenzado hasta lo más cerca posible de la unión.",
    },
    {
      id: "ruido",
      title: "3. Por qué restar elimina el ruido",
      paragraphs: [
        "Supongamos un pico de 1 V que se mete en los dos cables. CAN-H pasa de 3,5 a 4,5 V y CAN-L, de 1,5 a 2,5 V. La diferencia era 2 V y sigue siendo 2 V: para el que escucha no pasó nada.",
        "Si el ruido entrara en uno solo, la resta cambiaría. Por eso un cable destrenzado, o que pasa pegado a uno de encendido, puede dar errores aunque mida perfecto con el tester.",
      ],
      figure: "ruido",
    },
    {
      id: "terminacion",
      title: "4. Los 120 Ω y las cuentas",
      paragraphs: [
        "A estas velocidades el cable se comporta como un tubo por el que viaja una onda. Si al llegar al final no encuentra nada que la absorba, rebota y se mezcla con lo que viene detrás. Una resistencia igual a la del propio cable, 120 Ω, la absorbe.",
        "Van dos, una en cada punta. En paralelo dan la mitad: **120 ÷ 2 = 60 Ω**.",
        "¿Por qué a veces marca 56? Porque los otros módulos también tienen una resistencia interna, mucho más grande. En el auto del simulador hay tres de unos 2.600 Ω: juntas dan 867, y 867 en paralelo con 60 da **56 Ω**. Es normal.",
        "Si falta una punta queda 120 en paralelo con 867: unos **105 Ω**. Si te da eso, no busques una resistencia de 105: buscá la de 120 que falta.",
      ],
      figure: "resistencias",
      table: {
        head: ["Lectura", "Cuenta", "Significa"],
        rows: [
          ["56 a 60 Ω", "120 ∥ 120, con o sin los demás", "Las dos puntas presentes"],
          ["105 a 120 Ω", "Una sola de 120", "Falta una punta"],
          ["Cientos o miles", "Ninguna de 120", "Faltan las dos, o medís una parte aislada"],
          ["Menos de 5 Ω", "Los cables unidos", "Corto entre CAN-H y CAN-L"],
          ["40 Ω", "120 ∥ 120 ∥ 120", "Hay una resistencia de más, por ejemplo en un módulo equivocado"],
        ],
      },
      note: "En la mayoría de los autos las resistencias están dentro de módulos, y cuáles son lo dice el manual. No supongas que siempre son el motor y el ABS.",
    },
    {
      id: "rebote",
      title: "5. Qué pasa sin una resistencia",
      paragraphs: [
        "La red puede seguir andando. En un auto los cables son cortos y a 500 kbps cada bit dura 2 microsegundos, tiempo suficiente para que muchos rebotes se apaguen. Pero queda **sin margen**: el retorno al reposo es más lento y la forma empeora. Con frío, humedad o un módulo más exigente, empiezan los errores.",
        "Es la causa clásica de “cada tanto se prende todo y se apaga”. El escáner puede mostrar códigos guardados y ninguno presente. La prueba que lo encuentra tarda un minuto: medir los 60 Ω.",
      ],
      figure: "rebote",
    },
    {
      id: "mensaje",
      title: "6. Un mensaje por dentro",
      paragraphs: [
        "Un [[mensaje]] CAN clásico es corto: hasta 8 bytes de datos. Lleva, en orden:",
      ],
      steps: [
        "**Inicio:** un bit que avisa que alguien empieza.",
        "**Identificador:** un número de 11 bits (o 29) que dice de qué trata y qué prioridad tiene.",
        "**Control:** cuántos bytes de datos siguen.",
        "**Datos:** hasta 8 bytes. Ahí van las vueltas, la temperatura, la velocidad.",
        "**Verificación (CRC):** una cuenta hecha con todo lo anterior. El que recibe la repite, y si no coincide, descarta el mensaje.",
        "**Confirmación (ACK):** cualquier módulo que lo recibió bien pone un bit dominante.",
        "**Fin.**",
      ],
      figure: "mensaje",
      note: "La confirmación tiene una consecuencia práctica: un módulo **solo** en la red nunca recibe respuesta, repite su mensaje sin parar y guarda un código de comunicación. No está roto: está aislado.",
    },
    {
      id: "arbitraje",
      title: "7. Quién habla primero",
      paragraphs: [
        "Si dos módulos empiezan a la vez, no chocan. Cada uno manda su identificador y, al mismo tiempo, mira el cable. El que manda un 1 y ve un 0 entiende que otro tiene prioridad y se calla. El otro sigue como si nada: el mensaje no se daña ni se repite.",
        "Como el 0 es dominante, **gana el identificador más bajo**. Los fabricantes les dan números bajos a los mensajes urgentes.",
      ],
      figure: "arbitraje",
    },
    {
      id: "errores",
      title: "8. Contadores de error y red anulada",
      paragraphs: [
        "Cada módulo lleva la cuenta de sus errores. Los que comete suman, y los mensajes que salen bien restan. Según esa cuenta cambia de estado:",
      ],
      table: {
        head: ["Estado", "Cuenta de transmisión", "Qué hace"],
        rows: [
          ["Activo", "0 a 127", "Participa normalmente"],
          ["Pasivo", "128 a 255", "Participa, pero con restricciones"],
          ["Anulado (bus-off)", "Más de 255", "Se desconecta solo y deja de transmitir"],
        ],
      },
      figure: "estados",
      note: "Es una protección: un módulo que falla se calla para no arruinar la conversación de los demás. Para volver tiene que ver la red tranquila un rato, y muchos lo intentan solos. Por eso un código de “red anulada” señala un problema eléctrico serio, como un corto, pero no dice que ese módulo sea el culpable.",
    },
    {
      id: "topologia",
      title: "9. Punta, tronco y ramas",
      paragraphs: [
        "La norma imagina un cable principal con una resistencia en cada extremo y ramas muy cortas hacia los módulos. A la velocidad máxima de 1 Mbps recomienda ramas sin terminar de hasta 0,3 m. En los autos, a 500 kbps, los fabricantes se permiten más, y usan empalmes donde se juntan varias ramas.",
        "Para diagnosticar importa saber **si el corte está en el tronco o en una rama**:",
      ],
      table: {
        head: ["Dónde está el corte", "Qué se ve"],
        rows: [
          ["En la rama de un módulo sin resistencia final", "Falta ese módulo. Siguen midiéndose cerca de 60 Ω"],
          ["En la rama de un módulo con resistencia final", "Falta ese módulo y la lectura sube a más de 100 Ω"],
          ["En el tronco", "Se forman dos grupos: cada uno se escucha adentro y pierde al otro"],
        ],
      },
      note: "La primera fila es la que más engaña: hay 60 Ω y, sin embargo, falta alguien. Los 60 Ω prueban que las puntas están conectadas, no que todos los demás lo estén.",
    },
    {
      id: "dos-redes",
      title: "10. Varias redes y la puerta de enlace",
      paragraphs: [
        "Una red sola se llenaría de mensajes, y una falla en un espejo podría dejar mudo al motor. Por eso se separan: una rápida para motor, frenos y dirección, y otra más lenta para la carrocería. Los autos actuales suelen tener varias más.",
        "La [[puerta de enlace]] las une. En el auto del simulador es el tablero. En muchos más nuevos es un módulo dedicado, conectado también al conector de diagnóstico: en esos, medir 60 Ω en los pines 6 y 14 puede hablar solo del tramo entre el conector y ese módulo, y no de las redes internas.",
        "La red de carrocería de este auto usa un cable a 33,33 kbps **(auto del simulador)**. Con un solo cable no hay resta que elimine el ruido, y se compensa yendo quince veces más despacio.",
      ],
      figure: "dos-redes",
    },
    {
      id: "metodo",
      title: "11. Un método que sirve en cualquier auto",
      paragraphs: ["El orden importa: cada paso decide el siguiente."],
      steps: [
        "**Comprobá la batería.** Con tensión baja los módulos se reinician y dejan códigos de comunicación falsos.",
        "**Listá quién contesta** al escáner y qué código guardó cada uno. Anotá todo antes de borrar.",
        "**Cruzá los códigos.** ¿Todos señalan al mismo? ¿Hay dos grupos? ¿Se quejan todos de todos?",
        "**Llave cortada, esperá a que la red se duerma, y medí** entre CAN-H y CAN-L.",
        "**Medí cada cable contra la chapa.** No tiene que haber continuidad.",
        "**Elegí el camino:** si falta uno, su alimentación, su masa y sus dos cables. Si faltan todos, dividí la red.",
        "**Repará, borrá y probá en la calle.** Volvé a leer.",
      ],
      figure: "dividir",
      note: "En un auto real, los módulos tardan un rato en apagarse después de cortar la llave. Si la lectura de ohmios baila o da valores raros, esperá unos minutos o desconectá la batería según el manual.",
    },
    {
      id: "ejemplo",
      title: "12. Un diagnóstico resuelto",
      paragraphs: [
        "**La queja.** Un auto prende la luz de la dirección asistida al pasar por pozos. A veces la dirección se endurece un segundo.",
        "**El escáner.** Contestan todos. El motor y el tablero tienen guardado que perdieron la dirección. La dirección tiene guardado que perdió el motor. No hay códigos presentes.",
        "**Qué pienso.** El tablero y el motor se escuchan entre sí: el tronco está bien. La dirección contesta por la línea K: tiene energía. Lo que falla es su rama, y solo a veces.",
        "**Primera medición.** Llave cortada, entre 6 y 14: 56 Ω. No me sorprende: la dirección no lleva resistencia final, así que esta prueba no la ve.",
        "**Segunda medición.** El pin 6 del conector de diagnóstico contra el pin CAN-H de la dirección: 0,2 Ω. El pin 14 contra su CAN-L: 0,3 Ω. Todo perfecto… con el auto quieto.",
        "**La prueba que faltaba.** Repito la segunda medición moviendo el mazo con la mano. CAN-L salta de 0,3 a 230 Ω. El tester pierde el cable y encuentra el camino largo por los módulos.",
        "**La causa.** Un pin abierto en el conector de la dirección, que hacía contacto solo en reposo.",
        "**El cierre.** Pin reparado, códigos borrados, vuelta por la misma calle, y ningún código nuevo. No hizo falta ningún módulo.",
      ],
      note: "La enseñanza: una falla que aparece con el movimiento se busca con movimiento. Medir quieto demuestra que está bien quieto.",
    },
    {
      id: "errores-comunes",
      title: "13. Errores comunes",
      paragraphs: [],
      table: {
        head: ["Error", "Por qué está mal"],
        rows: [
          ["Medir ohmios con la llave puesta", "La tensión de la red falsea la lectura"],
          ["Dar por sana la red porque hay 60 Ω", "No detecta un cable a masa ni un módulo sin resistencia final desconectado"],
          ["Cambiar el módulo que nombra el código", "El código nombra al que no se escucha, no al que está roto"],
          ["Pinchar el aislante para medir", "Entra humedad y el cobre se corroe. Se mide por atrás del conector"],
          ["Reparar con un cable suelto, sin trenzar", "Ese tramo capta ruido"],
          ["Agregar una resistencia de 120 Ω “por las dudas”", "Tapa el síntoma y deja la falla"],
          ["Desconectar módulos con la llave puesta", "Todos guardan códigos nuevos que confunden"],
        ],
      },
    },
    {
      id: "seguridad",
      title: "14. Seguridad",
      paragraphs: [
        "**Airbag.** No pongas puntas de tester en sus conectores. Antes de desconectarlo, seguí el procedimiento del manual: en el auto del simulador pide desconectar la batería y esperar 3 minutos.",
        "**Híbridos y eléctricos.** Los cables naranjas son de alta tensión y pueden matar. Exigen formación y equipo específicos.",
        "**Frenos y dirección.** Después de intervenir en su red, probá primero a baja velocidad y en un lugar seguro.",
      ],
    },
    {
      id: "despues",
      title: "15. Lo que vino después",
      paragraphs: [
        "**CAN FD** permite hasta 64 bytes por mensaje y acelera la parte de los datos. Los cables y las ideas de este capítulo siguen valiendo, pero tolera peor las ramas largas y las malas reparaciones.",
        "**LIN** es una red de un cable, muy económica, para levantavidrios, sensores y botones. **Ethernet** para autos mueve lo que CAN no puede, como las cámaras.",
        "En muchos autos actuales la puerta de enlace también es un guardia: pide autorización para borrar códigos o programar.",
      ],
    },
  ],
  sources: [
    { text: "Bosch, CAN Specification 2.0: mensajes, arbitraje y manejo de errores.", url: "https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf" },
    { text: "Texas Instruments, SLLA270: capa física, resistencias finales y ramas.", url: "https://www.ti.com/lit/an/slla270/slla270.pdf" },
    { text: "Texas Instruments, SLYT529: cómo depurar la capa física de CAN.", url: "https://www.ti.com/lit/an/slyt529/slyt529.pdf" },
    { text: "Manual de taller del auto usado en el simulador, 2009 a 2012: pines, colores, resistencias y códigos. El texto y los dibujos de este capítulo son propios." },
  ],
};

/* En orden de lectura, para alguien que está aprendiendo. No es el orden en que se escriben. */
export const parts: { title: string; text: string; chapters: Chapter[] }[] = [
  {
    title: "Fundamentos",
    text: "Lo que se usa en todos los demás capítulos.",
    chapters: [
      { slug: "medicion", title: "Electricidad y medición", summary: "El tester a fondo, caídas de tensión y paralelos." },
      { slug: "mecanica", title: "Mecánica del motor", summary: "Cómo funciona, cómo se mide y cuándo se desarma." },
    ],
  },
  {
    title: "Circuitos del vehículo",
    text: "La electricidad en acción, todavía sin computadoras.",
    chapters: [
      { slug: "carga-arranque-luces", title: "Carga, arranque y luces", summary: "Lo que mueve y mantiene la batería." },
      { slug: "encendido", title: "Encendido, de la moto al auto", summary: "De una bobina a una por cilindro." },
    ],
  },
  {
    title: "Electrónica del motor",
    text: "Las centrales: qué leen, qué deciden y cómo se les pregunta.",
    chapters: [
      { slug: "sensores", title: "Sensores y actuadores", summary: "Cada tipo, su señal y cómo se prueba." },
      { slug: "inyeccion", title: "Inyección, mezcla y corrección", summary: "Cómo calcula y cómo se corrige." },
      { slug: "escaner", title: "Escáner y códigos de falla", summary: "Cómo decide una central que algo falla." },
    ],
  },
  {
    title: "Redes y sistemas del auto",
    text: "Varias centrales que trabajan juntas.",
    chapters: [
      redCan,
      { slug: "acelerador", title: "Acelerador electrónico", summary: "Dos señales para una sola decisión." },
      { slug: "abs-direccion", title: "ABS y dirección eléctrica", summary: "Contar pulsos y medir esfuerzo." },
    ],
  },
];
export const chapters = parts.flatMap((p) => p.chapters);
export const chapterOf = (lesson: string) => chapters.find((c) => c.sections && c.lessons?.includes(lesson));
