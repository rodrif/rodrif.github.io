import type { RichLesson } from "./theory.ts";

/* Auto: electrónica, escáner y redes. Los ejemplos no son los de los casos del simulador. */
export const autoLessons: Record<string, RichLesson> = {
  "centrales-y-sensores": {
    visualLabel: "Engañar a una central",
    theory: [
      {
        title: "Un auto lleno de computadoras",
        paragraphs: [
          "Un auto moderno tiene varias computadoras, y cada una cuida una parte: una el motor, otra los frenos, otra la dirección. Se las llama **[[central|centrales]]** o **[[módulo|módulos]]**. Es lo mismo.",
          "Todas trabajan igual: **leen, deciden y ordenan**.",
        ],
        figure: "central",
      },
      {
        title: "Leer: los sensores",
        paragraphs: [
          "Una central no ve ni siente. Solo mide [[tensión|tensiones]]. Un [[sensor]] convierte algo del mundo real en una tensión que ella entiende.",
          "Muchos funcionan con **5 V** que les da la propia central. Tienen tres cables: 5 V, masa y señal. La señal queda en algún punto del medio, según lo que esté midiendo.",
          "Otros tienen dos cables y cambian su [[resistencia]], como el de temperatura del motor: frío, tiene mucha; caliente, poca.",
        ],
        figure: "divisor",
      },
      {
        title: "Cómo se da cuenta de una falla",
        paragraphs: [
          "Una señal sana **nunca llega a los extremos**. Si un sensor trabaja entre 0,5 y 4,5 V, la central sospecha cuando ve casi 0 V o casi 5 V: eso no lo hace un sensor, lo hace un cable [[corto|en corto]] o cortado. Entonces guarda un [[código]] y prende una luz.",
          "Pero hay una trampa. Si el sensor miente con un valor **posible**, por ejemplo dice 20 °C con el motor caliente, la central le cree. No hay código ni luz, y el auto anda mal.",
        ],
        note: "La central no sabe qué se rompió. Solo sabe que una tensión no es la que esperaba.",
      },
      {
        title: "Ordenar: los actuadores",
        paragraphs: [
          "Un [[actuador]] es lo que se mueve o se prende: un inyector, un ventilador, el motor de la dirección.",
          "Muchas veces el actuador ya tiene 12 V en un cable, y la central lo hace funcionar **conectando el otro cable a masa**. Por eso podés medir 12 V en el cable de mando de algo que está apagado, y es normal.",
        ],
      },
      {
        title: "Una central también necesita comer",
        paragraphs: ["Si no contesta, antes de culparla comprobá que tenga alimentación y [[masa]]. Una central sin masa está tan muda como una rota, y se arregla con un cable."],
      },
    ],
    quiz: [
      { prompt: "¿Qué recibe una central de un sensor?", options: [
        { text: "Una tensión", correct: true, feedback: "Ella la traduce a temperatura, posición o lo que sea." },
        { text: "La temperatura directamente", feedback: "No la siente: mide una tensión." },
        { text: "Un sonido", feedback: "Solo señales eléctricas." } ] },
      { prompt: "Una señal que siempre está entre 0,5 y 4,5 V pasa a 0 V. ¿Qué sospecha la central?", options: [
        { text: "Un problema en ese circuito", correct: true, feedback: "Puede ser el sensor o cualquiera de sus cables." },
        { text: "Que el sensor está roto, seguro", feedback: "No puede saber si fue el sensor o un cable." },
        { text: "Nada", feedback: "0 V está fuera de lo posible." } ] },
      { prompt: "El motor está caliente y el sensor dice 20 °C. ¿Habrá código?", options: [
        { text: "Puede que no: 20 °C es un valor posible", correct: true, feedback: "Solo se descubre comparando con la realidad." },
        { text: "Sí, siempre", feedback: "La central le cree a un valor posible." },
        { text: "No, porque el sensor está sano", feedback: "Está mintiendo." } ] },
      { prompt: "Un ventilador apagado tiene 12 V en el cable que va a la central. ¿Está mal?", options: [
        { text: "No: la central lo enciende poniendo ese cable a masa", correct: true, feedback: "Cuando lo prenda, ahí va a marcar casi 0 V." },
        { text: "Sí, tendría que marcar 0 V", feedback: "0 V sería con el ventilador andando." },
        { text: "Sí, está en corto", feedback: "En corto a masa marcaría 0 V." } ] },
      { prompt: "Un módulo no contesta. ¿Qué se mira primero?", options: [
        { text: "Su alimentación y su masa", correct: true, feedback: "Sin eso, cualquier módulo sano parece roto." },
        { text: "El precio de uno nuevo", feedback: "Todavía no sabés si está roto." },
        { text: "Los neumáticos", feedback: "No tienen relación." } ] },
    ],
    workshop: {
      story: "En un auto, el nivel de nafta marca siempre vacío. Acaban de llenar el tanque.",
      steps: [
        { data: "El sensor del tanque tiene dos cables. En la señal, la central tendría que ver una tensión intermedia, y ve casi 5 V.", prompt: "¿Qué puede ser?", options: [
          { text: "Un cable cortado o el sensor abierto", correct: true, feedback: "Los 5 V de la central no tienen por dónde bajar." },
          { text: "Que falta nafta", feedback: "Está lleno, y el valor está fuera de lo posible." },
          { text: "La central, seguro", feedback: "Falta comprobar los cables y el sensor." } ] },
        { data: "Desconectado, el sensor mide lo que dice el manual. El cable de señal, de punta a punta, marca OL.", prompt: "¿Qué reparás?", options: [
          { text: "El cable de señal", correct: true, feedback: "El sensor está sano." },
          { text: "El sensor", feedback: "Midió bien." },
          { text: "La central", feedback: "Ya encontraste el corte." } ] },
      ],
    },
  },

  escaner: {
    visualLabel: "Usar el escáner",
    theory: [
      {
        title: "Un traductor, no un adivino",
        paragraphs: [
          "El [[escáner]] habla con las [[central|centrales]] y te muestra lo que ellas saben. No revisa piezas: te cuenta **lo que cada central cree**.",
          "Se enchufa al conector de diagnóstico, de 16 [[pin|pines]], que suele estar debajo del tablero del lado del conductor. De ahí toma energía y datos.",
        ],
        figure: "conector-diagnostico",
      },
      {
        title: "Los códigos",
        paragraphs: [
          "Un [[código]] tiene una letra y números. La letra dice el área: **P** motor y transmisión, **B** carrocería, **C** chasis y frenos, **U** comunicación entre módulos. Algunos fabricantes usan además números propios, como 86-01.",
          "**Presente** quiere decir que la falla está ahora. **Guardado**, que pasó alguna vez. Un guardado puede ser viejo, o de una falla que aparece y se va.",
        ],
        note: "Un código dice “mirá este circuito”. No dice “cambiá esta pieza”. El mismo código aparece con el sensor roto, el cable cortado o la ficha floja.",
      },
      {
        title: "Borrar y volver a mirar",
        paragraphs: ["Borrar no arregla nada, pero sirve para dos cosas:"],
        steps: [
          "**Antes de medir:** si el código vuelve enseguida, la falla está presente. Anotalo antes de borrarlo.",
          "**Después de reparar:** si no vuelve, la reparación sirvió. No se entrega un vehículo con códigos guardados.",
        ],
      },
      {
        title: "Quién contesta",
        paragraphs: [
          "En un auto con varias centrales, la primera pantalla útil es la lista de [[módulo|módulos]]: cuáles contestan y cuáles no.",
          "Un módulo que **no contesta** puede estar roto, sin alimentación, sin masa o con sus cables de datos cortados. Uno que **contesta** tiene energía y está vivo: eso ya descarta mucho.",
          "El escáner puede borrar solo los códigos de los módulos que le contestan.",
        ],
      },
      {
        title: "Los datos en vivo",
        paragraphs: [
          "Los [[datos en vivo]] son los valores que la central está leyendo. Sirven para **compararlos con la realidad**. Si el motor está caliente y el dato dice 20 °C, encontraste una mentira que no tiene código.",
          "“Sin dato” quiere decir que ese módulo no recibe el valor, o que no contesta.",
        ],
      },
    ],
    quiz: [
      { prompt: "El escáner da un código de un sensor. ¿Qué hacés?", options: [
        { text: "Medir ese circuito: sensor, cables y ficha", correct: true, feedback: "El código te dijo dónde mirar." },
        { text: "Cambiar el sensor", feedback: "Puede ser un cable, y sería plata tirada." },
        { text: "Borrar y entregar", feedback: "La falla sigue estando." } ] },
      { prompt: "Un código que empieza con U habla de…", options: [
        { text: "La comunicación entre módulos", correct: true, feedback: "Alguien dejó de escuchar a alguien." },
        { text: "El motor", feedback: "Ese es P." },
        { text: "La carrocería", feedback: "Esa es B." } ] },
      { prompt: "Un código está guardado, pero no presente. ¿Qué significa?", options: [
        { text: "Pasó alguna vez y ahora no", correct: true, feedback: "Puede ser viejo, o una falla que va y viene." },
        { text: "Que el escáner anda mal", feedback: "Es información válida." },
        { text: "Que hay que ignorarlo siempre", feedback: "Puede ser la única pista de una falla intermitente." } ] },
      { prompt: "Un módulo contesta al escáner. ¿Qué sabés?", options: [
        { text: "Que tiene energía y funciona, al menos lo básico", correct: true, feedback: "Podés tachar su alimentación y su masa." },
        { text: "Que está todo bien en ese módulo", feedback: "Puede tener códigos o no escuchar a los demás." },
        { text: "Nada", feedback: "Descarta varias causas." } ] },
      { prompt: "¿Cómo se descubre un sensor que miente con un valor posible?", options: [
        { text: "Comparando el dato en vivo con la realidad", correct: true, feedback: "No deja código." },
        { text: "Leyendo los códigos", feedback: "No hay ninguno." },
        { text: "Cambiando la central", feedback: "La central hace lo correcto con un dato falso." } ] },
    ],
    workshop: {
      story: "Un auto tiene prendida la luz del motor. El escáner muestra un código presente: “temperatura del aire, señal alta”.",
      steps: [
        { prompt: "¿Qué hacés primero?", options: [
          { text: "Anotar el código y mirar el dato en vivo", correct: true, feedback: "Te dice qué está creyendo la central." },
          { text: "Pedir un sensor nuevo", feedback: "Todavía no mediste." },
          { text: "Borrar y despachar el auto", feedback: "Va a volver." } ] },
        { data: "El dato dice −40 °C y afuera hay 22 °C. Encontraste la ficha del sensor desenchufada, la conectaste y borraste el código.", prompt: "¿Cómo confirmás?", options: [
          { text: "Vuelvo a leer: el código no vuelve y el dato es razonable", correct: true, feedback: "Reparado y comprobado." },
          { text: "Alcanza con que se haya apagado la luz", feedback: "Se apagó porque borraste. Falta comprobar." },
          { text: "Cambio el sensor por las dudas", feedback: "Estaba sano: solo estaba suelto." } ] },
      ],
    },
  },

  can: {
    visualLabel: "Romper una red",
    theory: [
      {
        title: "Por qué existe",
        paragraphs: [
          "El velocímetro, los frenos, la dirección y el motor necesitan saber la velocidad. Con un cable para cada dato, el auto llevaría cientos de cables de más.",
          "La solución es una **[[red]]**: todos los [[módulo|módulos]] se conectan a los mismos cables. Uno habla y los demás escuchan, como en un grupo de chat. Cada uno toma lo que le sirve. La más usada se llama **[[CAN]]**.",
        ],
        figure: "bus",
      },
      {
        title: "Dos cables en espejo",
        paragraphs: [
          "La red del motor usa dos cables: **[[CAN-H]]** y **[[CAN-L]]**. En reposo los dos están cerca de **2,5 V**. Al [[transmitir]], CAN-H sube hasta 3,5 V y CAN-L baja hasta 1,5 V.",
          "El dato es **la diferencia** entre los dos. Si una interferencia sube los dos a la vez, la diferencia no cambia y el mensaje llega igual.",
          "Con el [[tester]] vas a ver un promedio: un poco más de 2,5 V en CAN-H y un poco menos en CAN-L. Para ver los mensajes hace falta el [[osciloscopio]].",
        ],
        figure: "espejo",
      },
      {
        title: "Los 60 Ω",
        paragraphs: [
          "En cada punta de la red hay una **[[resistencia final]]** de 120 Ω. Evitan que la señal rebote al llegar al extremo. En este auto, una está dentro de la central del motor y la otra dentro del módulo ABS.",
          "Las dos quedan una al lado de la otra, y juntas dan la mitad: **unos 60 Ω**. Es la prueba más rápida de toda la red. Se mide **sin llave**, entre los pines 6 y 14 del conector de diagnóstico.",
        ],
        figure: "resistencias",
        table: {
          head: ["Entre CAN-H y CAN-L", "Qué quiere decir"],
          rows: [
            ["55 a 60 Ω", "Las dos puntas están conectadas"],
            ["100 a 120 Ω", "Falta una punta: hay un corte, un módulo desconectado o una resistencia final rota"],
            ["Casi 0 Ω", "Los dos cables se tocan"],
            ["OL", "El corte está justo en el conector donde medís"],
          ],
        },
        note: "Los demás módulos también tienen una resistencia interna, de unos 2.600 Ω. Como es grande, apenas cambia el total.",
      },
      {
        title: "Cruzar los códigos: quién falta",
        paragraphs: [
          "Cada módulo guarda un [[código]] por cada compañero que deja de escuchar. Si varios se quejan del mismo, el que falta es ese. Si uno solo se queja de todos, el aislado es él.",
          "Después mirá si el que falta **contesta al escáner**. Algunos, como el ABS y la dirección, tienen otro camino, la [[línea K]]. Si contesta por ahí, está vivo y con energía: lo que falla son sus cables de red. Si no contesta, empezá por su fusible, su alimentación y su [[masa]].",
        ],
        figure: "quien-falta",
      },
      {
        title: "Si se cae toda la red",
        paragraphs: [
          "Un solo cable en [[corto]], o un módulo roto por dentro, deja mudos a todos. Aparecen muchísimos códigos, varios de “[[red anulada]]”, pero la causa es una. No los sigas de a uno.",
          "Se busca **dividiendo**. Sin llave, medís entre 6 y 14 y vas desconectando:",
        ],
        steps: [
          "Desconectá el conector intermedio, que separa el vano motor del habitáculo. Si la lectura deja de ser casi 0 Ω, el problema quedó del otro lado.",
          "Reconectalo y desconectá los módulos de ese lado, de a uno.",
          "Si al sacar uno la red se recupera, era ese módulo.",
          "Si los sacaste todos y sigue en casi 0 Ω, es el cable.",
        ],
        note: "Si entre los dos cables hay 60 Ω pero la red no anda, medí cada uno contra la chapa. Tiene que marcar OL. Casi 0 Ω es un cable tocando masa.",
      },
      {
        title: "Encontrar un cable cortado",
        paragraphs: [
          "Sin llave, medí el mismo cable en dos lugares: por ejemplo, el pin 6 del conector de diagnóstico y el pin CAN-H del módulo que falta. Los dos son el mismo cable, así que tiene que marcar **casi 0 Ω**.",
          "Si marca unos 200 Ω, está cortado: el tester está pasando por los módulos y volviendo por el otro cable. Repetí con el otro cable de la red.",
          "Un cable de red está hecho de **tramos** que se juntan en [[empalme|empalmes]]. Para saber qué tramo falla, medí contra otro módulo: si el pin 6 llega bien al tablero y a la dirección pero no al ABS, el corte está en el último tramo, entre el empalme y el ABS. Si no llega a ninguno del otro lado, está en el tronco que los une.",
          "Al reparar se revisa todo el [[mazo]] de esa zona. Por eso, con dos cables que se tocan, alcanza con reparar cualquiera de los dos en la zona correcta.",
        ],
      },
    ],
    quiz: [
      { prompt: "Sin llave, entre CAN-H y CAN-L hay 58 Ω. ¿Qué sabés?", options: [
        { text: "Que las dos resistencias finales están conectadas", correct: true, feedback: "120 y 120 en paralelo dan 60." },
        { text: "Que falta una resistencia", feedback: "Marcaría entre 100 y 120." },
        { text: "Que los cables se tocan", feedback: "Marcaría casi 0." } ] },
      { prompt: "Marca 110 Ω. ¿Qué sospechás?", options: [
        { text: "Que falta una de las dos puntas", correct: true, feedback: "Queda una sola resistencia de 120." },
        { text: "Que está todo bien", feedback: "Sano ronda los 60." },
        { text: "Que hay dos resistencias de más", feedback: "Más resistencias en paralelo darían menos." } ] },
      { prompt: "El motor, el tablero y la dirección se quejan del airbag. ¿Quién falta?", options: [
        { text: "El airbag", correct: true, feedback: "Es el que todos dejaron de escuchar." },
        { text: "El motor", feedback: "Habla y se queja: está en la red." },
        { text: "Toda la red", feedback: "Los demás se siguen escuchando entre sí." } ] },
      { prompt: "Un módulo no participa de la red, pero contesta por la línea K. ¿Qué descartás?", options: [
        { text: "Su alimentación y su masa", correct: true, feedback: "Si contesta, tiene energía. Quedan sus cables CAN." },
        { text: "Sus cables CAN", feedback: "Son justo los sospechosos." },
        { text: "Nada", feedback: "Contestar ya dice mucho." } ] },
      { prompt: "Hay 20 códigos de comunicación a la vez. ¿Qué conviene?", options: [
        { text: "Buscar una sola causa común", correct: true, feedback: "Un corto o un módulo puede tirar toda la red." },
        { text: "Resolverlos de a uno, en orden", feedback: "Son consecuencias de lo mismo." },
        { text: "Cambiar los módulos nombrados", feedback: "La mayoría está sana." } ] },
    ],
    workshop: {
      story: "En una camioneta con red CAN, el tablero avisa que perdió la caja automática. El motor avisa lo mismo.",
      steps: [
        { data: "El módulo de la caja no contesta al escáner por ningún camino. Entre CAN-H y CAN-L hay 60 Ω.", prompt: "¿Qué medís?", options: [
          { text: "La alimentación y la masa del módulo de la caja", correct: true, feedback: "La red está sana y el que falta es él: puede no tener energía." },
          { text: "Los cables de la red en el motor", feedback: "El motor se comunica bien con el tablero." },
          { text: "Nada: se cambia el módulo", feedback: "Falta comprobar si tiene energía." } ] },
        { data: "En su pin de alimentación hay 0 V con la llave puesta. En el fusible que lo alimenta, 12,4 V de los dos lados.", prompt: "¿Dónde está el problema?", options: [
          { text: "En el cable entre el fusible y el módulo", correct: true, feedback: "La tensión sale del fusible y no llega." },
          { text: "En el fusible", feedback: "Tiene tensión de los dos lados: está sano." },
          { text: "En el módulo", feedback: "Nunca recibió energía para funcionar." } ] },
      ],
    },
  },

  carroceria: {
    visualLabel: "Seguir un dato entre dos redes",
    theory: [
      {
        title: "Una segunda red, más lenta",
        paragraphs: [
          "El motor y los frenos necesitan datos cientos de veces por segundo. Las puertas y las luces, no. Por eso muchos autos tienen otra [[red]] para la carrocería, más lenta y barata.",
          "En este auto usa **un solo cable**, verde claro, y la vuelta es la [[masa]]. Une tres módulos: el **tablero**, el **módulo de carrocería**, que maneja luces, trabas y limpiaparabrisas, y el **inmovilizador**, que recibe el control remoto.",
        ],
        figure: "dos-redes",
      },
      {
        title: "El tablero es el intermediario",
        paragraphs: [
          "El tablero está conectado a las dos redes y pasa datos de una a la otra. A eso se le llama **[[puerta de enlace]]**.",
          "Un ejemplo: las puertas se traban solas al andar. El módulo de carrocería necesita la velocidad, que la manda la central del motor. El dato sale por la red del motor, entra al tablero, sale por la red de carrocería y recién ahí llega.",
          "Por eso **un corte en la red del motor puede hacer que no se traben las puertas**. Ante una función que falla, preguntate qué datos necesita y por dónde viajan.",
        ],
      },
      {
        title: "Cómo se mide",
        paragraphs: [
          "Como es un solo cable, no hay 60 Ω ni espejo. Se mide contra la chapa, o entre dos puntas del mismo cable.",
        ],
        table: {
          head: ["Prueba, sin llave", "Sano", "Si no"],
          rows: [
            ["El cable en dos módulos distintos", "Casi 0 Ω", "Miles de ohmios u OL: está cortado"],
            ["El cable contra la chapa", "Miles de ohmios", "Casi 0 Ω: está a masa, el cable o un módulo por dentro"],
          ],
        },
        note: "Si está a masa, desconectá los módulos de a uno, igual que en la red del motor. Si al sacar uno la lectura vuelve a miles de ohmios, era ese. Si ya sacaste los tres y sigue, es el cable. En el osciloscopio descansa en 0 V y sube al transmitir.",
      },
      {
        title: "Cómo llega el escáner a cada uno",
        paragraphs: [
          "El [[escáner]] no usa el mismo camino para todos. En este auto:",
        ],
        table: {
          head: ["Módulo", "Camino"],
          rows: [
            ["Central del motor", "La red del motor"],
            ["ABS, dirección, airbag y carrocería", "La línea K, un cable aparte"],
            ["Tablero e inmovilizador", "A través del módulo de carrocería, por su red"],
          ],
        },
        figure: "linea-k",
        note: "Si el tablero y el inmovilizador no contestan a la vez, no están rotos los dos: falla el camino que comparten.",
      },
      {
        title: "El autodiagnóstico del tablero",
        paragraphs: [
          "Sin escáner, el tablero puede hacerse una prueba y mostrar cuál red falla. **Err 1** es la del motor, **Err 2** la de carrocería y **Err 12**, las dos.",
          "Si el tablero ni siquiera prende, no va a decir nada: empezá por su alimentación y su masa. El motor puede arrancar igual, porque el permiso para arrancar viaja por un cable aparte.",
        ],
      },
    ],
    quiz: [
      { prompt: "¿Qué hace la puerta de enlace?", options: [
        { text: "Pasa datos de una red a la otra", correct: true, feedback: "En este auto, es el tablero." },
        { text: "Traba las puertas", feedback: "Eso lo hace el módulo de carrocería." },
        { text: "Alimenta los módulos", feedback: "Para eso están los fusibles." } ] },
      { prompt: "Las puertas no se traban al andar, pero sí con el botón. ¿Qué puede faltar?", options: [
        { text: "El dato de velocidad", correct: true, feedback: "La traba funciona; no recibe la orden automática." },
        { text: "El motor de la traba", feedback: "Con el botón anda." },
        { text: "La batería", feedback: "Con el botón anda." } ] },
      { prompt: "El tablero y el inmovilizador no contestan al escáner. ¿Qué pensás?", options: [
        { text: "Que falla el camino que comparten", correct: true, feedback: "Los dos se leen a través del módulo de carrocería." },
        { text: "Que se rompieron los dos", feedback: "Es mucha casualidad." },
        { text: "Que el escáner está roto", feedback: "Los demás contestan." } ] },
      { prompt: "¿Cuánto debe medir el cable de carrocería contra la chapa, sin llave?", options: [
        { text: "Miles de ohmios", correct: true, feedback: "Casi 0 sería un corto a masa." },
        { text: "60 Ω", feedback: "Eso es de la red del motor." },
        { text: "Casi 0 Ω", feedback: "Eso es una falla." } ] },
      { prompt: "El tablero marca Err 2. ¿Dónde buscás?", options: [
        { text: "En la red de carrocería", correct: true, feedback: "Err 1 es la del motor." },
        { text: "En la red del motor", feedback: "Esa es Err 1." },
        { text: "En el motor de arranque", feedback: "No está en las redes." } ] },
    ],
    workshop: {
      story: "En un auto con dos redes, al bajar la llave de luces el tablero no muestra que están prendidas. Las luces sí prenden.",
      steps: [
        { prompt: "La llave de luces va al módulo de carrocería. ¿Por dónde le llega el dato al tablero?", options: [
          { text: "Por la red de carrocería", correct: true, feedback: "Los dos módulos están en esa red." },
          { text: "Por la red del motor", feedback: "El módulo de carrocería no está en esa red." },
          { text: "Por un cable directo desde el faro", feedback: "Para eso está la red." } ] },
        { data: "Sin llave, el cable de la red entre el tablero y el módulo de carrocería marca 15 kΩ de punta a punta.", prompt: "¿Qué concluís?", options: [
          { text: "Ese cable está cortado", correct: true, feedback: "De punta a punta tenía que dar casi 0. Los 15 kΩ son de los módulos." },
          { text: "El cable está sano, porque no marca OL", feedback: "El tester mide por otro camino." },
          { text: "Hay un corto a masa", feedback: "Eso se mide contra la chapa y da casi 0." } ] },
      ],
    },
  },
};
