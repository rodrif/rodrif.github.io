/* Las dos redes de un auto genérico, con pines y colores del manual: la del motor (dos cables, rápida) y la de carrocería (un cable, lenta). El tablero está en las dos. */
export type CarModule = "central" | "tablero" | "abs" | "eps" | "srs" | "micu" | "inmo" | "dlc" | "c201" | "fusibles";
export type Bus = "H" | "L" | "B";
type Pin = { label: string; color: string; bus?: Bus };

export const carModules: Record<CarModule, { name: string; place: string; note: string; connector?: string; price: number; minutes: number; pins: Record<string, Pin> }> = {
  central: {
    name: "Central del motor", place: "Vano motor, a la izquierda", connector: "Conector A, de 49 vías", price: 520, minutes: 40,
    note: "Tiene una de las dos resistencias finales de la red, de unos 120 Ω. Solo habla con el escáner por la red del motor.",
    pins: { A3: { label: "CAN-H", color: "Blanco", bus: "H" }, A4: { label: "CAN-L", color: "Rojo", bus: "L" } },
  },
  tablero: {
    name: "Tablero", place: "Frente al conductor", connector: "Conector de 32 vías", price: 340, minutes: 45,
    note: "Está en las dos redes y pasa los datos de una a la otra. Su resistencia propia es de unos 2,6 kΩ.",
    pins: { 30: { label: "CAN-H", color: "Blanco", bus: "H" }, 29: { label: "CAN-L", color: "Rojo", bus: "L" }, 18: { label: "Red de carrocería", color: "Verde claro", bus: "B" }, 32: { label: "Contacto", color: "Celeste" }, 28: { label: "Masa", color: "Negro" } },
  },
  abs: {
    name: "Módulo ABS", place: "Vano motor, junto al servofreno", connector: "Conector de 25 vías", price: 600, minutes: 90,
    note: "Tiene la otra resistencia final de la red, de unos 120 Ω. También habla con el escáner por la línea K.",
    pins: { 1: { label: "CAN-H", color: "Blanco", bus: "H" }, 17: { label: "CAN-L", color: "Rojo", bus: "L" }, 16: { label: "Contacto", color: "Violeta" }, 24: { label: "Masa", color: "Negro" } },
  },
  eps: {
    name: "Dirección eléctrica", place: "Junto a la columna de dirección", connector: "Conector A, de 11 vías", price: 480, minutes: 60,
    note: "Su resistencia propia es de unos 2,6 kΩ. También habla con el escáner por la línea K.",
    pins: { 5: { label: "CAN-H", color: "Blanco", bus: "H" }, 3: { label: "CAN-L", color: "Rojo", bus: "L" }, 1: { label: "Contacto", color: "Violeta" }, 10: { label: "Masa", color: "Negro" } },
  },
  srs: {
    name: "Módulo de airbag", place: "Bajo la consola central", connector: "Conector A, de 39 vías", price: 450, minutes: 60,
    note: "No se le ponen las puntas del tester. Para desconectarlo, primero se saca la batería y se esperan 3 minutos.",
    pins: { A17: { label: "CAN-H", color: "Blanco", bus: "H" }, A16: { label: "CAN-L", color: "Rojo", bus: "L" } },
  },
  micu: {
    name: "Módulo de carrocería", place: "En la caja de fusibles, bajo el tablero", connector: "Conector Q, de 16 vías", price: 310, minutes: 50,
    note: "Maneja luces, trabas y limpiaparabrisas. Le pasa al escáner los datos de la red de carrocería, por la línea K.",
    pins: { Q3: { label: "Red de carrocería", color: "Verde claro", bus: "B" }, Q9: { label: "Masa", color: "Negro" } },
  },
  inmo: {
    name: "Inmovilizador y control remoto", place: "En la columna de dirección", connector: "Conector de 7 vías", price: 230, minutes: 40,
    note: "Le avisa a la central del motor por un cable aparte: aunque se corte la red de carrocería, el motor arranca.",
    pins: { 4: { label: "Red de carrocería", color: "Verde claro", bus: "B" }, 2: { label: "Contacto", color: "Rojo" }, 7: { label: "Masa", color: "Marrón" } },
  },
  dlc: {
    name: "Conector de diagnóstico", place: "Bajo el tablero, lado conductor", price: 0, minutes: 0,
    note: "El lugar más cómodo para medir la red del motor: pines 6 y 14.",
    pins: { 6: { label: "CAN-H", color: "Blanco", bus: "H" }, 14: { label: "CAN-L", color: "Rojo", bus: "L" }, 16: { label: "Batería", color: "Rosa" }, 4: { label: "Masa", color: "Negro" } },
  },
  c201: {
    name: "Conector intermedio", place: "En el paso del habitáculo al vano motor", connector: "Conector C201", price: 0, minutes: 0,
    note: "Une la red del habitáculo con la rama del ABS y la dirección. Al separarlo se divide la red en dos.",
    pins: { 4: { label: "CAN-H", color: "Blanco", bus: "H" }, 3: { label: "CAN-L", color: "Rojo", bus: "L" } },
  },
  fusibles: {
    name: "Fusibles", place: "Bajo el tablero", price: 3, minutes: 5,
    note: "El Nº 11 (7,5 A) alimenta al ABS y a la dirección. El Nº 22 (7,5 A), al tablero.",
    pins: { 11: { label: "Salida del Nº 11", color: "Violeta" }, 22: { label: "Salida del Nº 22", color: "Celeste" } },
  },
};

