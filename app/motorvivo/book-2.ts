import { ARIAS_SOURCE, MANUAL_SOURCE, OWN_INTRO } from "./book-1.ts";
import type { Chapter } from "./book.ts";

export const sensores: Chapter = {
  slug: "sensores",
  title: "Sensores y actuadores",
  summary: "Cada tipo, su señal y cómo se prueba.",
  lessons: ["centrales-y-sensores", "sensores-moto", "mezcla-sensores"],
  intro: OWN_INTRO,
  sections: [
    { id: "familias", title: "1. Cinco familias alcanzan", paragraphs: ["Hay decenas de sensores, pero casi todos pertenecen a una de estas familias. Si reconocés la familia, sabés cómo probarlo aunque nunca lo hayas visto."], table: { head: ["Familia", "Cables", "Señal", "Cómo se prueba"], rows: [["Resistencia que cambia con el calor (NTC)", "2", "Tensión que baja al calentarse", "Ω desconectado, a dos temperaturas"], ["Potenciómetro o posición", "3", "Tensión proporcional", "V moviéndolo despacio, sin saltos"], ["Presión o caudal, con electrónica", "3 o más", "Tensión", "Primero 5 V y masa; después la señal"], ["Inductivo", "2", "Alterna que crece con la velocidad", "Pico, y Ω desconectado"], ["Hall o magnetorresistivo", "2 o 3", "Pulsos cuadrados", "Alimentación y osciloscopio. **No se mide en Ω**"]] } },
    { id: "ntc", title: "2. Los de temperatura", paragraphs: [
      "**NTC** quiere decir que la resistencia baja al calentar. No baja parejo: en frío cambia muchísimo y en caliente, poco. En la moto del simulador el del aceite va de unos 2.650 Ω a 20 °C a unos 220 Ω a 100 °C.",
      "Por eso un error chico de resistencia importa más en caliente. Con 50 Ω de más por una ficha sulfatada, a 20 °C la lectura casi no cambia, y a 100 °C se equivoca varios grados.",
      "**Prueba rápida:** desconectarlo tiene que llevar la lectura al frío extremo, cerca de −40 °C. Unir sus dos cables, al calor extremo. Si la central responde a los dos, ella y los cables están bien: el sospechoso es el sensor.",
    ], figure: "ntc" },
    { id: "posicion", title: "3. Los de posición", paragraphs: [
      "El clásico es una pista de carbón y un cursor que la recorre. Se gasta donde más se usa: apenas por encima del ralentí. Al pasar por ahí la señal salta, y el motor tironea justo al empezar a acelerar.",
      "El tester lo disimula. Se ve mejor con el osciloscopio, moviéndolo despacio: tiene que dibujar una rampa limpia, sin dientes.",
      "Los modernos no tienen contacto: leen un imán. No se gastan, y no se pueden medir en ohmios.",
    ] },
    { id: "presion", title: "4. Presión y masa de aire: dos maneras de saber lo mismo", paragraphs: [
      "El motor necesita saber cuánto aire entró. **Con un sensor de presión** la central lo deduce: presión, vueltas, temperatura y una tabla. **Con un medidor de masa** lo mide directamente: un hilo caliente que el aire enfría, y cuánta corriente hace falta para mantenerlo.",
      "Fallan distinto. El de presión no se da cuenta si las válvulas cierran mal, pero **cuenta** el aire que entra por una rajadura, porque sube la presión. El de masa mide perfecto lo que pasa por él, y **no ve** lo que entra después.",
      "Una misma manguera rota da mezcla pobre en un auto con medidor de masa, y solo ralentí acelerado en uno con sensor de presión.",
    ], figure: "aire-falso", note: "El hilo del medidor se ensucia con polvo y con el aceite de algunos filtros. Se limpia con un producto específico, sin tocarlo. Un soplo de compresor lo rompe." },
    { id: "oxigeno", title: "5. Oxígeno: el que avisa y el que mide", paragraphs: [
      "La sonda **común** genera su propia tensión: cerca de 0,9 V si falta oxígeno (rica) y 0,1 V si sobra (pobre). En el medio cambia de golpe. Dice “rica” o “pobre”, no cuánto. La central va y viene, y la señal oscila: eso es estar sana.",
      "La **de banda ancha**, o sonda de mezcla, mide cuánto. Por eso sus tensiones son estables, como los 2,2 y 1,8 V del auto del simulador. Buscarle la oscilación de la otra es un error frecuente.",
      "Las dos necesitan estar a varios cientos de grados. El calefactor las pone a trabajar en segundos. Si falla, la central tarda mucho en empezar a corregir y el consumo sube.",
    ] },
    { id: "ruedas", title: "6. Velocidad de rueda: por qué no se mide en ohmios", paragraphs: [
      "El inductivo antiguo es una bobina: se mide en Ω, y no da señal por debajo de unos pocos kilómetros por hora. El **activo** tiene un circuito adentro. Consume unos **7 miliamperios** o unos **14**, según el polo que tenga enfrente. El módulo tiene una resistencia en el camino y ve esos escalones como tensión: con 100 Ω, 0,7 y 1,4 V.",
      "Los dos pueden tener dos cables y verse iguales. Si medís ohmios en un activo vas a leer cualquier cosa y a condenar uno sano. Mirá primero si le llegan los 12 V.",
    ], figure: "corona" },
    { id: "actuadores", title: "7. Los actuadores y el mando por masa", paragraphs: [
      "La mayoría recibe 12 V fijos, y la central cierra el circuito del lado de la masa. Es más barato y más seguro: un cable de mando que toca la chapa enciende el actuador, pero no quema la central.",
      "Muchos no están prendidos o apagados, sino en el medio. La central los conecta y desconecta cientos de veces por segundo, y cambia **qué parte del tiempo** están conectados. Se llama ciclo de trabajo o PWM. El tester muestra un promedio: 6 V no es una falla, puede ser la mitad del tiempo.",
    ], figure: "inyector-tiempo" },
    { id: "plausible", title: "8. Cuando el sensor miente bien", paragraphs: [
      "Los límites de la central atrapan lo imposible. Las más nuevas también hacen **pruebas de coherencia**: comparan la temperatura del agua y la del aire después de una noche, o el pedal contra su gemelo. Aun así, muchos errores pasan.",
      "Tu ventaja es que vos podés tocar el motor y mirar el termómetro de la pared. Toda la búsqueda de un sensor que miente se resume en una pregunta: **¿qué debería decir ahora?**",
    ], figure: "miente" },
    { id: "resuelto", title: "9. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Un auto tironea al salir de los semáforos. Sin luz ni códigos.",
      "**Datos en vivo.** Todo razonable. El acelerador, suelto, 0 %. A fondo, 100 %.",
      "**Qué pienso.** Los extremos están bien. La queja es apenas pisar: hay que mirar el recorrido, no los topes.",
      "**Osciloscopio.** Contacto, motor apagado, y piso muy despacio. La rampa sube limpia y, cerca del 12 %, cae a cero por un instante y vuelve.",
      "**La causa.** La pista gastada justo ahí. Dura menos que lo que la central exige para guardar un código.",
      "**El cierre.** Sensor nuevo, y la misma prueba: rampa entera. Con el tester nunca se habría visto.",
    ] },
    { id: "errores", title: "10. Errores comunes", paragraphs: [], table: { head: ["Error", "Por qué"], rows: [["Medir la señal sin comprobar antes 5 V y masa", "Un sensor sin alimentación siempre parece roto"], ["Medir en Ω un sensor con electrónica", "El número no significa nada"], ["Probar la central metiéndole 12 V en una entrada", "Está hecha para 5"], ["Cambiar el sensor que nombra el código sin mirar la ficha", "La mitad de las veces es la ficha"], ["Juzgar una sonda en frío", "No funciona hasta calentarse"]] } },
  ],
  sources: [
    { text: "Aftermarketonline: sensores de rueda activos y magnetorresistivos.", url: "https://aftermarketonline.net/active-and-magneto-resistive-sensors/" },
    { text: MANUAL_SOURCE },
  ],
};

