import { auConnectors, auParts, auWires, type AuPartId, type AuSystem } from "./au-circuit.ts";
import { fiConnectors, fiParts, fiWires, type FiPartId } from "./fi-circuit.ts";

/* Circuitos de arranque, freno, giros, bocina, carga, faro y encendido de una 150 genérica con arranque eléctrico. Los valores sin manual son de práctica. */
export type PartId = AuPartId | FiPartId | "bateria" | "rele" | "fusible15" | "llave" | "fusible10" | "boton" | "embrague" | "diodo" | "neutro" | "testigo" | "motor"
  | "fusible5" | "frenoDel" | "frenoTras" | "stop" | "destellador" | "conmutador" | "giroDI" | "giroDD" | "giroTI" | "giroTD" | "testigoGiro" | "botonBocina" | "bocina"
  | "alternador" | "regulador" | "conmutadorFaro" | "faro" | "luzTablero" | "testigoAlta"
  | "icm" | "captador" | "bobinaEnc" | "bujia"
  | "reglajeAdm" | "reglajeEsc" | "valvulaAdm" | "valvulaEsc" | "segmentos" | "juntaCulata" | "distribucion" | "tensor" | "retenes" | "camara"
  | "levas" | "culata" | "guias" | "piston" | "cilindro";

export type System = "arranque" | "luces" | "carga" | "encendido" | "mecanica" | "fi-sensores" | "fi-alimentacion" | AuSystem;

