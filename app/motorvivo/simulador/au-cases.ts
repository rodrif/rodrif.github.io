import type { AuSystem } from "./au-circuit.ts";
import type { AuFault } from "./au.ts";

export const auCases: { id: string; group: "sistemas" | "motor"; board: AuSystem; fault: AuFault; complaint: string }[] = [
  { id: "1", group: "sistemas", board: "au-acelerador", fault: "corte:au-Central.A19-Pedal.6", complaint: "“Piso el acelerador y casi no responde. Se prendió la luz del motor.”" },
  { id: "2", group: "sistemas", board: "au-acelerador", fault: "pieza:auPedal:corrido", complaint: "“No pasa de 1.500 vueltas. Ya revisaron los cables del pedal y están bien.”" },
  { id: "3", group: "sistemas", board: "au-acelerador", fault: "fusible:52", complaint: "“No acelera. Me pasaron presupuesto por un cuerpo de mariposa nuevo.”" },
  { id: "4", group: "sistemas", board: "au-abs", fault: "corte:au-Abs.18-SensorDD.M", complaint: "“Se prendió la luz del ABS después de que me cambiaron las pastillas de adelante.”" },
  { id: "5", group: "sistemas", board: "au-abs", fault: "pieza:auMazaTI:roto", complaint: "“La luz del ABS se prende recién cuando arranco a andar. Ya le cambiaron el sensor de atrás.”" },
  { id: "6", group: "sistemas", board: "au-direccion", fault: "corte:au-Eps.4-Par.1", complaint: "“La dirección quedó dura de golpe. Me dijeron que hay que cambiar la cremallera.”" },
  { id: "7", group: "sistemas", board: "au-direccion", fault: "pieza:auPar:corrido", complaint: "“La dirección se puso dura y prendió su luz. Los cables ya los revisaron.”" },
  { id: "8", group: "sistemas", board: "au-direccion", fault: "fusible:70", complaint: "“Le hicieron un puente a la batería y desde entonces la dirección está durísima.”" },
  { id: "9", group: "motor", board: "au-encendido", fault: "pieza:auBob3:debil", complaint: "“Tiembla en ralentí y la luz del motor parpadea. Ya le cambié las cuatro bujías.”" },
  { id: "10", group: "motor", board: "au-encendido", fault: "pieza:auIny2:tapado", complaint: "“Falla un cilindro. Le cambiaron la bobina y sigue igual.”" },
  { id: "11", group: "motor", board: "au-encendido", fault: "pieza:auValvulas4:roto", complaint: "“Tiembla. Ya le cambiaron bujías, bobinas e inyectores, y no se arregla.”" },
  { id: "12", group: "motor", board: "au-encendido", fault: "corte:au-Iny1.1-Caja.IGP", complaint: "“Tiembla y perdió fuerza. En otro taller pidieron un inyector.”" },
  { id: "13", group: "motor", board: "au-encendido", fault: "fusible:33", complaint: "“Se paró andando y no arrancó más. Gira bien.”" },
  { id: "14", group: "motor", board: "au-sensores", fault: "pieza:auVacio:roto", complaint: "“El ralentí quedó un poco acelerado y se prendió la luz del motor.”" },
  { id: "15", group: "motor", board: "au-sensores", fault: "pieza:auMaf:sucio", complaint: "“Le falta reacción y tengo la luz del motor. Le pusieron un filtro de aire de esos con aceite.”" },
  { id: "16", group: "motor", board: "au-sensores", fault: "pieza:auBomba:baja", complaint: "“En la ruta se queda sin fuerza y prende la luz del motor.”" },
  { id: "17", group: "motor", board: "au-sensores", fault: "fusible:26", complaint: "“Luz del motor. El escáner decía algo de la sonda y ya la cambiaron, pero sigue.”" },
  { id: "18", group: "motor", board: "au-sensores", fault: "pieza:auEct:corrido", complaint: "“Gasta mucho más que antes. No prende ninguna luz.”" },
];
