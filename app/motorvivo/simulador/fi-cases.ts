import type { FiFault } from "./fi.ts";

export const fiCases: { id: string; fault: FiFault; complaint: string }[] = [
  { id: "1", fault: "corte:fi-amarillo-azul", complaint: "“A la mañana le cuesta arrancar y tiene una luz que parpadea. Después anda bien.”" },
  { id: "2", fault: "tp", complaint: "“Responde mal cuando acelero, y en el tablero parpadea una luz.”" },
  { id: "3", fault: "corto:fi-gris-azul", complaint: "“Anda normal, pero la luz del motor no deja de parpadear.”" },
  { id: "4", fault: "corte:fi-verde-blanco", complaint: "“La luz parpadea muchísimo, no llego a contar. Ya me quisieron cambiar la central.”" },
  { id: "5", fault: "oxigeno", complaint: "“En la ciudad, nada. En la ruta, a fondo, se prende la luz del motor.”" },
  { id: "6", fault: "ckp", complaint: "“Se paró andando y no arrancó más. Gira con fuerza y la luz no marca nada.”" },
  { id: "7", fault: "fusible10", complaint: "“Anda bien, pero no se prende la luz del motor ni al poner la llave.”" },
  { id: "8", fault: "corto:fi-amarillo-rojo", complaint: "“Le cambiaron la unidad de sensores y la luz sigue igual.”" },
];
