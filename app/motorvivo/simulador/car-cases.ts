import type { CarFault } from "./car.ts";

export const carCases: { id: string; group: "motor" | "carroceria"; fault: CarFault; complaint: string }[] = [
  { id: "1", group: "motor", fault: "corte:abs-H", complaint: "“Se prendió la luz del ABS. En otro taller me dijeron que hay que cambiar el módulo.”" },
  { id: "2", group: "motor", fault: "corte:abs-masa", complaint: "“También la luz del ABS. Empezó después de que me repararon un guardabarros.”" },
  { id: "3", group: "motor", fault: "fusible11", complaint: "“Se me puso dura la dirección y se prendieron dos luces juntas.”" },
  { id: "4", group: "motor", fault: "corto:HL:vano motor", complaint: "“Se prendieron todas las luces de golpe y no se mueven las agujas. Igual arranca.”" },
  { id: "5", group: "motor", fault: "interno:eps", complaint: "“Tengo el tablero lleno de luces. Ya me revisaron todos los cables y están bien.”" },
  { id: "6", group: "motor", fault: "final:abs", complaint: "“Cada tanto se prenden luces y se apagan solas. Cuando lo llevo al taller no hace nada.”" },
  { id: "7", group: "motor", fault: "corte:tronco-L", complaint: "“No marcan las agujas y tengo la luz del motor y la del airbag.”" },
  { id: "8", group: "motor", fault: "corte:dlc-L", complaint: "“El auto anda perfecto, pero en la verificación no pudieron leer el motor con el escáner.”" },
  { id: "9", group: "carroceria", fault: "corte:inmo-B", complaint: "“No me anda el control remoto. Ya le cambié la pila. Con la llave arranca.”" },
  { id: "10", group: "carroceria", fault: "corte:micu-B", complaint: "“No anda el control remoto, y el tablero no me avisa si queda una puerta abierta.”" },
  { id: "11", group: "carroceria", fault: "internoB:inmo", complaint: "“No anda el control ni el aviso de puerta abierta. Me dijeron que era el tablero.”" },
  { id: "12", group: "carroceria", fault: "corto:B", complaint: "“Desde que me pusieron la radio, el control remoto no abre y las puertas no se traban solas.”" },
  { id: "13", group: "carroceria", fault: "corte:central-H", complaint: "“Las puertas ya no se traban solas al andar, y no se mueve ninguna aguja.”" },
  { id: "14", group: "carroceria", fault: "corte:tablero-masa", complaint: "“Se me apagó el tablero entero, pero el auto arranca y anda.”" },
];