/* `action` y `done`: para los trabajos de motor, que no son un simple cambio de pieza. */
export const parts: Record<PartId, { name: string; pins: Record<string, string>; note: string; action?: string; done?: string }> = {
  ...fiParts,
  ...auParts,
  bateria: { name: "Batería", pins: { "+": "Positivo", "-": "Negativo" }, note: "12 V – 6 Ah" },
  rele: { name: "Relé de arranque", pins: { B: "Cable de batería", M: "Cable del motor", F: "Rojo", C: "Rojo/Blanco", "S+": "Amarillo/Rojo", "S-": "Verde/Rojo" }, note: "La bobina cierra el contacto entre B y M" },
  fusible15: { name: "Fusible principal", pins: { 1: "Entrada", 2: "Salida" }, note: "15 A" },
  llave: { name: "Llave de contacto", pins: { BAT1: "Rojo", BAT2: "Rojo/Negro" }, note: "Une los dos cables en ON" },
  fusible10: { name: "Fusible secundario", pins: { 1: "Rojo/Negro", 2: "Negro" }, note: "10 A" },
  boton: { name: "Botón de arranque", pins: { IG: "Negro", ST: "Amarillo/Rojo" }, note: "Une los dos cables al pulsar" },
  embrague: { name: "Interruptor del embrague", pins: { 1: "Verde/Rojo", 2: "Verde" }, note: "Cierra con la maneta apretada" },
  diodo: { name: "Diodo del punto muerto", pins: { A: "Verde/Rojo", K: "Verde claro/Rojo" }, note: "Deja pasar en un solo sentido" },
  neutro: { name: "Interruptor de punto muerto", pins: { 1: "Verde claro/Rojo" }, note: "Une el cable a masa en punto muerto" },
  testigo: { name: "Testigo de punto muerto", pins: { 1: "Negro", 2: "Verde claro/Rojo" }, note: "12 V – 3 W" },
  motor: { name: "Motor de arranque", pins: { "+": "Cable de potencia" }, note: "Su carcasa es la masa" },
  fusible5: { name: "Fusible de giros", pins: { 1: "Rojo/Negro", 2: "Negro/Azul" }, note: "5 A" },
  frenoDel: { name: "Interruptor del freno delantero", pins: { 1: "Negro", 2: "Verde/Amarillo" }, note: "Cierra al apretar la maneta" },
  frenoTras: { name: "Interruptor del freno trasero", pins: { 1: "Negro", 2: "Verde/Amarillo" }, note: "Cierra al pisar el pedal" },
  stop: { name: "Lámpara de freno y posición", pins: { F: "Verde/Amarillo", P: "Amarillo", G: "Verde" }, note: "12 V – 21/5 W. El freno usa la batería; la posición, el alternador" },
  destellador: { name: "Relé de giros", pins: { B: "Negro/Azul", L: "Gris", E: "Verde" }, note: "Conecta y corta la salida gris" },
  conmutador: { name: "Mando de giros", pins: { I: "Naranja", C: "Gris", D: "Celeste" }, note: "Une el gris con el lado elegido" },
  giroDI: { name: "Giro delantero izquierdo", pins: { 1: "Naranja", 2: "Verde" }, note: "12 V – 16 W" },
  giroDD: { name: "Giro delantero derecho", pins: { 1: "Celeste", 2: "Verde" }, note: "12 V – 16 W" },
  giroTI: { name: "Giro trasero izquierdo", pins: { 1: "Naranja", 2: "Verde" }, note: "12 V – 16 W" },
  giroTD: { name: "Giro trasero derecho", pins: { 1: "Celeste", 2: "Verde" }, note: "12 V – 16 W" },
  testigoGiro: { name: "Testigo de giros", pins: { 1: "Naranja", 2: "Celeste" }, note: "12 V – 3 W. Cierra su circuito por las lámparas del otro lado" },
  botonBocina: { name: "Botón de bocina", pins: { BAT3: "Negro", HO: "Verde claro" }, note: "Une los dos cables al pulsar" },
  bocina: { name: "Bocina", pins: { 1: "Negro", 2: "Negro/Verde" }, note: "Suena con tensión de batería entre sus terminales" },
  alternador: { name: "Alternador", pins: { W: "Blanco", Y: "Amarillo", G: "Verde" }, note: "Bobina de carga: 0,3 a 1,1 Ω. Bobina de luces: 0,1 a 1,0 Ω. Se miden desconectadas, contra masa" },
  regulador: { name: "Regulador/rectificador", pins: { B: "Rojo/Blanco", W: "Blanco", Y: "Amarillo", G: "Verde" }, note: "Carga la batería con continua y limita la alterna de las luces a 12–13 V" },
  conmutadorFaro: { name: "Cambio de luces", pins: { HI: "Azul", HL: "Amarillo", LO: "Blanco" }, note: "Une el amarillo con la alta o con la baja" },
  faro: { name: "Lámpara del faro", pins: { H: "Azul", L: "Blanco", G: "Verde" }, note: "12 V – 35/35 W, con corriente alterna" },
  luzTablero: { name: "Luces del tablero", pins: { 1: "Amarillo", 2: "Verde" }, note: "Dos lámparas de 12 V – 2 W" },
  icm: { name: "Módulo de encendido (CDI)", pins: { C: "Negro/Amarillo", P: "Azul/Amarillo", G: "Verde", B: "Rojo/Negro" }, note: "Con batería y la señal del captador, descarga en la bobina" },
  captador: { name: "Captador", pins: { P: "Azul/Amarillo" }, note: "Pico mínimo: 0,7 V al dar arranque. Su carcasa es la masa" },
  bobinaEnc: { name: "Bobina de encendido", pins: { P: "Negro/Amarillo", HT: "Cable de bujía" }, note: "Pico mínimo en el primario: 100 V al dar arranque" },
  bujia: { name: "Bujía", pins: { T: "Capuchón" }, note: "Separación: 0,8 a 0,9 mm. Hace masa por la rosca" },
  reglajeAdm: { name: "Reglaje de admisión", pins: {}, note: "Holgura con motor frío: 0,08 mm", action: "Reglar a 0,08 mm", done: "Reglé la válvula de admisión" },
  reglajeEsc: { name: "Reglaje de escape", pins: {}, note: "Holgura con motor frío: 0,12 mm", action: "Reglar a 0,12 mm", done: "Reglé la válvula de escape" },
  valvulaAdm: { name: "Válvula de admisión", pins: {}, note: "Tiene que cerrar contra su asiento", action: "Cambiar la válvula y asentarla", done: "Cambié y asenté la válvula de admisión" },
  valvulaEsc: { name: "Válvula de escape", pins: {}, note: "Trabaja muy caliente", action: "Cambiar la válvula y asentarla", done: "Cambié y asenté la válvula de escape" },
  segmentos: { name: "Segmentos", pins: {}, note: "Abertura: límite 0,40 mm", action: "Cambiar los segmentos", done: "Cambié los segmentos" },
  levas: { name: "Árbol de levas", pins: {}, note: "Lóbulos: límite 32,96 mm admisión y 32,85 mm escape", action: "Cambiar el árbol de levas", done: "Cambié el árbol de levas" },
  culata: { name: "Culata", pins: {}, note: "Alabeo máximo: 0,05 mm", action: "Rectificar la cara de la culata", done: "Rectifiqué la culata" },
  guias: { name: "Guías de válvula", pins: {}, note: "Interior: límite 5,04 mm", action: "Cambiar las guías y rectificar los asientos", done: "Cambié las guías y rectifiqué los asientos" },
  piston: { name: "Pistón", pins: {}, note: "Diámetro: límite 57,20 mm", action: "Cambiar el pistón y los segmentos", done: "Cambié el pistón y los segmentos" },
  cilindro: { name: "Cilindro", pins: {}, note: "Diámetro: 57,30 mm; límite 57,40 mm", action: "Rectificar el cilindro y poner pistón sobremedida", done: "Rectifiqué el cilindro y puse pistón sobremedida" },
  juntaCulata: { name: "Junta de culata", pins: {}, note: "Sella entre el cilindro y la culata", action: "Cambiar la junta", done: "Cambié la junta de culata" },
  distribucion: { name: "Puesta a punto de la distribución", pins: {}, note: "Las marcas tienen que coincidir con el pistón arriba", action: "Poner a punto", done: "Puse a punto la distribución" },
  tensor: { name: "Cadena y tensor de distribución", pins: {}, note: "El tensor mantiene la cadena sin juego", action: "Cambiar cadena y tensor", done: "Cambié cadena y tensor de distribución" },
  retenes: { name: "Retenes de válvula", pins: {}, note: "No dejan que el aceite baje por las guías", action: "Cambiar los retenes", done: "Cambié los retenes de válvula" },
  camara: { name: "Cámara de combustión", pins: {}, note: "La carbonilla ocupa lugar y sube la compresión", action: "Limpiar la carbonilla", done: "Limpié la carbonilla de la cámara" },
  testigoAlta: { name: "Testigo de luz alta", pins: { 1: "Azul", 2: "Verde" }, note: "12 V – 3 W" },
};

