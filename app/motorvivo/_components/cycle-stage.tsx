"use client";

import { strokes } from "../content.ts";
import { cycleStore, useCycle } from "./cycle-store.ts";
import { CYCLE_LABELS, type CycleLabelKey } from "./cycle-labels.ts";
import { buildEngine } from "./engine-scene.tsx";
import { EngineDiagram } from "./engine-diagram";
import { PlateStage } from "./plate-stage.tsx";

/* Un solo lugar con el texto de cada pieza: la tarjeta y la etiqueta salen de acá. */
const TEXTS: Record<CycleLabelKey, string> = {
  bujia: "Produce la chispa que enciende la mezcla, justo antes de que el pistón llegue arriba.",
  arbol: "Gira a la mitad de la velocidad del cigüeñal. Sus levas empujan las válvulas para abrirlas.",
  resorte: "Cierra la válvula apenas la leva deja de empujar. Se comprime cuando la válvula abre.",
  vadm: "Deja entrar la mezcla de aire y nafta al cilindro mientras está abierta.",
  vesc: "Deja salir los gases quemados al final de la combustión, en el tiempo de escape.",
  conadm: "Lleva el aire y la nafta desde el filtro hasta la culata.",
  conesc: "Lleva los gases quemados desde la culata hasta el silenciador.",
  camara: "Es el espacio arriba del pistón donde se comprime y se quema la mezcla.",
  segm: "Sellan entre el pistón y el cilindro para que no se escape la presión.",
  piston: "Recibe la presión de los gases y la transmite a la biela.",
  bulon: "Es el pasador que une el pistón con la biela.",
  biela: "Une el pistón con el cigüeñal y transmite la fuerza.",
  ciguenal: "Convierte el sube y baja del pistón en giro.",
  cilindro: "Guía al pistón y evacua parte del calor.",
  carter: "Sostiene y protege el cigüeñal.",
  aceite: "Queda en el fondo del cárter y lubrica las piezas que se mueven.",
};

const BOUNDS: { min: [number, number, number]; max: [number, number, number] } = { min: [-1.75, -1.14, -0.55], max: [1.65, 4.35, 0.3] };
const phaseOf = (s: { theta: number }) => Math.floor(s.theta / 180) % 4;
const describe = (phase: number) => `Motor de 4 tiempos en el tiempo de ${strokes[phase].name.toLowerCase()}. Arrastrá para girar.`;

/* Respaldo sin WebGL: el mismo esquema 2D, con el ángulo en redondeo de grados solo acá. */
function CycleFallback() {
  const theta = useCycle((s) => Math.round(s.theta) % 720);
  return <EngineDiagram theta={theta} label={describe(phaseOf({ theta }))} />;
}

export function CycleStage() {
  return <PlateStage build={buildEngine} labels={CYCLE_LABELS} texts={TEXTS} store={cycleStore} phase={phaseOf} describe={describe} bounds={BOUNDS} Fallback={CycleFallback} />;
}