export type Zone = "habitáculo" | "vano motor";
export type CarWire = { id: string; from: string; to: string; name: string; bus: Bus | "P"; zone: Zone };

/* Los empalmes reales son conectores de 12 vías: acá, tres puntos por cable. */
const BRANCHES: [string, string, string, string, string, string, Zone][] = [
  ["central", "central.A3~", "central.A4~", "j1", "j1", "de la central al empalme", "habitáculo"],
  ["srs", "srs.A17~", "srs.A16~", "j1", "j1", "del airbag al empalme", "habitáculo"],
  ["dlc", "dlc.6~", "dlc.14~", "j1", "j1", "del conector de diagnóstico al empalme", "habitáculo"],
  ["tronco", "j1", "j1", "j2", "j2", "entre los dos empalmes del habitáculo", "habitáculo"],
  ["tablero", "tablero.30~", "tablero.29~", "j2", "j2", "del tablero al empalme", "habitáculo"],
  ["paso", "j2", "j2", "c201.4~", "c201.3~", "del empalme al conector intermedio", "habitáculo"],
  ["rama", "c201.4", "c201.3", "j3", "j3", "del conector intermedio al empalme delantero", "vano motor"],
  ["abs", "abs.1~", "abs.17~", "j3", "j3", "del ABS al empalme delantero", "vano motor"],
  ["eps", "eps.5~", "eps.3~", "j3", "j3", "de la dirección al empalme delantero", "vano motor"],
];
const node = (n: string, bus: Bus) => (n.includes(".") ? n : `${n}.${bus}`);

export const carWires: CarWire[] = [
  ...BRANCHES.flatMap(([id, h1, l1, h2, l2, text, zone]): CarWire[] => [
    { id: `${id}-H`, from: node(h1, "H"), to: node(h2, "H"), name: `CAN-H (blanco), ${text}`, bus: "H", zone },
    { id: `${id}-L`, from: node(l1, "L"), to: node(l2, "L"), name: `CAN-L (rojo), ${text}`, bus: "L", zone },
  ]),
  { id: "tablero-B", from: "tablero.18~", to: "jb.B", name: "Red de carrocería (verde claro), del tablero al empalme", bus: "B", zone: "habitáculo" },
  { id: "micu-B", from: "micu.Q3~", to: "jb.B", name: "Red de carrocería (verde claro), del módulo de carrocería al empalme", bus: "B", zone: "habitáculo" },
  { id: "inmo-B", from: "inmo.4~", to: "jb.B", name: "Red de carrocería (verde claro), del inmovilizador al empalme", bus: "B", zone: "habitáculo" },
  { id: "abs-contacto", from: "fusibles.11~", to: "abs.16~", name: "Contacto (violeta), del fusible Nº 11 al ABS", bus: "P", zone: "vano motor" },
  { id: "abs-masa", from: "abs.24~", to: "masa", name: "Masa (negro) del ABS", bus: "P", zone: "vano motor" },
  { id: "eps-contacto", from: "fusibles.11~", to: "eps.1~", name: "Contacto (violeta), del fusible Nº 11 a la dirección", bus: "P", zone: "vano motor" },
  { id: "eps-masa", from: "eps.10~", to: "masa", name: "Masa (negro) de la dirección", bus: "P", zone: "vano motor" },
  { id: "tablero-contacto", from: "fusibles.22~", to: "tablero.32~", name: "Contacto (celeste), del fusible Nº 22 al tablero", bus: "P", zone: "habitáculo" },
  { id: "tablero-masa", from: "tablero.28~", to: "masa", name: "Masa (negro) del tablero", bus: "P", zone: "habitáculo" },
  { id: "inmo-contacto", from: "contacto", to: "inmo.2~", name: "Contacto (rojo) del inmovilizador", bus: "P", zone: "habitáculo" },
  { id: "inmo-masa", from: "inmo.7~", to: "masa", name: "Masa (marrón) del inmovilizador", bus: "P", zone: "habitáculo" },
  { id: "micu-masa", from: "micu.Q9~", to: "masa", name: "Masa (negro) del módulo de carrocería", bus: "P", zone: "habitáculo" },
];

/* Cable que sale de un pin. */
export const wireAt = (module: string, pin: string) => carWires.find((w) => [w.from.replace("~", ""), w.to.replace("~", "")].includes(`${module}.${pin}`));