export const GROUND = "masa";
/* Unión de las masas de atrás dentro del cableado. */
export const REAR_SPLICE = "empalme";
/* Miles de voltios: no se miden con el tester ni con el osciloscopio. */
export const HIGH_VOLTAGE = ["bobinaEnc.HT", "bujia.T"];

/* Cada conector se suelta entero: sus pines quedan separados del cableado. */
export const connectors: { id: string; part: PartId; name: string; pins: string[] }[] = [
  { id: "bateria+", part: "bateria", name: "Borne positivo", pins: ["+"] },
  { id: "bateria-", part: "bateria", name: "Borne negativo", pins: ["-"] },
  { id: "rele-4p", part: "rele", name: "Conector rojo de 4 vías", pins: ["F", "C", "S+", "S-"] },
  { id: "rele-b", part: "rele", name: "Terminal de batería", pins: ["B"] },
  { id: "rele-m", part: "rele", name: "Terminal del motor", pins: ["M"] },
  { id: "fusible15", part: "fusible15", name: "Fusible de 15 A", pins: ["1", "2"] },
  { id: "llave", part: "llave", name: "Conector de la llave", pins: ["BAT1", "BAT2"] },
  { id: "fusible10", part: "fusible10", name: "Fusible de 10 A", pins: ["1", "2"] },
  { id: "boton", part: "boton", name: "Conector del botón", pins: ["IG", "ST"] },
  { id: "embrague", part: "embrague", name: "Conector del embrague", pins: ["1", "2"] },
  { id: "diodo", part: "diodo", name: "Conector del diodo", pins: ["A", "K"] },
  { id: "neutro", part: "neutro", name: "Conector de punto muerto", pins: ["1"] },
  { id: "testigo", part: "testigo", name: "Conector del testigo", pins: ["1", "2"] },
  { id: "motor", part: "motor", name: "Terminal del motor de arranque", pins: ["+"] },
  { id: "fusible5", part: "fusible5", name: "Fusible de 5 A", pins: ["1", "2"] },
  { id: "frenoDel", part: "frenoDel", name: "Conector del freno delantero", pins: ["1", "2"] },
  { id: "frenoTras", part: "frenoTras", name: "Conector del freno trasero", pins: ["1", "2"] },
  { id: "stop", part: "stop", name: "Conector de la lámpara trasera", pins: ["F", "P", "G"] },
  { id: "destellador", part: "destellador", name: "Conector negro de 3 vías", pins: ["B", "L", "E"] },
  { id: "conmutador", part: "conmutador", name: "Conector del mando de giros", pins: ["I", "C", "D"] },
  { id: "giroDI", part: "giroDI", name: "Conector del giro", pins: ["1", "2"] },
  { id: "giroDD", part: "giroDD", name: "Conector del giro", pins: ["1", "2"] },
  { id: "giroTI", part: "giroTI", name: "Conector del giro", pins: ["1", "2"] },
  { id: "giroTD", part: "giroTD", name: "Conector del giro", pins: ["1", "2"] },
  { id: "testigoGiro", part: "testigoGiro", name: "Conector del testigo de giros", pins: ["1", "2"] },
  { id: "botonBocina", part: "botonBocina", name: "Conector del botón de bocina", pins: ["BAT3", "HO"] },
  { id: "bocina", part: "bocina", name: "Terminales de la bocina", pins: ["1", "2"] },
  { id: "alternador", part: "alternador", name: "Conector de 3 vías", pins: ["W", "Y", "G"] },
  { id: "regulador", part: "regulador", name: "Conector de 4 vías", pins: ["B", "W", "Y", "G"] },
  { id: "conmutadorFaro", part: "conmutadorFaro", name: "Conector del cambio de luces", pins: ["HI", "HL", "LO"] },
  { id: "faro", part: "faro", name: "Conector del faro", pins: ["H", "L", "G"] },
  { id: "luzTablero", part: "luzTablero", name: "Conector de las luces del tablero", pins: ["1", "2"] },
  { id: "icm", part: "icm", name: "Conector de 4 vías", pins: ["C", "P", "G", "B"] },
  { id: "captador", part: "captador", name: "Conector del captador", pins: ["P"] },
  { id: "bobinaEnc", part: "bobinaEnc", name: "Conector del primario", pins: ["P"] },
  { id: "bobinaEnc-ht", part: "bobinaEnc", name: "Salida del cable de bujía", pins: ["HT"] },
  { id: "bujia", part: "bujia", name: "Capuchón", pins: ["T"] },
  { id: "testigoAlta", part: "testigoAlta", name: "Conector del testigo de alta", pins: ["1", "2"] },
];

