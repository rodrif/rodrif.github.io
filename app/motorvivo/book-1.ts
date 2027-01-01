import type { Chapter } from "./book.ts";

const INTRO = "Este capítulo amplía las lecciones. No hace falta para resolver los casos: es para entender por qué funcionan las pruebas.";
const OWN = "Los valores marcados **(simulador)** son los del manual de los vehículos que usamos para practicar. En otro, mirá siempre el manual de ese vehículo.";
const MANUALS = "Manuales de taller de los vehículos usados en los simuladores: valores, pines y métodos. El texto y los dibujos de este capítulo son propios.";
const ARIAS = "M. Arias-Paz, Motocicletas, 32.ª edición, como guía general de temas.";

export const medicion: Chapter = {
  slug: "medicion",
  title: "Electricidad y medición",
  summary: "El tester a fondo, caídas de tensión y paralelos.",
  lessons: ["electricidad-basica", "tester", "tipos-de-falla", "osciloscopio"],
  intro: [INTRO, OWN],
  sections: [
    { id: "ohm", title: "1. La única fórmula que se usa todos los días", paragraphs: [
      "La ley de Ohm une las tres magnitudes: **corriente = tensión ÷ resistencia**. Con dos de ellas sabés la tercera.",
      "Una lámpara de 21 W a 12 V: la potencia es tensión por corriente, así que 21 ÷ 12 = 1,75 A. Su resistencia encendida es 12 ÷ 1,75 = **6,9 Ω**. Si la medís con el tester, apagada y fría, te va a dar mucho menos, cerca de 1 Ω. No está mal: el filamento cambia su resistencia más de cinco veces al calentarse.",
      "De ahí sale una regla de taller: **no juzgues una lámpara por sus ohmios**. Con el tester solo se sabe si está cortada o no.",
    ] },
    { id: "serie", title: "2. En serie: la tensión se reparte", paragraphs: [
      "Cuando la misma corriente atraviesa dos resistencias, una detrás de otra, la tensión se reparte según el tamaño de cada una. La más grande se queda con más.",
      "Un contacto sulfatado es una resistencia que nadie invitó. Si mide 1 Ω y está en serie con una lámpara de 7 Ω, se queda con la octava parte de los 12 V: 1,5 V. La lámpara recibe 10,5 y alumbra menos.",
      "Con el motor de arranque el efecto es enorme. Consume unos 100 A en una moto chica: con apenas **0,05 Ω** de mal contacto se pierden 5 V. Ningún tester de taller mide bien 0,05 Ω, y por eso estas fallas no se buscan con ohmios.",
    ], figure: "caida" },
    { id: "caida", title: "3. La prueba de caída de tensión", paragraphs: [
      "Es la prueba más útil y la menos usada. En lugar de preguntar “¿cuánta resistencia tiene este cable?”, pregunta **“¿cuánta tensión se pierde acá mientras trabaja?”**.",
      "Se hace con el circuito funcionando. Una punta en cada extremo del tramo sospechoso, en V. Sano marca casi 0.",
    ], table: { head: ["Tramo, dando arranque", "Aceptable"], rows: [["Todo el lado positivo, de la batería al motor", "0,3 a 0,5 V"], ["Todo el lado de masa", "0,2 V o menos"], ["Una sola unión", "0,2 V o menos"]] }, note: "Los límites varían un poco según la fuente. Lo importante es el método: si un tramo se queda con más de medio voltio, ahí está la falla. Sin corriente circulando, hasta un cable podrido marca 0." },
    { id: "paralelo", title: "4. En paralelo: más caminos, menos resistencia", paragraphs: [
      "Si hay dos caminos entre los mismos puntos, pasa más corriente que por uno solo. La resistencia del conjunto es **menor que la más chica**.",
      "Dos iguales dan la mitad: 120 y 120 dan 60. Con dos distintas: el producto dividido por la suma. 100 y 300 dan 30.000 ÷ 400 = **75 Ω**.",
      "Esto explica las medidas “raras”. Cuando medís una pieza sin desconectarla, el tester ve también todo lo que está en paralelo. Y si un cable cortado marca 200 Ω o 15 kΩ en lugar de OL, es porque el tester encontró otro camino por dentro de los módulos.",
    ], figure: "paralelo" },
    { id: "divisor", title: "5. El divisor: cómo lee una central", paragraphs: [
      "Una central manda 5 V a través de una resistencia fija y mira qué queda en el cable. Si el sensor tiene la misma resistencia que la suya, quedan 2,5 V. Si el sensor baja, la señal baja.",
      "Con un ejemplo: resistencia interna de 2 kΩ y sensor de 3 kΩ. La señal vale 5 × 3 ÷ (2 + 3) = **3 V**.",
      "Y los dos extremos: sensor o cable cortado, la señal sube a **5 V**. Cable a masa, baja a **0 V**. Por eso los códigos hablan de “señal alta” y “señal baja”.",
    ], figure: "divisor-v", note: "Algunas entradas hacen al revés: sin nada conectado caen a 0 V. En el auto del simulador, el pedal es así y la mariposa no. El manual dice cuál es cuál." },
    { id: "instrumento", title: "6. El tester también es parte del circuito", paragraphs: [
      "En V, un tester digital tiene una resistencia interna de unos **10 millones de ohmios**. Casi no consume. Es una virtud, porque no altera lo que mide, y también una trampa: a través de un hilo de cobre casi cortado puede marcar 12 V perfectos.",
      "La **lámpara de prueba** hace lo contrario: consume cerca de medio amperio. Si el camino está débil, no enciende. Donde el tester dice 12 V y la lámpara no prende, hay un mal contacto.",
    ], note: "Nunca uses una lámpara de prueba en los cables de una central o de un sensor. Ese medio amperio puede quemar una salida pensada para milésimas." },
    { id: "alterna", title: "7. Continua, alterna y pico", paragraphs: [
      "La batería da **continua**: siempre en el mismo sentido. Un alternador da **alterna**: va y viene. El tester en V~ no muestra el valor máximo sino el **eficaz**, que es el equivalente en continua que calentaría lo mismo. Para una onda suave, el máximo es 1,41 veces el eficaz: 25 V~ llegan a 35 V.",
      "Un pulso muy corto no se ve en ninguna de las dos funciones. Para eso está la función de **pico**, o el osciloscopio.",
    ], figure: "pico" },
    { id: "amperes", title: "8. Medir corriente", paragraphs: [
      "Para medir amperios el tester se pone **en el medio** del circuito, no al costado. Su resistencia en esa función es casi cero: si lo conectás entre positivo y masa, es un cortocircuito y se quema su fusible, o él.",
      "Sirve para una sola cosa muy común: encontrar qué descarga una batería con todo apagado. Una pinza amperométrica lo hace sin desconectar nada.",
    ] },
    { id: "resuelto", title: "9. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Una moto con batería nueva gira lento, sobre todo en caliente.",
      "**Primera medida.** Batería en reposo, 12,8 V. Dando arranque, 11,2 V. Aguanta: tiene fuerza.",
      "**Qué pienso.** Hay 11,2 V en la batería y el motor gira como si recibiera mucho menos. Se pierden en el camino.",
      "**Segunda medida.** Del positivo de la batería a la entrada del motor, dando arranque: 0,4 V. Bien.",
      "**Tercera.** De la carcasa del motor al negativo de la batería: **3,6 V**. Tenían que ser 0,2.",
      "**La causa.** El cable negativo está atornillado sobre pintura nueva. En frío hacía algo de contacto; al calentarse, menos.",
      "**El cierre.** Lijar, apretar, proteger con vaselina. La misma medida da ahora 0,1 V. La batería anterior probablemente también estaba sana.",
    ] },
    { id: "errores", title: "10. Errores comunes", paragraphs: [], table: { head: ["Error", "Qué pasa"], rows: [["Medir Ω con la llave puesta", "Da cualquier número, y puede dañar el tester"], ["Dar por bueno un cable porque “llegan 12 V”, sin carga", "Un solo hilo entero alcanza para eso"], ["No restar la resistencia de las puntas", "Unidas marcan 0,2 o 0,3 Ω: eso no es del cable"], ["Medir sobre pintura u óxido", "La punta no toca el metal"], ["Dejar el tester en A y medir tensión", "Cortocircuito"]] } },
  ],
  sources: [
    { text: "Fluke: caída de tensión en el circuito de arranque.", url: "https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-check-starter-circuit-voltage-drop-with-a-multimeter" },
    { text: MANUALS },
  ],
};