export const inyeccion: Chapter = {
  slug: "inyeccion",
  title: "Inyección, mezcla y corrección",
  summary: "Cómo calcula y cómo se corrige.",
  lessons: ["mezcla-sensores", "nafta-ralenti", "sensores-moto"],
  intro: OWN_INTRO,
  sections: [
    { id: "lambda", title: "1. La mezcla justa", paragraphs: [
      "Para quemar 1 kilo de nafta hacen falta unos **14,7 kilos de aire**. En volumen impresiona más: un litro de nafta necesita unos 9.000 litros de aire.",
      "Se usa un número para no repetir la cuenta: **lambda**. 1 es la mezcla justa, menos de 1 es rica y más de 1 es pobre. El motor da más fuerza cerca de 0,88 y consume menos cerca de 1,05. El catalizador, en cambio, solo trabaja bien en 1. Por eso los motores con catalizador viven ahí.",
    ] },
    { id: "calculo", title: "2. Cuánto tiempo abrir el inyector", paragraphs: [
      "El inyector es una canilla que se abre o se cierra: no hay medias tintas. Con presión constante, la cantidad depende solo del **tiempo**. En ralentí son unos 2 milésimos de segundo; a fondo, más de 10.",
      "La central parte del aire medido, calcula un tiempo base y lo ajusta: más si el motor está frío, más al acelerar de golpe, cero al soltar el pedal en bajada, y un poco más si la batería está baja, porque el inyector tarda en abrir.",
    ], figure: "inyector-tiempo", note: "Por eso una batería floja puede dar mezcla pobre y códigos que no tienen que ver con la nafta." },
    { id: "lazo", title: "3. Lazo abierto y lazo cerrado", paragraphs: [
      "Con el motor frío o a fondo, la central calcula y no mira el resultado: **lazo abierto**. Ya caliente y a velocidad tranquila, mira la sonda y corrige: **lazo cerrado**.",
      "Una falla que aparece solo en lazo cerrado señala a la sonda o a lo que ella ve. Una que está siempre señala al cálculo, a la presión o a la mecánica.",
    ], figure: "lazo" },
    { id: "trims", title: "4. Corrección corta y larga", paragraphs: [
      "Los escáneres suelen mostrar dos números. La **corta** cambia todo el tiempo. La **larga** es lo que la central aprendió: si la corta pasa días en +10, la larga sube a +10 y la corta vuelve a 0. **Se suman las dos.**",
      "Se muestran en porcentaje, donde 0 es neutro, o como factor, donde 1 es neutro. En el auto del simulador es un factor: 1,25 equivale a +25 %.",
    ], table: { head: ["Suma", "Lectura"], rows: [["Entre −10 y +10 %", "Normal"], ["+10 a +25 %", "Hay un problema en marcha, aunque no haya luz"], ["Más de +25 %", "Código de mezcla pobre"], ["Menos de −20 %", "Código de mezcla rica"]] }, note: "Un auto que tuvo una falla la lleva aprendida. Después de reparar, reiniciá los valores aprendidos o dale unos kilómetros." },
    { id: "mapa", title: "5. Leer la corrección como un mapa", paragraphs: [
      "La corrección dice cuánto falta; **cuándo** falta dice por qué. Medí en ralentí, a 2.500 vueltas y con carga.",
    ], table: { head: ["Ralentí", "Acelerado", "Con carga", "Pensar en"], rows: [["Alta", "Normal", "Normal", "Entrada de aire: pesa mucho cuando entra poco"], ["Normal o algo alta", "Alta", "Muy alta", "Falta presión o caudal de nafta"], ["Alta", "Alta", "Alta", "Medidor de aire que cuenta de menos"], ["Baja", "Normal", "Normal", "Un inyector que gotea, o vapores del tanque"], ["Baja", "Baja", "Baja", "Presión alta, o un sensor de temperatura que dice frío"]] }, figure: "aire-falso", note: "Es una guía, no una ley. La corrección es un síntoma: siempre se confirma con la prueba directa, sea humo, manómetro o medida." },
    { id: "nafta", title: "6. La línea de nafta", paragraphs: [
      "La bomba da de más y el **regulador** devuelve el sobrante para mantener la presión. En muchos vehículos los dos están dentro del tanque, y sale un solo caño.",
      "**Presión sin caudal** es una trampa conocida. Una bomba gastada, o un filtro tapado, pueden llegar a la presión con el motor quieto y no sostenerla cuando se pide. Por eso se miden las dos cosas, y la presión también en marcha y acelerando.",
      "Al apagar, la presión tiene que mantenerse un rato. Si cae enseguida, hay una válvula que no retiene o un inyector que gotea, y el auto va a arrancar mal en caliente.",
    ], figure: "linea-nafta" },
    { id: "inyector", title: "7. Probar un inyector", paragraphs: [], table: { head: ["Prueba", "Qué descarta", "Qué no ve"], rows: [["Resistencia, 10 a 13 Ω **(simulador)**", "Bobina cortada o en corto", "Suciedad"], ["Escucharlo con un destornillador", "Que no se mueva", "Que tire mal"], ["Cruzarlo con otro cilindro", "Que sea del cableado", "Nada: es la más concluyente en el auto"], ["Banco de limpieza", "Caudal y forma del chorro", "Exige desmontar"]] } },
    { id: "ralenti", title: "8. Quién sostiene el ralentí", paragraphs: [
      "Con el acelerador cerrado, alguien tiene que dejar pasar el aire justo. En las motos y autos con cable, una **válvula de ralentí** en un paso paralelo. Con acelerador electrónico, la propia mariposa.",
      "La central mantiene las vueltas mirando el resultado, y también usa la chispa: adelantarla o atrasarla actúa más rápido que el aire. Por eso, al buscar un ralentí inestable, el avance en los datos en vivo es una buena pista: si salta mucho, la central está peleando contra algo.",
      "Después de limpiar o cambiar la mariposa, muchos autos necesitan **aprender de nuevo** el punto de reposo. Lo dice el manual.",
    ], figure: "ralenti" },
    { id: "emisiones", title: "9. El catalizador y la segunda sonda", paragraphs: [
      "El catalizador convierte lo que queda sin quemar en gases menos dañinos. Es una esponja de cerámica con metales preciosos. La mata el calor de la nafta sin quemar: por eso un fallo de encendido no espera.",
      "Hay una sonda antes, para corregir, y otra después, para vigilarlo. Si la de atrás empieza a oscilar igual que la de adelante, el catalizador ya no trabaja. Antes de cambiarlo, asegurate de haber arreglado lo que lo arruinó.",
    ] },
    { id: "resuelto", title: "10. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Luz del motor, P0171. Ya cambiaron la sonda.",
      "**Corrección.** Ralentí, +31 %. A 2.500 vueltas, +9 %. Con carga, +4 %.",
      "**Qué pienso.** Mejora mucho al acelerar: entra aire que nadie mide. La presión de nafta puede esperar.",
      "**Humo.** Sale una hebra por debajo de la admisión, donde no se ve. La manguera del servofreno tiene una rajadura en el codo.",
      "**Confirmar antes de comprar.** La aprieto con la mano y miro el escáner: la corrección baja a +6 % en segundos.",
      "**El cierre.** Una manguera. Borro, y a los veinte kilómetros la larga volvió a +2 %. La sonda vieja estaba sana: era la que venía avisando.",
    ] },
    { id: "errores", title: "11. Errores comunes y seguridad", paragraphs: [
      "**Nafta a presión.** Descargala antes de abrir la línea, con la llave cortada, trapo, guantes y anteojos. Matafuego a mano.",
      "**Nunca pruebes un inyector o una bujía cerca de nafta suelta.**",
    ], table: { head: ["Error", "Por qué"], rows: [["Cambiar la sonda por un código de mezcla", "Es el testigo, no el culpable"], ["Buscar entradas de aire rociando nafta", "Es la forma clásica de incendiar un auto. Se usa humo"], ["Medir solo la presión en ralentí", "La falla aparece cuando pide más"], ["Ignorar la corrección larga", "Esconde el problema aprendido"]] } },
  ],
  sources: [
    { text: "Vehicle Service Pros: la corrección de mezcla es un síntoma, no un diagnóstico.", url: "https://www.vehicleservicepros.com/service-repair/article/55415459/reading-fuel-trim-in-the-modern-service-bay" },
    { text: "Gears Magazine: usar la corrección de mezcla para diagnosticar.", url: "https://gearsmagazine.com/magazine/put-fuel-trim-to-work-for-you/" },
    { text: MANUAL_SOURCE }, { text: ARIAS_SOURCE },
  ],
};