/* `sealed`: viene con la pieza y no se repara aparte. `colors`: color base y, si tiene, el de la raya. */
export const wires: { id: string; from: string; to: string; name: string; colors: string[]; heavy?: boolean; internal?: boolean; sealed?: boolean }[] = [
  { id: "negativo", from: "bateria.-", to: GROUND, name: "Cable de masa de la batería", colors: ["#111827"], heavy: true },
  { id: "positivo", from: "bateria.+", to: "rele.B", name: "Cable positivo de la batería", colors: ["#dc2626"], heavy: true },
  { id: "potencia", from: "rele.M", to: "motor.+", name: "Cable del motor de arranque", colors: ["#dc2626"], heavy: true },
  { id: "fusible-entrada", from: "rele.B", to: "fusible15.1", name: "Unión interna del relé", colors: ["#dc2626"], internal: true },
  { id: "fusible-salida", from: "fusible15.2", to: "rele.F*", name: "Unión interna del relé", colors: ["#dc2626"], internal: true },
  { id: "carga-interna", from: "fusible15.2", to: "rele.C*", name: "Unión interna del relé", colors: ["#dc2626"], internal: true },
  { id: "rojo", from: "rele.F", to: "llave.BAT1", name: "Rojo", colors: ["#dc2626"] },
  { id: "rojo-negro", from: "llave.BAT2", to: "fusible10.1", name: "Rojo/Negro", colors: ["#dc2626", "#111827"] },
  { id: "negro-boton", from: "fusible10.2", to: "boton.IG", name: "Negro (al botón)", colors: ["#111827"] },
  { id: "negro-testigo", from: "fusible10.2", to: "testigo.1", name: "Negro (al testigo)", colors: ["#111827"] },
  { id: "amarillo-rojo", from: "boton.ST", to: "rele.S+", name: "Amarillo/Rojo", colors: ["#eab308", "#dc2626"] },
  { id: "verde-rojo-embrague", from: "rele.S-", to: "embrague.1", name: "Verde/Rojo (al embrague)", colors: ["#15803d", "#dc2626"] },
  { id: "verde-rojo-diodo", from: "rele.S-", to: "diodo.A", name: "Verde/Rojo (al diodo)", colors: ["#15803d", "#dc2626"] },
  { id: "verde-claro-diodo", from: "diodo.K", to: "neutro.1", name: "Verde claro/Rojo (del diodo)", colors: ["#84cc16", "#dc2626"] },
  { id: "verde-claro-testigo", from: "testigo.2", to: "neutro.1", name: "Verde claro/Rojo (del testigo)", colors: ["#84cc16", "#dc2626"] },
  { id: "verde", from: "embrague.2", to: GROUND, name: "Verde", colors: ["#15803d"] },
  { id: "rojo-negro-5", from: "llave.BAT2", to: "fusible5.1", name: "Rojo/Negro (al fusible de giros)", colors: ["#dc2626", "#111827"] },
  { id: "negro-freno-del", from: "fusible10.2", to: "frenoDel.1", name: "Negro (al freno delantero)", colors: ["#111827"] },
  { id: "negro-freno-tras", from: "fusible10.2", to: "frenoTras.1", name: "Negro (al freno trasero)", colors: ["#111827"] },
  { id: "negro-bocina", from: "fusible10.2", to: "botonBocina.BAT3", name: "Negro (al botón de bocina)", colors: ["#111827"] },
  { id: "freno-del", from: "frenoDel.2", to: "stop.F", name: "Verde/Amarillo (del freno delantero)", colors: ["#15803d", "#facc15"] },
  { id: "freno-tras", from: "frenoTras.2", to: "stop.F", name: "Verde/Amarillo (del freno trasero)", colors: ["#15803d", "#facc15"] },
  { id: "negro-azul", from: "fusible5.2", to: "destellador.B", name: "Negro/Azul", colors: ["#111827", "#3b82f6"] },
  { id: "gris", from: "destellador.L", to: "conmutador.C", name: "Gris", colors: ["#9ca3af"] },
  { id: "verde-destellador", from: "destellador.E", to: GROUND, name: "Verde (del relé de giros)", colors: ["#15803d"] },
  { id: "naranja-del", from: "conmutador.I", to: "giroDI.1", name: "Naranja (al giro delantero)", colors: ["#f97316"] },
  { id: "naranja-tras", from: "conmutador.I", to: "giroTI.1", name: "Naranja (al giro trasero)", colors: ["#f97316"] },
  { id: "naranja-testigo", from: "conmutador.I", to: "testigoGiro.1", name: "Naranja (al testigo)", colors: ["#f97316"] },
  { id: "celeste-del", from: "conmutador.D", to: "giroDD.1", name: "Celeste (al giro delantero)", colors: ["#7dd3fc"] },
  { id: "celeste-tras", from: "conmutador.D", to: "giroTD.1", name: "Celeste (al giro trasero)", colors: ["#7dd3fc"] },
  { id: "celeste-testigo", from: "conmutador.D", to: "testigoGiro.2", name: "Celeste (al testigo)", colors: ["#7dd3fc"] },
  { id: "verde-giro-di", from: "giroDI.2", to: GROUND, name: "Verde (del giro delantero izquierdo)", colors: ["#15803d"] },
  { id: "verde-giro-dd", from: "giroDD.2", to: GROUND, name: "Verde (del giro delantero derecho)", colors: ["#15803d"] },
  { id: "verde-stop", from: "stop.G", to: REAR_SPLICE, name: "Verde (de la lámpara de freno)", colors: ["#15803d"] },
  { id: "verde-giro-ti", from: "giroTI.2", to: REAR_SPLICE, name: "Verde (del giro trasero izquierdo)", colors: ["#15803d"] },
  { id: "verde-giro-td", from: "giroTD.2", to: REAR_SPLICE, name: "Verde (del giro trasero derecho)", colors: ["#15803d"] },
  { id: "verde-trasero", from: REAR_SPLICE, to: GROUND, name: "Verde (masa común de atrás)", colors: ["#15803d"] },
  { id: "verde-claro-bocina", from: "botonBocina.HO", to: "bocina.1", name: "Verde claro (a la bocina)", colors: ["#84cc16"] },
  { id: "negro-verde", from: "bocina.2", to: GROUND, name: "Negro/Verde", colors: ["#111827", "#22c55e"] },
  { id: "rojo-blanco", from: "rele.C", to: "regulador.B", name: "Rojo/Blanco", colors: ["#dc2626", "#ffffff"] },
  { id: "blanco", from: "alternador.W", to: "regulador.W", name: "Blanco (bobina de carga)", colors: ["#f8fafc"] },
  { id: "amarillo-regulador", from: "alternador.Y", to: "regulador.Y", name: "Amarillo (al regulador)", colors: ["#facc15"] },
  { id: "amarillo-luces", from: "alternador.Y", to: "conmutadorFaro.HL", name: "Amarillo (al cambio de luces)", colors: ["#facc15"] },
  { id: "amarillo-tablero", from: "alternador.Y", to: "luzTablero.1", name: "Amarillo (al tablero)", colors: ["#facc15"] },
  { id: "amarillo-posicion", from: "alternador.Y", to: "stop.P", name: "Amarillo (a la posición trasera)", colors: ["#facc15"] },
  { id: "verde-alternador", from: "alternador.G", to: GROUND, name: "Verde (del alternador)", colors: ["#15803d"] },
  { id: "verde-regulador", from: "regulador.G", to: GROUND, name: "Verde (del regulador)", colors: ["#15803d"] },
  { id: "rojo-negro-icm", from: "llave.BAT2", to: "icm.B", name: "Rojo/Negro (al módulo)", colors: ["#dc2626", "#111827"] },
  { id: "verde-icm", from: "icm.G", to: GROUND, name: "Verde (del módulo)", colors: ["#15803d"] },
  { id: "azul-amarillo", from: "captador.P", to: "icm.P", name: "Azul/Amarillo", colors: ["#2563eb", "#facc15"] },
  { id: "negro-amarillo", from: "icm.C", to: "bobinaEnc.P", name: "Negro/Amarillo", colors: ["#111827", "#facc15"] },
  { id: "cable-bujia", from: "bobinaEnc.HT", to: "bujia.T", name: "Cable de bujía", colors: ["#1f2937"], heavy: true, sealed: true },
  { id: "azul", from: "conmutadorFaro.HI", to: "faro.H", name: "Azul (al faro)", colors: ["#2563eb"] },
  { id: "azul-testigo", from: "conmutadorFaro.HI", to: "testigoAlta.1", name: "Azul (al testigo)", colors: ["#2563eb"] },
  { id: "blanco-faro", from: "conmutadorFaro.LO", to: "faro.L", name: "Blanco (al faro)", colors: ["#f8fafc"] },
  { id: "verde-faro", from: "faro.G", to: GROUND, name: "Verde (del faro)", colors: ["#15803d"] },
  { id: "verde-tablero", from: "luzTablero.2", to: GROUND, name: "Verde (del tablero)", colors: ["#15803d"] },
  { id: "verde-alta", from: "testigoAlta.2", to: GROUND, name: "Verde (del testigo de alta)", colors: ["#15803d"] },
];

