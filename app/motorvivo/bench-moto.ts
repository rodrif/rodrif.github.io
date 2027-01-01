/* Datos de los laboratorios de moto. Los valores salen del simulador; el resto es de práctica. */
export type HiddenCase = { story: string; causes: { name: string; why: string }[]; /* `r`: qué da la prueba con cada causa, en el mismo orden. */ tests: { name: string; minutes: number; r: string[] }[] };

export const hiddenCases: Record<string, HiddenCase> = {
  "circuito-arranque": {
    story: "Se aprieta el arranque, hace clic y el motor gira lento o no gira. Todo se mide con el botón apretado, contra la chapa.",
    causes: [
      { name: "Batería sin fuerza", why: "La tensión se cae en los propios bornes al pedirle corriente." },
      { name: "Contacto del relé", why: "Al relé entra tensión y no sale, aunque haga clic." },
      { name: "Motor de arranque abierto", why: "Le llega toda la tensión y no consume: la batería ni baja." },
      { name: "Cable de masa de la batería", why: "Los voltios se pierden en el negativo, que tenía que marcar 0." },
    ],
    tests: [
      { name: "Positivo de la batería", minutes: 1, r: ["6,3 V", "12,8 V", "12,8 V", "11,9 V"] },
      { name: "Salida del relé hacia el motor", minutes: 1, r: ["5,9 V", "0,5 V", "12,8 V", "11,5 V"] },
      { name: "Entrada del motor de arranque", minutes: 2, r: ["5,8 V", "0,4 V", "12,8 V", "11,3 V"] },
      { name: "Negativo de la batería", minutes: 1, r: ["0,2 V", "0,0 V", "0,0 V", "7,1 V"] },
    ],
  },
  "circuito-luces": {
    story: "No prende el giro de atrás a la derecha, y ese lado parpadea rápido. Las pruebas se hacen con el giro derecho puesto.",
    causes: [
      { name: "Lámpara quemada", why: "Le llega tensión, tiene buena masa y no prende." },
      { name: "Cable de alimentación cortado", why: "El Celeste sale bien del mando y no llega a la lámpara." },
      { name: "Cable de masa cortado", why: "La tensión atraviesa la lámpara y queda en el cable de vuelta, que tenía que marcar 0." },
    ],
    tests: [
      { name: "Cable Celeste, en el mando", minutes: 1, r: ["12,3 V", "12,3 V", "12,3 V"] },
      { name: "Cable Celeste, en la lámpara", minutes: 1, r: ["12,4 V", "0,0 V", "12,5 V"] },
      { name: "Cable Verde, en la lámpara", minutes: 1, r: ["0,0 V", "0,0 V", "12,4 V"] },
      { name: "Cambiar la lámpara y probar", minutes: 4, r: ["Prende", "Sigue sin prender", "Sigue sin prender"] },
    ],
  },
  "medir-encendido": {
    story: "Una moto gira bien y no arranca. Los picos se miden dando arranque.",
    causes: [
      { name: "Bujía", why: "Con una bujía buena hay chispa: el resto de la cadena funciona." },
      { name: "Bobina", why: "Recibe el golpe del módulo y no lo convierte en chispa." },
      { name: "Módulo CDI", why: "Recibe el aviso, tiene batería y masa, y no dispara." },
      { name: "Captador", why: "No avisa, así que el módulo nunca dispara." },
      { name: "Masa del módulo", why: "Su cable de masa marca tensión: la corriente no puede volver." },
    ],
    tests: [
      { name: "Probar con una bujía buena", minutes: 5, r: ["Salta la chispa", "No salta", "No salta", "No salta", "No salta"] },
      { name: "Pico en la bobina (mínimo 100 V)", minutes: 3, r: ["156 V", "156 V", "0 V", "0 V", "0 V"] },
      { name: "Pico del captador (mínimo 0,7 V)", minutes: 3, r: ["2,4 V", "2,4 V", "2,4 V", "0 V", "2,7 V"] },
      { name: "Cable de alimentación del módulo, contra masa", minutes: 1, r: ["10,2 V", "10,2 V", "10,2 V", "10,2 V", "10,3 V"] },
      { name: "Cable de masa del módulo, contra masa", minutes: 1, r: ["0,0 V", "0,0 V", "0,0 V", "0,0 V", "10,3 V"] },
    ],
  },
  "medir-motor": {
    story: "Una moto perdió fuerza. Tiene chispa y nafta. ¿Qué pasa adentro?",
    causes: [
      { name: "Válvula de escape apretada", why: "La lámina no entra. No cierra bien, pero se arregla reglando, sin abrir." },
      { name: "Válvula de escape quemada", why: "Pierde por el escape con la holgura correcta: hay que sacar la culata." },
      { name: "Segmentos gastados", why: "La compresión sube con aceite y el aire sale por el respiradero." },
      { name: "Junta de culata", why: "El aire burbujea en la unión entre el cilindro y la culata." },
    ],
    tests: [
      { name: "Compresión (sana: 1.400 kPa)", minutes: 15, r: ["900 kPa", "880 kPa", "1.130 kPa", "830 kPa"] },
      { name: "Compresión con aceite", minutes: 5, r: ["920 kPa: casi igual", "900 kPa: casi igual", "1.370 kPa: subió mucho", "940 kPa: subió algo"] },
      { name: "Fugas con aire", minutes: 20, r: ["Sopla por el escape", "Sopla por el escape", "Sopla por el respiradero", "Burbujea al costado"] },
      { name: "Holgura de escape, lámina de 0,12", minutes: 10, r: ["No entra", "Roza apenas", "Roza apenas", "Roza apenas"] },
    ],
  },
  "nafta-ralenti": {
    story: "Una moto a inyección no tiene fuerza. La luz de falla está apagada.",
    causes: [
      { name: "Bomba débil", why: "Entrega menos que el mínimo, y por eso tampoco hay presión." },
      { name: "Manguera doblada", why: "La bomba da bien y la presión no llega al otro lado." },
      { name: "Inyector tapado", why: "La nafta llega bien hasta él, y no sale." },
    ],
    tests: [
      { name: "Escuchar la bomba al poner la llave", minutes: 1, r: ["Zumba 2 segundos", "Zumba 2 segundos", "Zumba 2 segundos"] },
      { name: "Presión (manual: 294 kPa)", minutes: 20, r: ["180 kPa", "200 kPa", "294 kPa"] },
      { name: "Caudal en 10 s (mínimo 120 cm³)", minutes: 10, r: ["80 cm³", "150 cm³", "150 cm³"] },
      { name: "Resistencia del inyector (9 a 12 Ω)", minutes: 3, r: ["10,5 Ω", "10,5 Ω", "10,5 Ω"] },
    ],
  },
  "escaner-moto": {
    story: "Una moto gasta de más y anda rara. No hay códigos. Está caliente, en ralentí y con el puño suelto. ¿Quién miente?",
    causes: [
      { name: "Sensor de temperatura", why: "Dice 35 °C con el motor caliente: la central cree que está frío y agrega nafta." },
      { name: "Sensor del acelerador", why: "Dice 22 % con el puño suelto: la central la deja acelerada." },
      { name: "Presión de nafta alta", why: "Todos los sensores dicen la verdad. Sobra nafta por otra razón, y se ve con el manómetro." },
    ],
    tests: [
      { name: "Temperatura del aceite", minutes: 1, r: ["35 °C", "81 °C", "81 °C"] },
      { name: "Acelerador", minutes: 1, r: ["0 %", "22 %", "0 %"] },
      { name: "Régimen", minutes: 1, r: ["1.400 rpm", "2.200 rpm", "1.400 rpm"] },
      { name: "Manómetro de nafta (294 kPa)", minutes: 20, r: ["294 kPa", "294 kPa", "390 kPa"] },
    ],
  },
};

