import { ask, step } from "./content-sistemas.ts";
import type { RichLesson } from "./theory.ts";

/* Moto: medir cada sistema. Complementan las secciones que explican cómo funciona. */
export const motoLessons: Record<string, RichLesson> = {
  "circuito-arranque": {
    visualLabel: "Encontrar dónde se pierde",
    theory: [
      {
        title: "Dos circuitos en uno",
        paragraphs: [
          "Al apretar el botón de arranque trabajan dos circuitos. El **chico** lleva la orden: llave, fusible, botón y la bobina del [[relé]]. El **grande** mueve el motor de arranque: batería, contacto del relé, motor y chapa.",
          "El clic del relé es la frontera. **Si no hay clic, el problema está en el chico. Si hay clic y no gira, en el grande.**",
        ],
        figure: "arranque-dos",
      },
      {
        title: "El circuito chico, paso a paso",
        paragraphs: [
          "Con la llave puesta, la tensión pasa por el fusible principal de 15 A, la llave y el fusible secundario de 10 A. El cable Negro sale de ahí y alimenta el botón, la luz verde de punto muerto y otras cosas. Si la luz verde no prende, buscá antes del botón.",
          "Al apretar, el botón manda 12 V al relé por el cable Amarillo/Rojo. El relé necesita además una **[[masa]]**, y tiene dos caminos para encontrarla: el **interruptor del embrague**, con la maneta apretada, o el **interruptor de punto muerto**, a través de un [[diodo]].",
          "El diodo deja pasar la corriente en un solo sentido. Sirve para que la luz verde no se prenda al apretar el embrague. Si arranca con el embrague pero no en punto muerto, el problema está en ese segundo camino.",
        ],
        note: "Un fusible que se quema al apretar el botón te está diciendo que el corto está en un cable que recibe tensión recién en ese momento: el que va del botón al relé.",
      },
      {
        title: "El circuito grande: medir haciendo fuerza",
        paragraphs: [
          "Acá pasan decenas de amperios, y cualquier mal contacto se nota. Por eso **se mide con el arranque apretado**. Sin apretar, todo marca 12 V y parece sano.",
          "La negra va a la chapa y la roja recorre el camino:",
        ],
        table: {
          head: ["Punto, con el arranque apretado", "Sano", "Si no"],
          rows: [
            ["Positivo de la batería", "Más de 10 V", "Cerca de 6 V: la batería no tiene fuerza"],
            ["Cable del motor, en el relé", "Unos 10 V", "0 V con clic: el contacto del relé no cierra"],
            ["Entrada del motor de arranque", "Unos 10 V", "Igual que en la batería y sin girar: el motor está abierto por dentro"],
            ["Negativo de la batería", "Casi 0 V", "Varios voltios: el cable de masa pierde"],
          ],
        },
        figure: "caida",
        note: "Si el motor está cortado por dentro no consume, y la batería ni se entera: la tensión queda alta, cerca de 12,8 V.",
      },
      {
        title: "Antes de cambiar la batería",
        paragraphs: ["Una batería sana en reposo marca de 12,4 a 13,2 V. Pero ese número no dice si tiene fuerza: eso se ve cuando trabaja. Si al arrancar se mantiene por encima de 10 V y el motor gira lento igual, no es la batería."],
      },
    ],
    quiz: [
      ask("Apretás el arranque y no se oye nada. La luz verde prende. ¿Dónde buscás?", ["En el circuito chico: botón, embrague y bobina del relé", "Sin clic, la orden no llega."], ["En el motor de arranque", "El relé ni siquiera cerró."], ["En la batería", "La luz verde prende bien."]),
      ask("Hace clic y no gira. En el relé, el cable del motor marca 0,4 V con el botón apretado. ¿Qué es?", ["El contacto del relé", "Entra tensión y no sale."], ["El motor de arranque", "No le está llegando nada."], ["El botón", "Hizo clic: la orden llegó."]),
      ask("¿Por qué se mide con el arranque apretado?", ["Porque la tensión se pierde solo cuando pasa corriente", "Es una caída de tensión."], ["Porque si no, no hay batería", "La hay, y todo parece sano."], ["Para no gastar", "Al contrario: consume."]),
      ask("Gira muy lento. En el negativo de la batería marca 6 V contra la chapa, al arrancar. ¿Qué pasa?", ["El cable de masa hace mal contacto", "Ahí se pierden 6 V."], ["La batería está baja", "Lo dirían los bornes, no la masa."], ["Está perfecto", "Tendría que marcar casi 0."]),
      ask("Arranca con el embrague apretado, pero no en punto muerto. ¿Qué descartás?", ["La batería, el botón, el relé y el motor", "Con el embrague anda todo."], ["El diodo", "Es uno de los sospechosos."], ["El interruptor de punto muerto", "También es sospechoso."]),
    ],
    workshop: {
      story: "Una moto hace clic y no gira. La batería es nueva y marca 12,7 V en reposo.",
      steps: [
        step("Con el arranque apretado, la batería queda en 12,7 V.", "¿Qué te dice?", ["Que no está pasando corriente por el motor", "Si pasara, la tensión bajaría."], ["Que la batería está mala", "No se le pidió esfuerzo."], ["Que gira bien", "No gira."]),
        step("En el relé, la salida al motor marca 12,7 V. En el motor de arranque, también.", "¿Qué queda?", ["El motor de arranque o su masa", "La tensión llega hasta él."], ["El relé", "Deja pasar todo."], ["El cable del relé al motor", "La tensión es la misma en las dos puntas."]),
      ],
    },
  },

  "circuito-luces": {
    visualLabel: "Buscar la luz que falla",
    theory: [
      {
        title: "Qué comparten y qué no",
        paragraphs: [
          "Las luces parecen muchas cosas distintas, pero son pocas ramas. El **freno, la bocina y el arranque** salen del fusible de 10 A. Los **giros** tienen su propio fusible, de 5 A. El **faro y la luz de atrás** no usan la batería: los alimenta directo el alternador, y por eso andan solo con el motor en marcha.",
          "Antes de medir, probá todo. Lo que anda te dice qué parte del camino está sana.",
        ],
        figure: "luces-ramas",
      },
      {
        title: "El freno tiene dos entradas",
        paragraphs: [
          "Hay un interruptor en la maneta y otro en el pedal. Los dos hacen lo mismo: unen el cable Negro, que tiene 12 V, con el Verde/Amarillo, que va a la lámpara.",
          "Si prende con uno y no con el otro, la lámpara está sana. Medí en el interruptor que falla **mientras lo apretás**: 12 V de un lado y 0 V del otro es un interruptor que no cierra.",
          "La lámpara de atrás tiene **dos filamentos** en el mismo vidrio: uno de freno, de 21 W, y otro de posición, de 5 W. Se puede quemar uno solo.",
        ],
      },
      {
        title: "Los giros y el destellador",
        paragraphs: [
          "El **[[destellador]]**, o relé de giros, corta y conecta la corriente para que parpadeen. Le llega el Negro/Azul, sale el Gris hacia el mando, y el mando elige: Naranja, izquierda; Celeste, derecha.",
          "El destellador siente cuánta corriente pasa. Con una lámpara menos, pasa la mitad y **parpadea más rápido**. No es una falla del destellador: es su forma de avisar que en ese lado falta una lámpara, o que a una no le llega corriente.",
        ],
        table: {
          head: ["Síntoma", "Qué pensar"],
          rows: [
            ["Un lado parpadea rápido", "En ese lado, una lámpara quemada o un cable cortado"],
            ["No anda ningún giro, y lo demás sí", "Fusible de 5 A, destellador o mando"],
            ["Prende fijo, sin parpadear", "Destellador"],
          ],
        },
        note: "Para separar lámpara de cable: medí en la lámpara que no prende, con el giro puesto. Si le llega tensión y su masa está bien, es la lámpara. Si no llega, es el cable.",
      },
      {
        title: "Cuando se prende cualquier cosa",
        paragraphs: [
          "Las lámparas de atrás comparten un cable de masa. Si se corta, la corriente no se rinde: busca otra salida **a través de las otras lámparas**. Frenás y se encienden a medias los giros.",
          "Luces que se prenden donde no deben, y débiles, casi siempre son **una masa compartida cortada**. Se comprueba midiendo el cable Verde de atrás con una luz prendida: tenía que dar 0 V y marca varios.",
        ],
        figure: "masa-compartida",
      },
      {
        title: "Dos trucos",
        paragraphs: [
          "**La bocina débil.** Si le llegan los 12 V enteros mientras suena, el problema es ella. Si le llega menos, hay un mal contacto en el camino.",
          "**La lámpara de prueba** es una lamparita con dos puntas. Como consume corriente, delata un mal contacto que el tester, sin carga, muestra como 12 V. Si el tester dice 12 V y la lámpara de prueba no enciende, hay un contacto sulfatado.",
        ],
      },
    ],
    quiz: [
      ask("El giro izquierdo parpadea muy rápido. ¿Qué mirás?", ["Las dos lámparas de la izquierda y sus cables", "El destellador avisa que pasa menos corriente."], ["El destellador", "El otro lado anda normal: está sano."], ["La batería", "Afectaría a los dos lados."]),
      ask("La luz de freno prende con el pedal y no con la maneta. ¿Qué está sano?", ["La lámpara", "Con el pedal prende."], ["El interruptor de la maneta", "Es el sospechoso."], ["Nada todavía", "Una prueba ya descartó varias cosas."]),
      ask("Frenás y se prenden los giros a medias. ¿Qué pensás?", ["Que se cortó una masa compartida", "La corriente busca salida por otras lámparas."], ["Que se mezclaron los cables", "Pasaría desde siempre."], ["Que el destellador está roto", "No interviene al frenar."]),
      ask("¿Por qué el faro no prende con el motor apagado?", ["Porque en esta moto lo alimenta el alternador", "Sin girar, no genera."], ["Porque está quemado", "Con el motor andando prende."], ["Porque falta un fusible", "Es así de fábrica."]),
      ask("El tester marca 12 V, pero la lámpara de prueba no enciende en ese punto. ¿Qué hay?", ["Un mal contacto antes", "Aguanta el tester, que casi no consume, pero no una carga."], ["Una batería nueva", "No explica la diferencia."], ["Un fusible de más", "No existe tal cosa."]),
    ],
    workshop: {
      story: "En una moto el giro derecho parpadea rápido. Adelante prende y atrás no.",
      steps: [
        step("Con el giro puesto, el cable Celeste de atrás marca 12,4 V en la lámpara.", "¿Qué sabés?", ["Que la corriente llega hasta la lámpara", "El cable de ida está sano."], ["Que el mando está roto", "Entonces no llegaría."], ["Que falta el fusible", "Tampoco prendería adelante."]),
        step("El cable Verde de esa lámpara marca 0 V.", "¿Qué cambiás?", ["La lámpara", "Tiene tensión y buena masa, y no prende."], ["El cable Verde", "0 V en la masa es lo correcto."], ["El destellador", "Está avisando bien."]),
      ],
    },
  },

  "medir-carga": {
    visualLabel: "Acelerar y medir",
    theory: [
      {
        title: "De un imán a la batería",
        paragraphs: [
          "El **[[alternador]]** tiene imanes que giran con el motor delante de bobinas quietas. Genera **[[corriente alterna]]**, que va y viene muchas veces por segundo. La batería no la puede guardar así.",
          "El **[[regulador]]** hace dos trabajos: la **endereza**, para que vaya en un solo sentido, y la **limita**, para que no pase de cierto valor.",
          "En esta moto el alternador tiene dos bobinas separadas: la **blanca** carga la batería, y la **amarilla** alimenta el faro y las luces de posición.",
        ],
        figure: "carga",
      },
      {
        title: "Dos funciones del tester",
        paragraphs: [
          "Con **V** se mide continua: la batería y lo que sale hacia ella. Con **V~** se mide alterna: los cables del alternador y las luces. Si usás la equivocada, marca cualquier cosa.",
          "Todo se mide con el motor **acelerado, a unas 5.000 vueltas**. En ralentí el alternador da poco y no prueba nada.",
        ],
        table: {
          head: ["Dónde", "Función", "Sano, a 5.000 vueltas"],
          rows: [
            ["Batería", "V", "Más que en reposo y menos de 15,5 V: cerca de 13,7 V"],
            ["Cable Blanco, del alternador", "V~", "Unos 25 V"],
            ["Cable Amarillo, luces", "V~", "12 a 13 V"],
          ],
        },
      },
      {
        title: "La batería no carga: tres preguntas",
        paragraphs: ["Si al acelerar la batería se queda en 12,2 V, seguí el camino al revés:"],
        steps: [
          "**¿Genera?** Medí el Blanco en V~. Si marca casi 0, medilo también en el alternador: si ahí tampoco hay, es la bobina. Si ahí sí, es el cable.",
          "**¿Sale enderezada?** Medí el Rojo/Blanco del regulador en V. Si entra alterna y no sale continua suficiente, es el regulador.",
          "**¿Llega?** Si en el regulador hay más tensión de la normal, cerca de 14,5 V, y en la batería no sube, está cortado el cable entre los dos.",
        ],
        note: "Una batería que se descarga cada dos días casi nunca es culpa de la batería. Es víctima.",
      },
      {
        title: "Luces que se queman",
        paragraphs: [
          "Si las lámparas se queman seguido y alumbran muchísimo al acelerar, sobra tensión. Medí el Amarillo en V~: con 17 o 18 V, el regulador no limita.",
          "Pero antes de cambiarlo, mirá su **masa**. El regulador necesita el cable Verde para tirar lo que sobra. Sin masa no puede limitar las luces **ni** cargar la batería. Si pasan las dos cosas a la vez, sospechá del Verde: en el regulador marca tensión en lugar de 0 V.",
        ],
      },
      {
        title: "El faro",
        paragraphs: ["Tiene dos filamentos, baja y alta, y una masa común. Si prende uno y el otro no, el alternador y la masa están bien: seguí el cable del que falla. Si no prende ninguno pero sí la luz de atrás, mirá lo que comparten la alta y la baja: su cable de masa. Un mal contacto ahí deja el faro apagado o muy débil."],
      },
    ],
    quiz: [
      ask("¿Con qué función medís el cable Blanco del alternador?", ["V~", "Sale corriente alterna."], ["V", "Marcaría casi 0 aunque esté sano."], ["Ω con el motor en marcha", "Con tensión no se mide resistencia."]),
      ask("A 5.000 vueltas, la batería marca 12,2 V. El Blanco, 25 V~. La salida del regulador, 12,2 V. ¿Qué es?", ["El regulador", "Entra alterna y no sale carga."], ["El alternador", "Está generando bien."], ["La batería", "No le está llegando carga."]),
      ask("El regulador entrega 14,5 V y la batería no sube. ¿Qué falta?", ["El cable que los une", "La tensión sale y no llega."], ["Más vueltas", "Ya entrega suficiente."], ["Otro regulador", "Está dando de más porque nadie recibe."]),
      ask("Se queman las lámparas y además se descarga la batería. ¿Qué revisás primero?", ["La masa del regulador", "Explica las dos cosas juntas."], ["Las lámparas", "Son consecuencia."], ["El fusible de 15 A", "No subiría la tensión de las luces."]),
      ask("¿Por qué no se mide en ralentí?", ["Porque el alternador da poco y puede parecer fallado", "El manual pide 5.000 vueltas."], ["Porque es peligroso", "No es el motivo."], ["Porque la batería se apaga", "No pasa."]),
    ],
    workshop: {
      story: "Una moto queda sin batería cada tres días. A 5.000 vueltas la batería marca 12,3 V.",
      steps: [
        step("El cable Blanco, en el regulador, marca 0,2 V~.", "¿Qué medís ahora?", ["El Blanco en el alternador", "Hay que saber si no genera o si no llega."], ["La salida del regulador", "Sin entrada no va a salir nada."], ["El faro", "Es la otra bobina."]),
        step("En el alternador, el mismo Blanco marca 26 V~.", "¿Qué reparás?", ["El cable Blanco", "Genera bien y se pierde en el camino."], ["El alternador", "Está dando 26 V."], ["El regulador", "No le llega nada para trabajar."]),
      ],
    },
  },

  "medir-encendido": {
    visualLabel: "Seguir la chispa",
    theory: [
      {
        title: "Gira y no arranca",
        paragraphs: [
          "Si el motor gira con ganas, la batería y el arranque están bien. Falta chispa, nafta o compresión. La chispa es lo más rápido de probar, y te dice para qué lado ir.",
        ],
        figure: "cdi",
      },
      {
        title: "La cadena, de atrás para adelante",
        paragraphs: ["Son cuatro eslabones, y cada uno necesita al anterior:"],
        steps: [
          "El **[[captador]]** avisa dónde está el [[cigüeñal]]. Cuando pasa un imán, da un pulso chiquito.",
          "El **[[CDI]]**, o módulo de encendido, tiene una carga guardada. Al recibir el pulso, la suelta de golpe. Necesita batería y masa.",
          "La **[[bobina]]** convierte ese golpe en miles de voltios.",
          "La **[[bujía]]** hace saltar la chispa.",
        ],
      },
      {
        title: "Primero: una bujía buena",
        paragraphs: [
          "Sacás el capuchón, le ponés una bujía que sabés que anda, la apoyás en el metal de la culata y das arranque.",
          "**Si salta la chispa,** el sistema está bien y la culpable es la bujía de la moto… o no es la chispa: entonces hay que medir [[compresión]]. **Si no salta,** el problema está antes de la bujía.",
        ],
        note: "Nunca sostengas la bujía con la mano ni pongas las puntas del tester en el cable de bujía. Son miles de voltios: lastiman y rompen el instrumento. Alejá cualquier resto de nafta.",
      },
      {
        title: "Por qué el tester común no sirve",
        paragraphs: [
          "Las señales del captador y de la bobina duran menos de una milésima de segundo. El tester en V las promedia y marca casi 0. Hace falta medir el **[[pico]]**: el valor máximo que alcanza. El simulador tiene esa función, y también el [[osciloscopio]].",
          "Se mide **dando arranque**, contra masa:",
        ],
        table: {
          head: ["Dónde", "Pico mínimo del manual", "Si no llega"],
          rows: [
            ["Cable Negro/Amarillo, del CDI a la bobina", "100 V", "El CDI no dispara: seguí hacia atrás"],
            ["Cable Azul/Amarillo, del captador al CDI", "0,7 V", "El captador no avisa, o avisa muy débil"],
          ],
        },
        figure: "pico",
      },
      {
        title: "Leer los resultados",
        paragraphs: ["Con esas dos medidas y las del CDI se resuelve casi todo:"],
        table: {
          head: ["Lo que medís", "Qué es"],
          rows: [
            ["Pico alto en la bobina, y sin chispa", "La bobina"],
            ["Pico alto en el CDI, y nada en la bobina", "El cable Negro/Amarillo entre los dos"],
            ["Sin pico en la bobina, y el captador bien", "El CDI, su alimentación o su masa: medí las tres cosas"],
            ["Captador en 0 V, en el CDI y en el propio captador", "El captador"],
            ["Captador entre 0 y 0,7 V", "Está débil. El CDI necesita 0,7 V para dispararse"],
          ],
        },
        note: "“Al módulo le llegan 12 V” no alcanza. Medí su cable Verde con el arranque apretado: si marca tensión en lugar de 0, le falta la masa. Y medí la alimentación también dando arranque: un contacto sulfatado muestra 12 V en reposo y se cae al trabajar.",
      },
    ],
    quiz: [
      ask("Con una bujía buena salta la chispa. La moto no arranca. ¿Qué sigue?", ["Cambiar la bujía de la moto y, si no, medir compresión", "El encendido está bien."], ["Cambiar el CDI", "Está disparando."], ["Medir el captador", "Si hay chispa, está avisando."]),
      ask("¿Por qué no se usa el tester en V para la señal del captador?", ["Porque dura muy poco y muestra un promedio", "Hay que medir el pico."], ["Porque es alta tensión", "El captador da pocos voltios."], ["Porque está en alterna", "No es el problema."]),
      ask("Pico en la bobina: 150 V, y no hay chispa. ¿Qué cambiás?", ["La bobina", "Recibe el golpe y no lo transforma."], ["El CDI", "Entrega más de los 100 V que pide el manual."], ["El captador", "Si el CDI dispara, está avisando."]),
      ask("El captador da 0,3 V de pico. ¿Alcanza?", ["No: el mínimo es 0,7 V", "El CDI no se dispara."], ["Sí, porque no es 0", "Está por debajo del mínimo."], ["Sí, es normal al arrancar", "El valor del manual es justamente al arrancar."]),
      ask("El Verde del CDI marca 10 V con el arranque apretado. ¿Qué le pasa?", ["Le falta la masa", "La corriente no puede volver."], ["Está perfecto", "Una masa sana marca 0 V."], ["Tiene batería de más", "No es alimentación: es la masa."]),
    ],
    workshop: {
      story: "Una moto gira bien y no arranca. Con una bujía buena tampoco salta la chispa.",
      steps: [
        step("El pico en la bobina es 0 V. El del captador, en el CDI, es 2,3 V.", "¿Qué medís?", ["La alimentación y la masa del CDI", "Recibe el aviso y no dispara: puede no tener energía."], ["La bobina", "No le llega nada para probarla."], ["El captador otra vez", "2,3 V supera el mínimo de 0,7."]),
        step("Dando arranque: alimentación, 10,2 V. Masa, 0 V.", "¿Qué es?", ["El CDI", "Tiene energía, masa y aviso, y no dispara."], ["El cable de alimentación", "Llegan 10,2 V trabajando."], ["El captador", "Su pico es bueno."]),
      ],
    },
  },

  "medir-motor": {
    visualLabel: "Diagnosticar un motor",
    theory: [
      {
        title: "Un cilindro tiene que cerrar",
        paragraphs: [
          "El motor aprieta la mezcla antes de quemarla. Si pierde por algún lado, no hay fuerza o no arranca. La pérdida puede estar arriba, en las **[[válvula|válvulas]]**; en la unión, en la **[[junta]]**; o abajo, en los **[[segmento|segmentos]]**, los aros que sellan el pistón.",
          "La buena noticia es que se puede saber cuál **sin abrir**.",
        ],
        figure: "fugas",
      },
      {
        title: "La compresión",
        paragraphs: [
          "Se saca la bujía, se pone un manómetro y se da arranque **con el acelerador a fondo**. Cerrado no entra aire, y da baja aunque esté sano. El manual pide **1.402 kPa**.",
          "Si da baja, echá una cucharada de aceite por el agujero de la bujía y repetí. El aceite sella los segmentos un momento, pero no llega a las válvulas:",
        ],
        table: {
          head: ["Resultado", "Qué sospechar"],
          rows: [
            ["Normal, cerca de 1.400", "El cilindro cierra bien"],
            ["Baja, y sube con aceite", "Segmentos, pistón o cilindro"],
            ["Baja, y casi no cambia con aceite", "Válvulas o distribución"],
            ["Más alta de lo normal", "Carbonilla: ocupa lugar en la cámara. Se oye un cascabeleo al acelerar"],
          ],
        },
      },
      {
        title: "La prueba de fugas",
        paragraphs: ["Con el pistón arriba y las válvulas cerradas, se mete aire comprimido por la bujía y se escucha por dónde sale:"],
        table: {
          head: ["Sale por", "Pierde"],
          rows: [
            ["El carburador", "La válvula de admisión"],
            ["El escape", "La válvula de escape"],
            ["El respiradero del cárter", "Los segmentos, el pistón o el cilindro"],
            ["La unión entre cilindro y culata", "La junta, o la culata torcida"],
          ],
        },
        note: "Si la compresión está bien, el pistón no era el problema. Humo azul con compresión normal, sobre todo a la mañana, es aceite que baja por las válvulas: retenes o guías.",
      },
      {
        title: "La holgura: medir antes de abrir",
        paragraphs: [
          "Entre el balancín y la válvula tiene que haber una luz muy chica, la **[[holgura]]**: **0,08 mm** en admisión y **0,12 mm** en escape, con el motor frío. Se mide con láminas: la correcta roza apenas.",
          "**Si la lámina no entra,** la válvula no llega a cerrar: baja la compresión y se quema. Muchas “válvulas malas” son solo un reglaje de diez minutos. **Si pasa floja,** hace tic-tic, pero anda.",
          "También se miran las **marcas de la distribución**. Si están corridas, las válvulas abren a destiempo: no arranca y explota por el carburador.",
        ],
        figure: "holgura",
      },
      {
        title: "Abrir solo lo necesario",
        paragraphs: [
          "Se desarma de arriba hacia abajo: tapa, árbol de levas, culata, válvulas, cilindro y pistón. Las pruebas de afuera te dicen hasta dónde hay que llegar.",
          "Una vez afuera, cada pieza se **mide y se compara con el límite del manual**. No se cambia por la cara que tiene. Y se usa el instrumento correcto: el calibre ve 0,05 mm, el micrómetro 0,01 mm por afuera, y el reloj de interiores 0,01 mm en los agujeros.",
        ],
        table: {
          head: ["Pieza", "Límite", "Si lo pasa"],
          rows: [
            ["Cilindro, medido **arriba**", "57,40 mm como máximo", "Rectificar"],
            ["Pistón", "57,20 mm como mínimo", "Cambiar"],
            ["Abertura del segmento", "0,40 mm como máximo", "Cambiar segmentos"],
            ["Guía de válvula", "5,04 mm como máximo", "Cambiar la guía"],
            ["Culata, alabeo", "0,05 mm como máximo", "Rectificar la cara"],
            ["Leva de admisión", "32,96 mm como mínimo", "Cambiar el árbol"],
          ],
        },
        figure: "desgaste",
        note: "El cilindro se gasta arriba, donde trabajan los segmentos. Medido solo abajo parece nuevo. Y si una junta se quema dos veces, medí la culata: está torcida.",
      },
    ],
    quiz: [
      ask("La compresión da 900 kPa, y con aceite 920. ¿Dónde está la pérdida?", ["Arriba, en las válvulas", "El aceite no las sella."], ["En los segmentos", "Con aceite habría subido bastante."], ["En ningún lado", "Lo normal es 1.402."]),
      ask("En la prueba de fugas sopla por el escape. Antes de abrir, ¿qué mirás?", ["La holgura de la válvula de escape", "Puede estar apretada y no cerrar: se arregla reglando."], ["El escape", "El aire solo pasa por ahí."], ["Los segmentos", "Soplaría por el respiradero."]),
      ask("Humo azul a la mañana y compresión normal. ¿Hace falta rectificar?", ["No: el aceite baja por las válvulas", "Retenes o guías. El cilindro está bien."], ["Sí, siempre que hay humo azul", "La compresión normal dice que cierra."], ["Sí, y cambiar el pistón", "No hay ninguna medida que lo pida."]),
      ask("¿Dónde se mide el desgaste del cilindro?", ["Arriba, donde trabajan los segmentos", "Abajo casi no se gasta."], ["Solo abajo", "Ahí engaña."], ["Por afuera", "Importa el interior."]),
      ask("La lámina de 0,12 no entra en la válvula de escape. ¿Qué pasa?", ["Está apretada: puede no cerrar", "Baja la compresión y se quema."], ["Está floja", "Floja, la lámina pasa sobrada."], ["Está perfecta", "La correcta roza apenas."]),
    ],
    workshop: {
      story: "Una moto perdió fuerza. La compresión da 850 kPa, y con aceite sube a 960.",
      steps: [
        step("En la prueba de fugas burbujea entre el cilindro y la culata.", "¿Hasta dónde desarmás?", ["Hasta sacar la culata", "La pérdida está en esa unión."], ["Hasta el pistón", "Las fugas ya te dijeron dónde es."], ["Nada: se regla", "La holgura no hace burbujear la junta."]),
        step("La junta está quemada. La cara de la culata tiene 0,02 mm de alabeo. El límite es 0,05.", "¿Qué hacés?", ["Cambio solo la junta", "La culata está dentro de medida."], ["Rectifico la culata", "Todavía no lo necesita."], ["Cambio la culata", "Está sana."]),
      ],
    },
  },

  "luz-de-falla": {
    visualLabel: "Contar los parpadeos",
    theory: [
      {
        title: "Una moto que habla con una luz",
        paragraphs: [
          "La moto a inyección tiene una [[central]] que vigila sus sensores. Si algo no le cierra, prende la **luz de falla** y la hace parpadear. Contando, sabés qué circuito mirar, sin ningún aparato.",
          "Al poner la llave tiene que encenderse unos segundos y apagarse. **Si no enciende nunca, la que falla es la luz o su alimentación**, y la moto puede tener códigos que no estás viendo.",
        ],
      },
      {
        title: "Cómo se cuenta",
        paragraphs: ["Un parpadeo **largo vale 10** y uno **corto vale 1**. Dos largos y un corto son 21. Si hay varios códigos, los muestra uno detrás de otro, con una pausa."],
        figure: "parpadeo",
        table: {
          head: ["Código", "Circuito"],
          rows: [
            ["1", "Presión de admisión"],
            ["7", "Temperatura del aceite"],
            ["8", "Posición del acelerador"],
            ["9", "Temperatura del aire"],
            ["12", "Inyector"],
            ["21", "Oxígeno"],
            ["29", "Válvula de ralentí"],
            ["54", "Inclinación"],
          ],
        },
        note: "Con el motor a más de 2.000 vueltas la luz queda fija. Para contar, dejala en ralentí o parada con la llave puesta.",
      },
      {
        title: "Muchos códigos, una causa",
        paragraphs: [
          "Tres sensores viven en la misma pieza y comparten dos cables: el que les lleva **5 V** y la **masa de sensores**. Si se corta uno de esos, o si el de 5 V toca la chapa, fallan todos juntos.",
          "Así que con tres o cuatro códigos a la vez no busques tres o cuatro piezas. Preguntate **qué comparten**, y medí primero los 5 V. Si están, medí la masa.",
        ],
        figure: "comparten",
      },
      {
        title: "La caja de pines",
        paragraphs: [
          "La central tiene 33 pines muy juntos. La **[[caja de pines]]** se conecta en el medio y te los da numerados y separados, para medir cómodo. Se coloca con la llave cortada.",
          "Con ella ves exactamente lo que ve la central. Si en el pin está bien, la central está recibiendo bien. Si en la pieza está bien y en el pin no, es el cable.",
        ],
        note: "Para separar un sensor muerto de su cable a masa, porque los dos marcan 0 V: desconectá los dos extremos y medí ese cable contra la chapa, sin llave. OL es un cable sano, y entonces es el sensor.",
      },
      {
        title: "Leer y borrar la memoria",
        paragraphs: [
          "La central recuerda los códigos aunque la falla se haya ido. En esta moto se leen y se borran con un **puente**: un cablecito que une dos pines del conector de diagnóstico.",
        ],
        steps: [
          "**Leer:** con el puente puesto y la llave en ON, la luz muestra lo guardado. Si queda fija, no hay nada.",
          "**Borrar:** con la llave en ON sacá el puente, y volvé a ponerlo enseguida, mientras la luz está encendida.",
          "Comprobá que no vuelva. Con un código guardado no se entrega.",
        ],
      },
    ],
    quiz: [
      ask("La luz hace un largo y dos cortos. ¿Qué código es?", ["12: inyector", "10 + 1 + 1."], ["3", "El largo vale 10."], ["21", "Serían dos largos y un corto."]),
      ask("Aparecen juntos los códigos 1, 8 y 9. ¿Qué pensás?", ["Que falla algo que comparten", "Están en la misma pieza y usan los mismos 5 V."], ["Que hay tres sensores rotos", "Es muy poco probable."], ["Que la central está rota", "Es lo último que se sospecha."]),
      ask("Al poner la llave, la luz no enciende nunca. ¿Está todo bien?", ["No: la luz tendría que encender unos segundos", "Puede haber códigos que no ves."], ["Sí, porque no hay fallas", "Sin fallas también enciende al principio."], ["Sí, si la moto anda", "Anda, pero la luz no te puede avisar."]),
      ask("¿Para qué sirve la caja de pines?", ["Para medir en la central por número", "Ves lo mismo que ve ella."], ["Para reparar la central", "No la modifica."], ["Para borrar códigos", "Eso se hace con el puente."]),
      ask("Reparaste, y la luz no parpadea. ¿Entregás?", ["No: primero leo la memoria y la borro", "Puede quedar el código guardado."], ["Sí", "El código guardado confunde al próximo."], ["Sí, si el cliente tiene apuro", "Son dos minutos."]),
    ],
    workshop: {
      story: "Una moto a inyección parpadea nueve cortos. Es la temperatura del aire.",
      steps: [
        step("En el pin de la central, la señal marca 5 V. Lo normal son unos 2,9 V.", "¿Qué puede ser?", ["El cable cortado o el sensor abierto", "La señal quedó sin nada que la baje."], ["El cable a masa", "Marcaría 0 V."], ["El aire muy caliente", "Bajaría la tensión, no la subiría tanto."]),
        step("En el conector del sensor, ese mismo cable también marca 5 V.", "¿Qué queda?", ["El sensor o su masa", "El cable llega bien hasta ahí."], ["El cable de señal", "Está sano: la tensión es la misma en las dos puntas."], ["La central", "Está entregando sus 5 V."]),
      ],
    },
  },

  "sensores-moto": {
    visualLabel: "Mover cada sensor",
    theory: [
      {
        title: "Qué le cuenta cada uno a la central",
        paragraphs: ["La central calcula la nafta y la chispa con lo que le dicen los [[sensor|sensores]]. Si conocés el valor sano, con una sola medida sabés si seguir por ahí."],
        table: {
          head: ["Sensor", "Para qué", "Sano, con llave"],
          rows: [
            ["Acelerador", "Cuánto giraste el puño", "0,3 a 0,7 V cerrado; 4,1 a 4,8 V a fondo"],
            ["Presión de admisión", "Cuánto aire entra", "Unos 2,9 V con el motor parado"],
            ["Temperatura del aire", "Ajustar la nafta", "Unos 2,9 V a 20 °C"],
            ["Temperatura del aceite", "Saber si está frío", "Unos 2,9 V frío; baja al calentarse"],
            ["Inclinación", "Cortar si se cae", "3,6 a 4,4 V derecha; 0,7 a 1,3 V acostada"],
            ["Oxígeno", "Ver cómo quemó", "0 a 1 V, solo con el motor caliente"],
          ],
        },
        figure: "ntc",
      },
      {
        title: "La central disimula",
        paragraphs: [
          "Cuando una señal es imposible, la central la ignora y usa un **[[valor de reemplazo]]**. La moto sigue andando, casi normal. Es útil para volver a casa, pero esconde la falla.",
          "Por eso las quejas son raras: “le cuesta arrancar a la mañana y después anda bien”. Sin el dato de temperatura, la central no sabe que está fría y no agrega nafta.",
        ],
        note: "No esperes que un sensor roto deje la moto a pie. Casi ninguno la para.",
      },
      {
        title: "El que sí la para: el sensor de cigüeñal",
        paragraphs: [
          "El **sensor de [[cigüeñal]]** avisa cuándo dar chispa e inyectar. No tiene reemplazo: sin él, el motor gira y no arranca. Y como con el motor parado no hay nada que vigilar, **no deja código**.",
          "Da un pulso, como el [[captador]] de una moto común. Se mide el **[[pico]]** dando arranque: 0,7 V como mínimo. Tiene dos cables, así que se mide **entre los dos**, no contra la chapa. Si mide bien en el sensor y no en la central, es un cable.",
        ],
      },
      {
        title: "El de oxígeno, caliente y a fondo",
        paragraphs: ["Genera su propia tensión, y solo cuando está muy caliente. En esta moto la central lo juzga andando rápido. Por eso su código aparece en la ruta y no en la ciudad. Para medirlo, motor caliente y acelerado: tiene que dar unos 0,7 V. En frío, 0 V no significa nada."],
      },
      {
        title: "El sensor que miente",
        paragraphs: [
          "Un sensor puede dar un valor **posible, pero falso**. La central lo cree, y no hay código ni luz.",
          "Si el de temperatura dice 35 °C con el motor hirviendo, la moto gasta de más y larga humo negro. Si el del acelerador dice “un poco abierto” con el puño suelto, queda acelerada en los semáforos.",
          "Se encuentra **comparando**: el valor medido contra el que tendría que haber. Acelerador cerrado y más de 0,7 V: ahí está.",
        ],
        figure: "miente",
      },
    ],
    quiz: [
      ask("Con el puño suelto, el sensor del acelerador marca 1,3 V. No hay código. ¿Está bien?", ["No: cerrado debe dar 0,3 a 0,7 V", "La central cree que estás acelerando."], ["Sí, porque no hay código", "Es un valor posible, por eso no lo hay."], ["Sí, es un promedio", "El sensor da un valor fijo."]),
      ask("¿Qué falla de sensor deja la moto sin arrancar?", ["La del sensor de cigüeñal", "Sin él, la central no sabe cuándo dar chispa."], ["La de temperatura del aire", "La central usa un reemplazo."], ["La de oxígeno", "Solo afina la mezcla."]),
      ask("El sensor de oxígeno marca 0 V con el motor frío. ¿Está roto?", ["No se sabe: hay que calentarlo y acelerar", "Frío no genera nada."], ["Sí", "Todavía no se lo puede juzgar."], ["Sí, porque debería dar 5 V", "Da entre 0 y 1 V."]),
      ask("“A la mañana le cuesta arrancar.” ¿Qué sensor explica eso?", ["El de temperatura del aceite", "Sin él, la central no enriquece en frío."], ["El de inclinación", "Cortaría siempre o nunca."], ["El de oxígeno", "En frío ni se usa."]),
      ask("¿Cómo se mide el sensor de cigüeñal?", ["El pico, entre sus dos cables, dando arranque", "Es un pulso y no usa la chapa."], ["En V contra masa, parado", "Sin girar no da nada."], ["En Ω con la llave puesta", "La resistencia va sin llave."]),
    ],
    workshop: {
      story: "Una moto a inyección se apaga sola y no vuelve a arrancar, aunque está parada y derecha.",
      steps: [
        step("Con la moto derecha, el sensor de inclinación marca 1,0 V.", "¿Qué cree la central?", ["Que está acostada", "Por eso corta el motor."], ["Que está derecha", "Derecha marca de 3,6 a 4,4 V."], ["Que el sensor está cortado", "1,0 V es un valor posible."]),
        step("La alimentación del sensor es 5,0 V y su masa, 0 V. El sensor está bien atornillado y derecho.", "¿Qué cambiás?", ["El sensor de inclinación", "Tiene todo y da un valor falso."], ["La central", "Reacciona bien a un dato malo."], ["El cable de 5 V", "Llega perfecto."]),
      ],
    },
  },

  "nafta-ralenti": {
    visualLabel: "Medir la nafta",
    theory: [
      {
        title: "Sin luz no quiere decir sin falla",
        paragraphs: [
          "La central vigila cables, no líquidos. Si la bomba está débil, una manguera doblada o el [[inyector]] tapado, **no se entera**: la luz queda apagada y la moto no tiene fuerza.",
          "Para eso hay dos pruebas propias: la **presión** y el **caudal**.",
        ],
        figure: "linea-nafta",
      },
      {
        title: "La bomba: escuchala primero",
        paragraphs: [
          "Al poner la llave, la bomba funciona **2 segundos** y se oye un zumbido. Es para dejar presión lista. Si no zumba, es eléctrico.",
          "Le llegan dos cables: uno con unos 12 V, y otro que la central pone a masa para hacerla andar. Con la bomba en espera, **en los dos hay casi 12 V**. Si en el primero hay y en el segundo 0 V, la bomba está abierta por dentro. Con el inyector pasa exactamente lo mismo.",
        ],
      },
      {
        title: "Presión y caudal: el cruce",
        paragraphs: [
          "La **presión** se mide con un manómetro después de la manguera: **294 kPa**. El **[[caudal]]** es cuánta nafta entrega la bomba en 10 segundos: **120 cm³ como mínimo**, medido a la salida de la bomba.",
          "Como se miden en lugares distintos, juntas dicen dónde está el problema:",
        ],
        table: {
          head: ["Presión", "Caudal", "Qué es"],
          rows: [
            ["Baja", "Bajo", "La bomba"],
            ["Baja", "Bueno", "La manguera: la bomba da bien y no llega"],
            ["Normal", "Bueno", "Si le falta fuerza, el inyector tapado"],
            ["Alta", "Bueno", "El regulador de presión, que viene con la bomba. Gasta mucho y larga humo negro"],
          ],
        },
        note: "Trabajá con la llave cortada y descargá la presión antes de abrir. Nada de cigarrillos ni chispas cerca.",
      },
      {
        title: "La válvula de ralentí",
        paragraphs: [
          "Con el puño suelto entra muy poco aire. La **válvula de [[ralentí]]** deja pasar el justo para que no se apague. Si falla, se apaga en los semáforos y aparece el código **29**.",
          "Tiene **dos bobinas**, y por lo tanto cuatro cables: Azul/Blanco y Azul/Negro, Marrón/Blanco y Marrón/Negro. Desconectada, cada bobina mide de 110 a 150 Ω.",
          "Con la llave puesta, en los cuatro cables hay **menos de 1 V**. Si una bobina o alguno de sus cables está cortado, el lado “/Blanco” de esa pareja sube a **5 V**. Eso te dice cuál de las dos mirar. Después, sin llave, medí la bobina y sus dos cables.",
        ],
        figure: "ralenti",
        note: "Si ya cambiaron la válvula y sigue igual, eran los cables.",
      },
    ],
    quiz: [
      ask("Presión: 190 kPa. Caudal: 150 cm³. ¿Qué es?", ["La manguera", "La bomba entrega bien y se pierde en el camino."], ["La bomba", "Su caudal supera los 120 cm³."], ["El inyector", "No cambia la presión antes de él."]),
      ask("Ponés la llave y no se oye la bomba. ¿Qué medís?", ["La tensión en sus dos cables", "Es eléctrico: puede ser ella o su alimentación."], ["La presión", "Sin bomba va a dar 0."], ["El caudal", "Tampoco habrá."]),
      ask("Le falta fuerza, no hay código, y la presión y el caudal son buenos. ¿Qué queda?", ["El inyector tapado", "La nafta llega hasta él y no sale bien."], ["La central", "No tiene indicios en contra."], ["La bomba", "Aprobó las dos pruebas."]),
      ask("Un inyector sano, con la llave puesta y el motor parado. ¿Qué marca en sus dos cables?", ["Cerca de 12 V en los dos", "La central todavía no lo puso a masa."], ["12 V en uno y 0 V en el otro", "Eso indica que está cortado por dentro."], ["0 V en los dos", "No le llegaría alimentación."]),
      ask("En la válvula de ralentí, el Marrón/Blanco marca 5 V. ¿Qué parte mirás?", ["La bobina marrón y sus dos cables", "Esa pareja está abierta."], ["La bobina azul", "Está con menos de 1 V: sana."], ["La bomba", "Es otro circuito."]),
    ],
    workshop: {
      story: "Una moto a inyección se queda en las subidas. La luz de falla está apagada.",
      steps: [
        step("La presión marca 185 kPa. El manual pide 294.", "¿Qué hacés ahora?", ["Medir el caudal a la salida de la bomba", "Separa la bomba de la manguera."], ["Cambiar la bomba", "Puede ser la manguera."], ["Cambiar el inyector", "No baja la presión."]),
        step("En 10 segundos junta 75 cm³. El mínimo es 120.", "¿Qué cambiás?", ["La bomba, con su filtro", "No entrega lo mínimo."], ["La manguera", "El caudal se midió antes de ella."], ["La luz de falla", "La central no puede ver esto."]),
      ],
    },
  },

  "escaner-moto": {
    visualLabel: "Encontrar al que miente",
    theory: [
      {
        title: "Lo mismo que la luz, y mucho más",
        paragraphs: [
          "La luz de falla te da el número. El [[escáner]] te da el número, lo que la central está leyendo en este momento, y la posibilidad de accionar piezas. En esta moto habla por la [[línea K]], un solo cable.",
          "Muestra **lo que la central cree**. Si le falta un dato, muestra el [[valor de reemplazo]], que parece normal y no lo es. Con un código presente, no te fíes del dato de ese sensor.",
        ],
      },
      {
        title: "Tres formas de usarlo",
        paragraphs: [],
        table: {
          head: ["Función", "Qué responde"],
          rows: [
            ["Códigos", "Qué circuito vio mal la central, ahora o antes"],
            ["Datos en vivo", "Si lo que cree coincide con la realidad"],
            ["Pruebas activas", "Si una pieza responde: hace sonar la bomba o el inyector"],
          ],
        },
        note: "Una prueba activa divide el problema en dos. Si la bomba suena cuando la mandás con el escáner, sus cables y ella funcionan: el problema está en la orden.",
      },
      {
        title: "Comparar con lo que sabés",
        paragraphs: ["Es la mejor razón para usarlo. Elegí un momento en que ya sepas la respuesta, y mirá qué dice la central:"],
        steps: [
          "**Motor frío, de la noche:** aceite y aire tienen que marcar casi lo mismo.",
          "**Motor caliente:** el aceite, cerca de 80 °C.",
          "**Puño suelto:** acelerador en 0 %.",
          "**Motor parado:** presión de admisión, cerca de 100 kPa, la del ambiente.",
        ],
        figure: "miente",
      },
      {
        title: "Humo negro: dos causas que el escáner separa",
        paragraphs: [
          "El humo negro es nafta de más. Si la temperatura del aceite marca 35 °C con el motor caliente, el sensor engaña a la central. Si marca 80 °C, está bien, y sobra **presión de nafta**: hay que medirla con el manómetro.",
        ],
      },
      {
        title: "Cuando el escáner no anda",
        paragraphs: ["El escáner toma energía y datos de la moto. Que no funcione también es un síntoma:"],
        table: {
          head: ["Qué hace", "Qué falta"],
          rows: [
            ["No prende", "La energía del conector: el cable Negro/Azul, o la masa Verde/Negro"],
            ["Prende y no se comunica", "La línea K, el cable Amarillo, o la central sin alimentación"],
          ],
        },
        figure: "escaner-no",
        note: "Si no se comunica pero la moto arranca, la central está viva. Entonces es la línea K.",
      },
    ],
    quiz: [
      ask("El escáner prende y no se comunica. La moto anda bien. ¿Qué sospechás?", ["El cable de la línea K", "La central está viva y el escáner tiene energía."], ["La central", "Si la moto anda, funciona."], ["La alimentación del escáner", "Prende: la tiene."]),
      ask("Hay un código de temperatura presente y el dato marca un valor normal. ¿Le creés?", ["No: es un valor de reemplazo", "La central lo inventó para seguir andando."], ["Sí, lo dice la central", "Con el código presente, no."], ["Sí, si la moto anda", "Anda gracias al reemplazo."]),
      ask("Mandás la bomba con el escáner y suena. ¿Qué descartás?", ["La bomba y sus cables", "Respondió a la orden."], ["La central", "Todavía no sabés por qué no la manda sola."], ["La presión", "Que suene no asegura que dé presión."]),
      ask("Humo negro, motor caliente y el aceite marca 81 °C. ¿Qué medís?", ["La presión de nafta", "El sensor dice la verdad: hay que buscar en otro lado."], ["El sensor de temperatura", "Coincide con la realidad."], ["La batería", "No produce humo negro."]),
      ask("¿Cuándo conviene comparar aceite y aire?", ["Con la moto fría, de la noche", "Tienen que marcar casi lo mismo."], ["A fondo en la ruta", "Ahí son muy distintos y no se compara nada."], ["Nunca", "Es una prueba excelente."]),
    ],
    workshop: {
      story: "Una moto quedó acelerada en ralentí. No tiene códigos.",
      steps: [
        step("En los datos en vivo, con el puño suelto, el acelerador marca 22 %.", "¿Qué te dice?", ["Que la central cree que estás acelerando", "Por eso la deja acelerada."], ["Que el puño está abierto", "Está suelto: el dato no coincide con la realidad."], ["Que está todo bien", "Suelto debe marcar 0 %."]),
        step("El cable del acelerador tiene juego y la mariposa cierra bien. La señal mide 1,4 V.", "¿Qué cambiás?", ["El sensor del acelerador", "Cerrado debe dar de 0,3 a 0,7 V."], ["El cable del acelerador", "Está bien regulado."], ["La válvula de ralentí", "No cambia la señal del acelerador."]),
      ],
    },
  },
};
