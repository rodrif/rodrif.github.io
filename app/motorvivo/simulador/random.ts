import { applyFuses, newBike, TEST_RPM, observe, type BikeState } from "./bike.ts";
import { MECHANICAL } from "./mech.ts";
import { wires, type FaultId, type System } from "./circuit.ts";

/* No se notan en ninguna prueba: el relé de giros casi no consume, el alternador tiene otra masa y la señal del captador apenas lleva corriente. */
const SILENT: FaultId[] = ["sulfato:verde-destellador", "corte:verde-alternador", "sulfato:verde-alternador", "sulfato:azul-amarillo"];

const LAMPS = ["testigo", "testigoGiro", "giroDI", "giroDD", "giroTI", "giroTD", "luzTablero", "testigoAlta"];
const SWITCHES = ["llave", "boton", "embrague", "neutro", "frenoDel", "frenoTras", "botonBocina"];
const FUSES = ["fusible15", "fusible10", "fusible5"];

/* Las de los casos que no tienen equivalente entre las generadas. */
const SPECIAL: FaultId[] = ["bateria", "contacto", "escobillas", "corto", "destellador", "bocina", "filamento",
  "regulador-carga", "regulador-alto", "regulador-luz", "estator-carga", "estator-luz", "faro-alta", "faro-baja", "posicion", "cambio-luces",
  "icm", "captador", "captador-debil", "bobina-encendido", "bujia", ...MECHANICAL];

export function allFaults(): FaultId[] {
  const loose = wires.filter((w) => !w.internal && !w.sealed);
  return [
    ...loose.map((w): FaultId => `corte:${w.id}`),
    ...loose.map((w): FaultId => `sulfato:${w.id}`),
    ...LAMPS.map((p): FaultId => `quemada:${p}`),
    ...SWITCHES.map((p): FaultId => `abierto:${p}`),
    ...FUSES.map((p): FaultId => `fundido:${p}`),
    ...SPECIAL,
  ].filter((id) => !SILENT.includes(id));
}

