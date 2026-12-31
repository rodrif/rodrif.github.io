/* Sistemas electrónicos de un auto genérico, con pines y colores del manual (Fit 2009 a 2010, con ABS): acelerador, ABS, dirección eléctrica y motor de cuatro cilindros. */
export type Wheel = "DI" | "DD" | "TI" | "TD";
export type Cyl = 1 | 2 | 3 | 4;
export type AuPartId = "auCentral" | "auPedal" | "auCuerpo" | "auCaja" | "auAbs" | "auEps" | "auPar" | "auMotorEps" | "auFusible70" | "auEct" | "auMaf" | "auMap" | "auAf" | "auVacio" | "auBomba" | "auRegulador"
  | `auSensor${Wheel}` | `auMaza${Wheel}` | `auIny${Cyl}` | `auBob${Cyl}` | `auBujia${Cyl}` | `auValvulas${Cyl}`;
export type AuSystem = "au-acelerador" | "au-abs" | "au-direccion" | "au-encendido" | "au-sensores";

export const WHEELS: Wheel[] = ["DI", "DD", "TI", "TD"];
export const CYLS: Cyl[] = [1, 2, 3, 4];
export const WHEEL_NAME: Record<Wheel, string> = { DI: "delantera izquierda", DD: "delantera derecha", TI: "trasera izquierda", TD: "trasera derecha" };

type Part = { name: string; pins: Record<string, string>; note: string; action?: string; done?: string };
const each = <K extends string | number, P extends string>(keys: K[], id: (k: K) => P, part: (k: K) => Part) => Object.fromEntries(keys.map((k) => [id(k), part(k)])) as Record<P, Part>;
const MASA = "masa";

