import type { PartId } from "./circuit.ts";

/* Modelo 3D: y hacia arriba, +z hacia adelante, +x hacia la izquierda del piloto. Origen en el piso, al centro de la moto; 2,1 unidades de largo.
   Ubicaciones orientativas, tomadas de los esquemas de ubicación del manual. */
export const spots: Record<PartId, { at: [number, number, number]; from: [number, number, number]; place: string }> = {
  bateria: { at: [0.04, 0.66, -0.22], from: [1.04, 1.01, -0.37], place: "Detrás de la tapa lateral izquierda" },
  rele: { at: [0.08, 0.63, -0.09], from: [0.98, 0.93, 0.01], place: "Detrás de la tapa lateral izquierda" },
  fusible15: { at: [0.1, 0.54, -0.09], from: [0.9, 0.74, 0.01], place: "En el relé de arranque" },
  fusible10: { at: [0.05, 0.77, -0.32], from: [0.85, 1.22, -0.52], place: "En la caja de fusibles, bajo el asiento" },
  diodo: { at: [0.09, 0.7, 0.0], from: [0.89, 1.0, 0.15], place: "En el cableado, detrás de la tapa lateral izquierda" },
  llave: { at: [0, 1.17, 0.36], from: [0.25, 1.77, -0.14], place: "Delante del manillar, junto al tablero" },
  testigo: { at: [0.05, 1.13, 0.47], from: [0.25, 1.73, -0.13], place: "En el tablero" },
  boton: { at: [-0.225, 1.16, 0.31], from: [-0.57, 1.66, -0.19], place: "En el puño derecho" },
  embrague: { at: [0.225, 1.16, 0.33], from: [0.57, 1.66, -0.17], place: "En la maneta izquierda" },
  motor: { at: [0.04, 0.47, -0.02], from: [0.94, 0.77, -0.22], place: "Sobre el cárter, detrás del cilindro" },
  neutro: { at: [0.1, 0.34, 0.01], from: [1.0, 0.39, -0.09], place: "En el lado izquierdo del cárter" },
  fusible5: { at: [0.05, 0.77, -0.24], from: [0.85, 1.22, -0.44], place: "En la caja de fusibles, bajo el asiento" },
  frenoDel: { at: [-0.225, 1.16, 0.34], from: [-0.575, 1.66, -0.16], place: "En la maneta derecha" },
  frenoTras: { at: [0.07, 0.5, -0.2], from: [0.95, 0.75, -0.1], place: "Detrás de la tapa lateral izquierda" },
  stop: { at: [0, 0.9, -0.985], from: [0.45, 1.15, -1.75], place: "En el faro trasero" },
  destellador: { at: [0.05, 0.8, -0.6], from: [0.9, 1.2, -0.9], place: "Bajo el colín" },
  conmutador: { at: [0.2, 1.175, 0.3], from: [0.5, 1.67, -0.2], place: "En el puño izquierdo" },
  giroDI: { at: [0.165, 1.0, 0.48], from: [0.7, 1.2, 1.1], place: "Adelante, a la izquierda" },
  giroDD: { at: [-0.165, 1.0, 0.48], from: [-0.7, 1.2, 1.1], place: "Adelante, a la derecha" },
  giroTI: { at: [0.095, 0.76, -0.92], from: [0.6, 1.0, -1.7], place: "Atrás, a la izquierda" },
  giroTD: { at: [-0.095, 0.76, -0.92], from: [-0.6, 1.0, -1.7], place: "Atrás, a la derecha" },
  testigoGiro: { at: [-0.05, 1.13, 0.47], from: [0.15, 1.73, -0.13], place: "En el tablero" },
  botonBocina: { at: [0.2, 1.13, 0.285], from: [0.5, 1.6, -0.2], place: "En el puño izquierdo" },
  bocina: { at: [0, 0.8, 0.45], from: [0.7, 0.95, 1.1], place: "Adelante, detrás del frente" },
  alternador: { at: [0.115, 0.41, 0.08], from: [1.0, 0.65, 0.35], place: "Detrás de la tapa izquierda del motor" },
  regulador: { at: [0, 0.86, -0.78], from: [0.8, 1.2, -1.2], place: "Bajo el colín, en el agarradero trasero" },
  conmutadorFaro: { at: [0.2, 1.175, 0.3], from: [0.5, 1.67, -0.2], place: "En el puño izquierdo" },
  faro: { at: [0, 0.9, 0.655], from: [0.6, 1.05, 1.5], place: "En la óptica delantera" },
  luzTablero: { at: [0.03, 1.12, 0.46], from: [0.23, 1.72, -0.14], place: "En el tablero" },
  icm: { at: [0.05, 0.8, -0.02], from: [0.9, 1.25, 0.1], place: "Bajo el tanque" },
  bobinaEnc: { at: [0.03, 0.78, 0.17], from: [0.85, 1.15, 0.45], place: "Bajo el tanque, adelante" },
  bujia: { at: [0.075, 0.66, 0.2], from: [0.75, 0.95, 0.75], place: "En la culata" },
  captador: { at: [0.12, 0.43, 0.17], from: [0.95, 0.6, 0.45], place: "Detrás de la tapa izquierda del motor" },
  testigoAlta: { at: [-0.04, 1.13, 0.47], from: [0.16, 1.73, -0.13], place: "En el tablero" },
};

export const modelCredit = {
  title: "Mid Poly Motorcycle",
  url: "https://sketchfab.com/3d-models/mid-poly-motorcycle-honda-titan-160-d3c83ca58e86449b89b75d1986d57daf",
  author: "Crimson",
  authorUrl: "https://sketchfab.com/Cr1mso0nn",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
};