/* Carga de la moto, según las vueltas. */
export type ChargeFault = "sana" | "bobina" | "regulador" | "cable" | "masa";
export const chargeFaults: { id: ChargeFault; name: string }[] = [
  { id: "sana", name: "Todo sano" },
  { id: "bobina", name: "Bobina de carga cortada" },
  { id: "regulador", name: "Regulador que no carga" },
  { id: "cable", name: "Cable a la batería cortado" },
  { id: "masa", name: "Regulador sin masa" },
];
const REST = 12.4;
export function chargeView(rpm: number, fault: ChargeFault) {
  const share = rpm / 5000;
  const white = fault === "bobina" ? 0.1 : 25.6 * share;
  const able = fault === "sana" || fault === "cable";
  /* Por debajo de unas 1.500 vueltas casi no llega a cargar. */
  const out = able && share > 0.3 ? (fault === "cable" ? 12.6 + 1.9 * share : REST + 1.3 * Math.min(1, share * 1.15)) : 0;
  const battery = fault === "sana" ? Math.max(REST, Math.min(13.7, out)) : REST - 0.2;
  const lights = fault === "masa" ? 18 * share : Math.min(12.8, 17.8 * share);
  return { white, regulator: fault === "cable" ? Math.max(out, REST) : battery, battery, lights };
}

/* Sensores de la moto a inyección: `t` va de 0 a 1. */
export type MotoSensor = { id: string; name: string; ends: [string, string]; real: (t: number) => string; volts: (t: number) => number; lie: string; rule: string };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ntc = (celsius: number, cold: number, at: number, pull: number) => {
  const ohms = cold * Math.exp(3400 * (1 / (celsius + 273.15) - 1 / (at + 273.15)));
  return (5 * ohms) / (ohms + pull);
};
export const motoSensors: MotoSensor[] = [
  { id: "acelerador", name: "Acelerador", ends: ["Puño suelto", "A fondo"], real: (t) => `${Math.round(t * 100)} %`, volts: (t) => lerp(0.5, 4.45, t), lie: "Cree que estás acelerando: con el puño suelto la deja acelerada.", rule: "Suelto, 0,3 a 0,7 V. A fondo, 4,1 a 4,8 V." },
  { id: "temperatura", name: "Temperatura del aceite", ends: ["10 °C", "110 °C"], real: (t) => `${Math.round(lerp(10, 110, t))} °C`, volts: (t) => ntc(lerp(10, 110, t), 2650, 20, 1900), lie: "Cree que está más fría de lo que está: agrega nafta y larga humo negro.", rule: "Unos 2,9 V a 20 °C. Baja al calentarse." },
  { id: "inclinacion", name: "Inclinación", ends: ["Derecha", "Acostada"], real: (t) => `${Math.round(t * 60)}°`, volts: (t) => lerp(4, 0.9, Math.min(1, t * 1.09)), lie: "Cree que se cayó: puede cortar el motor con la moto derecha.", rule: "Derecha, 3,6 a 4,4 V. Inclinada unos 55°, 0,7 a 1,3 V." },
];
