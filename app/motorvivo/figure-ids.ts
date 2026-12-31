export const figureIds = [
  "agua", "medir-tension", "medir-resistencia", "conector", "rele", "tres-fallas", "pantalla-osc",
  "central", "divisor", "conector-diagnostico", "bus", "espejo", "resistencias", "quien-falta", "dos-redes", "linea-k",
  "mensaje", "arbitraje", "rebote", "estados", "dividir", "ruido",
] as const;
export type FigureId = (typeof figureIds)[number];
