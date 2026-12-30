import type { Question } from "./content";
import type { Check } from "./content-caso";

export type CaseData = {
  story: string;
  manualData: string;
  checks: Check[];
  hasEvidence: (done: string[]) => boolean;
  missingEvidence: string;
  diagnoses: { text: string; feedback: string; correct?: boolean }[];
  repair: Question;
  closing: string;
};

const has = (done: string[], ...ids: string[]) => ids.every((id) => done.includes(id));

export const noArranca: CaseData = {
  story: "Una moto con carburador que estuvo tres meses parada gira bien con el arranque, pero no enciende. Averiguá por qué.",
  manualData: "Dato del manual de esta moto: compresión 11 bar. La canilla de nafta es manual.",
  checks: [
    { id: "corte", label: "Revisar corte de motor, pata y punto muerto", minutes: 2, result: "Todo en posición de arranque." },
    { id: "chispa", label: "Comprobar la chispa con un probador", minutes: 5, result: "Hay chispa fuerte." },
    { id: "tanque", label: "Mirar la nafta del tanque", minutes: 2, result: "Hay nafta suficiente y la canilla está abierta." },
    { id: "bujia", label: "Sacar y mirar la bujía", minutes: 10, result: "Está seca, a pesar de los intentos de arranque." },
    { id: "cuba", label: "Vaciar la cuba del carburador en un recipiente", minutes: 10, result: "No sale nada: la cuba está vacía." },
    { id: "manguera", label: "Sacar la manguera y ver si baja nafta del tanque", minutes: 10, result: "Con la canilla abierta casi no sale nada." },
    { id: "compresion", label: "Medir la compresión", minutes: 15, result: "Marca 11 bar." },
  ],
  hasEvidence: (done) => has(done, "cuba", "manguera"),
  missingEvidence: "Todavía no lo demostraste. Verificá si la nafta llega al carburador y dónde se corta el paso.",
  diagnoses: [
    { text: "La aguja del flotador está trabada", feedback: "En ese caso la nafta llegaría por la manguera y no entraría a la cuba." },
    { text: "Falla la bobina de encendido", feedback: "La chispa es buena." },
    { text: "Está obstruido el paso de nafta a la salida del tanque", correct: true, feedback: "No baja nafta por la manguera y la cuba está vacía: el corte está antes del carburador." },
    { text: "Falta compresión", feedback: "La compresión coincide con el manual." },
  ],
  repair: {
    prompt: "¿Cómo lo reparás?",
    options: [
      { text: "Desmontar la canilla, limpiar o cambiar su filtro, limpiar el tanque y poner nafta fresca", correct: true, feedback: "Si el tanque tiene suciedad u óxido, limpiar solo el filtro no alcanza." },
      { text: "Echar nafta por la bujía y entregarla", feedback: "Puede arrancar un instante, pero la causa sigue." },
      { text: "Cambiar el carburador", feedback: "El corte está antes." },
    ],
  },
  closing: "Seguiste la nafta desde el tanque hasta el carburador.",
};

export const recalienta: CaseData = {
  story: "Una moto refrigerada por líquido va bien en ruta, pero en el tráfico la temperatura sube hasta la zona roja.",
  manualData: "Dato del manual de esta moto: el ventilador debe encender cerca de 100 °C.",
  checks: [
    { id: "nivel", label: "Controlar el nivel con el motor frío", minutes: 5, result: "Está entre las marcas." },
    { id: "perdidas", label: "Buscar pérdidas", minutes: 10, result: "No hay manchas ni goteos." },
    { id: "radiador", label: "Inspeccionar el panal del radiador", minutes: 5, result: "Está limpio y con las aletas derechas." },
    { id: "mangueras", label: "Medir temperatura en las mangueras del radiador", minutes: 10, result: "Entra caliente y sale más fría: el líquido circula." },
    { id: "ventilador", label: "Observar el ventilador a 100 °C o más", minutes: 10, result: "No gira." },
    { id: "fusible", label: "Revisar el fusible del ventilador", minutes: 5, result: "Está bueno." },
    { id: "directo", label: "Alimentar el ventilador directo desde la batería, con fusible", minutes: 10, result: "Gira con normalidad." },
    { id: "interruptor", label: "Medir el interruptor térmico con el motor caliente", minutes: 20, result: "No cierra el circuito aunque se supera su temperatura." },
  ],
  hasEvidence: (done) => has(done, "directo", "interruptor"),
  missingEvidence: "Puede ser, pero falta probar por separado el ventilador y lo que lo manda encender.",
  diagnoses: [
    { text: "El interruptor térmico del ventilador no cierra", correct: true, feedback: "El ventilador funciona con corriente directa y el interruptor no da la orden en caliente." },
    { text: "El motor del ventilador está quemado", feedback: "Alimentado directo gira bien." },
    { text: "El termostato está trabado cerrado", feedback: "El radiador recibe líquido caliente y en ruta no recalienta." },
    { text: "La bomba no gira", feedback: "Sin circulación también recalentaría en ruta." },
  ],
  repair: {
    prompt: "¿Cómo lo reparás?",
    options: [
      { text: "Instalar un puente fijo en el interruptor", feedback: "No es una reparación: deja el sistema fuera de lo previsto." },
      { text: "Cambiar el interruptor por el especificado, reponer y purgar el líquido y comprobar que el ventilador encienda", correct: true, feedback: "La prueba final en caliente confirma la reparación." },
      { text: "Sacar el termostato", feedback: "No estaba fallando." },
    ],
  },
  closing: "Separaste el ventilador de su mando antes de cambiar piezas.",
};