export const mecanica: Chapter = {
  slug: "mecanica",
  title: "Mecánica del motor",
  summary: "Cómo funciona, cómo se mide y cuándo se desarma.",
  lessons: ["medir-motor"],
  intro: [INTRO, OWN],
  sections: [
    { id: "ciclo", title: "1. Cuatro tiempos, dos vueltas", paragraphs: [
      "El pistón baja y entra la mezcla; sube y la aprieta; la chispa la enciende y el pistón baja con fuerza; sube y expulsa lo quemado. Son dos vueltas del cigüeñal, y el árbol de levas da **una sola**.",
      "Solo uno de los cuatro tiempos produce trabajo. Los otros tres viven de la inercia. En un motor de un cilindro se siente en el manillar; con cuatro cilindros siempre hay uno empujando.",
    ], figure: "ciclo" },
    { id: "compresion", title: "2. Qué mide una prueba de compresión", paragraphs: [
      "La relación de compresión es un dato geométrico: cuántas veces se achica el espacio. La presión que marca el manómetro es otra cosa, y suele ser más alta de lo que da la cuenta. Al apretarse rápido el gas se calienta, y caliente empuja más.",
      "Por eso no se calcula: **se compara con el manual**. En la moto del simulador son 1.402 kPa; en el auto, 980 como mínimo **(simulador)**.",
      "En un motor de varios cilindros importa tanto el valor como la **diferencia**. Cuatro cilindros en 1.050 son un motor usado y parejo. Tres en 1.250 y uno en 700 es una falla.",
    ], note: "Condiciones para que valga: motor caliente, si el manual lo pide; acelerador a fondo; batería cargada, porque si gira lento da menos; y la bujía de todos los cilindros afuera." },
    { id: "aceite", title: "3. El truco del aceite, y sus límites", paragraphs: [
      "El aceite hace de sello entre segmento y pared por unos segundos. Si la presión sube claramente, la pérdida está ahí. Si no se mueve, está arriba.",
      "No es infalible. Con un segmento partido sube mucho, pero no llega a lo normal. Con una junta quemada puede subir un poco. Y con demasiado aceite sube siempre, porque ocupa lugar en la cámara. Una cucharadita alcanza.",
    ] },
    { id: "fugas", title: "4. La prueba de fugas dice más", paragraphs: [
      "En vez de mirar cuánto llega, mira **por dónde se va**. Se inyecta aire con el pistón en el punto muerto superior y las dos válvulas cerradas. Ningún motor es hermético: una pérdida chica es normal.",
      "Lo valioso es escuchar. La tabla de la lección alcanza para saber hasta dónde desarmar, y ahorra horas.",
    ], figure: "fugas", note: "El aire puede hacer girar el motor de golpe. Trabá el cigüeñal o dejalo exactamente arriba, y no dejes herramientas puestas." },
    { id: "valvulas", title: "5. Por qué la holgura se achica o se agranda", paragraphs: [
      "La válvula se calienta y se alarga. Si no hubiera luz, quedaría apoyada en el balancín y no cerraría. La de escape trabaja mucho más caliente, y por eso lleva más: 0,12 contra 0,08 mm **(simulador)**.",
      "Con el uso pasan dos cosas opuestas. La leva y el balancín se gastan y la luz **crece**: hace ruido. El asiento se hunde y la luz **se achica**: no hace ruido. La segunda es la peligrosa. El motor suena mejor que nunca mientras se quema la válvula.",
    ], figure: "holgura", note: "“Las válvulas no suenan” no es una buena noticia: puede ser la peor." },
    { id: "distribucion", title: "6. La distribución corrida un diente", paragraphs: [
      "La cadena une el cigüeñal con el árbol. Si queda un diente corrida, las válvulas abren y cierran a destiempo. La compresión baja aunque todo esté sano, porque la admisión cierra tarde y devuelve parte de lo que entró. Eso explica las explosiones por el carburador.",
      "Antes de creer que hay válvulas malas en un motor que alguien abrió hace poco, mirá las marcas.",
    ] },
    { id: "humo", title: "7. Leer el humo", paragraphs: [], table: { head: ["Color", "Qué se quema", "Pista para separar causas"], rows: [["Azul todo el tiempo", "Aceite que sube", "Compresión baja que sube con aceite: segmentos, pistón o cilindro"], ["Azul al arrancar en frío o al soltar el puño", "Aceite que baja", "Compresión normal: retenes o guías"], ["Negro", "Nafta de más", "No es mecánico: mezcla, presión o sensores"], ["Blanco que no se va, en motores con agua", "Líquido refrigerante", "Junta de culata. El vapor de los primeros minutos es normal"]] } },
    { id: "medir", title: "8. Medir como corresponde", paragraphs: [
      "Un cilindro no se gasta parejo. Arriba, donde el segmento cambia de sentido con la explosión encima, la pared sufre más. Se mide a tres alturas y en dos direcciones cruzadas: **conicidad** es la diferencia entre arriba y abajo; **ovalización**, entre una dirección y la otra.",
      "Ejemplo **(simulador)**: arriba, X = 57,46 e Y = 57,44; abajo, 57,31. Límite, 57,40. Está pasado, aunque abajo parezca nuevo. Poner segmentos nuevos ahí dura dos meses: no siguen una pared con forma de cono.",
      "**Rectificar** es agrandar el cilindro a una medida pareja y poner un pistón mayor, de 0,25 mm más.",
    ], figure: "desgaste" },
    { id: "abrir", title: "9. ¿Abro o no abro?", paragraphs: ["Abrir cuesta horas, juntas y riesgo. Conviene cuando las pruebas de afuera ya no pueden separar lo que queda."], steps: ["¿La compresión está bien? Entonces no abras por falta de fuerza sin descartar chispa, nafta y holgura.", "¿Está baja? Medí la holgura antes que nada: es gratis.", "¿Las fugas dicen válvulas? Alcanza con sacar la culata.", "¿Dicen segmentos? Hay que llegar al pistón, y ahí se mide el cilindro. No se piden piezas antes de medir."] },
    { id: "resuelto", title: "10. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Una moto perdió fuerza de a poco. Otro taller cotizó rectificado y pistón.",
      "**Compresión.** 890 kPa. Con aceite, 910. No cambió: la pérdida está arriba. El rectificado ya no tiene sustento.",
      "**Fugas.** Sopla por el escape.",
      "**Qué pienso.** La válvula de escape no cierra. Puede estar quemada, o puede que no la dejen cerrar.",
      "**Holgura.** La lámina más fina, de 0,04 mm, no entra. Está apretada.",
      "**Reglaje a 0,12 y nueva compresión.** 1.380 kPa.",
      "**El cierre.** Diez minutos de trabajo. Si después de reglar hubiera seguido baja, recién ahí correspondía sacar la culata, porque una válvula que trabajó apretada mucho tiempo se quema.",
    ] },
    { id: "errores", title: "11. Errores comunes", paragraphs: [], table: { head: ["Error", "Consecuencia"], rows: [["Medir compresión con el acelerador cerrado", "Da baja en un motor sano"], ["Reglar válvulas en caliente con valores de frío", "Quedan mal las dos"], ["Medir el cilindro solo abajo", "Parece nuevo"], ["Cambiar la junta sin medir la culata", "Se vuelve a quemar"], ["Reusar retenes y juntas", "Pierde a la semana"], ["Apretar la culata de una sola vez", "Se tuerce. Va en cruz y por etapas, al par del manual"]] } },
  ],
  sources: [{ text: MANUALS }, { text: ARIAS }],
};

