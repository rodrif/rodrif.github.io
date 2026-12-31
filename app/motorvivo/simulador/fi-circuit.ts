/* Circuito de inyección de una 150 genérica, con pines y colores del manual. No incluye la carga ni el arranque. */
export type FiPartId = "fiBateria" | "fiFusible15" | "fiRegulador" | "fiLlave" | "fiFusible10" | "fiMil" | "fiConector" | "fiBomba" | "fiInyector" | "fiBobina" | "fiCentral"
  | "fiUnidad" | "fiTemperatura" | "fiInclinacion" | "fiOxigeno" | "fiCaptador" | "fiRalenti" | "fiManguera";

const MASA = "masa";

export const fiParts: Record<FiPartId, { name: string; pins: Record<string, string>; note: string; action?: string; done?: string }> = {
  fiBateria: { name: "Batería", pins: { "+": "Positivo", "-": "Negativo" }, note: "12 V – 5 Ah. Cargada: 13,0 a 13,2 V" },
  fiFusible15: { name: "Fusible principal", pins: { 1: "Entrada", 2: "Rojo/Blanco" }, note: "15 A" },
  fiRegulador: { name: "Regulador/rectificador", pins: { B: "Rojo/Blanco", S: "Rojo", G: "Verde" }, note: "Alimenta la inyección con unos 1,1 V menos que la batería. Acá no se ven sus otros cables" },
  fiLlave: { name: "Llave de contacto", pins: { BAT2: "Rojo/Blanco", VO2: "Negro/Rojo", BAT1: "Rojo", VO1: "Negro/Azul" }, note: "Dos contactos: uno para el tablero y otro para la inyección" },
  fiFusible10: { name: "Fusible secundario", pins: { 1: "Negro/Rojo", 2: "Negro" }, note: "10 A" },
  fiMil: { name: "Luz de falla", pins: { 1: "Negro", 2: "Blanco/Azul" }, note: "La central le pone la masa para encenderla" },
  fiConector: { name: "Conector de diagnóstico", pins: { 1: "Negro/Azul", 2: "Azul", 3: "Amarillo", 4: "Verde/Negro" }, note: "Con un puente entre el azul y el verde/negro, la luz muestra los códigos guardados" },
  fiBomba: { name: "Bomba de nafta", pins: { 1: "Negro/Azul", 2: "Marrón" }, note: "Incluye el filtro y el regulador de presión. Funciona 2 segundos al poner la llave, y después con el motor en marcha" },
  fiInyector: { name: "Inyector", pins: { 1: "Negro/Azul", 2: "Rosa/Blanco" }, note: "Resistencia: 9 a 12 Ω a 20 °C" },
  fiBobina: { name: "Bobina de encendido", pins: { 1: "Negro/Azul", 2: "Rosa/Azul" }, note: "La maneja la central" },
  fiCentral: {
    name: "Central de inyección",
    pins: { 1: "Negro/Azul", 2: "Verde/Negro", 3: "Negro/Blanco", 4: "Verde/Blanco", 5: "Amarillo", 6: "Amarillo/Rojo", 8: "Marrón", 9: "Verde", 10: "Verde", 11: "Rosa/Azul", 12: "Azul/Amarillo", 14: "Gris/Azul", 15: "Azul", 16: "Rosa/Blanco", 18: "Blanco/Azul", 20: "Marrón/Blanco", 21: "Azul/Blanco", 23: "Blanco/Amarillo", 24: "Amarillo/Azul", 26: "Rojo/Azul", 27: "Verde claro/Amarillo", 30: "Amarillo", 31: "Marrón/Negro", 32: "Azul/Negro" },
    note: "Alimenta los sensores con 5 V y lee lo que devuelven. Es la pieza más cara: se cambia solo después de descartar cables y sensores",
  },
  fiUnidad: { name: "Unidad de sensores", pins: { VCC: "Amarillo/Rojo", THL: "Amarillo", PB: "Verde claro/Amarillo", TA: "Gris/Azul", SG: "Verde/Blanco" }, note: "Tres sensores en una pieza: presión de admisión, posición del acelerador y temperatura del aire" },
  fiTemperatura: { name: "Sensor de temperatura del aceite", pins: { 1: "Amarillo/Azul", 2: "Verde/Blanco" }, note: "2,5 a 2,8 kΩ a 20 °C. Baja al calentarse" },
  fiInclinacion: { name: "Sensor de inclinación", pins: { 1: "Amarillo/Rojo", 2: "Rojo/Azul", 3: "Verde/Blanco" }, note: "Derecha: 3,6 a 4,4 V. Inclinada unos 55°: 0,7 a 1,3 V" },
  fiOxigeno: { name: "Sensor de oxígeno", pins: { 1: "Negro/Blanco" }, note: "Genera su propia tensión cuando está caliente. Hace masa por la rosca" },
  fiCaptador: { name: "Sensor de cigüeñal", pins: { P: "Azul/Amarillo", M: "Blanco/Amarillo" }, note: "Pico mínimo: 0,7 V al dar arranque. Sin esta señal la central no inyecta ni da chispa" },
  fiRalenti: { name: "Válvula de ralentí", pins: { "1A": "Azul/Blanco", "1B": "Azul/Negro", "2A": "Marrón/Blanco", "2B": "Marrón/Negro" }, note: "Regula el aire con el acelerador cerrado. Tiene dos bobinas, azul y marrón, de 110 a 150 Ω a 25 °C" },
  fiManguera: { name: "Manguera de nafta", pins: {}, note: "Lleva la nafta de la bomba al inyector. Doblada o tapada, baja la presión", action: "Cambiar la manguera", done: "Cambié la manguera de nafta" },
};