/* Para dibujar: los cables y conectores de las dos motos. El cálculo de cada una usa solo los suyos. */
export const allConnectors: { id: string; part: PartId; name: string; pins: string[] }[] = [...connectors, ...fiConnectors, ...auConnectors];
export const allWires: typeof wires = [...wires, ...fiWires, ...auWires];

type NamedFault = "fusible" | "bateria" | "contacto" | "escobillas" | "boton" | "verde-rojo" | "masa" | "corto"
  | "freno-delantero" | "filamento" | "fusible-giros" | "destellador" | "masa-trasera" | "bocina" | "lampara-giro" | "cable-giro"
  | "regulador-carga" | "regulador-alto" | "regulador-luz" | "estator-carga" | "estator-luz" | "faro-alta" | "faro-baja" | "posicion" | "cambio-luces"
  | "icm" | "captador" | "captador-debil" | "bobina-encendido" | "bujia"
  | "apretada-adm" | "apretada-esc" | "floja-adm" | "floja-esc" | "valvula-adm" | "valvula-esc" | "valvula-adm-leve" | "valvula-esc-leve" | "segmentos" | "segmentos-rotos" | "junta-culata" | "distribucion" | "tensor" | "cilindro-gastado" | "piston-gastado" | "culata-alabeada" | "guias" | "leva-gastada" | "retenes" | "carbonilla";