export const auParts: Record<AuPartId, Part> = {
  auCentral: {
    name: "Central del motor",
    pins: {
      A26: "Marrón", A18: "Naranja", A36: "Azul", A25: "Gris", A19: "Celeste", A35: "Blanco",
      C20: "Rojo/Negro", C12: "Azul", C21: "Rojo", C43: "Verde", C3: "Amarillo", C4: "Amarillo/Rojo", C1: "Blanco",
      C5: "Marrón", C6: "Rojo", C7: "Azul", C8: "Amarillo", C15: "Blanco", C16: "Blanco/Verde", C17: "Blanco/Negro", C18: "Blanco/Azul",
      B24: "Rojo/Blanco", B34: "Verde/Amarillo", B32: "Rojo/Amarillo", B31: "Rojo/Verde", B33: "Negro/Rojo", C13: "Amarillo/Rojo", C11: "Verde/Rojo", C14: "Verde/Blanco", C29: "Rojo", C30: "Rojo/Amarillo", C9: "Verde",
    },
    note: "Es la pieza más cara: se cambia solo después de descartar cables y sensores, y además hay que programarla",
  },
  auPedal: { name: "Pedal del acelerador", pins: { 1: "Marrón", 3: "Naranja", 2: "Azul", 4: "Gris", 6: "Celeste", 5: "Blanco" }, note: "Tiene dos sensores independientes. Suelto: 1,0 y 0,5 V. A fondo: 4,5 y 2,3 V" },
  auCuerpo: { name: "Cuerpo de mariposa", pins: { 1: "Rojo/Negro", 2: "Azul", 3: "Rojo", 4: "Verde", 5: "Amarillo", 6: "Amarillo/Rojo" }, note: "Un motor abre la mariposa y dos sensores dicen cuánto se abrió. Cerrada: 0,8 y 1,7 V. A fondo: 3,9 y 4,1 V" },
  auCaja: { name: "Caja de fusibles y relés", pins: { DBW: "Blanco", IGP: "Amarillo/Negro", BOB: "Negro/Amarillo", LAF: "Blanco/Negro", ACG: "Negro/Amarillo" }, note: "Nº 52, acelerador (15 A). Nº 33, bobinas (15 A). Nº 26, sonda de mezcla (10 A)", action: "Cambiar los fusibles cortados", done: "Cambié los fusibles cortados" },
  auAbs: { name: "Módulo ABS", pins: { 12: "Naranja", 3: "Gris", 2: "Verde", 18: "Rosa", 14: "Amarillo", 5: "Rojo", 6: "Celeste", 15: "Gris" }, note: "Le da 12 V a cada sensor y mide la corriente que vuelve" },
  auEps: { name: "Módulo de dirección", pins: { 1: "Amarillo", 2: "Azul", 3: "Blanco", 4: "Rojo", 5: "Verde", 14: "Azul", 15: "Rojo", 16: "Verde", 11: "Blanco" }, note: "Lee el esfuerzo del volante y mueve el motor de asistencia" },
  auPar: { name: "Cremallera con sensor de par", pins: { 6: "Rojo", 4: "Verde", 3: "Negro", 1: "Amarillo", 5: "Blanco/Amarillo" }, note: "Dos señales en espejo: derecho, 2,5 V las dos. A la derecha una sube a 3,3 y la otra baja a 1,7. El sensor viene con la cremallera" },
  auMotorEps: { name: "Motor de la dirección", pins: { 1: "Azul", 2: "Rojo", 3: "Verde" }, note: "Trifásico, sin escobillas. Tiene que haber continuidad entre los tres cables y ninguna con masa" },
  auFusible70: { name: "Fusible de la dirección", pins: { S: "Blanco" }, note: "Nº 2, de 70 A, en el borne de la batería" },
  auEct: { name: "Sensor de temperatura del motor", pins: { 1: "Rojo/Blanco", 2: "Verde/Amarillo" }, note: "Su resistencia baja al calentarse" },
  auMaf: { name: "Medidor de aire", pins: { 2: "Rojo/Amarillo", 1: "Verde/Amarillo", 3: "Rojo/Verde", 4: "Negro/Rojo", 5: "Negro/Amarillo" }, note: "Mide el aire que entra: 1,7 V en ralentí. Trae adentro el sensor de temperatura del aire" },
  auMap: { name: "Sensor de presión de admisión", pins: { 1: "Amarillo/Rojo", 2: "Verde/Rojo", 3: "Verde/Blanco" }, note: "Con el motor parado, 3,0 V. En ralentí, 1,0 V" },
  auAf: { name: "Sonda de mezcla", pins: { 1: "Rojo", 2: "Rojo/Amarillo", 3: "Verde", 4: "Blanco/Negro" }, note: "En ralentí, 2,2 V en un cable y 1,8 V en el otro. Necesita su calefactor para funcionar" },
  auVacio: { name: "Mangueras de vacío", pins: {}, note: "Una rajadura deja entrar aire que nadie midió", action: "Cambiar la manguera rajada", done: "Cambié una manguera de vacío" },
  auBomba: { name: "Bomba de nafta", pins: {}, note: "Con el filtro adentro del tanque", done: "Cambié la bomba de nafta" },
  auRegulador: { name: "Regulador de presión", pins: {}, note: "Mantiene la presión entre 320 y 370 kPa", done: "Cambié el regulador de presión" },
  ...each(WHEELS, (w) => `auSensor${w}` as const, (w) => ({ name: `Sensor, rueda ${WHEEL_NAME[w]}`, pins: { P: { DI: "Naranja", DD: "Verde", TI: "Amarillo", TD: "Celeste" }[w], M: { DI: "Gris", DD: "Rosa", TI: "Rojo", TD: "Gris" }[w] }, note: "Activo, de dos cables: cambia la corriente cada vez que pasa un polo de la corona" })),
  ...each(WHEELS, (w) => `auMaza${w}` as const, (w) => ({ name: `Rulemán, rueda ${WHEEL_NAME[w]}`, pins: {}, note: "Lleva la corona magnética que lee el sensor. Si se daña, faltan pulsos", action: "Cambiar el rulemán", done: `Cambié el rulemán de la rueda ${WHEEL_NAME[w]}` })),
  ...each(CYLS, (n) => `auIny${n}` as const, (n) => ({ name: `Inyector ${n}`, pins: { 2: ["Marrón", "Rojo", "Azul", "Amarillo"][n - 1], 1: "Amarillo/Negro" }, note: "Resistencia: 10 a 13 Ω. La central le pone la masa" })),
  ...each(CYLS, (n) => `auBob${n}` as const, (n) => ({ name: `Bobina ${n}`, pins: { 1: ["Blanco", "Blanco/Verde", "Blanco/Negro", "Blanco/Azul"][n - 1], 3: "Negro/Amarillo", 2: "Marrón" }, note: "Una por cilindro, con su módulo adentro" })),
  ...each(CYLS, (n) => `auBujia${n}` as const, (n) => ({ name: `Bujía ${n}`, pins: {}, note: "", done: `Cambié la bujía ${n}` })),
  ...each(CYLS, (n) => `auValvulas${n}` as const, (n) => ({ name: `Válvulas del cilindro ${n}`, pins: {}, note: "", done: `Reparé las válvulas del cilindro ${n}` })),
};