export const carga: Chapter = {
  slug: "carga-arranque-luces",
  title: "Carga, arranque y luces",
  summary: "Lo que mueve y mantiene la batería.",
  lessons: ["circuito-arranque", "medir-carga", "circuito-luces"],
  intro: [INTRO, OWN],
  sections: [
    { id: "bateria", title: "1. La batería no es un tanque", paragraphs: [
      "Guarda energía en una reacción química entre el plomo y el ácido. Tiene seis celdas de unos 2,1 V: de ahí los 12,6. El **voltaje en reposo** dice cuánta carga queda; no dice cuánta fuerza tiene.",
      "Al envejecer, las placas se cubren de sulfato y la resistencia interna sube. En reposo marca 12,6 y parece nueva. Le pedís 100 A y se cae a 6. Por eso se la prueba trabajando.",
    ], figure: "bateria", note: "Descargada y abandonada se arruina: el sulfato se endurece. Una moto parada conviene dejarla con un mantenedor." },
    { id: "ah", title: "2. Amperios hora y amperios de arranque", paragraphs: [
      "**Ah** es cuánto dura. 6 Ah quiere decir, en teoría, 6 A durante una hora o 0,3 A durante veinte. **CCA** es cuánta corriente puede dar de golpe en frío.",
      "Con esos números se resuelven discusiones. Una posición de 5 W y dos luces de tablero de 2 W consumen 0,75 A. Una batería de 6 Ah las aguanta unas ocho horas, y antes de eso ya no arranca.",
      "Una alarma que consume 50 miliamperios la vacía en unos cinco días.",
    ] },
    { id: "arranque", title: "3. El motor de arranque", paragraphs: [
      "Quieto es casi un cortocircuito: solo frena la corriente la resistencia de su cobre. Cuando empieza a girar genera su propia tensión en contra, y el consumo baja. Por eso el primer instante es el más duro para la batería, y un motor trabado la hunde.",
      "Sus **escobillas** son carbones que rozan el rotor y se gastan. Cuando no tocan, el motor es un circuito abierto: clic, y nada. A veces un golpecito lo hace andar una vez más: es la confirmación, no el arreglo.",
    ], figure: "arranque-dos" },
    { id: "rele", title: "4. El relé y el diodo de punto muerto", paragraphs: [
      "La bobina del relé consume alrededor de 3 A y maneja 100. Los contactos sufren cada vez que abren, y con los años se pican: el relé hace clic y no deja pasar.",
      "La bobina busca su masa por dos caminos: embrague o punto muerto. Si se unieran con un simple cable, apretar el embrague encendería la luz verde. El **diodo** deja que la corriente vaya del relé hacia el interruptor de punto muerto y nunca al revés. Se prueba con la función de diodo del tester: en un sentido marca unos 0,5 a 0,7 V, y en el otro, OL.",
    ] },
    { id: "alternador", title: "5. De la alterna a la continua", paragraphs: [
      "Un imán que pasa frente a una bobina empuja la corriente en un sentido, y al alejarse, en el otro. A más vueltas, más tensión y más rápido el vaivén.",
      "El **rectificador** usa diodos como puertas de un solo sentido. Uno solo aprovecha la mitad de la onda. Un puente de cuatro aprovecha las dos. Las motos grandes y los autos usan tres bobinas, para que nunca haya un hueco.",
    ], figure: "rectificador" },
    { id: "regular", title: "6. Dos formas de regular", paragraphs: [
      "**En las motos chicas** el imán es fijo y no se puede apagar. El regulador deja pasar lo necesario y **manda el resto a masa**. Se calienta, y por eso tiene aletas y va donde le da el viento. Y por eso no funciona sin una buena masa.",
      "**En los autos** el campo magnético lo hace una bobina, el rotor. El regulador le da más o menos corriente. Si no hace falta cargar, casi no genera: es más eficiente. En muchos actuales lo decide la central del motor.",
    ] },
    { id: "valores", title: "7. Qué tensión de carga es buena", paragraphs: [
      "Para que entre carga hay que superar la tensión de la propia batería, y sin pasarse, porque el exceso la hierve. Lo habitual es entre **13,5 y 14,8 V** con el motor acelerado. La moto del simulador admite hasta 15,5.",
    ], table: { head: ["Medida, acelerado", "Qué hacer"], rows: [["Igual que en reposo", "No carga: seguir la cadena hacia el alternador"], ["13,5 a 14,8 V", "Bien"], ["Más de 15,5 V", "Sobrecarga: regulador o su referencia. Quema lámparas y seca la batería"], ["Sube y baja sin parar", "Mal contacto en el camino, o la masa del regulador"]] } },
    { id: "luces", title: "8. Las luces por dentro", paragraphs: [
      "Un filamento es un alambre de tungsteno a unos 2.500 °C. Dura menos cuanto más tensión recibe: con apenas un 5 % de más, su vida se reduce a cerca de la mitad. Por eso las lámparas que se queman seguido son un síntoma de carga y no de mala calidad.",
      "La lámpara de **freno y posición** tiene dos filamentos y una masa común. Si esa masa se corta, los dos quedan en serie: la corriente entra por uno y sale por el otro, hacia cualquier lado. De ahí las luces que se encienden donde no deben.",
    ], figure: "masa-compartida" },
    { id: "destellador", title: "9. El destellador", paragraphs: [
      "El clásico tiene una lámina que se dobla con el calor de la corriente que la atraviesa. Con menos corriente cambia su ritmo. Los fabricantes aprovecharon eso como aviso.",
      "Al poner **lámparas LED**, que consumen diez veces menos, el destellador cree que falta una lámpara y parpadea rápido. Se soluciona con un destellador electrónico para LED. La otra solución común, una resistencia que consuma lo que falta, funciona, pero calienta y desperdicia la ventaja del LED.",
    ] },
    { id: "parasito", title: "10. Un diagnóstico resuelto: batería muerta los lunes", paragraphs: [
      "**La queja.** Un auto que se usa de lunes a viernes no arranca los lunes. Ya le cambiaron la batería.",
      "**Carga.** 14,3 V acelerado. Bien.",
      "**Qué pienso.** Carga y no aguanta dos días: algo consume con todo apagado.",
      "**Medida.** Amperímetro en serie con el negativo, y paciencia: los módulos tardan en dormirse. A los veinte minutos sigue en **0,38 A**. Lo normal son unas decenas de miliamperios.",
      "**Dividir.** Saco fusibles de a uno mirando el número. Al sacar el de la luz interior, cae a 0,03 A.",
      "**La causa.** La luz del baúl no se apaga: su interruptor quedó aplastado.",
      "**La cuenta.** 0,38 A por 60 horas son 23 Ah, media batería. No era la batería.",
    ] },
    { id: "errores", title: "11. Errores comunes", paragraphs: [], table: { head: ["Error", "Por qué"], rows: [["Desconectar la batería con el motor en marcha “para ver si carga”", "La tensión se dispara y puede quemar la central"], ["Pasar corriente con los cables al revés", "Quema el fusible principal, el rectificador y más"], ["Probar la carga en ralentí", "Es normal que dé poco"], ["Poner un fusible mayor", "El próximo punto débil es el cable"], ["Cambiar el regulador sin mirar su masa", "El nuevo tampoco va a funcionar"]] } },
  ],
  sources: [
    { text: "Fluke: caída de tensión en el circuito de arranque.", url: "https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-check-starter-circuit-voltage-drop-with-a-multimeter" },
    { text: MANUALS }, { text: ARIAS },
  ],
};