export const escaner: Chapter = {
  slug: "escaner",
  title: "Escáner y códigos de falla",
  summary: "Cómo decide una central que algo falla.",
  lessons: ["escaner", "luz-de-falla", "escaner-moto"],
  intro: OWN_INTRO,
  sections: [
    { id: "norma", title: "1. Por qué todos los autos hablan parecido", paragraphs: [
      "En los noventa, Estados Unidos obligó a que cualquier taller pudiera leer las fallas que aumentan la contaminación. Así nació **OBD II**: un conector igual para todos, códigos comunes y datos básicos. Europa lo siguió con EOBD, y otros mercados después.",
      "La norma cubre lo que afecta las **emisiones**. Airbag, ABS, dirección o tablero quedan a criterio de cada fabricante. Por eso un lector barato lee el motor de cualquier auto y no ve el resto, y un escáner profesional necesita saber qué auto tiene enfrente.",
    ], figure: "conector-diagnostico" },
    { id: "codigo", title: "2. Leer un código por partes", paragraphs: ["Tomemos **P0302**."], table: { head: ["Parte", "En P0302", "Qué dice"], rows: [["Letra", "P", "Área: P motor y transmisión, B carrocería, C chasis, U red"], ["Primer número", "0", "0 es común a todos. 1 suele ser propio del fabricante"], ["Segundo", "3", "Subsistema: 1 y 2, aire y nafta; 3, encendido; 4, emisiones; 5, ralentí y velocidad"], ["Los dos últimos", "02", "La falla puntual: cilindro 2"]] }, note: "Un código P1 o de otra marca, buscado en internet sin aclarar el auto, puede significar cualquier otra cosa." },
    { id: "decide", title: "3. Cómo decide la central", paragraphs: [
      "Hay tres clases de prueba, y saber cuál fue cambia lo que buscás:",
    ], steps: ["**De límites.** La tensión está fuera de lo posible. Es eléctrica: cable, ficha o sensor. Son los códigos “señal alta” y “señal baja”.", "**De coherencia.** El valor es posible pero no combina con otros. Son los de “rango o rendimiento” y “no coinciden”.", "**De funcionamiento.** La central hace algo y mira el resultado. Fallo de encendido, mezcla, catalizador. No dicen qué pieza es, sino **qué salió mal**."], figure: "umbral" },
    { id: "pendiente", title: "4. Pendiente, confirmado y permanente", paragraphs: [
      "Para no asustar por un tropiezo, muchas fallas se guardan primero como **pendientes**, sin luz. Si se repiten en el viaje siguiente pasan a **confirmadas** y se prende la luz. Las graves la prenden enseguida.",
      "Un pendiente es oro para el diagnóstico: es una falla que la central ya vio y el conductor todavía no.",
      "En los autos más nuevos hay **permanentes**, que el escáner no puede borrar. Se van solos cuando la central comprueba que ya no falla. Sirven para que nadie esconda una falla borrando antes de una inspección.",
    ] },
    { id: "foto", title: "5. La foto del momento", paragraphs: [
      "Al guardar un código, la central guarda también una **foto congelada**: vueltas, velocidad, temperatura, carga. Es lo primero que hay que leer, y se pierde al borrar.",
      "“P0171 a 780 vueltas, detenido y caliente” y “P0171 a 3.400 vueltas y 110 km/h” son dos fallas distintas con el mismo código.",
    ], note: "Anotá o sacale una foto a todo antes de borrar. Es la regla más importante de este capítulo." },
    { id: "monitores", title: "6. Monitores: qué se probó y qué no", paragraphs: [
      "Algunas pruebas necesitan condiciones: catalizador, sondas, vapores. El escáner muestra cuáles ya se completaron.",
      "Al borrar, vuelven todas a “incompleto”. Un auto sin códigos y con los monitores sin completar no está sano: **recién lo borraron**. Mirá eso al comprar un usado.",
    ] },
    { id: "lampara", title: "7. Sin escáner: la luz que parpadea", paragraphs: [
      "Las motos chicas usan la luz de falla como pantalla. En la del simulador, los largos valen 10 y los cortos 1 **(simulador)**. Otras marcas cuentan distinto. El principio es el mismo: la central tiene un número y una sola lámpara para decirlo.",
      "La luz tiene que encenderse al poner la llave. Si no lo hace, no hay forma de que avise nada. En un usado, puede ser casualidad o que alguien la haya sacado.",
    ], figure: "parpadeo" },
    { id: "k", title: "8. De la línea K a CAN", paragraphs: [
      "La **línea K** es un cable solo, a unos 10.400 bits por segundo. Alcanza para códigos y unos pocos datos: por eso los gráficos van a los saltos. **CAN** va cincuenta veces más rápido.",
      "Tenelo en cuenta con los datos en vivo. Si pedís veinte valores por línea K, cada uno se actualiza cada varios segundos. Elegí dos o tres. Una falla de un instante no se ve en ningún escáner: para eso está el osciloscopio.",
    ], figure: "linea-k" },
    { id: "activas", title: "9. Pruebas activas y dividir en dos", paragraphs: [
      "Con el escáner podés ordenar que se mueva un actuador. Divide el problema: si el ventilador gira cuando lo ordenás, el motor, el relé y los cables están bien, y falta averiguar por qué la central no lo prende sola. Será un sensor, y no el ventilador.",
    ], note: "Antes de accionar algo, asegurate de que no haya manos cerca. Un ventilador o una mariposa mandados desde el escáner no avisan." },
    { id: "metodo", title: "10. Un método con el escáner", paragraphs: [], steps: ["Leé **todos** los módulos, no solo el motor.", "Anotá códigos, estado y foto congelada.", "Ordenalos: primero tensión de batería y comunicación, después alimentación de sensores, después el resto. Los primeros suelen causar a los otros.", "Mirá los datos en vivo relacionados. ¿Tienen sentido?", "Medí con el tester. El escáner te trajo hasta el circuito; el tester te dice qué pasa en él.", "Repará, borrá, **reproducí las condiciones de la foto** y volvé a leer."] },
    { id: "resuelto", title: "11. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Un auto con cinco luces prendidas. Otro taller pasó presupuesto por ABS, dirección y dos sensores.",
      "**Leer todo.** Once códigos en cuatro módulos. La foto del primero dice: **9,1 V**.",
      "**Qué pienso.** Cuatro módulos no se rompen a la vez. Con 9 V, todos se quejan.",
      "**Batería.** 11,9 V en reposo; al arrancar se cae a 7,8.",
      "**Antes de hacer nada más.** Cargo y pruebo la batería: no sirve. La cambio y borro todo.",
      "**Volver a leer.** Dos arranques en frío y una vuelta. Cero códigos.",
      "**La enseñanza.** El dato que resolvió todo estaba en la foto congelada. Quien borró antes de leer perdió la pista.",
    ] },
    { id: "errores", title: "12. Errores comunes", paragraphs: [], table: { head: ["Error", "Por qué"], rows: [["Borrar antes de anotar", "Se pierden la foto y los monitores"], ["Cambiar la pieza que nombra el código", "Nombra un circuito o un resultado"], ["Creerle a un dato con su código presente", "Puede ser un valor de reemplazo"], ["Empezar por el código más raro", "Empezá por tensión y comunicación"], ["Dar por reparado porque se apagó la luz", "La apagaste vos al borrar"]] } },
  ],
  sources: [
    { text: "California, sección 1968.2: códigos pendientes, confirmados y foto congelada.", url: "https://regulations.justia.com/states/california/title-13/division-3/chapter-1/article-2/section-1968-2/" },
    { text: MANUAL_SOURCE },
  ],
};