/* Para qué sirve cada pin de la central, como en la caja de pines. */
export const fiPinUse: Record<string, string> = {
  1: "Alimentación", 2: "Masa", 3: "Señal de oxígeno", 4: "Masa de sensores", 5: "Señal del acelerador", 6: "5 V para sensores", 8: "Mando de la bomba", 9: "Masa", 10: "Masa", 11: "Mando de la bobina",
  12: "Señal del cigüeñal", 14: "Señal de temperatura del aire", 15: "Pedido de códigos", 16: "Mando del inyector", 18: "Luz de falla", 20: "Ralentí, bobina marrón", 21: "Ralentí, bobina azul", 23: "Retorno del cigüeñal", 24: "Señal de temperatura del aceite", 26: "Señal de inclinación", 27: "Señal de presión", 30: "Línea del escáner", 31: "Ralentí, bobina marrón", 32: "Ralentí, bobina azul",
};

export const fiConnectors: { id: string; part: FiPartId; name: string; pins: string[] }[] = [
  { id: "fiBateria+", part: "fiBateria", name: "Borne positivo", pins: ["+"] },
  { id: "fiBateria-", part: "fiBateria", name: "Borne negativo", pins: ["-"] },
  { id: "fiFusible15", part: "fiFusible15", name: "Fusible de 15 A", pins: ["1", "2"] },
  { id: "fiRegulador", part: "fiRegulador", name: "Conector del regulador", pins: ["B", "S", "G"] },
  { id: "fiLlave", part: "fiLlave", name: "Conector de la llave", pins: ["BAT2", "VO2", "BAT1", "VO1"] },
  { id: "fiFusible10", part: "fiFusible10", name: "Fusible de 10 A", pins: ["1", "2"] },
  { id: "fiMil", part: "fiMil", name: "Conector del tablero", pins: ["1", "2"] },
  { id: "fiConector", part: "fiConector", name: "Conector rojo de 4 vías", pins: ["1", "2", "3", "4"] },
  { id: "fiBomba", part: "fiBomba", name: "Conector de la bomba", pins: ["1", "2"] },
  { id: "fiInyector", part: "fiInyector", name: "Conector negro de 2 vías", pins: ["1", "2"] },
  { id: "fiBobina", part: "fiBobina", name: "Conector de la bobina", pins: ["1", "2"] },
  { id: "fiCentral", part: "fiCentral", name: "Conector negro de 33 vías", pins: Object.keys(fiPinUse) },
  { id: "fiUnidad", part: "fiUnidad", name: "Conector negro de 5 vías", pins: ["VCC", "THL", "PB", "TA", "SG"] },
  { id: "fiTemperatura", part: "fiTemperatura", name: "Conector negro de 2 vías", pins: ["1", "2"] },
  { id: "fiInclinacion", part: "fiInclinacion", name: "Conector gris de 3 vías", pins: ["1", "2", "3"] },
  { id: "fiOxigeno", part: "fiOxigeno", name: "Conector del sensor", pins: ["1"] },
  { id: "fiCaptador", part: "fiCaptador", name: "Conector del sensor", pins: ["P", "M"] },
  { id: "fiRalenti", part: "fiRalenti", name: "Conector negro de 4 vías", pins: ["1A", "1B", "2A", "2B"] },
];

