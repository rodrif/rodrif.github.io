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
  { id: "9", fault: "bomba", complaint: "“Gira y no arranca. Antes, al poner la llave, se oía un zumbido, y ahora no.”" },
  { id: "10", fault: "manguera", complaint: "“En las subidas se queda sin fuerza. Empezó después de que le sacaron el tanque.”" },
  { id: "11", fault: "inyector-tapado", complaint: "“No tiene fuerza. Estuvo parada seis meses con nafta en el tanque.”" },
  { id: "12", fault: "inyector", complaint: "“Se paró de golpe y no arranca más. La luz del motor parpadea.”" },
  { id: "13", fault: "ralenti", complaint: "“Se apaga en los semáforos y la luz parpadea un montón.”" },
  { id: "14", fault: "corte:fi-marron-negro", complaint: "“Se apaga en los semáforos. Ya le cambiaron la válvula de ralentí y sigue igual.”" },
  { id: "15", fault: "bomba-debil", complaint: "“Anda bien despacio, pero cuando la exijo se queda.”" },
  { id: "16", fault: "presion-alta", complaint: "“Gasta muchísima nafta y echa humo negro.”" },
  { id: "17", fault: "corte:fi-amarillo-escaner", complaint: "“Anda bien. La llevé a escanear por el service y el aparato no se pudo comunicar.”" },
  { id: "18", fault: "eot-corrido", complaint: "“Gasta más que antes y larga humo negro. No prende ninguna luz.”" },
  { id: "19", fault: "tp-corrido", complaint: "“En los semáforos queda acelerada. Ya le tocaron el cable del acelerador y sigue igual.”" },
  { id: "20", fault: "corte:fi-negro-azul-conector", complaint: "“Anda bien, pero cuando le enchufan el escáner, el escáner ni prende.”" },
];