export const encendido: Chapter = {
  slug: "encendido",
  title: "Encendido, de la moto al auto",
  summary: "De una bobina a una por cilindro.",
  lessons: ["medir-encendido", "cuatro-cilindros"],
  intro: [INTRO, OWN],
  sections: [
    { id: "volts", title: "1. Por qué hacen falta tantos voltios", paragraphs: [
      "El aire es un buen aislante. Para que salte una chispa de 0,9 mm al aire libre alcanzan unos pocos miles de voltios. Dentro del cilindro, con la mezcla apretada, hacen falta de **12.000 a 25.000**, y a veces más.",
      "De ahí salen dos consecuencias. Una chispa que se ve bien afuera puede no saltar adentro. Y una bujía con la separación gastada exige más tensión: si la bobina está justa, falla primero al acelerar a fondo, cuando la mezcla está más apretada.",
    ] },
    { id: "bobina", title: "2. La bobina es un transformador", paragraphs: [
      "Son dos arrollamientos sobre un mismo hierro. El **primario** tiene pocas vueltas de alambre grueso; el **secundario**, muchísimas de alambre fino. Cuando la corriente del primario cambia de golpe, aparece en el secundario una tensión multiplicada.",
      "La palabra clave es **de golpe**. Con corriente constante no pasa nada. Cuanto más brusco el cambio, más alta la chispa.",
    ], figure: "transformador" },
    { id: "dos-formas", title: "3. Dos maneras de dar el golpe", paragraphs: [
      "**CDI, por descarga.** Guarda unos 200 V o más en un condensador y los suelta sobre la bobina. La chispa sube rapidísimo y dura muy poco. Es barato y anda bien a muchas vueltas. Lo usan casi todas las motos chicas.",
      "**Inductivo, por corte.** Deja pasar corriente por el primario un rato, para cargar el hierro, y la corta. La chispa es algo más lenta y dura más, lo que ayuda a encender mezclas pobres. Lo usan los autos y muchas motos a inyección.",
      "Cambia lo que medís. En la moto a carburador, un pico de más de 100 V en el primario **(simulador)**. En un sistema inductivo, 12 V fijos y una orden de la central.",
    ], figure: "cdi" },
    { id: "avance", title: "4. La chispa salta antes", paragraphs: [
      "La mezcla tarda en quemarse, unos dos milésimos de segundo. Si la chispa saltara con el pistón justo arriba, la presión llegaría tarde. Por eso se adelanta.",
      "A más vueltas hay menos tiempo, y se adelanta más. Con mucha carga la mezcla quema más rápido y se adelanta menos. Antes lo hacían contrapesos y resortes; hoy lo calcula la central.",
      "Demasiado adelanto provoca **detonación**: la mezcla explota contra un pistón que todavía sube. Suena como un cascabeleo y puede perforar un pistón. Los autos llevan un sensor que la escucha y atrasa la chispa.",
    ], figure: "avance" },
    { id: "captador", title: "5. Saber dónde está el pistón", paragraphs: [
      "Un captador inductivo es una bobina con un imán. Cuando pasa una saliente del volante, la tensión sube y enseguida baja. La señal **crece con la velocidad**: al arrancar es mínima, y ahí es donde falla uno débil. Por eso la prueba se hace dando arranque.",
      "Los autos usan una rueda con muchos dientes y uno que falta, para reconocer la posición, y otro sensor en el árbol de levas que dice en cuál de las dos vueltas está.",
    ], figure: "pico" },
    { id: "bujia", title: "6. La bujía cuenta cómo quema", paragraphs: [
      "Tiene que trabajar entre **450 y 870 °C**. Por debajo no quema sus propios depósitos y se ensucia; por encima, enciende sola la mezcla.",
      "El **grado térmico** es qué tan rápido se enfría, no qué chispa da. Una bujía “fría” evacúa mucho calor y va en motores exigidos.",
    ], table: { head: ["Aspecto", "Sugiere"], rows: [["Marrón claro o gris", "Todo bien"], ["Negra, seca, con hollín", "Mezcla rica, o bujía demasiado fría, o trayectos muy cortos"], ["Negra y aceitosa", "Está pasando aceite"], ["Blanca, con puntitos", "Demasiado calor: mezcla pobre, avance o grado equivocado"], ["Con el aislante roto", "Detonación o un golpe al ponerla"]] } },
    { id: "por-cilindro", title: "7. De una bobina a cuatro", paragraphs: [
      "Antes, una sola bobina atendía a todos y un distribuidor repartía. Después llegó la **chispa perdida**: una bobina para dos cilindros, que salta en los dos a la vez, y en uno no sirve de nada. Hoy hay **una bobina sobre cada bujía**, sin cables de alta.",
      "Para el diagnóstico es una mejora enorme. Cada cilindro es independiente, y se pueden **cruzar piezas**. Con chispa perdida, en cambio, si fallan los dos cilindros de una misma pareja la culpable es la bobina.",
    ], figure: "cruce" },
    { id: "misfire", title: "8. Cómo nota la central que un cilindro falló", paragraphs: [
      "Mide el tiempo entre diente y diente del cigüeñal. Después de cada explosión el cigüeñal se acelera un poquito. Si no se acelera, ese cilindro no trabajó.",
      "Las normas distinguen dos niveles. Si los fallos son tantos que pueden dañar el catalizador, la luz **parpadea** mientras ocurre. Si solo suben las emisiones, el código queda pendiente y la luz se fija al repetirse.",
      "Un camino de tierra o una correa golpeando pueden engañarla. Por eso conviene mirar en los datos en vivo cuántos fallos cuenta y en qué cilindro.",
    ] },
    { id: "resuelto", title: "9. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Un auto tironea al subir una cuesta. En ralentí anda perfecto.",
      "**El escáner.** P0302 guardado. En ralentí, cero fallos en los cuatro.",
      "**Qué pienso.** Falla solo con carga, cuando la chispa necesita más tensión. Sospecho de bobina o bujía antes que de inyector.",
      "**Cruce.** Paso la bobina 2 al 3 y subo la misma cuesta. Ahora cuenta fallos en el **3**.",
      "**Antes de cobrar.** Saco la bujía 2: tiene la separación en 1,4 mm, y el manual pide alrededor de 1. Esa bujía obligó a la bobina a trabajar de más durante meses.",
      "**El cierre.** Una bobina y las cuatro bujías. Cambiar solo la bobina la habría matado de nuevo.",
    ] },
    { id: "errores", title: "10. Errores comunes y seguridad", paragraphs: [
      "**La alta tensión lastima.** Quien use marcapasos no debe acercarse a un encendido en marcha.",
      "**No dejes un cable de bujía al aire** dando arranque: la chispa busca otro camino, dentro de la bobina o a través de la central.",
    ], table: { head: ["Error", "Por qué"], rows: [["Buscar la chispa “a ojo” sin bujía de prueba", "Al aire libre salta con poca tensión"], ["Medir el captador en V", "El pulso no se ve"], ["Poner bujías de otra rosca", "Una más larga puede tocar el pistón"], ["Separar electrodos de iridio con una moneda", "Se rompen"]] } },
  ],
  sources: [
    { text: "NGK: temperatura de trabajo de la bujía.", url: "https://ngk.com.au/technical_info/operating-temperature/" },
    { text: "California, sección 1968.2: vigilancia de fallos de encendido.", url: "https://regulations.justia.com/states/california/title-13/division-3/chapter-1/article-2/section-1968-2/" },
    { text: MANUALS }, { text: ARIAS },
  ],
};

export const OWN_INTRO = [INTRO, OWN];
export const MANUAL_SOURCE = MANUALS;
export const ARIAS_SOURCE = ARIAS;
