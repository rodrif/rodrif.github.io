import type { Question } from "./content";

export type IgnitionFault = "ninguna" | "captador" | "bobina" | "bujia" | "corte";
export const rpmRange = { min: 1000, max: 9000, step: 500 };

export const faults: { id: IgnitionFault; name: string }[] = [
  { id: "ninguna", name: "Sin fallas" },
  { id: "captador", name: "Captador desconectado" },
  { id: "bobina", name: "Bobina cortada" },
  { id: "bujia", name: "Bujía empastada" },
  { id: "corte", name: "Corte de motor accionado" },
];

/* Curva de avance de práctica, en grados antes del punto muerto superior. */
export const advance = (rpm: number) => Math.round(Math.min(10 + Math.max(0, rpm - 1500) / 200, 32));

export const hasSpark = (fault: IgnitionFault) => fault === "ninguna";

export const plugs: { id: string; name: string; look: string; color: string; meaning: string }[] = [
  { id: "normal", name: "Normal", look: "Marrón claro o gris", color: "#b08968", meaning: "Mezcla, temperatura y chispa correctas." },
  { id: "hollin", name: "Con hollín", look: "Negra y seca", color: "#1f2937", meaning: "Mezcla rica, filtro tapado, muchos trayectos cortos o bujía demasiado fría." },
  { id: "aceite", name: "Aceitada", look: "Negra y brillante", color: "#451a03", meaning: "Está entrando aceite a la cámara." },
  { id: "blanca", name: "Muy blanca", look: "Blanca, a veces con ampollas", color: "#f8fafc", meaning: "Sobrecalentamiento: mezcla pobre, mucho avance o bujía demasiado caliente." },
];

export const challenges: { text: string; done: (s: { rpm: number; fault: IgnitionFault }) => boolean }[] = [
  { text: "Mostrá un avance de 25° o más con chispa.", done: (s) => hasSpark(s.fault) && advance(s.rpm) >= 25 },
  { text: "Dejá el motor sin chispa por un mando que se puede tocar sin querer.", done: (s) => s.fault === "corte" },
  { text: "Simulá la falla del sensor que avisa la posición del cigüeñal.", done: (s) => s.fault === "captador" },
];

export const theory: { title: string; paragraphs: string[] }[] = [
  { title: "La chispa", paragraphs: ["La bujía necesita miles de voltios para que salte la chispa. La bobina los obtiene a partir de los 12 V, o de un condensador cargado en los sistemas CDI."] },
  { title: "Cuándo salta", paragraphs: ["Un captador detecta la posición del cigüeñal y la central decide el momento. La chispa salta antes del punto muerto superior, porque la mezcla tarda en quemarse. A más vueltas, en general, se adelanta."] },
  { title: "La bujía", paragraphs: ["Su grado térmico indica cuánto calor evacúa. Usá la referencia exacta del manual: una rosca más larga puede golpear el pistón."] },
  { title: "Cuidado", paragraphs: ["La alta tensión da descargas fuertes. No pruebes la chispa sosteniendo la bujía con la mano ni cerca de nafta derramada."] },
];

export const quiz: Question[] = [
  { prompt: "¿Qué eleva la tensión para la chispa?", options: [
    { text: "La bobina", correct: true, feedback: "Funciona como un transformador." }, { text: "El fusible", feedback: "Protege." }, { text: "El regulador", feedback: "Es del sistema de carga." } ] },
  { prompt: "¿Por qué la chispa salta antes del PMS?", options: [
    { text: "Porque la combustión tarda un tiempo", correct: true, feedback: "La presión máxima conviene apenas pasado el PMS." }, { text: "Para gastar menos aceite", feedback: "No tiene relación." }, { text: "Porque la válvula está abierta", feedback: "En ese momento están cerradas." } ] },
  { prompt: "Al subir las vueltas, el avance en general…", options: [
    { text: "Aumenta", correct: true, feedback: "Hay menos tiempo para quemar." }, { text: "Disminuye a cero", feedback: "Es al revés." }, { text: "No cambia nunca", feedback: "Las centrales lo ajustan." } ] },
  { prompt: "Una bujía negra y seca suele indicar…", options: [
    { text: "Mezcla rica u hollín", correct: true, feedback: "También trayectos muy cortos." }, { text: "Mezcla pobre", feedback: "Se vería muy clara." }, { text: "Aceite en exceso", feedback: "Se vería húmeda y brillante." } ] },
  { prompt: "¿Qué capta la posición del cigüeñal?", options: [
    { text: "El captador", correct: true, feedback: "Un imán induce la señal." }, { text: "El termostato", feedback: "Es de refrigeración." }, { text: "El flotador", feedback: "Es del carburador." } ] },
];

export const workshopCase: { story: string; steps: Question[] } = {
  story: "Una moto gira bien con el arranque, tiene nafta, pero no enciende.",
  steps: [
    { prompt: "¿Qué comprobás primero?", options: [
      { text: "El corte de motor, la pata lateral y si hay chispa con un probador", correct: true, feedback: "Lo simple primero y de forma segura." }, { text: "Cambiar la central", feedback: "Es lo último y lo más caro." }, { text: "Sostener la bujía con la mano para sentir la chispa", feedback: "Es peligroso." } ] },
    { data: "Los mandos están bien. No hay chispa. A la bobina llega alimentación, pero no recibe señal de disparo y la central no detecta el giro.", prompt: "¿Qué medís?", options: [
      { text: "El captador, su cableado y conectores según el manual", correct: true, feedback: "Sin señal de posición no hay disparo." }, { text: "La compresión", feedback: "No explica la falta de chispa." }, { text: "El nivel de aceite", feedback: "No es la causa que muestran los datos." } ] },
  ],
};
