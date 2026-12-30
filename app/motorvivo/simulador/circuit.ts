/* Circuito de arranque de una 150 genérica con arranque eléctrico. Los valores sin manual son de práctica. */
export type PartId = "bateria" | "rele" | "fusible15" | "llave" | "fusible10" | "boton" | "embrague" | "diodo" | "neutro" | "testigo" | "motor";

export const parts: Record<PartId, { name: string; pins: Record<string, string>; note: string }> = {
  bateria: { name: "Batería", pins: { "+": "Positivo", "-": "Negativo" }, note: "12 V – 6 Ah" },
  rele: { name: "Relé de arranque", pins: { B: "Cable de batería", M: "Cable del motor", F: "Rojo", "S+": "Amarillo/Rojo", "S-": "Verde/Rojo" }, note: "La bobina cierra el contacto entre B y M" },
  fusible15: { name: "Fusible principal", pins: { 1: "Entrada", 2: "Salida" }, note: "15 A" },
  llave: { name: "Llave de contacto", pins: { BAT1: "Rojo", BAT2: "Rojo/Negro" }, note: "Une los dos cables en ON" },
  fusible10: { name: "Fusible secundario", pins: { 1: "Rojo/Negro", 2: "Negro" }, note: "10 A" },
  boton: { name: "Botón de arranque", pins: { IG: "Negro", ST: "Amarillo/Rojo" }, note: "Une los dos cables al pulsar" },
  embrague: { name: "Interruptor del embrague", pins: { 1: "Verde/Rojo", 2: "Verde" }, note: "Cierra con la maneta apretada" },
  diodo: { name: "Diodo del punto muerto", pins: { A: "Verde/Rojo", K: "Verde claro/Rojo" }, note: "Deja pasar en un solo sentido" },
  neutro: { name: "Interruptor de punto muerto", pins: { 1: "Verde claro/Rojo" }, note: "Une el cable a masa en punto muerto" },
  testigo: { name: "Testigo de punto muerto", pins: { 1: "Negro", 2: "Verde claro/Rojo" }, note: "12 V – 3 W" },
  motor: { name: "Motor de arranque", pins: { "+": "Cable de potencia" }, note: "Su carcasa es la masa" },
};

export const GROUND = "masa";

/* Cada conector se suelta entero: sus pines quedan separados del cableado. */
export const connectors: { id: string; part: PartId; name: string; pins: string[] }[] = [
  { id: "bateria+", part: "bateria", name: "Borne positivo", pins: ["+"] },
  { id: "bateria-", part: "bateria", name: "Borne negativo", pins: ["-"] },
  { id: "rele-4p", part: "rele", name: "Conector rojo de 4 vías", pins: ["F", "S+", "S-"] },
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
];

/* `colors`: color base y, si tiene, el de la raya. */
export const wires: { id: string; from: string; to: string; name: string; colors: string[]; heavy?: boolean; internal?: boolean }[] = [
  { id: "negativo", from: "bateria.-", to: GROUND, name: "Cable de masa de la batería", colors: ["#111827"], heavy: true },
  { id: "positivo", from: "bateria.+", to: "rele.B", name: "Cable positivo de la batería", colors: ["#dc2626"], heavy: true },
  { id: "potencia", from: "rele.M", to: "motor.+", name: "Cable del motor de arranque", colors: ["#dc2626"], heavy: true },
  { id: "fusible-entrada", from: "rele.B", to: "fusible15.1", name: "Unión interna del relé", colors: ["#dc2626"], internal: true },
  { id: "fusible-salida", from: "fusible15.2", to: "rele.F*", name: "Unión interna del relé", colors: ["#dc2626"], internal: true },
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
];

export type FaultId = "fusible" | "bateria" | "contacto" | "escobillas" | "boton" | "verde-rojo" | "masa" | "corto";

/* `fix`: pieza o cable que hay que cambiar o reparar. */
export const faults: Record<FaultId, { fix: { part: PartId } | { wire: string }; explanation: string }> = {
  fusible: { fix: { part: "fusible15" }, explanation: "El fusible principal estaba cortado: no llegaba tensión a la llave." },
  bateria: { fix: { part: "bateria" }, explanation: "La batería se derrumbaba al pedirle corriente." },
  contacto: { fix: { part: "rele" }, explanation: "El relé hacía clic, pero su contacto quemado casi no dejaba pasar corriente al motor." },
  escobillas: { fix: { part: "motor" }, explanation: "Al motor de arranque le llegaba tensión, pero estaba cortado por dentro." },
  boton: { fix: { part: "boton" }, explanation: "El botón no unía sus dos cables al pulsarlo." },
  "verde-rojo": { fix: { wire: "verde-rojo-diodo" }, explanation: "El cable Verde/Rojo al diodo estaba cortado: con punto muerto la bobina no tenía masa, aunque sí con el embrague apretado." },
  masa: { fix: { wire: "negativo" }, explanation: "El cable de masa tenía demasiada resistencia y se quedaba con la tensión que necesitaba el motor." },
  corto: { fix: { wire: "amarillo-rojo" }, explanation: "El cable Amarillo/Rojo tocaba el chasis: al pulsar el arranque se quemaba el fusible de 10 A." },
};
