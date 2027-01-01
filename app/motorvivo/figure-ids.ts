export const figureIds = [
  "agua", "medir-tension", "medir-resistencia", "conector", "rele", "tres-fallas", "pantalla-osc",
  "central", "divisor", "conector-diagnostico", "bus", "espejo", "resistencias", "quien-falta", "dos-redes", "linea-k",
  "mensaje", "arbitraje", "rebote", "estados", "dividir", "ruido", "cuatro-tiempos",
] as const;
export const moreFigureIds = [
  "acelerador", "pedal-doble", "corona", "corona-rota", "par-espejo", "motor-trifasico", "cuatro-cilindros", "cruce", "lazo", "aire-falso", "arranque-dos", "caida", "luces-ramas", "masa-compartida", "carga", "cdi", "pico", "fugas", "holgura", "desgaste", "parpadeo", "comparten", "ntc", "miente", "linea-nafta", "ralenti", "escaner-no", "paralelo", "divisor-v", "ciclo", "rectificador", "transformador", "avance", "inyector-tiempo", "umbral", "abs-ciclo", "bateria",
] as const;
export type MoreFigureId = (typeof moreFigureIds)[number];
export type FigureId = (typeof figureIds)[number] | MoreFigureId;
