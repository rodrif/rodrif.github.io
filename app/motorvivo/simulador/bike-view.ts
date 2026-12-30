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
};

export const modelCredit = {
  title: "Mid Poly Motorcycle",
  url: "https://sketchfab.com/3d-models/mid-poly-motorcycle-honda-titan-160-d3c83ca58e86449b89b75d1986d57daf",
  author: "Crimson",
  authorUrl: "https://sketchfab.com/Cr1mso0nn",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
};
