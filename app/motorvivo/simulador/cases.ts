import type { FaultId, System } from "./circuit.ts";

/* Lo que cuenta el cliente. No se muestra `fault` hasta resolver. */
export const cases: { id: string; system: System; fault: FaultId; complaint: string }[] = [
  { id: "1", system: "arranque", fault: "fusible", complaint: "“Ayer andaba. Hoy pongo la llave y no pasa nada, ni se prende la lucecita verde.”" },
  { id: "2", system: "arranque", fault: "escobillas", complaint: "“Aprieto el arranque, se oye un clic y nada más. La lucecita verde queda prendida.”" },
  { id: "3", system: "arranque", fault: "boton", complaint: "“La lucecita verde prende, pero al apretar el arranque no se oye nada. Pasó después de lavarla.”" },
  { id: "4", system: "arranque", fault: "bateria", complaint: "“Al arrancar gira con mucho esfuerzo y la luz verde casi se apaga.”" },
  { id: "5", system: "arranque", fault: "contacto", complaint: "“Hace clic, pero el motor no gira. Ya me cambiaron el motor de arranque y sigue igual.”" },
  { id: "6", system: "arranque", fault: "verde-rojo", complaint: "“En punto muerto no arranca. De casualidad descubrí que con el embrague apretado sí.”" },
  { id: "7", system: "arranque", fault: "masa", complaint: "“Gira lentísimo. Le puse una batería nueva y no cambió nada.”" },
  { id: "8", system: "arranque", fault: "corto", complaint: "“Cambié el fusible chico, prendió la luz verde, apreté el arranque y se quemó otra vez.”" },
  { id: "9", system: "luces", fault: "freno-delantero", complaint: "“Me avisaron que al frenar no me prende la luz de atrás. A veces sí y a veces no.”" },
  { id: "10", system: "luces", fault: "fusible-giros", complaint: "“No me anda ningún giro. La bocina y el freno, perfecto.”" },
  { id: "11", system: "luces", fault: "lampara-giro", complaint: "“El giro derecho va como loco, rapidísimo. El izquierdo anda normal.”" },
  { id: "12", system: "luces", fault: "bocina", complaint: "“La bocina suena bajito, casi ni se oye.”" },
  { id: "13", system: "luces", fault: "filamento", complaint: "“La luz de freno no prende nunca, ni con la maneta ni con el pedal.”" },
  { id: "14", system: "luces", fault: "cable-giro", complaint: "“El giro izquierdo parpadea rápido. Ya le cambié la lamparita de atrás y sigue igual.”" },
  { id: "15", system: "luces", fault: "destellador", complaint: "“Los giros no prenden, ni de un lado ni del otro. El fusible ya lo miré y está sano.”" },
  { id: "16", system: "luces", fault: "masa-trasera", complaint: "“Freno y se prenden a medias los giros. Pongo un giro y atrás prende cualquier cosa.”" },
  { id: "17", system: "carga", fault: "faro-baja", complaint: "“De noche no me prende la luz baja. La alta sí.”" },
  { id: "18", system: "carga", fault: "regulador-carga", complaint: "“La batería se me descarga cada dos días. Ya la cambié y sigue igual.”" },
  { id: "19", system: "carga", fault: "corte:amarillo-posicion", complaint: "“De noche no me prende la luz de atrás, pero cuando freno sí.”" },
  { id: "20", system: "carga", fault: "corte:rojo-blanco", complaint: "“La batería no aguanta. Me cambiaron el regulador y no cambió nada.”" },
  { id: "21", system: "carga", fault: "estator-carga", complaint: "“Se me descarga la batería. Las luces andan perfecto.”" },
  { id: "22", system: "carga", fault: "sulfato:verde-faro", complaint: "“El faro prende apenas o no prende. El tablero y la luz de atrás, bien.”" },
  { id: "23", system: "carga", fault: "regulador-luz", complaint: "“Cada dos por tres se me queman las lámparas. Cuando acelero alumbran muchísimo.”" },
  { id: "24", system: "carga", fault: "corte:verde-regulador", complaint: "“Se me queman las lámparas y encima se descarga la batería.”" },
];
