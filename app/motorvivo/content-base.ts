import type { RichLesson } from "./theory.ts";

/* Base común: lo que hace falta antes de cualquier caso, de moto o de auto. */
export const baseLessons: Record<string, RichLesson> = {
  "buscar-fallas": {
    visualLabel: "Buscar una falla",
    theory: [
      {
        title: "Cambiar piezas no es diagnosticar",
        paragraphs: [
          "Un vehículo no anda bien y hay diez piezas que podrían ser. Si cambiás la primera que se te ocurre, casi siempre gastás de más. **Diagnosticar es descartar**: hacer pruebas que achiquen la lista hasta que quede una sola posibilidad.",
          "La mejor prueba no es la que confirma tu corazonada, sino la que más posibilidades elimina de una vez.",
        ],
      },
      {
        title: "El camino",
        paragraphs: ["En todos los casos del simulador sirve el mismo orden:"],
        steps: [
          "**Escuchá la queja y comprobala.** Poné la llave, mirá qué anda y qué no.",
          "**Buscá qué tienen en común las cosas que fallan.** Si dos se apagaron juntas, quizá comparten algo.",
          "**Hacé primero lo fácil y barato:** mirar, leer códigos, revisar un fusible.",
          "**Medí** para dividir el problema: ¿llega electricidad hasta acá, sí o no?",
          "**Reparás una sola cosa** y volvés a probar.",
        ],
      },
      {
        title: "Lo que anda también es una pista",
        paragraphs: [
          "Si la bocina suena, la batería tiene carga. Si con una llave de luces prende y con otra no, la lámpara está sana. Cada cosa que funciona te deja tachar todo lo que necesita para funcionar.",
          "Cuidado con las pistas que trae el cliente: “ya me cambiaron el sensor” no prueba que el sensor nuevo esté bien conectado, ni que ese fuera el problema.",
        ],
      },
      {
        title: "Cómo se usa el simulador",
        paragraphs: [
          "Leés la orden de trabajo, probás, medís y reparás. Cada prueba suma minutos y cada pieza suma dinero, como en un taller. Al entregar, el informe te muestra qué descartó cada prueba.",
          "Si te trabás, pedí una **pista**: la primera orienta, la segunda dice qué medir y la tercera explica el resultado. No pierdas tiempo adivinando.",
        ],
        note: "No hay apuro y no se rompe nada. Equivocarte acá es gratis.",
      },
    ],
    quiz: [
      { prompt: "¿Cuál es la mejor primera prueba?", options: [
        { text: "La que descarta más posibilidades con poco trabajo", correct: true, feedback: "Cada prueba tiene que achicar la lista." },
        { text: "Cambiar la pieza más cara", feedback: "Si no era, gastaste y seguís igual." },
        { text: "La que confirma lo que dijo el cliente", feedback: "El cliente cuenta lo que nota, no la causa." } ] },
      { prompt: "Se apagaron a la vez el velocímetro y la luz de giro. ¿Qué pensás primero?", options: [
        { text: "Que comparten algo, como un fusible", correct: true, feedback: "Es raro que se rompan dos cosas en el mismo momento." },
        { text: "Que se rompieron las dos piezas", feedback: "Puede pasar, pero es lo menos probable." },
        { text: "Que no tienen relación", feedback: "Fallar juntas ya es una relación." } ] },
      { prompt: "Una lámpara prende con el freno de mano pero no con el de pie. ¿Qué podés tachar?", options: [
        { text: "La lámpara", correct: true, feedback: "Si prende, funciona. El problema está en la otra rama." },
        { text: "El interruptor de pie", feedback: "Es justo lo que hay que revisar." },
        { text: "Nada", feedback: "Que prenda alguna vez ya dice mucho." } ] },
      { prompt: "Cambiaste dos piezas juntas y anduvo. ¿Qué problema hay?", options: [
        { text: "No sabés cuál era", correct: true, feedback: "Una estaba sana y el cliente la pagó igual." },
        { text: "Ninguno", feedback: "Se arregló, pero cobraste de más y no aprendiste la causa." },
        { text: "Que la falla vuelve seguro", feedback: "No necesariamente." } ] },
    ],
    workshop: {
      story: "Una linterna a pilas no prende. En casa tenés otra linterna igual que anda.",
      steps: [
        { prompt: "¿Qué prueba descarta más con menos trabajo?", options: [
          { text: "Pasarle las pilas de la linterna que anda", correct: true, feedback: "En diez segundos sabés si eran las pilas." },
          { text: "Comprar una lámpara nueva", feedback: "Gastás antes de saber." },
          { text: "Desarmarla entera", feedback: "Es lo más largo." } ] },
        { data: "Con las pilas buenas sigue sin prender. Pusiste su lámpara en la otra linterna y prendió.", prompt: "¿Qué queda?", options: [
          { text: "El interruptor o los contactos", correct: true, feedback: "Las pilas y la lámpara ya están descartadas." },
          { text: "La lámpara", feedback: "Prendió en la otra linterna." },
          { text: "Las pilas", feedback: "Con las buenas tampoco anda." } ] },
      ],
    },
  },

  "electricidad-basica": {
    visualLabel: "Mover la tensión y la resistencia",
    theory: [
      {
        title: "Un camino de ida y vuelta",
        paragraphs: [
          "Para que una lámpara prenda, la electricidad tiene que salir de la batería, pasar por la lámpara **y volver**. Si el camino se corta en cualquier lugar, no circula nada.",
          "En un vehículo la vuelta no suele ser un cable: es la chapa, que está unida al negativo de la batería. A eso se le dice [[masa]]. Por eso muchas piezas tienen un cable de llegada y otro, casi siempre negro, atornillado a la chapa.",
        ],
      },
      {
        title: "Tensión, corriente y resistencia",
        paragraphs: [
          "Pensá en un tanque de agua en altura con una manguera.",
          "La **[[tensión]]** es la presión: cuánto empuja. Se mide en voltios (V). Una batería tiene unos 12,6 V en reposo.",
          "La **[[corriente]]** es el agua que pasa. Se mide en amperios (A).",
          "La **[[resistencia]]** es lo angosto de la manguera: cuánto frena. Se mide en ohmios (Ω).",
        ],
        figure: "agua",
        note: "La comparación tiene un límite: si cortás una manguera, el agua se derrama. Si cortás un cable, la electricidad no se derrama: deja de circular en todo el camino.",
      },
      {
        title: "Lo único que hay que recordar",
        paragraphs: [
          "**Más resistencia, menos corriente.** Un cable sano casi no tiene resistencia. Una pieza sana tiene la que dice el manual. Y un cable cortado tiene tanta que no pasa nada.",
          "**La tensión se mide entre dos puntos.** Decir “acá hay 12 V” es una forma corta de decir “12 V entre este punto y la masa”.",
          "**Puede haber tensión sin corriente.** Un enchufe sin nada conectado tiene tensión, aunque no circule nada.",
        ],
      },
      {
        title: "Los números que vas a ver",
        paragraphs: [],
        table: {
          head: ["Valor", "Qué suele ser"],
          rows: [
            ["12,4 a 12,6 V", "Batería sana, motor apagado"],
            ["Unos 14 V", "Motor en marcha: el alternador carga"],
            ["5 V", "Lo que la central les da a muchos sensores"],
            ["0 V", "Masa, o un cable al que no le llega nada"],
            ["Casi 0 Ω", "Dos puntos unidos por un cable sano"],
            ["kΩ", "Miles de ohmios: 5 kΩ son 5.000 Ω"],
          ],
        },
      },
    ],
    quiz: [
      { prompt: "¿Qué hace falta para que circule corriente?", options: [
        { text: "Un camino completo, de ida y de vuelta", correct: true, feedback: "Si se corta en cualquier punto, se detiene todo." },
        { text: "Solo un cable desde el positivo", feedback: "Falta la vuelta." },
        { text: "Que haya un fusible", feedback: "El fusible protege; no hace circular nada." } ] },
      { prompt: "¿Qué es la masa?", options: [
        { text: "La chapa, usada como cable de vuelta", correct: true, feedback: "Está unida al negativo de la batería." },
        { text: "El peso del vehículo", feedback: "En electricidad quiere decir otra cosa." },
        { text: "El cable positivo", feedback: "Es la vuelta, del lado negativo." } ] },
      { prompt: "Si aumenta la resistencia de un circuito, la corriente…", options: [
        { text: "Baja", correct: true, feedback: "Es una manguera más angosta." },
        { text: "Sube", feedback: "Es al revés." },
        { text: "No cambia", feedback: "Con la misma tensión, siempre cambia." } ] },
      { prompt: "¿Cuánta resistencia tiene un cable sano?", options: [
        { text: "Casi cero", correct: true, feedback: "Tiene que dejar pasar todo." },
        { text: "12 Ω", feedback: "12 son los voltios de la batería." },
        { text: "Infinita", feedback: "Eso es un cable cortado." } ] },
      { prompt: "¿Cuántos ohmios son 2,6 kΩ?", options: [
        { text: "2.600", correct: true, feedback: "La k quiere decir mil." },
        { text: "26", feedback: "Hay que multiplicar por mil." },
        { text: "2,6", feedback: "Falta la k." } ] },
    ],
    workshop: {
      story: "Una luz trasera prende muy débil. La batería está bien y las demás luces iluminan normal.",
      steps: [
        { prompt: "¿Qué puede estar pasando?", options: [
          { text: "Hay resistencia de más en su camino", correct: true, feedback: "Pasa algo de corriente, pero poca." },
          { text: "El camino está cortado del todo", feedback: "Entonces no prendería nada." },
          { text: "La batería tiene poca tensión", feedback: "Las otras luces andarían mal también." } ] },
        { prompt: "¿Dónde puede estar esa resistencia?", options: [
          { text: "En cualquier punto de la ida o de la vuelta por la masa", correct: true, feedback: "Un tornillo de masa oxidado es muy común." },
          { text: "Solo en el cable positivo", feedback: "La vuelta también es parte del camino." },
          { text: "Solo dentro de la batería", feedback: "Afectaría a todo." } ] },
      ],
    },
  },

  tester: {
    visualLabel: "Usar el tester",
    theory: [
      {
        title: "Dos puntas y un número",
        paragraphs: [
          "El [[tester]] compara dos puntos. Apoyás la punta roja en uno, la negra en el otro, y la pantalla te dice qué pasa entre ellos. Con dos funciones alcanza para casi todo: **V**, para tensión, y **Ω**, para resistencia.",
        ],
      },
      {
        title: "Medir tensión (V): ¿llega electricidad?",
        paragraphs: [
          "Se mide **con la llave puesta** y todo conectado. La punta negra va a la [[masa]] y se queda ahí. La roja recorre los puntos que te interesan.",
          "Si marca cerca de 12 V, hasta ese punto llega. Si marca 0 V, se perdió en algún lugar antes. Midiendo en dos puntos sabés entre cuáles está el problema.",
        ],
        figure: "medir-tension",
        steps: ["Llave en ON.", "Tester en V.", "Negra a la chapa.", "Roja al punto que querés comprobar."],
      },
      {
        title: "Medir resistencia (Ω): ¿están unidos?",
        paragraphs: [
          "Se mide **con la llave cortada**. El tester pone su propia pila, así que cualquier otra tensión arruina la medida. Si el simulador dice “Hay tensión”, es eso.",
          "Para revisar un cable, una punta va en cada extremo. Casi 0 Ω quiere decir que hay [[continuidad]]: está sano. **[[OL]]** quiere decir que no hay camino.",
          "Para medir una pieza, primero se la desconecta. Si no, el tester también mide lo que está enchufado al mismo cable.",
        ],
        figure: "medir-resistencia",
        steps: ["Llave en OFF.", "Tester en Ω.", "Desconectar la pieza, si vas a medirla a ella.", "Una punta en cada extremo."],
      },
      {
        title: "Qué significa cada resultado",
        paragraphs: [],
        table: {
          head: ["Función", "Marca", "Quiere decir"],
          rows: [
            ["V", "Cerca de 12 V", "Llega la tensión de la batería"],
            ["V", "0 V", "No llega nada, o es un punto de masa sano"],
            ["V", "Un valor intermedio", "Puede ser un sensor trabajando o un mal contacto"],
            ["Ω", "0 a 1 Ω", "Los dos puntos están unidos"],
            ["Ω", "OL", "No hay unión: cable cortado o pieza abierta"],
            ["Ω", "Cientos o miles", "Estás midiendo a través de alguna pieza"],
          ],
        },
        note: "Lo de la última fila importa mucho: si un cable tenía que dar casi 0 Ω y da 200 Ω o 15 kΩ, está cortado. El tester encontró otro camino, más largo, por dentro de los módulos.",
      },
      {
        title: "Mover una sola punta",
        paragraphs: ["En el simulador elegís qué punta movés, **Roja** o **Negra**, y la otra se queda donde está. Para recorrer un circuito, dejá la negra en “Masa” y mové la roja."],
      },
    ],
    quiz: [
      { prompt: "Querés saber si a una lámpara le llega electricidad. ¿Cómo medís?", options: [
        { text: "En V, con la llave puesta y la negra en masa", correct: true, feedback: "Tensión siempre se mide con el circuito andando." },
        { text: "En Ω, con la llave puesta", feedback: "Con tensión, la medida de Ω no sirve." },
        { text: "En V, con la llave cortada", feedback: "Sin llave no llega nada: siempre daría 0." } ] },
      { prompt: "Medís un cable de punta a punta, sin llave, y marca OL. ¿Qué pasa?", options: [
        { text: "Está cortado", correct: true, feedback: "No hay camino entre las dos puntas." },
        { text: "Está perfecto", feedback: "Sano marcaría casi 0 Ω." },
        { text: "Falta poner la llave", feedback: "Para medir Ω va cortada." } ] },
      { prompt: "Un cable de punta a punta marca 220 Ω en lugar de 0. ¿Qué pensás?", options: [
        { text: "Está cortado, y el tester mide por otro camino", correct: true, feedback: "Un cable no tiene 220 Ω." },
        { text: "Es un cable largo", feedback: "Ni muy largo llega a eso." },
        { text: "Está bien, porque no dice OL", feedback: "Tenía que dar casi 0." } ] },
      { prompt: "¿Por qué se desconecta una pieza para medir su resistencia?", options: [
        { text: "Para no medir también lo que está en el mismo cable", correct: true, feedback: "Los caminos en paralelo cambian el resultado." },
        { text: "Para que no se queme", feedback: "El tester usa muy poca corriente." },
        { text: "No hace falta nunca", feedback: "Conectada puede dar cualquier cosa." } ] },
      { prompt: "La pantalla dice “Hay tensión” al medir Ω. ¿Qué hacés?", options: [
        { text: "Cortar la llave", correct: true, feedback: "La resistencia se mide sin tensión." },
        { text: "Cambiar las puntas de lugar", feedback: "La tensión sigue estando." },
        { text: "Cambiar la pieza", feedback: "Todavía no mediste nada." } ] },
    ],
    workshop: {
      story: "Una bocina no suena. La llave está puesta y la batería marca 12,5 V.",
      steps: [
        { data: "En el cable que llega a la bocina, contra masa, el tester marca 12,4 V.", prompt: "¿Qué sabés?", options: [
          { text: "La electricidad llega: falta revisar la bocina y su masa", correct: true, feedback: "Descartaste todo lo que está antes." },
          { text: "El fusible está quemado", feedback: "Entonces no llegarían 12,4 V." },
          { text: "El cable de llegada está cortado", feedback: "Si llega la tensión, está sano." } ] },
        { data: "Sin llave, entre el cable de masa de la bocina y la chapa, el tester marca OL.", prompt: "¿Qué reparás?", options: [
          { text: "El cable de masa", correct: true, feedback: "La corriente no tenía por dónde volver." },
          { text: "La bocina", feedback: "No está probada, y ya encontraste un corte." },
          { text: "La batería", feedback: "Marca 12,5 V." } ] },
      ],
    },
  },

  "leer-circuitos": {
    visualLabel: "Recorrer un circuito",
    theory: [
      {
        title: "Un mapa, no una foto",
        paragraphs: [
          "Un diagrama eléctrico dice **qué se une con qué**, no dónde está cada cosa. Un cable que en el dibujo mide dos centímetros puede cruzar todo el auto.",
          "Se lee siguiendo un camino: empezá en la batería, pasá por lo que protege y lo que corta, llegá a la pieza y volvé por la [[masa]].",
        ],
      },
      {
        title: "Conectores, pines y colores",
        paragraphs: [
          "Las piezas se unen a los cables con un [[conector]]. Cada contacto es un [[pin]] y tiene un número. “Pin 14 de la central” es una dirección exacta.",
          "Los cables se reconocen por el color. **Negro/Amarillo** es un cable negro con una línea amarilla. El color no cambia en todo su recorrido, y así lo encontrás en la otra punta.",
          "Al desenchufar un conector quedan dos lados para medir: el **lado del cableado** y el **lado de la pieza**. Medir en uno u otro contesta preguntas distintas: si llega electricidad, o si la pieza está sana.",
        ],
        figure: "conector",
      },
      {
        title: "Lo que protege: el fusible",
        paragraphs: [
          "Un [[fusible]] se quema a propósito cuando pasa demasiada corriente. El manual los nombra por número y por amperios: “Nº 11, 7,5 A”.",
          "Un mismo fusible suele alimentar varias piezas. Si fallan juntas dos que no se parecen en nada, mirá si comparten uno.",
          "Si lo cambiás y se quema otra vez, no pongas uno más grande: hay un cable tocando la chapa.",
        ],
      },
      {
        title: "Lo que obedece: el relé",
        paragraphs: [
          "Un [[relé]] es una llave que se mueve con electricidad. Tiene dos circuitos: uno chico, que lo acciona, y uno grande, que se cierra cuando recibe la orden.",
          "Sirve para que un botón chico, o una computadora, maneje algo que consume mucho. Cuando trabaja suele oírse un clic. El clic dice que la orden llegó, pero no que la corriente grande esté pasando.",
        ],
        figure: "rele",
      },
    ],
    quiz: [
      { prompt: "¿Qué muestra un diagrama eléctrico?", options: [
        { text: "Qué está unido con qué", correct: true, feedback: "No dice distancias ni lugares." },
        { text: "La posición exacta de cada pieza", feedback: "Para eso hay otros esquemas." },
        { text: "El tamaño real de los cables", feedback: "Las líneas no están a escala." } ] },
      { prompt: "Un cable “Blanco/Rojo” es…", options: [
        { text: "Blanco con una línea roja", correct: true, feedback: "Primero va el color de fondo." },
        { text: "Dos cables, uno de cada color", feedback: "Es uno solo." },
        { text: "Blanco en una punta y rojo en la otra", feedback: "El color es el mismo en todo el recorrido." } ] },
      { prompt: "Desenchufaste un sensor y querés saber si está sano. ¿Dónde medís?", options: [
        { text: "Del lado de la pieza", correct: true, feedback: "Así medís solo el sensor." },
        { text: "Del lado del cableado", feedback: "Ahí ves si le llega electricidad." },
        { text: "En la batería", feedback: "No dice nada del sensor." } ] },
      { prompt: "Cambiaste un fusible y se volvió a quemar. ¿Qué hacés?", options: [
        { text: "Buscar un cable que toque la chapa", correct: true, feedback: "Algo hace pasar demasiada corriente." },
        { text: "Poner uno de más amperios", feedback: "Se quemarían los cables." },
        { text: "Poner un alambre", feedback: "Es la forma más rápida de incendiar un vehículo." } ] },
      { prompt: "Se oye el clic de un relé, pero el motor que maneja no gira. ¿Qué sabés?", options: [
        { text: "Que la orden llega al relé", correct: true, feedback: "Falta ver si pasa la corriente grande." },
        { text: "Que el motor está roto", feedback: "Todavía no: puede no llegarle corriente." },
        { text: "Que el relé está perfecto", feedback: "Puede hacer clic y tener los contactos quemados." } ] },
    ],
    workshop: {
      story: "En un auto dejaron de andar a la vez el limpiaparabrisas y la radio. El resto funciona.",
      steps: [
        { prompt: "¿Qué buscás en el diagrama?", options: [
          { text: "Qué tienen en común", correct: true, feedback: "Un fusible, un cable o una masa compartida." },
          { text: "El precio de cada pieza", feedback: "Todavía no sabés si están rotas." },
          { text: "El circuito del motor de arranque", feedback: "No está relacionado con la queja." } ] },
        { data: "Los dos salen del mismo fusible. De un lado hay 12,5 V y del otro 0 V, con la llave puesta.", prompt: "¿Qué concluís?", options: [
          { text: "El fusible está cortado", correct: true, feedback: "La tensión entra y no sale." },
          { text: "La batería está descargada", feedback: "Llegan 12,5 V." },
          { text: "El fusible está sano", feedback: "Tendría la misma tensión de los dos lados." } ] },
      ],
    },
  },

  "tipos-de-falla": {
    visualLabel: "Encontrar la falla escondida",
    theory: [
      {
        title: "Un cable falla de tres maneras",
        paragraphs: ["Casi todos los casos eléctricos terminan en una de estas tres. Lo bueno es que el [[tester]] las distingue."],
        figure: "tres-fallas",
      },
      {
        title: "Cortado",
        paragraphs: [
          "El camino se interrumpió. Antes del corte hay tensión y después no.",
          "Con la llave puesta, medís contra masa a lo largo del cable: donde los 12 V pasan a 0 V, ahí está. Sin llave, de punta a punta marca [[OL]], o un valor grande si hay otro camino por los módulos.",
          "Si lo cortado es el cable de **masa**, pasa algo raro: el pin de masa de la pieza, que tenía que marcar 0 V, marca cerca de 12 V. La electricidad llegó, pasó por la pieza y no pudo salir.",
        ],
      },
      {
        title: "A masa, o en corto",
        paragraphs: [
          "El cable se peló y toca la chapa. La corriente vuelve por ahí sin pasar por la pieza. A eso se le dice [[corto]]. Si el cable viene de un fusible, el fusible se quema.",
          "Se comprueba sin llave y con las piezas desconectadas: entre el cable y la chapa tiene que marcar OL. Si marca casi 0 Ω, está tocando.",
          "También hay cortos entre dos cables que no deberían tocarse. En ese caso se mide entre ellos.",
        ],
      },
      {
        title: "Mal contacto",
        paragraphs: [
          "El camino existe, pero angosto: un pin sulfatado o un tornillo oxidado. La pieza funciona débil, o a veces sí y a veces no.",
          "Es la más traicionera, porque sin carga el tester puede marcar 12 V y parecer sana. Se encuentra con todo **funcionando**, midiendo la [[caída de tensión]]: una punta a cada lado del contacto. Sano, casi 0 V. Si marca varios voltios, se están perdiendo ahí.",
        ],
      },
      {
        title: "La misma queja, cuatro causas",
        paragraphs: ["Antes de cambiar una pieza, comprobá estas tres cosas en su conector. Si las tres están bien y no funciona, entonces sí es la pieza."],
        steps: ["¿Le llega la alimentación?", "¿Tiene buena masa?", "¿Llega sano el cable que lleva la señal o la orden?"],
        note: "Este orden evita el error más caro del taller: cambiar un módulo sano al que le faltaba un cable.",
      },
    ],
    quiz: [
      { prompt: "Con la llave puesta, el pin de masa de un módulo marca 12 V contra la chapa. ¿Qué pasa?", options: [
        { text: "Su cable de masa está cortado", correct: true, feedback: "Sano marcaría 0 V." },
        { text: "Está perfecto", feedback: "La masa no tiene que tener tensión." },
        { text: "La batería está sobrecargada", feedback: "12 V es normal en la batería, no en una masa." } ] },
      { prompt: "Sin llave y con todo desconectado, un cable marca 0,1 Ω contra la chapa. ¿Qué falla tiene?", options: [
        { text: "Está en corto a masa", correct: true, feedback: "No debería haber unión con la chapa." },
        { text: "Está cortado", feedback: "Eso marca OL de punta a punta." },
        { text: "Ninguna", feedback: "Tendría que marcar OL." } ] },
      { prompt: "Una lámpara prende apenas. A cada lado de un conector, con todo prendido, el tester marca 6 V. ¿Qué encontraste?", options: [
        { text: "Un mal contacto", correct: true, feedback: "Ahí se pierden 6 V que la lámpara necesita." },
        { text: "Una lámpara quemada", feedback: "Quemada no prendería." },
        { text: "Un conector sano", feedback: "Sano marcaría casi 0 V." } ] },
      { prompt: "¿Cuándo se busca un mal contacto?", options: [
        { text: "Con el circuito funcionando", correct: true, feedback: "La tensión se pierde solo cuando pasa corriente." },
        { text: "Con la batería desconectada", feedback: "No pasaría corriente." },
        { text: "Con la pieza desenchufada", feedback: "Sin carga puede parecer sano." } ] },
      { prompt: "Un módulo no funciona. ¿Qué comprobás antes de cambiarlo?", options: [
        { text: "Su alimentación, su masa y sus cables", correct: true, feedback: "Si las tres están bien, es el módulo." },
        { text: "Nada: es electrónico", feedback: "También depende de sus cables." },
        { text: "Solo el fusible", feedback: "Falta la masa y la señal." } ] },
    ],
    workshop: {
      story: "Un ventilador eléctrico no gira. Le llegan dos cables: uno Verde, de alimentación, y uno Negro, de masa.",
      steps: [
        { data: "Con la llave puesta: Verde contra chapa, 12,3 V. Negro contra chapa, 12,2 V.", prompt: "¿Qué indica el Negro?", options: [
          { text: "Que no llega a la masa", correct: true, feedback: "La tensión atraviesa el motor y queda sin salida." },
          { text: "Que está sano", feedback: "Tendría que marcar 0 V." },
          { text: "Que el motor está quemado", feedback: "Si no dejara pasar nada, el Negro marcaría 0 V." } ] },
        { prompt: "¿Qué reparás?", options: [
          { text: "El cable Negro o su tornillo a la chapa", correct: true, feedback: "Es una reparación de minutos." },
          { text: "El motor del ventilador", feedback: "Le falta la vuelta de la corriente." },
          { text: "El fusible", feedback: "Llegan 12,3 V: está sano." } ] },
      ],
    },
  },

  osciloscopio: {
    visualLabel: "Ver señales",
    theory: [
      {
        title: "Un tester que dibuja",
        paragraphs: [
          "El [[tester]] te da un número. Sirve si la tensión está quieta. Pero hay señales que cambian cientos o miles de veces por segundo, y ahí el tester muestra solo un promedio.",
          "El [[osciloscopio]] dibuja la tensión: **hacia arriba, los voltios; hacia la derecha, el tiempo**. Una batería se ve como una línea plana. Una señal que prende y apaga se ve como almenas.",
        ],
        figure: "pantalla-osc",
      },
      {
        title: "Leer la pantalla",
        paragraphs: ["La pantalla tiene una cuadrícula. Cada cuadro vale tantos voltios de alto y tanto tiempo de ancho, y las dos escalas se pueden cambiar. Mirá siempre tres cosas:"],
        steps: [
          "**La altura:** entre qué tensiones se mueve.",
          "**El ritmo:** si los cambios son parejos o falta alguno.",
          "**La forma:** si los bordes son limpios o están deformados.",
        ],
      },
      {
        title: "Línea plana no siempre es falla",
        paragraphs: [
          "Una señal plana quiere decir que **nada está cambiando**. En una rueda quieta es lo normal. Con la rueda girando, es una falla.",
          "Por eso, antes de sacar conclusiones, preguntate: ¿en este momento tendría que haber movimiento?",
        ],
      },
      {
        title: "Cuándo usarlo",
        paragraphs: [
          "Empezá por el tester, que es más rápido. Pasá al osciloscopio cuando el número no alcanza: para ver si una red tiene mensajes, si a un sensor le faltan pulsos o si una chispa tiene fuerza.",
        ],
        note: "Las puntas se conectan igual que las del tester: una al cable que querés ver y la otra a masa.",
      },
    ],
    quiz: [
      { prompt: "¿Qué muestra el eje horizontal?", options: [
        { text: "El tiempo", correct: true, feedback: "Y el vertical, los voltios." },
        { text: "Los voltios", feedback: "Van hacia arriba." },
        { text: "La resistencia", feedback: "El osciloscopio no la mide." } ] },
      { prompt: "¿Cómo se ve una batería?", options: [
        { text: "Como una línea plana a 12 V", correct: true, feedback: "Su tensión no cambia." },
        { text: "Como almenas", feedback: "Así se ve algo que prende y apaga." },
        { text: "No se ve", feedback: "Se ve, pero quieta." } ] },
      { prompt: "Una señal salta entre 0 y 5 V, mitad del tiempo en cada una. ¿Qué marca el tester?", options: [
        { text: "Unos 2,5 V", correct: true, feedback: "Muestra el promedio y esconde los saltos." },
        { text: "5 V", feedback: "Solo está la mitad del tiempo ahí." },
        { text: "OL", feedback: "Eso es de resistencia." } ] },
      { prompt: "El sensor de una rueda da una línea plana. ¿Qué comprobás primero?", options: [
        { text: "Si la rueda está girando", correct: true, feedback: "Quieta, es normal." },
        { text: "Nada: hay que cambiarlo", feedback: "Puede estar sano." },
        { text: "La presión del neumático", feedback: "No cambia la señal así." } ] },
    ],
    workshop: {
      story: "Un sensor tiene que dar pulsos parejos mientras gira una pieza. El tester marca 2,4 V, casi lo normal, pero el sistema anda mal.",
      steps: [
        { prompt: "¿Por qué el tester no alcanza?", options: [
          { text: "Porque muestra un promedio y no los pulsos", correct: true, feedback: "Si falta uno de cada tantos, casi no se nota." },
          { text: "Porque está roto", feedback: "Está midiendo bien lo que puede medir." },
          { text: "Porque hay que medir con la llave cortada", feedback: "Sin llave no habría señal." } ] },
        { data: "En el osciloscopio se ven pulsos parejos y, siempre en el mismo lugar de la vuelta, un hueco.", prompt: "¿Qué sugiere?", options: [
          { text: "Un daño en la pieza que gira", correct: true, feedback: "Si fuera el cable, los huecos serían desordenados." },
          { text: "La batería baja", feedback: "Cambiaría la altura de toda la señal." },
          { text: "Que está todo bien", feedback: "Los pulsos tenían que ser parejos." } ] },
      ],
    },
  },
};