/* Fallas generadas: cable cortado, contacto sulfatado en un cable, lámpara quemada, interruptor que no cierra y fusible fundido. */
type FaultKind = "corte" | "sulfato" | "quemada" | "abierto" | "fundido";
export type FaultId = NamedFault | `${FaultKind}:${string}`;
export type Fix = { part: PartId } | { wire: string };

export function splitFault(id: FaultId | null): { kind: FaultKind; target: string } | null {
  if (!id?.includes(":")) return null;
  const [kind, target] = id.split(":");
  return { kind: kind as FaultKind, target };
}

export function faultInfo(id: FaultId): { fix: Fix; explanation: string } {
  const generated = splitFault(id);
  if (!generated) return faults[id as NamedFault];
  const { kind, target } = generated;
  if (kind === "corte" || kind === "sulfato") {
    const name = wires.find((w) => w.id === target)!.name;
    return {
      fix: { wire: target },
      explanation:
        kind === "corte"
          ? `Estaba cortado: ${name}. De un lado del corte había tensión o masa, y del otro no.`
          : `Tenía un contacto sulfatado: ${name}. Sin consumo parecía sano, pero al pedirle corriente se quedaba con la tensión.`,
    };
  }
  const part = target as PartId;
  const what = kind === "quemada" ? "Lámpara quemada" : kind === "fundido" ? "Fusible cortado" : "Interruptor que no cerraba";
  return { fix: { part }, explanation: `${what}: ${parts[part].name}.` };
}