export const humea: CaseData = {
  story: "Una moto de 4 tiempos echa una nube azul al arrancar después de estar parada y al soltar el acelerador en bajadas. Tiene buena fuerza.",
  manualData: "Dato del manual de esta moto: compresión 12 bar.",
  checks: [
    { id: "nivel", label: "Controlar el nivel de aceite", minutes: 3, result: "Bajó un poco desde el último control. No está por encima del máximo." },
    { id: "filtro", label: "Revisar filtro de aire y respiradero", minutes: 10, result: "Filtro limpio y respiradero libre." },
    { id: "arranque", label: "Observar un arranque en frío", minutes: 5, result: "Sale una nube azul que desaparece en unos segundos." },
    { id: "retencion", label: "Probar y soltar el acelerador en una bajada", minutes: 15, result: "Vuelve a salir humo azul al acelerar después de la retención." },
    { id: "compresion", label: "Medir la compresión", minutes: 15, result: "Marca 12 bar." },
    { id: "fugas", label: "Hacer la prueba de fugas", minutes: 20, result: "La fuga es baja, dentro de lo aceptable." },
    { id: "bujia", label: "Sacar y mirar la bujía", minutes: 10, result: "Tiene algo de depósito aceitoso." },
  ],
  hasEvidence: (done) => has(done, "compresion") && (done.includes("arranque") || done.includes("retencion")),
  missingEvidence: "Falta demostrarlo: observá cuándo aparece el humo y descartá que el problema esté en el cilindro.",
  diagnoses: [
    { text: "Segmentos gastados", feedback: "La compresión es correcta. Con segmentos gastados el humo suele notarse más al acelerar con carga." },
    { text: "Mezcla demasiado rica", feedback: "Daría humo negro, no azul." },
    { text: "Exceso de aceite", feedback: "El nivel no supera el máximo." },
    { text: "Retenes de las guías de válvula gastados", correct: true, feedback: "El aceite se filtra por las guías con la moto parada o con mucho vacío en la admisión, y el cilindro sella bien." },
  ],
  repair: {
    prompt: "¿Cómo lo reparás?",
    options: [
      { text: "Cambiar los retenes revisando guías y válvulas, armar y poner a punto la distribución", correct: true, feedback: "Si las guías tienen juego, el retén nuevo dura poco." },
      { text: "Poner un aceite mucho más espeso", feedback: "Disimula y puede perjudicar la lubricación." },
      { text: "Rectificar el cilindro", feedback: "No hay indicios de desgaste ahí." },
    ],
  },
  closing: "El momento en que aparece el humo orientó el diagnóstico.",
};

export const noCarga: CaseData = {
  story: "La batería se descarga cada pocos días. Hace poco le pusieron una nueva y pasó lo mismo.",
  manualData: "Dato del manual de esta moto: 13,8 a 14,6 V a 5000 rpm. Alternador trifásico.",
  checks: [
    { id: "bornes", label: "Revisar bornes y masa", minutes: 5, result: "Limpios y firmes." },
    { id: "reposo", label: "Medir la batería en reposo", minutes: 3, result: "Marca 12,2 V: está baja." },
    { id: "carga", label: "Medir en bornes a 5000 rpm", minutes: 5, result: "Marca 12,3 V y no sube." },
    { id: "consumo", label: "Medir el consumo con la llave cortada", minutes: 15, result: "Es el normal: no hay fuga de corriente." },
    { id: "conector", label: "Revisar el conector del regulador", minutes: 10, result: "Sin quemaduras ni óxido." },
    { id: "alterna", label: "Medir la salida del alternador, desenchufado y en marcha", minutes: 15, result: "Las tres fases dan tensión alterna pareja y dentro del manual." },
    { id: "diodos", label: "Probar los diodos del regulador-rectificador", minutes: 20, result: "Uno de los diodos conduce en los dos sentidos." },
  ],
  hasEvidence: (done) => has(done, "carga", "alterna", "diodos"),
  missingEvidence: "Falta la cadena completa: que no carga, que el alternador sí genera y que la pieza siguiente falla.",
  diagnoses: [
    { text: "Batería defectuosa", feedback: "Con una nueva pasó lo mismo y en marcha no recibe carga." },
    { text: "Regulador-rectificador dañado", correct: true, feedback: "El alternador genera, pero el rectificador no entrega la corriente continua que corresponde." },
    { text: "Bobinado del alternador cortado", feedback: "Las tres fases generan parejo." },
    { text: "Consumo con la moto apagada", feedback: "El consumo medido es normal." },
  ],
  repair: {
    prompt: "¿Cómo lo reparás?",
    options: [
      { text: "Cargar la batería cada noche", feedback: "Trata el síntoma." },
      { text: "Cambiar el alternador", feedback: "Está generando bien." },
      { text: "Cambiar el regulador-rectificador, cargar la batería y volver a medir en marcha", correct: true, feedback: "La medición final confirma que carga dentro del manual." },
    ],
  },
  closing: "Seguiste la energía desde el alternador hasta la batería.",
};