export const acelerador: Chapter = {
  slug: "acelerador",
  title: "Acelerador electrónico",
  summary: "Dos señales para una sola decisión.",
  lessons: ["acelerador-electronico"],
  intro: OWN_INTRO,
  sections: [
    { id: "porque", title: "1. Por qué se cortó el cable", paragraphs: [
      "Un cable hace exactamente lo que ordena el pie. Una central puede hacerlo mejor: suavizar un pisotón, sostener el ralentí al prender el aire, cortar fuerza si patina una rueda, mantener la velocidad de crucero. Todo eso, con un solo motor y sin piezas extra.",
      "El precio es que la vida del conductor depende de una señal eléctrica. Todo el diseño del sistema gira alrededor de esa responsabilidad.",
    ], figure: "acelerador" },
    { id: "redundancia", title: "2. La regla de los dos testigos", paragraphs: [
      "Con un sensor no podés saber si miente. Con dos sabés que **alguno** miente, y eso alcanza para actuar con seguridad.",
      "Las dos señales son distintas a propósito. Si fueran iguales, un corto entre los dos cables pasaría inadvertido: marcarían lo mismo. Como una vale el doble que la otra, al unirse quedan las dos iguales y la central lo nota al instante.",
      "Además, cada sensor del pedal tiene **su propia alimentación y su propia masa** **(simulador)**. Una sola falla no puede arruinar los dos.",
    ], figure: "pedal-doble" },
    { id: "cuenta", title: "3. La cuenta que hace la central", paragraphs: [
      "En el pedal: A ÷ 2 tiene que ser igual a B. Con A = 2,80 y B = 1,40, bien. Con A = 3,30 y B = 1,40, la diferencia es 0,25 V: desconfía.",
      "En la mariposa las rectas son otras. A va de 0,8 a 3,9 y B de 1,7 a 4,1. Convertí cada una a porcentaje: con A = 2,35 está al 50 %; B tendría que marcar 2,9.",
      "Hacer esa cuenta a mano, con dos medidas, te dice cuál de las dos está corrida: la que no coincide con la posición real del pedal.",
    ] },
    { id: "motor", title: "4. El motor de la mariposa", paragraphs: [
      "Es un motorcito de continua con engranajes. Un puente de cuatro transistores le da corriente en un sentido o en el otro. Dos **resortes** opuestos lo dejan, sin corriente, apenas abierto: lo justo para que el motor siga andando y el auto pueda moverse.",
      "Ese reposo es una idea de seguridad excelente: si todo falla, no queda ni cerrado ni acelerado.",
      "La alimentación pasa por un relé que maneja la central. Si pierde la confianza, lo corta y deja que trabajen los resortes.",
    ] },
    { id: "niveles", title: "5. Niveles de emergencia", paragraphs: [], table: { head: ["Qué falla", "Qué hace la central"], rows: [["Una señal del pedal", "Usa la otra, con respuesta limitada, o solo ralentí acelerado"], ["Las dos del pedal", "Ignora el pedal"], ["Una señal de la mariposa", "Usa la otra y limita"], ["No se mueve, o se mueve sola", "Corta la alimentación. Quedan los resortes"]] }, note: "Cada fabricante elige sus límites. En el simulador simplificamos: cualquier falla deja unas 1.500 vueltas." },
    { id: "freno", title: "6. El freno manda", paragraphs: ["Si pisás los dos pedales, los sistemas modernos obedecen al freno y cortan el acelerador. Por eso un interruptor de freno mal regulado puede dar síntomas de acelerador: la central cree que estás frenando."] },
    { id: "limpieza", title: "7. Suciedad y aprendizaje", paragraphs: [
      "El borde de la mariposa junta una costra de aceite y hollín. El paso de aire se achica y la central abre más para compensar. Un día se queda sin margen: ralentí inestable, se apaga al frenar, código de ralentí.",
      "Se limpia con producto específico y **sin forzar la mariposa con la mano** si el manual no lo permite: los engranajes son de plástico. Después hay que hacer el aprendizaje de ralentí. Sin ese paso puede quedar acelerado y parece peor que antes.",
    ] },
    { id: "pruebas", title: "8. Las pruebas, paso a paso", paragraphs: ["Con llave, motor parado y todo enchufado. Los valores son los del auto del simulador **(simulador)**."], steps: [
      "**Alimentaciones.** 5 V en cada uno de los dos circuitos del pedal y en el de la mariposa. Si falta uno, seguí ese cable antes de mirar señales.",
      "**Masas.** Menos de 0,2 V en las tres masas de sensores. Una masa sucia corre las señales sin que ninguna parezca imposible.",
      "**Pedal, en cinco puntos.** Suelto, un cuarto, la mitad, tres cuartos y a fondo. Anotá A y B. B tiene que ser la mitad de A en los cinco.",
      "**Mariposa.** Lo mismo, y comprobá que se mueva: se oye y se ve. Si las señales no cambian al pisar, puede no estar moviéndose, y no ser culpa del sensor.",
      "**Motor.** Con la llave cortada y la ficha suelta, entre sus dos pines hay pocos ohmios. OL es un motor cortado.",
      "**Alimentación del motor.** 12 V en el pin que viene del fusible Nº 52. Sin eso, todo lo demás puede estar perfecto y no moverse.",
    ], table: { head: ["Código", "Qué buscás", "Primera medida"], rows: [["Señal baja, una sola", "Cable cortado o a masa, o sensor", "Los 5 V de ese sensor, en su ficha"], ["Señal alta, una sola", "Cable cortado, en la mariposa", "La misma señal en las dos puntas"], ["Las dos de la mariposa a la vez", "Lo que comparten: 5 V o masa", "5 V y masa en el cuerpo"], ["No coinciden", "Sensor corrido, masa sucia o cables que se tocan", "A y B en cinco puntos"], ["No se mueve", "Motor, sus dos cables, o suciedad", "Resistencia del motor"]] } },
    { id: "resuelto", title: "9. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** De vez en cuando no acelera. Lo apaga, lo prende, y anda.",
      "**El escáner.** P2138 guardado: no coinciden las señales del pedal. Foto: 45 km/h, 30 °C.",
      "**Datos en vivo.** A y B perfectas, en todo el recorrido.",
      "**Qué pienso.** Va y viene. Un sensor gastado fallaría siempre en el mismo punto. Esto parece un contacto.",
      "**Prueba.** Grafico A y B y muevo la ficha del pedal con la mano. B cae a 0,1 V y vuelve.",
      "**La causa.** Un pin de la ficha, abierto. El pie la golpeaba al subir.",
      "**El cierre.** Se cierra el pin, se asegura la ficha. El módulo de pedal que habían cotizado estaba sano.",
    ] },
    { id: "errores", title: "10. Errores comunes y seguridad", paragraphs: [
      "**No metas los dedos en la mariposa con la llave puesta.** Puede cerrarse de golpe, con fuerza para lastimar.",
      "**No “engañes” señales con resistencias** para sacar el modo de emergencia. Es el sistema que evita que el auto acelere solo.",
    ], table: { head: ["Error", "Por qué"], rows: [["Medir solo con el pedal suelto", "Las dos señales pueden coincidir ahí y separarse a la mitad"], ["Cambiar el cuerpo sin mirar el fusible", "Sin alimentación parece roto"], ["No hacer el aprendizaje", "Vuelve por ralentí alto"]] } },
  ],
  sources: [{ text: MANUAL_SOURCE }],
};