/* Para qué sirve cada pin de las centrales. */
export const auPinUse: Partial<Record<AuPartId, Record<string, string>>> = {
  auCentral: {
    A26: "5 V del sensor A del pedal", A18: "Señal A del pedal", A36: "Masa del sensor A", A25: "5 V del sensor B del pedal", A19: "Señal B del pedal", A35: "Masa del sensor B",
    C20: "Señal A de la mariposa", C12: "5 V de la mariposa", C21: "Señal B de la mariposa", C43: "Masa de la mariposa", C3: "Motor de la mariposa (−)", C4: "Motor de la mariposa (+)", C1: "Alimentación del motor",
    C5: "Inyector 1", C6: "Inyector 2", C7: "Inyector 3", C8: "Inyector 4", C15: "Bobina 1", C16: "Bobina 2", C17: "Bobina 3", C18: "Bobina 4",
    B24: "Temperatura del motor", B34: "Masa de sensores", B32: "Temperatura del aire", B31: "Medidor de aire", B33: "Masa del medidor", C13: "5 V del sensor de presión", C11: "Presión de admisión", C14: "Masa del sensor de presión", C29: "Sonda de mezcla (+)", C30: "Sonda de mezcla (−)", C9: "Calefactor de la sonda",
  },
  auAbs: { 12: "Delantera izquierda (+)", 3: "Delantera izquierda (−)", 2: "Delantera derecha (+)", 18: "Delantera derecha (−)", 14: "Trasera izquierda (+)", 5: "Trasera izquierda (−)", 6: "Trasera derecha (+)", 15: "Trasera derecha (−)" },
  auEps: { 1: "Alimentación del sensor", 2: "Señal principal", 3: "Masa del sensor", 4: "Señal secundaria", 5: "Tensión de referencia", 14: "Motor, fase V", 15: "Motor, fase U", 16: "Motor, fase W", 11: "Batería" },
  auPar: { 6: "Alimentación", 4: "Señal principal", 3: "Masa", 1: "Señal secundaria", 5: "Referencia" },
};

/* Pines que el manual no nombra con un número fijo. */
const PIN_LABEL: Record<string, string> = { P: "+", M: "−", DBW: "Nº 52", IGP: "Inyectores", BOB: "Nº 33", LAF: "Nº 26", ACG: "Medidor", S: "Salida" };
export const auPinLabel = (pin: string) => PIN_LABEL[pin] ?? pin;

export const auConnectors: { id: string; part: AuPartId; name: string; pins: string[] }[] = (Object.keys(auParts) as AuPartId[])
  .filter((id) => Object.keys(auParts[id].pins).length)
  .map((id) => ({ id, part: id, name: id === "auCentral" ? "Conectores A, B y C" : id === "auCaja" ? "Conectores de la caja" : id === "auFusible70" ? "Borne de salida" : `Conector de ${Object.keys(auParts[id].pins).length} vías`, pins: Object.keys(auParts[id].pins) }));

const HEX: Record<string, string> = { Marrón: "#92400e", Naranja: "#f97316", Azul: "#2563eb", Gris: "#9ca3af", Celeste: "#7dd3fc", Blanco: "#f8fafc", Rojo: "#dc2626", Negro: "#111827", Verde: "#15803d", Amarillo: "#facc15", Rosa: "#f472b6" };
type Wire = { id: string; from: string; to: string; name: string; colors: string[]; system: AuSystem; /* Un corto a masa se modela solo donde no quema un fusible. */ short: boolean };
const low = (text: string) => text[0].toLowerCase() + text.slice(1);
const wire = (system: AuSystem, from: string, to: string, use: string, short = true): Wire => {
  const [part, pin] = from.split(".");
  const color = auParts[part as AuPartId].pins[pin];
  return { id: `au-${from}-${to}`.replace(/au([A-Z])/g, "$1"), from, to, name: `${color}: ${use}`, colors: color.split("/").map((c) => HEX[c]), system, short };
};