/* `fix`: pieza o cable que hay que cambiar o reparar. */
const faults: Record<NamedFault, { fix: { part: PartId } | { wire: string }; explanation: string }> = {
  fusible: { fix: { part: "fusible15" }, explanation: "El fusible principal estaba cortado: no llegaba tensión a la llave." },
  bateria: { fix: { part: "bateria" }, explanation: "La batería se derrumbaba al pedirle corriente." },
  contacto: { fix: { part: "rele" }, explanation: "El relé hacía clic, pero su contacto quemado casi no dejaba pasar corriente al motor." },
  escobillas: { fix: { part: "motor" }, explanation: "Al motor de arranque le llegaba tensión, pero estaba cortado por dentro." },
  boton: { fix: { part: "boton" }, explanation: "El botón no unía sus dos cables al pulsarlo." },
  "verde-rojo": { fix: { wire: "verde-rojo-diodo" }, explanation: "El cable Verde/Rojo al diodo estaba cortado: con punto muerto la bobina no tenía masa, aunque sí con el embrague apretado." },
  masa: { fix: { wire: "negativo" }, explanation: "El cable de masa tenía demasiada resistencia y se quedaba con la tensión que necesitaba el motor." },
  corto: { fix: { wire: "amarillo-rojo" }, explanation: "El cable Amarillo/Rojo tocaba el chasis: al pulsar el arranque se quemaba el fusible de 10 A." },
  "freno-delantero": { fix: { part: "frenoDel" }, explanation: "El interruptor de la maneta no cerraba. Con el pedal la luz encendía, así que lámpara, masa y alimentación estaban bien." },
  filamento: { fix: { part: "stop" }, explanation: "El filamento de freno estaba cortado: llegaban tensión y masa a la lámpara, pero no encendía." },
  "fusible-giros": { fix: { part: "fusible5" }, explanation: "El fusible de 5 A estaba cortado y el relé de giros no recibía alimentación." },
  destellador: { fix: { part: "destellador" }, explanation: "El relé de giros tenía alimentación y masa, pero nunca entregaba tensión por el cable gris." },
  "masa-trasera": { fix: { wire: "verde-trasero" }, explanation: "La masa común de atrás estaba cortada: la corriente volvía a través de las otras lámparas y encendían varias a media luz." },
  bocina: { fix: { part: "botonBocina" }, explanation: "El contacto sulfatado del botón se quedaba con casi toda la tensión y a la bocina le llegaba muy poca." },
  "lampara-giro": { fix: { part: "giroTD" }, explanation: "La lámpara del giro trasero derecho estaba quemada: le llegaba tensión y tenía masa." },
  "cable-giro": { fix: { wire: "naranja-tras" }, explanation: "El cable naranja al giro trasero estaba cortado: la lámpara estaba sana, pero no recibía tensión." },
  "regulador-carga": { fix: { part: "regulador" }, explanation: "Al regulador le llegaba alterna del alternador, pero no entregaba continua a la batería." },
  "regulador-alto": { fix: { part: "regulador" }, explanation: "El regulador no limitaba la carga: con el motor acelerado la batería pasaba de 15,5 V." },
  "regulador-luz": { fix: { part: "regulador" }, explanation: "El regulador no limitaba la alterna de las luces y las lámparas recibían tensión de más." },
  "estator-carga": { fix: { part: "alternador" }, explanation: "La bobina de carga estaba cortada: el blanco no daba tensión, aunque las luces andaban." },
  "estator-luz": { fix: { part: "alternador" }, explanation: "La bobina de luces estaba cortada. Como la de carga sigue por el mismo bobinado, tampoco cargaba." },
  "faro-alta": { fix: { part: "faro" }, explanation: "El filamento de alta estaba cortado. El de baja andaba." },
  "faro-baja": { fix: { part: "faro" }, explanation: "El filamento de baja estaba cortado. El de alta andaba." },
  icm: { fix: { part: "icm" }, explanation: "Al módulo le llegaban batería, masa y la señal del captador, pero no descargaba en la bobina." },
  captador: { fix: { part: "captador" }, explanation: "El captador estaba cortado: al girar el motor no daba ninguna señal." },
  "captador-debil": { fix: { part: "captador" }, explanation: "El captador daba un pico menor a 0,7 V y el módulo no lo reconocía." },
  "bobina-encendido": { fix: { part: "bobinaEnc" }, explanation: "El primario recibía más de 100 V, pero no salía alta tensión hacia la bujía." },
  bujia: { fix: { part: "bujia" }, explanation: "La bujía estaba en corto. Con una bujía buena en el capuchón había chispa." },
  "apretada-adm": { fix: { part: "reglajeAdm" }, explanation: "La válvula de admisión no tenía holgura: quedaba apenas abierta y se escapaba compresión por el carburador." },
  "apretada-esc": { fix: { part: "reglajeEsc" }, explanation: "La válvula de escape no tenía holgura: quedaba apenas abierta y se escapaba compresión por el escape." },
  "floja-adm": { fix: { part: "reglajeAdm" }, explanation: "La válvula de admisión tenía holgura de más y golpeaba. La compresión estaba bien." },
  "floja-esc": { fix: { part: "reglajeEsc" }, explanation: "La válvula de escape tenía holgura de más y golpeaba. La compresión estaba bien." },
  "valvula-adm": { fix: { part: "valvulaAdm" }, explanation: "La válvula de admisión no sellaba: el aire salía por el carburador aunque la holgura era correcta." },
  "valvula-esc": { fix: { part: "valvulaEsc" }, explanation: "La válvula de escape estaba quemada: el aire salía por el escape aunque la holgura era correcta." },
  "valvula-adm-leve": { fix: { part: "valvulaAdm" }, explanation: "La válvula de admisión sellaba mal: el aire salía por el carburador aunque la holgura era correcta." },
  "valvula-esc-leve": { fix: { part: "valvulaEsc" }, explanation: "La válvula de escape sellaba mal: el aire salía por el escape aunque la holgura era correcta." },
  segmentos: { fix: { part: "segmentos" }, explanation: "Segmentos gastados: con aceite la compresión subía y el aire pasaba al cárter. El cilindro y el pistón estaban dentro de medida." },
  "cilindro-gastado": { fix: { part: "cilindro" }, explanation: "El cilindro estaba gastado arriba y pasaba el límite. Con segmentos nuevos solos iba a seguir perdiendo." },
  "piston-gastado": { fix: { part: "piston" }, explanation: "El pistón estaba gastado y con las ranuras flojas. El cilindro estaba en medida: no hacía falta rectificarlo." },
  "culata-alabeada": { fix: { part: "culata" }, explanation: "La culata estaba torcida: la junta se quemaba porque no apoyaba pareja. Una junta nueva sola se volvía a quemar." },
  guias: { fix: { part: "guias" }, explanation: "La guía de escape estaba gastada: el aceite bajaba aunque el retén fuera nuevo." },
  "leva-gastada": { fix: { part: "levas" }, explanation: "El lóbulo de admisión estaba gastado: la válvula abría poco y entraba menos mezcla. Por eso la compresión y las holguras daban bien." },
  "segmentos-rotos": { fix: { part: "segmentos" }, explanation: "Segmentos rotos: la compresión era muy baja, subía mucho con aceite y el aire pasaba al cárter." },
  "junta-culata": { fix: { part: "juntaCulata" }, explanation: "La junta de culata perdía: el aire salía entre el cilindro y la culata." },
  distribucion: { fix: { part: "distribucion" }, explanation: "La distribución estaba corrida un diente: había poca compresión, pero con las válvulas cerradas no se escapaba aire." },
  tensor: { fix: { part: "tensor" }, explanation: "La cadena de distribución estaba floja y golpeaba. Las holguras eran correctas." },
  retenes: { fix: { part: "retenes" }, explanation: "Los retenes de válvula dejaban pasar aceite. El cilindro sellaba bien, así que la compresión era normal." },
  carbonilla: { fix: { part: "camara" }, explanation: "La carbonilla achicaba la cámara: la compresión estaba por encima de lo normal y el motor cascabeleaba." },
  posicion: { fix: { part: "stop" }, explanation: "El filamento de posición estaba cortado. El de freno, en la misma lámpara, andaba." },
  "cambio-luces": { fix: { part: "conmutadorFaro" }, explanation: "El cambio de luces no hacía contacto en baja: entraba tensión por el amarillo y no salía por el blanco." },
};