/* Prueba la moto como lo haría el dueño y cuenta lo que nota. */
function symptoms(fault: FaultId): { system: System; text: string }[] {
  const see = (change: Partial<BikeState>) => observe(applyFuses({ ...newBike(fault), key: true, ...change }));
  const idle = see({});
  const crank = see({ start: true });
  const crankClutch = see({ start: true, neutral: false, clutch: true });
  const front = see({ brakeFront: true });
  const rear = see({ brakeRear: true });
  const left = see({ turn: "izquierda" });
  const right = see({ turn: "derecha" });
  const horn = see({ horn: true });
  const out: { system: System; text: string }[] = [];
  const start = (text: string) => out.push({ system: "arranque", text });
  const light = (text: string) => out.push({ system: "luces", text });

  const deadStart = crank.motor === "quieto" && crankClutch.motor === "quieto";
  if (!idle.lamp && deadStart && horn.horn === "callada" && front.stop === "apagada" && left.turns.giroDI === "apagada") {
    return [{ system: "arranque", text: "pongo la llave y no pasa nada de nada" }];
  }
  if (deadStart) start(crank.relay ? "aprieto el arranque, hace clic y no gira" : "aprieto el arranque y no se oye nada");
  else if (crank.motor === "quieto") start("en punto muerto no arranca, pero con el embrague apretado sí");
  else if (crankClutch.motor === "quieto") start("en punto muerto arranca, pero con un cambio puesto y el embrague apretado no");
  else if (crank.motor === "lento" || crankClutch.motor === "lento") start("al arrancar gira muy lento");
  if (crank.motor === "gira" && !crank.starts) out.push({ system: crank.spark ? "mecanica" : "encendido", text: crank.backfire ? "gira bien, no arranca y pega explosiones por el carburador" : "gira bien, pero no arranca" });
  if (!idle.lamp && !deadStart) start("la lucecita verde de punto muerto no prende");

  const weak = [front.stop, rear.stop].includes("débil");
  if (weak) light("la luz de freno prende muy floja");
  else if (front.stop === "apagada" && rear.stop === "apagada") light("la luz de freno no prende nunca");
  else if (front.stop === "apagada") light("la luz de freno prende con el pedal, pero no con la maneta");
  else if (rear.stop === "apagada") light("la luz de freno prende con la maneta, pero no con el pedal");

  const side = (o: typeof left, own: ["giroDI" | "giroDD", "giroTI" | "giroTD"]) => {
    const [a, b] = own.map((k) => o.turns[k]);
    const others = (["giroDI", "giroDD", "giroTI", "giroTD"] as const).filter((k) => !own.includes(k));
    if (others.some((k) => o.turns[k] !== "apagada")) return "raro";
    if (a === "apagada" && b === "apagada") return "nada";
    return a === "encendida" && b === "encendida" ? "bien" : "a medias";
  };
  const l = side(left, ["giroDI", "giroTI"]);
  const r = side(right, ["giroDD", "giroTD"]);
  if (l === "nada" && r === "nada") light("no anda ningún giro");
  else if (l === "raro" || r === "raro") light("pongo un giro y prenden también otras luces");
  else {
    for (const [state, name] of [[l, "izquierdo"], [r, "derecho"]]) {
      if (state === "nada") light(`el giro ${name} no prende`);
      if (state === "a medias") light(`el giro ${name} parpadea rapidísimo`);
    }
    if (l === "bien" && r === "bien" && (left.turnLamp !== "encendida" || right.turnLamp !== "encendida")) light("los giros andan, pero la luz del tablero no los marca");
  }
  if (horn.horn === "callada") light("la bocina no suena");
  else if (horn.horn === "suena apenas") light("la bocina suena bajito");

  /* En marcha: solo lo puede contar si la moto arranca. */
  if (crank.starts) {
    const running = see({ running: true, rpm: TEST_RPM });
    const engine = (text: string) => out.push({ system: "mecanica", text });
    if (running.weak) engine("arranca, pero no tiene fuerza");
    if (running.noise) engine("se oye un tic-tic arriba del motor");
    if (running.smoke) engine("echa humo azul");
    if (running.ping) engine("cuando acelero a fondo cascabelea");
    const road = (text: string) => out.push({ system: "carga", text });
    const high = see({ running: true, rpm: TEST_RPM, headlight: "alta" });
    const low = see({ running: true, rpm: TEST_RPM, headlight: "baja" });
    if (high.charge === "no carga") road("la batería se me descarga cada dos días");
    if (high.charge === "sobrecarga") road("la batería se calienta y larga olor");
    if (high.glare || low.glare) road("cuando acelero las luces alumbran muchísimo y se queman seguido");
    const beam = (g: string) => (g === "encendida" ? "bien" : g === "débil" ? "floja" : "nada");
    const [h, l2] = [beam(high.high), beam(low.lowBeam)];
    if (h === "nada" && l2 === "nada" && high.tail === "apagada" && high.dash === "apagada") road("en marcha no prende ninguna luz: ni faro, ni posición, ni tablero");
    else {
      if (h !== "bien" && l2 !== "bien") road(h === "nada" && l2 === "nada" ? "el faro no prende, ni alta ni baja" : "el faro alumbra muy poco");
      else if (h !== "bien") road("no me prende la luz alta, pero la baja sí");
      else if (l2 !== "bien") road("no me prende la luz baja, pero la alta sí");
      if (high.tail !== "encendida") road("de noche no me prende la luz de atrás, salvo cuando freno");
      if (high.dash !== "encendida") road("de noche no se ilumina el tablero");
      if (high.highLamp !== "encendida" && h === "bien") road("la lucecita azul de luz alta no prende");
    }
  }
  return out;
}

/* El cliente cuenta hasta dos cosas; el resto lo tiene que descubrir el alumno. */
export function complaintFor(fault: FaultId): { complaint: string; system: System } {
  const found = symptoms(fault);
  const told = found.slice(0, 2).map((s) => s.text).join(", y además ");
  const text = told ? told[0].toUpperCase() + told.slice(1) : "Algo no anda bien, pero no sé decirte qué";
  return { complaint: `“${text}.”`, system: found[0]?.system ?? "arranque" };
}

export type PracticeScope = "todo" | System;

/* Con "todo", una moto que no arranca se abre en Encendido: decir "mecánica" ya sería una pista. Elige una falla distinta de la anterior y del sistema pedido. */
export function randomCase(scope: PracticeScope, previous: FaultId | null, random: () => number = Math.random) {
  const pool = allFaults().filter((id) => id !== previous);
  for (let i = 0; ; i++) {
    /* Sumar `i` asegura recorrer todas aunque el azar se repita. */
    const fault = pool[(Math.floor(random() * pool.length) + i) % pool.length];
    const { complaint, system } = complaintFor(fault);
    if (scope === "todo" || scope === system) return { id: "libre", system: scope === "todo" && system === "mecanica" && /no arranca/.test(complaint) ? "encendido" : system, fault, complaint };
  }
}