export const absDireccion: Chapter = {
  slug: "abs-direccion",
  title: "ABS y dirección eléctrica",
  summary: "Contar pulsos y medir esfuerzo.",
  lessons: ["abs-ruedas", "direccion-electrica"],
  intro: OWN_INTRO,
  sections: [
    { id: "patinar", title: "1. Qué es patinar", paragraphs: [
      "Una rueda que frena gira siempre un poco más lento que lo que avanza el auto. Esa diferencia se llama **deslizamiento**. Con un 10 a 20 % el neumático agarra al máximo. Al 100 %, bloqueada, agarra menos y, sobre todo, **no dirige**.",
      "El ABS no existe para frenar en menos metros, aunque muchas veces lo logra. Existe para que puedas esquivar mientras frenás. En ripio o nieve suelta puede incluso alargar la frenada, porque una rueda bloqueada hace una cuña.",
    ], figure: "abs-ciclo" },
    { id: "ciclo", title: "2. Mantener, aflojar, apretar", paragraphs: [
      "El módulo ve que una rueda se frena mucho más rápido que las demás. Cierra una válvula y **mantiene** la presión. Si sigue cayendo, abre otra y **afloja**. Cuando la rueda recupera, una bomba devuelve el líquido y **aprieta** otra vez. Todo eso, unas diez veces por segundo: es la vibración que se siente en el pedal.",
      "Al arrancar el auto hace un autotest. El ruido corto que se oye a los pocos metros es normal.",
    ] },
    { id: "velocidad", title: "3. De pulsos a kilómetros por hora", paragraphs: [
      "Supongamos una corona de 48 polos y una rueda que recorre 1,8 metros por vuelta. A 40 km/h, que son 11,1 metros por segundo, da 6,2 vueltas por segundo: unos **300 pulsos por segundo**.",
      "Si falta un pulso por vuelta, el módulo ve que esa rueda “se frena” seis veces por segundo. A baja velocidad puede creer que se bloquea y activar el ABS al llegar al semáforo: el pedal vibra sin motivo. Es el síntoma clásico de una corona dañada.",
    ], figure: "corona-rota" },
    { id: "sensor", title: "4. Probar un sensor activo", paragraphs: [], steps: ["Ficha conectada y llave puesta: 12 V en la ida y 0,6 a 0,8 V o el doble en la vuelta, según el polo que tenga enfrente.", "Girá la rueda muy despacio con la mano. La vuelta tiene que saltar entre los dos valores.", "Si no salta, separá: alimentación, cables, sensor.", "Con osciloscopio, girala parejo y buscá huecos.", "En los datos en vivo, comparala con las otras tres."], note: "Un sensor activo **no se mide en ohmios**. Y no acerques imanes a un rulemán con corona: se arruina." },
    { id: "ruleman", title: "5. El rulemán tiene un lado", paragraphs: ["La corona magnética va en uno de los dos frentes del rulemán. Montado al revés, el auto anda perfecto y el ABS no recibe nada. Se comprueba antes de prensarlo, con una tarjeta detectora o viendo si el frente junta limaduras finas. Es un error frecuente después de cambiar un rulemán."] },
    { id: "mas", title: "6. Lo que se construyó encima", paragraphs: ["Con las cuatro velocidades y una bomba que frena sola, aparecieron el **control de tracción**, que frena la rueda que patina al acelerar, y el **control de estabilidad**, que frena una rueda para corregir un derrape. Este último suma un sensor de giro del auto y uno de ángulo del volante. Por eso una falla de rueda suele prender dos o tres luces."] },
    { id: "eps", title: "7. Ayudar con electricidad", paragraphs: [
      "La dirección hidráulica usa una bomba que gira siempre, aunque vayas derecho. La eléctrica consume solo cuando ayuda, y ahorra nafta. Además puede ayudar distinto según la velocidad: mucho para estacionar, poco en la ruta, para que el volante no quede nervioso.",
      "Para eso necesita saber la velocidad, que le llega por la red. Si no llega, muchos módulos dejan una asistencia fija.",
    ] },
    { id: "par", title: "8. El sensor de par por dentro", paragraphs: [
      "La columna tiene un tramo flexible, una **barra de torsión**. Al hacer fuerza se retuerce unos pocos grados, y el sensor mide ese ángulo. No mide cuánto giraste, sino **cuánto te está costando**.",
      "Las dos señales en espejo son la misma idea que el pedal: dos testigos. La suma constante de 5 V detecta cualquier corrimiento. Ejemplo: principal 3,4 y secundaria 2,5 suman 5,9. Con el volante quieto y sin tocar, la que no marca 2,5 es la que miente.",
    ], figure: "par-espejo", note: "Un sensor corrido puede hacer que el auto tire para un lado con el volante suelto: el motor ayuda a una fuerza que nadie hace." },
    { id: "motor", title: "9. El motor sin escobillas", paragraphs: [
      "Tiene tres bobinas fijas y un imán que gira. El módulo las enciende en orden, y necesita saber dónde está el rotor: para eso hay un sensor de ángulo. Las tres fases son iguales, y esa simetría es la prueba: **las tres medidas entre pares tienen que coincidir**.",
      "Consume decenas de amperios al estacionar. Una batería floja o un mal contacto en su fusible aparece primero como dirección que se endurece al maniobrar.",
    ], figure: "motor-trifasico" },
    { id: "calor", title: "10. Dura no siempre es rota", paragraphs: ["Si maniobrás mucho seguido, el módulo se calienta y baja la ayuda para protegerse. Vuelve solo al enfriarse. Antes de medir, preguntale al cliente **cuándo** se pone dura. Y mirá la presión de los neumáticos: con poca, cualquier dirección es pesada."] },
    { id: "resuelto", title: "11. Un diagnóstico resuelto", paragraphs: [
      "**La queja.** Al frenar suave, llegando a los semáforos, el pedal vibra y hace ruido. Sin luces.",
      "**El escáner.** Sin códigos. Grafico las cuatro ruedas y freno despacio en una calle vacía.",
      "**Qué veo.** Por debajo de 10 km/h, la delantera derecha tiene caídas breves a cero, una por vuelta.",
      "**Osciloscopio.** Pulsos parejos y un hueco repetido.",
      "**Qué pienso.** El módulo no alcanza a darlo por falla y lo interpreta como una rueda que se bloquea. Sensor sano, corona dañada.",
      "**Al desarmar.** La corona tiene un golpe: hace un año cambiaron el semieje.",
      "**El cierre.** Rulemán nuevo con su corona, bien orientado. Misma calle, misma frenada: cuatro líneas parejas.",
    ] },
    { id: "errores", title: "12. Errores comunes y seguridad", paragraphs: [
      "**Son sistemas de los que depende la vida.** Después de intervenir, probá a baja velocidad en un lugar vacío.",
      "**Purgar un ABS** puede exigir el escáner para mover sus válvulas. Seguí el procedimiento del manual.",
      "**No golpees la columna ni la cremallera.** El sensor de par es una pieza de precisión.",
    ], table: { head: ["Error", "Por qué"], rows: [["Medir en Ω un sensor activo", "Condena uno sano"], ["Montar el rulemán al revés", "Sin corona enfrente no hay señal"], ["Cambiar la cremallera sin medir los cables", "Es la pieza más cara y casi nunca la primera"], ["Usar una rueda de otra medida", "Gira a otra velocidad y el módulo lo toma como falla"], ["No calibrar el centro del volante", "Tira para un lado"]] } },
  ],
  sources: [
    { text: "Aftermarketonline: sensores de rueda activos y magnetorresistivos.", url: "https://aftermarketonline.net/active-and-magneto-resistive-sensors/" },
    { text: "Gears Magazine: sensores de velocidad avanzados.", url: "https://gearsmagazine.com/magazine/advanced-speed-sensors-part-2/" },
    { text: MANUAL_SOURCE },
  ],
};
