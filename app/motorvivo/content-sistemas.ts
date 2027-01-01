import type { Question } from "./content.ts";
import type { RichLesson } from "./theory.ts";

/* Pregunta corta: la primera opción es la correcta. En pantalla se mezclan. */
export const ask = (prompt: string, right: [string, string], ...wrong: [string, string][]): Question => ({ prompt, options: [{ text: right[0], feedback: right[1], correct: true }, ...wrong.map(([text, feedback]) => ({ text, feedback }))] });
export const step = (data: string, prompt: string, right: [string, string], ...wrong: [string, string][]): Question => ({ ...(data && { data }), ...ask(prompt, right, ...wrong) });

/* Auto: acelerador, ABS, dirección y motor de cuatro cilindros. */
export const systemLessons: Record<string, RichLesson> = {
  "acelerador-electronico": {
    visualLabel: "Pisar el pedal",
    theory: [
      {
        title: "Un pedal que no tira de nada",
        paragraphs: [
          "En un auto con acelerador electrónico no hay cable entre el pedal y el motor. El pedal es un [[sensor]]: le dice a la [[central]] cuánto pisaste. La central decide y mueve la **[[mariposa]]**, que es la compuerta por donde entra el aire, con un motor eléctrico.",
          "Después comprueba que la mariposa haya llegado donde ella quería, con otro sensor que está en la propia mariposa.",
        ],
        figure: "acelerador",
      },
      {
        title: "Todo por duplicado",
        paragraphs: [
          "Si un sensor mintiera, el auto podría acelerar solo. Por eso el pedal tiene **dos señales**, y la mariposa, otras dos. Van por cables distintos y dan valores distintos, pero relacionados. La central las compara todo el tiempo.",
        ],
        table: {
          head: ["Señal", "Suelto o cerrada", "A fondo"],
          rows: [
            ["Pedal A", "1,0 V", "4,5 V"],
            ["Pedal B", "0,5 V", "2,3 V"],
            ["Mariposa A", "0,8 V", "3,9 V"],
            ["Mariposa B", "1,7 V", "4,1 V"],
          ],
        },
        figure: "pedal-doble",
        note: "Fijate en el pedal: B siempre vale la mitad de A. Si A marca 2,0 V y B marca 0,5 V, una de las dos miente, aunque ninguna sea un valor imposible.",
      },
      {
        title: "El modo de emergencia",
        paragraphs: [
          "Cuando la central no puede confiar en las señales, o no puede mover la mariposa, elige lo seguro: **casi no acelera**. El motor queda limitado, en este auto a unas 1.500 vueltas. Alcanza para salir del tránsito.",
          "“Piso y no responde” con la luz del motor prendida suele ser esto. No es que falte fuerza: la central no quiere acelerar.",
        ],
      },
      {
        title: "Los códigos y dónde medir",
        paragraphs: ["El [[código]] te dice en qué grupo de cables buscar. Después medís con la llave puesta, contra [[masa]]."],
        table: {
          head: ["Código", "Qué vio la central", "Dónde mirar"],
          rows: [
            ["P2122, P2127", "Señal A o B del pedal, casi en 0 V", "El cable de señal, sus 5 V o el sensor"],
            ["P2138", "Las dos señales del pedal no coinciden", "Medir A y B, y comparar con la tabla"],
            ["P0122, P0123, P0222, P0223", "Señal de la mariposa muy baja o muy alta", "Sus cables, los 5 V y la masa"],
            ["P2135", "Las dos de la mariposa no coinciden", "Medir las dos"],
            ["P2101", "Ordenó mover y no se movió", "El motor de la mariposa y sus dos cables"],
            ["P1659", "El motor de la mariposa no tiene alimentación", "El fusible Nº 52 y su cable"],
          ],
        },
        note: "Cada sensor del pedal tiene sus propios tres cables: 5 V, señal y masa. Si le llegan los 5 V, tiene buena masa y el cable de señal está sano, entonces sí es el pedal.",
      },
    ],
    quiz: [
      ask("¿Qué hace el pedal en un acelerador electrónico?", ["Informa cuánto pisaste", "La central decide cuánto abrir."], ["Tira de un cable hasta el motor", "Ese es el sistema mecánico."], ["Abre el paso de nafta", "Ni siquiera toca la nafta."]),
      ask("El pedal marca A = 3,0 V y B = 1,5 V. ¿Está bien?", ["Sí: B es la mitad de A", "Es la relación que espera la central."], ["No: tendrían que ser iguales", "Están hechas para ser distintas."], ["No: B está muy baja", "Baja sería cerca de 0 V."]),
      ask("¿Por qué hay dos sensores?", ["Para detectar si uno miente", "Un solo sensor no se puede comprobar."], ["Uno es para la reversa", "Los dos trabajan siempre."], ["Para acelerar el doble", "No suman: se comparan."]),
      ask("El motor no pasa de 1.500 vueltas y la luz está prendida. ¿Qué es lo más probable?", ["Que esté en modo de emergencia", "La central limita a propósito."], ["Que falte nafta", "Podría ser, pero mirá primero el código."], ["Que el motor esté fundido", "Anda, solo que limitado."]),
      ask("P1659 dice que el motor de la mariposa no tiene alimentación. ¿Qué mirás primero?", ["Su fusible", "Es lo más fácil y barato."], ["El cuerpo de mariposa nuevo", "Todavía no le llegó electricidad para probarlo."], ["El pedal", "El código habla de otra parte."]),
    ],
    workshop: {
      story: "Una camioneta no acelera. El escáner muestra “señal B de la mariposa, alta”.",
      steps: [
        step("Con llave, esa señal marca 5,0 V en la central. Lo normal, cerrada, es 1,7 V.", "¿Qué puede causar 5 V?", ["El cable de señal cortado, o el sensor abierto", "En esta entrada, sin nada conectado, la central ve 5 V."], ["La mariposa muy abierta", "A fondo llega a 4,1 V."], ["Una batería alta", "La central regula sus 5 V."]),
        step("En el conector del cuerpo de mariposa, el mismo cable marca 1,7 V.", "¿Qué reparás?", ["El cable entre el cuerpo y la central", "La señal sale bien y no llega."], ["El cuerpo de mariposa", "Su señal es correcta."], ["La central", "Está leyendo lo que le llega."]),
      ],
    },
  },

  "abs-ruedas": {
    visualLabel: "Mirar una rueda",
    theory: [
      {
        title: "Frenar sin arrastrar la rueda",
        paragraphs: [
          "Una rueda bloqueada patina, y una rueda que patina no dirige. El **[[ABS]]** detecta que una rueda se frena mucho más rápido que las otras, y le afloja la presión de freno un instante, muchas veces por segundo.",
          "Para eso necesita una sola información: **a qué velocidad gira cada rueda**. Si le falta un dato, se apaga y prende su luz. El freno común sigue andando.",
        ],
      },
      {
        title: "Cómo se cuenta una vuelta",
        paragraphs: [
          "En cada rueda hay dos piezas. La **[[corona]]** es un anillo que gira con la rueda. En este auto es magnética, tiene polos alternados y **viene metida en el [[rulemán]]**. Enfrente, fijo, está el **sensor**.",
          "Cada vez que pasa un polo, el sensor cambia la corriente que consume. El módulo ve un pulso. Contando pulsos sabe la velocidad.",
        ],
        figure: "corona",
      },
      {
        title: "Un sensor de dos cables",
        paragraphs: [
          "Este sensor necesita alimentación. Por un cable recibe cerca de **12 V** del módulo ABS, y por el otro vuelve la corriente. Con la llave puesta y la rueda quieta, en el cable de vuelta tenés que ver un valor chico, cerca de **0,7 V**. No es 0: es la corriente del sensor trabajando.",
        ],
        table: {
          head: ["Cable de ida", "Cable de vuelta", "Qué quiere decir"],
          rows: [
            ["Cerca de 12 V", "Cerca de 0,7 V", "Circuito sano"],
            ["Cerca de 12 V", "0 V", "No circula: un cable o el sensor cortado"],
            ["Casi 0 V", "0 V", "El cable de ida toca la chapa"],
          ],
        },
        note: "Para saber si es el cable o el sensor: sin llave, medí cada cable de punta a punta. Si los dos dan casi 0 Ω, medí el sensor desconectado. OL es un sensor cortado.",
      },
      {
        title: "Dos códigos muy distintos",
        paragraphs: [
          "**“Circuito del sensor”** aparece apenas ponés la llave. Es eléctrico: cable, ficha o sensor. Se busca con el tester.",
          "**“Faltan pulsos”** aparece solo al andar. El circuito está sano, pero en cada vuelta hay un hueco. Falta un pedazo de la corona. Se ve con el [[osciloscopio]], con la rueda girando.",
          "Si el hueco se repite siempre en el mismo lugar de la vuelta, el sensor está leyendo bien algo que no existe. Cambiar el sensor no sirve: hay que cambiar el rulemán, que trae la corona.",
        ],
        figure: "corona-rota",
        steps: ["Leé qué rueda señala el código.", "Mirá si está presente con el auto quieto.", "Si está, medí el circuito con el tester.", "Si aparece solo al andar, mirá los pulsos con el osciloscopio y comparalos con otra rueda."],
      },
    ],
    quiz: [
      ask("Se prendió la luz del ABS. ¿Se queda sin frenos?", ["No: frena, pero sin ABS", "El freno hidráulico sigue igual."], ["Sí, hay que remolcarlo", "El freno común no depende del ABS."], ["Frena solo adelante", "Las cuatro siguen frenando."]),
      ask("¿Dónde está la corona en este auto?", ["Dentro del rulemán", "Por eso se cambian juntos."], ["En el módulo ABS", "Tiene que girar con la rueda."], ["En el pedal de freno", "Ahí no gira nada."]),
      ask("Rueda quieta: 12 V en un cable y 0 V en el otro. ¿Qué pasa?", ["No circula corriente por el sensor", "Sano, el de vuelta tendría unos 0,7 V."], ["Está todo bien, porque la rueda no gira", "Aunque esté quieta, el sensor consume."], ["Falta un diente", "Eso no cambia la medida con la rueda quieta."]),
      ask("La luz prende solo al andar. ¿Con qué lo buscás?", ["Con el osciloscopio y la rueda girando", "La falla está en los pulsos."], ["Con el tester y el auto quieto", "Quieto, mide todo bien."], ["Mirando el fusible", "Sin fusible fallaría siempre."]),
      ask("Hay un hueco por vuelta, siempre en el mismo lugar. ¿Qué cambiás?", ["El rulemán con su corona", "El sensor está leyendo bien."], ["El sensor", "Mostraría huecos desordenados o nada."], ["El módulo ABS", "Recibe exactamente lo que hay."]),
    ],
    workshop: {
      story: "Un auto prende la luz de ABS. El código dice “circuito del sensor, rueda delantera izquierda” y está presente con el auto quieto.",
      steps: [
        step("El cable de ida marca 12 V en el módulo. El de vuelta, 0 V.", "¿Qué sigue?", ["Sin llave, medir los dos cables de punta a punta", "Hay que saber si está cortado un cable o el sensor."], ["Cambiar el sensor", "Puede ser un cable."], ["Usar el osciloscopio", "Sin corriente no va a haber pulsos."]),
        step("Los dos cables dan 0,2 Ω. El sensor, desconectado, marca OL.", "¿Qué es?", ["El sensor", "Los cables están sanos y él está abierto."], ["El rulemán", "Eso daría huecos al andar."], ["El cable de vuelta", "Marcó 0,2 Ω: está sano."]),
      ],
    },
  },

  "direccion-electrica": {
    visualLabel: "Girar el volante",
    theory: [
      {
        title: "Un motor que te ayuda",
        paragraphs: [
          "La dirección eléctrica tiene un motor que empuja en el mismo sentido que vos. El [[módulo]] tiene que saber **cuánta fuerza estás haciendo y hacia dónde**. Eso lo mide el **[[sensor de par]]**, que está en la [[cremallera]], la pieza que mueve las ruedas.",
          "Si algo falla, el módulo deja de ayudar y prende la luz EPS. La dirección queda dura, pero sigue girando: el volante está unido a las ruedas por una barra.",
        ],
      },
      {
        title: "Dos señales en espejo",
        paragraphs: [
          "El sensor da dos señales. Con el volante derecho, las dos marcan **2,5 V**. Al hacer fuerza hacia la derecha, la principal sube hasta 3,3 V y la secundaria baja hasta 1,7 V. Hacia la izquierda, al revés.",
          "**Sumadas dan siempre 5 V.** Es la forma más rápida de comprobarlas: si suman otra cosa, una está mal.",
        ],
        figure: "par-espejo",
        note: "Se mide con el motor en marcha. El sensor recibe unos 10 V de alimentación y 3,3 V de referencia. Si falta alguno de los dos, o la masa, fallan las dos señales a la vez.",
      },
      {
        title: "Una señal o las dos",
        paragraphs: ["Eso solo ya divide el problema:"],
        table: {
          head: ["Código", "Qué pasa", "Dónde mirar"],
          rows: [
            ["52-03 solo", "Falta la señal principal", "Su cable o el sensor"],
            ["52-04 sola", "Falta la secundaria", "Su cable o el sensor"],
            ["52-03 y 52-04", "Faltan las dos", "Lo que comparten: alimentación, referencia o masa"],
            ["52-02", "La alimentación o la referencia tocan masa", "Esos dos cables"],
            ["52-05", "Las dos llegan, pero no suman 5 V", "El sensor: los cables están bien"],
          ],
        },
        note: "El sensor viene con la cremallera, que es muy cara. Antes de cambiarla, medí en los dos extremos del cable de señal. Si del lado de la cremallera está bien y en el módulo no, es un cable.",
      },
      {
        title: "El motor y su fusible",
        paragraphs: [
          "El motor consume muchísimo, y por eso tiene un fusible propio de **70 A**, en la batería. Si está cortado, el código 12-01 dice que falta la alimentación. Un puente de batería mal hecho puede quemarlo.",
          "El motor tiene **tres cables**, llamados fases. Sin llave, entre cualquiera de ellos y otro tiene que haber casi 0 Ω, y ninguno puede tener continuidad con la chapa. El código 61-06 es un cable abierto, y el 61-05, uno a masa.",
        ],
        figure: "motor-trifasico",
      },
    ],
    quiz: [
      ask("¿Qué mide el sensor de par?", ["La fuerza que hacés en el volante", "Con eso el módulo decide cuánto ayudar."], ["La velocidad del auto", "Ese dato llega por la red."], ["La presión del aceite", "No hay aceite en esta dirección."]),
      ask("La principal marca 3,0 V. ¿Cuánto debe marcar la secundaria?", ["2,0 V", "Suman 5."], ["3,0 V", "Solo son iguales con el volante derecho."], ["0 V", "Sería un cable cortado o a masa."]),
      ask("Faltan las dos señales a la vez. ¿Qué buscás?", ["Lo que comparten: alimentación, referencia o masa", "Es raro que se corten dos cables juntos."], ["Dos cables de señal cortados", "Posible, pero lo menos probable."], ["El motor", "No interviene en las señales."]),
      ask("¿Qué tiene de especial el fusible del motor?", ["Es de 70 A y está en la batería", "El motor consume mucho."], ["No existe", "Es el primero que se mira con 12-01."], ["Es de 5 A", "No alcanzaría ni para empezar."]),
      ask("Sin llave, un cable del motor marca 0,2 Ω contra la chapa. ¿Está bien?", ["No: está a masa", "Tiene que marcar OL."], ["Sí, es normal en un motor", "Entre fases sí. Contra la chapa, no."], ["Sí, porque está apagado", "Apagado es justo como se mide."]),
    ],
    workshop: {
      story: "Un auto tiene la dirección dura. Hay dos códigos: falta la señal principal y falta la secundaria.",
      steps: [
        step("", "¿Por dónde empezás?", ["Por la alimentación, la referencia y la masa del sensor", "Son lo que las dos señales comparten."], ["Por pedir la cremallera", "Es carísima y puede estar sana."], ["Por el fusible de 70 A", "Ese alimenta el motor, no el sensor."]),
        step("En el módulo salen 10 V. En el conector de la cremallera, ese mismo cable marca 0 V.", "¿Qué es?", ["El cable de alimentación, cortado", "Sale y no llega."], ["El sensor", "Sin alimentación no puede dar señal."], ["El módulo", "Entrega los 10 V."]),
      ],
    },
  },

  "cuatro-cilindros": {
    visualLabel: "Buscar el cilindro que falla",
    theory: [
      {
        title: "Uno de cuatro",
        paragraphs: [
          "En un motor de cuatro [[cilindro|cilindros]], si uno no trabaja, los otros tres siguen. El motor tiembla, pierde fuerza y la luz **parpadea**. El parpadeo es una advertencia: la nafta sin quemar llega al escape y puede arruinar el catalizador.",
          "La central se da cuenta porque el cigüeñal se frena un poquito cuando le toca al que falla. El código **P0301** señala el cilindro 1, P0302 el 2, y así. **P0300** quiere decir varios.",
        ],
        figure: "cuatro-cilindros",
      },
      {
        title: "Qué necesita cada cilindro",
        paragraphs: ["Tres cosas. Si falta una, no explota:"],
        steps: [
          "**Chispa:** una [[bobina]] para cada cilindro, que convierte 12 V en miles de voltios, y una [[bujía]] donde salta.",
          "**Nafta:** un [[inyector]] para cada cilindro.",
          "**[[compresión|Compresión]]:** que el cilindro cierre bien al apretar la mezcla.",
        ],
      },
      {
        title: "Primero, ¿hay un código eléctrico?",
        paragraphs: [
          "La central vigila los cables del inyector y de la bobina. Si además del P0301 aparece **P0201** (circuito del inyector 1) o **P0351** (circuito de la bobina 1), es eléctrico y se busca con el tester.",
          "El inyector tiene dos cables: uno trae 12 V con la llave puesta y el otro va a la central, que lo pone a masa para inyectar. Por eso, con el motor parado, **en los dos se miden 12 V**. Si en el de la central hay 0 V, está cortado antes, o el inyector está abierto. Desconectado, el inyector tiene que medir de 10 a 13 Ω.",
          "La bobina tiene tres: 12 V, masa y la orden de la central.",
          "Si fallan **las cuatro** bobinas juntas, no son las cuatro: es lo que comparten, el fusible Nº 33. El motor gira y no arranca.",
        ],
      },
      {
        title: "Si no lo hay: cruzar piezas",
        paragraphs: [
          "Una bobina débil, una bujía mala o un inyector tapado pueden medir perfecto con el tester. La central solo ve que ese cilindro no trabaja.",
          "El truco es **cruzar la pieza con el cilindro de al lado** y volver a mirar. Si la falla se muda con la pieza, era ella. Si se queda, la pieza está sana.",
        ],
        figure: "cruce",
        steps: ["Las bobinas: 5 minutos.", "Las bujías: 10 minutos.", "Los inyectores: 30 minutos.", "Si nada la muda, es el propio cilindro: medí la compresión."],
        note: "Se cruza de a una clase de pieza por vez, con el motor apagado. Y acordate de cuál pasaste adónde: al final la mala está en el otro cilindro.",
      },
      {
        title: "La compresión",
        paragraphs: ["Se saca la bujía y se pone un manómetro. El manual pide **980 kPa como mínimo**, y los cuatro cilindros tienen que dar parecido. Uno muy por debajo no cierra: lo más común es una válvula. Eso no se arregla con ninguna pieza eléctrica."],
      },
    ],
    quiz: [
      ask("¿Qué señala P0304?", ["Que falla el cilindro 4", "El último número es el cilindro."], ["Que hay 4 bujías malas", "Señala uno solo."], ["Que falta la bobina 4", "Puede ser cualquier cosa de ese cilindro."]),
      ask("Cruzaste las bobinas 1 y 2, y la falla pasó del 1 al 2. ¿Qué es?", ["La bobina que estaba en el 1", "La falla viajó con ella."], ["El cilindro 2", "Estaba sano antes del cruce."], ["La bujía 1", "Se quedó en el cilindro 1."]),
      ask("Cruzaste bobinas, bujías e inyectores, y sigue fallando el 3. ¿Qué medís?", ["La compresión del 3", "Lo que queda es el propio cilindro."], ["La batería", "Los otros tres andan."], ["Otra vez las bobinas", "Ya están descartadas."]),
      ask("Hay P0351, P0352, P0353 y P0354 juntos. ¿Qué pensás?", ["Que falta la alimentación común de las bobinas", "Comparten un fusible."], ["Que se quemaron las cuatro", "Es muchísima casualidad."], ["Que falta nafta", "Son códigos de bobina."]),
      ask("La luz del motor parpadea. ¿Qué le decís al cliente?", ["Que no siga exigiéndolo: puede dañar el catalizador", "Está llegando nafta sin quemar al escape."], ["Que es normal al calentar", "Parpadear es peor que quedar fija."], ["Que cargue nafta", "No indica eso."]),
    ],
    workshop: {
      story: "Un auto tiembla en ralentí. Hay un solo código: P0302. Ninguno de inyector ni de bobina.",
      steps: [
        step("", "¿Qué hacés primero?", ["Cruzar la bobina 2 con la 1", "Es lo más rápido, y no hay código eléctrico."], ["Medir la resistencia de todas las bobinas", "Una bobina débil puede medir bien."], ["Abrir el motor", "Falta descartar lo fácil."]),
        step("Cruzada la bobina, sigue fallando el 2. Cruzada la bujía, falla el 1.", "¿Qué cambiás?", ["La bujía que ahora está en el 1", "La falla se fue con ella."], ["La bujía que ahora está en el 2", "Esa es la sana, que vino del 1."], ["El inyector 2", "La falla ya se mudó."]),
      ],
    },
  },

  "mezcla-sensores": {
    visualLabel: "Mirar la corrección",
    theory: [
      {
        title: "Aire medido, nafta calculada",
        paragraphs: [
          "Para quemar bien, el motor necesita unos 14,7 kilos de aire por cada kilo de nafta. Con menos nafta la [[mezcla]] es **pobre**: falta fuerza. Con más, es **rica**: gasta y huele.",
          "La central mide el aire que entra con el **medidor de aire** y con eso calcula cuánta nafta inyectar. Después mira el resultado con la **[[sonda de mezcla]]**, en el escape, y corrige.",
        ],
        figure: "lazo",
      },
      {
        title: "La corrección: el dato que más dice",
        paragraphs: [
          "En los [[datos en vivo]] vas a ver un número llamado **[[corrección]]**. Es cuánto tuvo que ajustar la central.",
        ],
        table: {
          head: ["Corrección", "Quiere decir"],
          rows: [
            ["Cerca de 1,00", "El cálculo salió bien"],
            ["Más de 1,25", "Agrega mucha nafta porque falta: código P0171, mezcla pobre"],
            ["0,80 a 0,90", "Quita nafta porque sobra. Todavía no hay código, pero gasta de más"],
            ["Menos de 0,80", "Quita mucha: código P0172, mezcla rica"],
          ],
        },
        note: "P0171 no acusa a la sonda. La sonda es el testigo: está contando que falta nafta, o que sobra aire.",
      },
      {
        title: "Falta nafta: tres sospechosos",
        paragraphs: ["Mirá la corrección en [[ralentí]] y acelerando. La diferencia orienta:"],
        table: {
          head: ["Causa", "En ralentí", "Acelerando", "Cómo se comprueba"],
          rows: [
            ["Entrada de aire por una manguera rajada", "Muy alta", "Mejora", "Con humo: sale por la rajadura. El ralentí suele quedar acelerado"],
            ["Medidor de aire sucio", "Alta", "Sigue alta", "Marca menos de los 1,7 V normales en ralentí"],
            ["Poca presión de nafta", "Alta", "Empeora", "Con manómetro: el manual pide de 320 a 370 kPa"],
          ],
        },
        figure: "aire-falso",
      },
      {
        title: "Sobra nafta, y a veces sin código",
        paragraphs: [
          "Con demasiada presión de nafta la corrección baja mucho y aparece P0172.",
          "Pero hay una causa más escondida. El **sensor de temperatura del motor** le dice a la central si está frío. En frío hay que poner más nafta. Si el sensor dice 30 °C con el motor caliente, la central enriquece sin necesidad. Como 30 °C es posible, **no hay código ni luz**. Se descubre comparando el dato en vivo con la realidad: un motor caliente está cerca de los 80 °C.",
        ],
      },
      {
        title: "La sonda tiene un calefactor",
        paragraphs: [
          "La sonda funciona muy caliente, y para calentarse rápido trae una resistencia adentro. Esa resistencia usa 12 V, que llegan por el **fusible Nº 26**.",
          "El código P0135 dice que ese circuito no funciona. Si ya cambiaron la sonda y sigue, medí si le llega tensión: puede ser el fusible.",
          "En este auto, los otros dos cables de la sonda marcan 2,2 V y 1,8 V en ralentí.",
        ],
      },
      {
        title: "Los otros sensores",
        paragraphs: ["Los códigos que terminan en “señal alta” o “señal baja” son eléctricos: se buscan como cualquier circuito de sensor."],
        table: {
          head: ["Sensor", "Sano", "Códigos"],
          rows: [
            ["Medidor de aire", "0,6 V parado y 1,7 V en ralentí", "P0102, P0103"],
            ["Temperatura del aire", "Unos 2,9 V", "P0112, P0113"],
            ["Temperatura del motor", "Unos 0,8 V caliente", "P0117, P0118"],
            ["Presión de admisión", "3,0 V parado y 1,0 V en ralentí", "P0107, P0108"],
          ],
        },
      },
    ],
    quiz: [
      ask("La corrección marca 1,35. ¿Qué está haciendo la central?", ["Agregando nafta porque falta", "La mezcla saldría pobre sin esa ayuda."], ["Quitando nafta", "Eso sería menos de 1."], ["Nada: es normal", "Más de 1,25 ya da código."]),
      ask("P0171: mezcla pobre. ¿Cambiás la sonda?", ["No: primero busco aire de más o nafta de menos", "La sonda solo informa."], ["Sí, es lo que dice el código", "El código no habla de la sonda."], ["Sí, siempre conviene", "Es cara y probablemente esté sana."]),
      ask("La corrección es alta en ralentí y casi normal acelerando. ¿Qué sospechás?", ["Una entrada de aire", "Acelerando, ese aire de más pesa poco en el total."], ["La bomba de nafta", "Empeoraría al acelerar."], ["El sensor de temperatura", "Haría lo contrario: quitar nafta."]),
      ask("El motor está caliente y el dato dice 32 °C. No hay código. ¿Qué consecuencia tiene?", ["Gasta más nafta", "La central cree que está frío y enriquece."], ["No arranca", "Arranca: 32 °C es un valor posible."], ["Ninguna", "La central decide con ese dato falso."]),
      ask("P0135 sigue después de cambiar la sonda. ¿Qué medís?", ["Si le llegan 12 V al calefactor", "Comparte un fusible que puede estar cortado."], ["La compresión", "No tiene relación."], ["La presión de nafta", "El código es del calefactor."]),
    ],
    workshop: {
      story: "Un auto tiene P0171. En ralentí la corrección marca 1,27, y al acelerar sube a 1,40.",
      steps: [
        step("", "¿Qué prueba elegís?", ["La presión de nafta", "Empeora cuando el motor pide más: no llega suficiente."], ["La prueba de humo", "Una entrada de aire mejoraría al acelerar."], ["Cambiar la sonda", "Está haciendo su trabajo."]),
        step("El manómetro marca 240 kPa. El manual pide de 320 a 370.", "¿Qué revisás?", ["La bomba y su filtro", "No llegan a la presión mínima."], ["El medidor de aire", "La presión ya explica la falta."], ["Los inyectores, uno por uno", "Les llega poca presión a los cuatro."]),
      ],
    },
  },
};