export const auWires: Wire[] = [
  ...([["A26", "1"], ["A18", "3"], ["A36", "2"], ["A25", "4"], ["A19", "6"], ["A35", "5"]] as const).map(([c, p]) => wire("au-acelerador", `auCentral.${c}`, `auPedal.${p}`, low(auPinUse.auCentral![c]), c !== "A36" && c !== "A35")),
  ...([["C20", "1"], ["C12", "2"], ["C21", "3"], ["C43", "4"], ["C3", "5"], ["C4", "6"]] as const).map(([c, p]) => wire("au-acelerador", `auCentral.${c}`, `auCuerpo.${p}`, low(auPinUse.auCentral![c]), !["C43", "C3", "C4"].includes(c))),
  wire("au-acelerador", "auCentral.C1", "auCaja.DBW", "del fusible Nº 52 a la central", false),
  ...([["12", "DI", "P"], ["3", "DI", "M"], ["2", "DD", "P"], ["18", "DD", "M"], ["14", "TI", "P"], ["5", "TI", "M"], ["6", "TD", "P"], ["15", "TD", "M"]] as const).map(([c, w, p]) => wire("au-abs", `auAbs.${c}`, `auSensor${w}.${p}`, `${p === "P" ? "alimentación" : "retorno"} del sensor, rueda ${WHEEL_NAME[w]}`)),
  ...([["1", "6"], ["2", "4"], ["3", "3"], ["4", "1"], ["5", "5"]] as const).map(([c, p]) => wire("au-direccion", `auEps.${c}`, `auPar.${p}`, low(auPinUse.auEps![c]), c !== "3")),
  ...([["14", "1"], ["15", "2"], ["16", "3"]] as const).map(([c, p]) => wire("au-direccion", `auEps.${c}`, `auMotorEps.${p}`, low(auPinUse.auEps![c]))),
  wire("au-direccion", "auEps.11", "auFusible70.S", "del fusible de 70 A al módulo", false),
  ...CYLS.flatMap((n) => [
    wire("au-encendido", `auCentral.C${4 + n}`, `auIny${n}.2`, `mando del inyector ${n}`),
    wire("au-encendido", `auIny${n}.1`, "auCaja.IGP", `alimentación del inyector ${n}`, false),
    wire("au-encendido", `auCentral.C${14 + n}`, `auBob${n}.1`, `mando de la bobina ${n}`),
    wire("au-encendido", `auBob${n}.3`, "auCaja.BOB", `alimentación de la bobina ${n}`, false),
    wire("au-encendido", `auBob${n}.2`, MASA, `masa de la bobina ${n}`, false),
  ]),
  wire("au-sensores", "auCentral.B24", "auEct.1", "temperatura del motor"),
  wire("au-sensores", "auCentral.B34", "auEct.2", "masa del sensor de temperatura", false),
  wire("au-sensores", "auCentral.B34", "auMaf.1", "masa del sensor de aire", false),
  wire("au-sensores", "auCentral.B32", "auMaf.2", "temperatura del aire"),
  wire("au-sensores", "auCentral.B31", "auMaf.3", "señal del medidor de aire"),
  wire("au-sensores", "auCentral.B33", "auMaf.4", "masa del medidor de aire", false),
  wire("au-sensores", "auMaf.5", "auCaja.ACG", "alimentación del medidor de aire", false),
  wire("au-sensores", "auCentral.C13", "auMap.1", "5 V del sensor de presión"),
  wire("au-sensores", "auCentral.C11", "auMap.2", "señal de presión"),
  wire("au-sensores", "auCentral.C14", "auMap.3", "masa del sensor de presión", false),
  wire("au-sensores", "auCentral.C29", "auAf.1", "sonda de mezcla (+)"),
  wire("au-sensores", "auCentral.C30", "auAf.2", "sonda de mezcla (−)"),
  wire("au-sensores", "auCentral.C9", "auAf.3", "calefactor de la sonda", false),
  wire("au-sensores", "auAf.4", "auCaja.LAF", "alimentación del calefactor", false),
];
export const systemOf = (part: AuPartId): AuSystem =>
  part === "auPedal" || part === "auCuerpo" ? "au-acelerador" : /Abs|Sensor|Maza/.test(part) ? "au-abs" : ["auEps", "auPar", "auMotorEps", "auFusible70"].includes(part) ? "au-direccion" : /Ect|Maf|Map|Af/.test(part) ? "au-sensores" : "au-encendido";