const C = { rojo: "#dc2626", blanco: "#f8fafc", negro: "#111827", azul: "#2563eb", verde: "#15803d", amarillo: "#facc15", marron: "#92400e", rosa: "#f472b6", gris: "#9ca3af", claro: "#84cc16" };
export const fiWires: { id: string; from: string; to: string; name: string; colors: string[]; heavy?: boolean }[] = [
  { id: "fi-negativo", from: "fiBateria.-", to: MASA, name: "Cable de masa de la batería", colors: [C.negro], heavy: true },
  { id: "fi-positivo", from: "fiBateria.+", to: "fiFusible15.1", name: "Cable positivo de la batería", colors: [C.rojo], heavy: true },
  { id: "fi-rojo-blanco-regulador", from: "fiFusible15.2", to: "fiRegulador.B", name: "Rojo/Blanco (al regulador)", colors: [C.rojo, C.blanco] },
  { id: "fi-rojo-blanco-llave", from: "fiFusible15.2", to: "fiLlave.BAT2", name: "Rojo/Blanco (a la llave)", colors: [C.rojo, C.blanco] },
  { id: "fi-rojo", from: "fiRegulador.S", to: "fiLlave.BAT1", name: "Rojo (del regulador a la llave)", colors: [C.rojo] },
  { id: "fi-verde-regulador", from: "fiRegulador.G", to: MASA, name: "Verde (del regulador)", colors: [C.verde] },
  { id: "fi-negro-rojo", from: "fiLlave.VO2", to: "fiFusible10.1", name: "Negro/Rojo", colors: [C.negro, C.rojo] },
  { id: "fi-negro", from: "fiFusible10.2", to: "fiMil.1", name: "Negro (al tablero)", colors: [C.negro] },
  { id: "fi-blanco-azul", from: "fiMil.2", to: "fiCentral.18", name: "Blanco/Azul", colors: [C.blanco, C.azul] },
  { id: "fi-negro-azul-central", from: "fiLlave.VO1", to: "fiCentral.1", name: "Negro/Azul (a la central)", colors: [C.negro, C.azul] },
  { id: "fi-negro-azul-conector", from: "fiLlave.VO1", to: "fiConector.1", name: "Negro/Azul (al conector de diagnóstico)", colors: [C.negro, C.azul] },
  { id: "fi-negro-azul-bomba", from: "fiLlave.VO1", to: "fiBomba.1", name: "Negro/Azul (a la bomba)", colors: [C.negro, C.azul] },
  { id: "fi-negro-azul-inyector", from: "fiLlave.VO1", to: "fiInyector.1", name: "Negro/Azul (al inyector)", colors: [C.negro, C.azul] },
  { id: "fi-negro-azul-bobina", from: "fiLlave.VO1", to: "fiBobina.1", name: "Negro/Azul (a la bobina)", colors: [C.negro, C.azul] },
  { id: "fi-marron", from: "fiBomba.2", to: "fiCentral.8", name: "Marrón", colors: [C.marron] },
  { id: "fi-rosa-blanco", from: "fiInyector.2", to: "fiCentral.16", name: "Rosa/Blanco", colors: [C.rosa, C.blanco] },
  { id: "fi-rosa-azul", from: "fiBobina.2", to: "fiCentral.11", name: "Rosa/Azul", colors: [C.rosa, C.azul] },
  { id: "fi-azul", from: "fiConector.2", to: "fiCentral.15", name: "Azul (al conector de diagnóstico)", colors: [C.azul] },
  { id: "fi-amarillo-escaner", from: "fiConector.3", to: "fiCentral.30", name: "Amarillo (al conector de diagnóstico)", colors: [C.amarillo] },
  { id: "fi-verde-negro-conector", from: "fiConector.4", to: MASA, name: "Verde/Negro (del conector de diagnóstico)", colors: [C.verde, C.negro] },
  { id: "fi-verde-negro", from: "fiCentral.2", to: MASA, name: "Verde/Negro (de la central)", colors: [C.verde, C.negro] },
  { id: "fi-verde-9", from: "fiCentral.9", to: MASA, name: "Verde (de la central, pin 9)", colors: [C.verde] },
  { id: "fi-verde-10", from: "fiCentral.10", to: MASA, name: "Verde (de la central, pin 10)", colors: [C.verde] },
  { id: "fi-amarillo-rojo", from: "fiCentral.6", to: "fiUnidad.VCC", name: "Amarillo/Rojo (a la unidad de sensores)", colors: [C.amarillo, C.rojo] },
  { id: "fi-amarillo-rojo-inclinacion", from: "fiCentral.6", to: "fiInclinacion.1", name: "Amarillo/Rojo (al sensor de inclinación)", colors: [C.amarillo, C.rojo] },
  { id: "fi-verde-blanco", from: "fiCentral.4", to: "fiUnidad.SG", name: "Verde/Blanco (a la unidad de sensores)", colors: [C.verde, C.blanco] },
  { id: "fi-verde-blanco-temperatura", from: "fiCentral.4", to: "fiTemperatura.2", name: "Verde/Blanco (al sensor de temperatura)", colors: [C.verde, C.blanco] },
  { id: "fi-verde-blanco-inclinacion", from: "fiCentral.4", to: "fiInclinacion.3", name: "Verde/Blanco (al sensor de inclinación)", colors: [C.verde, C.blanco] },
  { id: "fi-amarillo", from: "fiCentral.5", to: "fiUnidad.THL", name: "Amarillo (señal del acelerador)", colors: [C.amarillo] },
  { id: "fi-verde-claro-amarillo", from: "fiCentral.27", to: "fiUnidad.PB", name: "Verde claro/Amarillo (señal de presión)", colors: [C.claro, C.amarillo] },
  { id: "fi-gris-azul", from: "fiCentral.14", to: "fiUnidad.TA", name: "Gris/Azul (temperatura del aire)", colors: [C.gris, C.azul] },
  { id: "fi-amarillo-azul", from: "fiCentral.24", to: "fiTemperatura.1", name: "Amarillo/Azul (temperatura del aceite)", colors: [C.amarillo, C.azul] },
  { id: "fi-rojo-azul", from: "fiCentral.26", to: "fiInclinacion.2", name: "Rojo/Azul (señal de inclinación)", colors: [C.rojo, C.azul] },
  { id: "fi-negro-blanco", from: "fiCentral.3", to: "fiOxigeno.1", name: "Negro/Blanco (señal de oxígeno)", colors: [C.negro, C.blanco] },
  { id: "fi-azul-amarillo", from: "fiCentral.12", to: "fiCaptador.P", name: "Azul/Amarillo (señal del cigüeñal)", colors: [C.azul, C.amarillo] },
  { id: "fi-blanco-amarillo", from: "fiCentral.23", to: "fiCaptador.M", name: "Blanco/Amarillo (retorno del cigüeñal)", colors: [C.blanco, C.amarillo] },
  { id: "fi-azul-blanco", from: "fiCentral.21", to: "fiRalenti.1A", name: "Azul/Blanco (al ralentí)", colors: [C.azul, C.blanco] },
  { id: "fi-azul-negro", from: "fiCentral.32", to: "fiRalenti.1B", name: "Azul/Negro (al ralentí)", colors: [C.azul, C.negro] },
  { id: "fi-marron-blanco", from: "fiCentral.20", to: "fiRalenti.2A", name: "Marrón/Blanco (al ralentí)", colors: [C.marron, C.blanco] },
  { id: "fi-marron-negro", from: "fiCentral.31", to: "fiRalenti.2B", name: "Marrón/Negro (al ralentí)", colors: [C.marron, C.negro] },
];
