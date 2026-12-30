import type { FaultId } from "./circuit.ts";

/* Lo que cuenta el cliente. No se muestra `fault` hasta resolver. */
export const cases: { id: string; fault: FaultId; complaint: string }[] = [
  { id: "1", fault: "fusible", complaint: "“Ayer andaba. Hoy pongo la llave y no pasa nada, ni se prende la lucecita verde.”" },
  { id: "2", fault: "escobillas", complaint: "“Aprieto el arranque, se oye un clic y nada más. La lucecita verde queda prendida.”" },
  { id: "3", fault: "boton", complaint: "“La lucecita verde prende, pero al apretar el arranque no se oye nada. Pasó después de lavarla.”" },
  { id: "4", fault: "bateria", complaint: "“Al arrancar gira con mucho esfuerzo y la luz verde casi se apaga.”" },
  { id: "5", fault: "contacto", complaint: "“Hace clic, pero el motor no gira. Ya me cambiaron el motor de arranque y sigue igual.”" },
  { id: "6", fault: "verde-rojo", complaint: "“En punto muerto no arranca. De casualidad descubrí que con el embrague apretado sí.”" },
  { id: "7", fault: "masa", complaint: "“Gira lentísimo. Le puse una batería nueva y no cambió nada.”" },
  { id: "8", fault: "corto", complaint: "“Cambié el fusible chico, prendió la luz verde, apreté el arranque y se quemó otra vez.”" },
];
