import assert from "node:assert/strict";
import { test } from "node:test";
import { benchFaults, benchLight, benchMeasure, sensorView } from "./bench.ts";
import { chapters } from "./book.ts";
import { sections, theory as cycleTheory } from "./content.ts";
import { glossary } from "./glossary.ts";
import { lessonsFor, practice, simLinks } from "./lesson-links.ts";
import { richLessons } from "./rich-lessons.ts";
import { chargeView, hiddenCases, motoSensors } from "./bench-moto.ts";
import { figureIds, moreFigureIds } from "./figure-ids.ts";
import { auCases } from "./simulador/au-cases.ts";
import { carCases } from "./simulador/car-cases.ts";
import { cases } from "./simulador/cases.ts";
import { fiCases } from "./simulador/fi-cases.ts";
import { fiFlow, fiPressure, newFi } from "./simulador/fi.ts";
import { pressure } from "./simulador/mech.ts";
import { TERM } from "./theory.ts";

const available = new Set(sections.flatMap((s) => (s.lessons ?? []).filter((l) => l.available).map((l) => l.slug)));
const textOf = (value) => (typeof value === "string" ? value : value && typeof value === "object" ? Object.values(value).map(textOf).join("\n") : "");

test("las lecciones nuevas están publicadas y sus direcciones no se repiten", () => {
  const all = sections.flatMap((s) => s.lessons ?? []).map((l) => l.slug);
  assert.equal(new Set(all).size, all.length);
  for (const slug of Object.keys(richLessons)) assert.ok(available.has(slug), slug);
});

test("cada palabra marcada está en el glosario, y el glosario no tiene palabras sueltas", () => {
  const text = textOf([richLessons, chapters]);
  const used = new Set([...text.matchAll(TERM)].map((m) => m[1]));
  for (const t of used) assert.ok(glossary[t], t);
  for (const t of Object.keys(glossary)) assert.ok(used.has(t), `${t} no se usa`);
  assert.equal((text.match(/\[\[/g) ?? []).length, [...text.matchAll(TERM)].length);
  for (const piece of text.split("\n")) assert.equal(piece.split("**").length % 2, 1, piece);
});

test("cada pregunta tiene una sola respuesta correcta y todas se explican", () => {
  for (const [slug, l] of Object.entries(richLessons)) {
    assert.ok(l.quiz.length >= 4, slug);
    for (const q of [...l.quiz, ...l.workshop.steps]) {
      assert.equal(q.options.filter((o) => o.correct).length, 1, `${slug}: ${q.prompt}`);
      assert.ok(q.options.every((o) => o.feedback), q.prompt);
    }
  }
});

/* Regla de suficiencia: lo que un caso usa tiene que estar explicado en sus lecciones. */
const BASE = ["tester", "llave", "masa", "Ω", "OL", "pin", "conector", "fusible", "relé", "caída de tensión"];
const SCAN = ["escáner", "código", "presente", "guardado", "datos en vivo", "borrar"];
const NEEDS = {
  red: [
    [1, 14, [...BASE, ...SCAN, "osciloscopio", "CAN-H", "CAN-L", "60 Ω", "resistencia final", "línea K", "conector intermedio", "2,5 V", "alimentación", "2.600 Ω", "pines 6 y 14", "contesta", "empalme", "mazo", "tramo", "red anulada", "zona"]],
    [9, 14, ["tablero", "carrocería", "inmovilizador", "un solo cable", "contra la chapa", "Err 1", "Err 2", "kΩ", "velocidad"]],
  ],
  sistemas: [
    [1, 18, [...BASE, ...SCAN]],
    [1, 3, ["P2127", "P2138", "P1659", "Nº 52", "1.500", "mariposa", "0,5 V", "1,0 V"]],
    [4, 5, ["corona", "rulemán", "osciloscopio", "12 V", "0,7 V", "faltan pulsos", "circuito del sensor"]],
    [6, 8, ["52-04", "52-05", "12-01", "70 A", "2,5 V", "cremallera", "suman"]],
    [9, 13, ["P0301", "P0201", "P0351", "Nº 33", "cruzar", "980 kPa", "10 a 13 Ω", "bujía", "bobina", "inyector", "parpadea"]],
    [14, 18, ["P0171", "P0135", "Nº 26", "humo", "1,7 V", "320 a 370 kPa", "corrección", "80 °C", "sonda"]],
  ],
  carburador: [
    [1, 46, BASE],
    [1, 8, ["clic", "embrague", "punto muerto", "diodo", "botón", "15 A", "10 A", "10 V", "luz verde", "Amarillo/Rojo", "motor de arranque"]],
    [9, 16, ["destellador", "Negro/Azul", "Gris", "Naranja", "Celeste", "Verde/Amarillo", "bocina", "filamento", "5 A", "lámpara de prueba", "parpadea más rápido"]],
    [17, 24, ["V~", "5.000 vueltas", "15,5 V", "Blanco", "Amarillo", "Rojo/Blanco", "12 a 13 V", "regulador", "baja", "alta", "25 V"]],
    [25, 32, ["pico", "100 V", "0,7 V", "captador", "CDI", "bobina", "bujía buena", "Negro/Amarillo", "Azul/Amarillo", "compresión", "osciloscopio"]],
    [33, 46, ["1.402 kPa", "aceite", "0,08 mm", "0,12 mm", "respiradero", "junta", "segmentos", "retenes", "guía", "marcas de la distribución", "micrómetro", "calibre", "reloj de interiores", "57,40", "57,20", "0,40 mm", "5,04", "0,05 mm", "32,96", "carbonilla", "alabeo", "arriba"]],
  ],
  inyeccion: [
    [1, 20, [...BASE, "luz de falla", "largo", "corto", "puente", "borrar", "caja de pines"]],
    [1, 8, ["5 V", "0,7 V", "pico", "cigüeñal", "2,9 V", "oxígeno", "inclinación", "enciende nunca", "comparten"]],
    [9, 16, ["294 kPa", "120 cm³", "2 segundos", "manguera", "110 a 150 Ω", "29", "ralentí", "humo negro", "Azul/Blanco"]],
    [17, 20, ["escáner", "línea K", "Negro/Azul", "Amarillo", "80 °C", "acelerador", "no prende", "valor de reemplazo"]],
  ],
};
const CASES = { red: carCases, sistemas: auCases, carburador: cases, inyeccion: fiCases };
test("los 98 casos usan solo lo que enseñan sus lecciones", () => {
  assert.equal(Object.values(CASES).flat().length, 98);
  for (const [sim, list] of Object.entries(CASES))
    for (const c of list) {
      const lessons = lessonsFor(sim, c.id);
      for (const l of lessons) assert.ok(available.has(l) && richLessons[l], l);
      const text = textOf(lessons.map((l) => richLessons[l])).replaceAll(TERM, (_, a, b) => b ?? a).replaceAll("**", "").toLowerCase();
      for (const [from, to, words] of NEEDS[sim]) if (Number(c.id) >= from && Number(c.id) <= to) for (const w of words) assert.ok(text.includes(w.toLowerCase()), `${sim}, caso ${c.id}: falta “${w}”`);
      /* Sin adelantar la solución: las quejas no aparecen como ejemplo. */
      assert.ok(!text.includes(c.complaint.toLowerCase()), `${sim}, caso ${c.id}`);
    }
});

test("los laboratorios dicen lo mismo que los simuladores", () => {
  const near = (text, value, slack) => assert.ok(Math.abs(Number(text.replace(/\./g, "").replace(",", ".").match(/-?[\d.]+/)[0]) - value) <= slack, `${text} contra ${value}`);
  const [dry, wet] = hiddenCases["medir-motor"].tests.map((t) => t.r);
  ["apretada-esc", "valvula-esc-leve", "segmentos", "junta-culata"].forEach((f, i) => {
    near(dry[i], pressure(f, { throttleOpen: true, oil: false }), 0);
    near(wet[i], pressure(f, { throttleOpen: true, oil: true }), 0);
  });
  const [, press, flow] = hiddenCases["nafta-ralenti"].tests.map((t) => t.r);
  ["bomba-debil", "manguera", "inyector-tapado"].forEach((f, i) => {
    const s = { ...newFi(f), key: true };
    near(press[i], fiPressure(s), 0);
    near(flow[i], fiFlow({ ...s, key: true }), 0);
  });
  near(hiddenCases["escaner-moto"].tests[3].r[2], fiPressure({ ...newFi("presion-alta"), key: true }), 0);
  const sound = chargeView(5000, "sana");
  assert.ok(sound.battery > 13 && sound.battery < 15.5 && sound.lights >= 12 && sound.lights <= 13);
  assert.ok(chargeView(5000, "bobina").white < 1 && chargeView(5000, "cable").regulator > 14 && chargeView(5000, "masa").lights > 15);
  for (const f of ["bobina", "regulador", "cable", "masa"]) assert.ok(chargeView(5000, f).battery < 12.5, f);
  const at = (id, t) => motoSensors.find((s) => s.id === id).volts(t);
  assert.ok(at("acelerador", 0) >= 0.3 && at("acelerador", 0) <= 0.7 && at("acelerador", 1) >= 4.1 && at("acelerador", 1) <= 4.8);
  assert.ok(Math.abs(at("temperatura", 0.1) - 2.9) < 0.1 && at("temperatura", 0.7) < 1.2);
  assert.ok(at("inclinacion", 0) >= 3.6 && at("inclinacion", 55 / 60) >= 0.7 && at("inclinacion", 55 / 60) <= 1.3);
});

test("cada causa escondida se puede aislar con las pruebas que ofrece", () => {
  for (const [slug, c] of Object.entries(hiddenCases)) {
    assert.ok(richLessons[slug], slug);
    for (const t of c.tests) assert.equal(t.r.length, c.causes.length, `${slug}: ${t.name}`);
    const seen = c.causes.map((_, i) => c.tests.map((t) => t.r[i]).join("|"));
    assert.equal(new Set(seen).size, c.causes.length, slug);
  }
});

test("el libro está completo", () => {
  assert.equal(chapters.length, 10);
  for (const c of chapters) {
    assert.ok(c.sections?.length >= 9, c.slug);
    assert.ok(c.sources?.length && c.lessons?.length, c.slug);
    const words = textOf(c.sections).split(/\s+/).length;
    assert.ok(words > 900, `${c.slug}: ${words} palabras`);
    assert.ok(c.sections.filter((s) => s.figure).length >= 2, `${c.slug}: dibujos`);
    assert.ok(c.sections.some((s) => /resuelto/.test(s.title)), `${c.slug}: sin ejemplo resuelto`);
  }
  const used = new Set([...Object.values(richLessons).flatMap((l) => l.theory), ...chapters.flatMap((c) => c.sections), ...cycleTheory].map((b) => b.figure));
  for (const id of [...figureIds, ...moreFigureIds]) assert.ok(used.has(id), `dibujo sin usar: ${id}`);
});

test("los enlaces van y vuelven", () => {
  for (const [slug, list] of Object.entries(practice)) {
    assert.ok(available.has(slug), slug);
    for (const p of list) assert.ok(simLinks[p.sim]);
  }
  for (const sim of Object.keys(simLinks)) for (const l of lessonsFor(sim, "1")) assert.ok(available.has(l));
  for (const c of chapters) {
    for (const l of c.lessons ?? []) assert.ok(available.has(l), l);
    if (c.sections) assert.equal(new Set(c.sections.map((s) => s.id)).size, c.sections.length);
  }
});

test("el banco del tester mide lo que dice la lección", () => {
  const m = (fault, key, mode, red, black = "masa") => benchMeasure({ fault, key, mode, red, black });
  assert.ok(m("sana", true, "V", "entrada").value > 12);
  assert.ok(Math.abs(m("sana", true, "V", "salida").value) < 0.2);
  assert.ok(m("sana", false, "Ω", "llave", "entrada").value < 1);
  assert.ok(Math.abs(m("sana", false, "Ω", "entrada", "salida").value - 7) < 0.1);
  assert.equal(m("sana", false, "Ω", "bateria").kind, "tension");
  assert.equal(m("cortado", false, "Ω", "llave", "entrada").kind, "OL");
  assert.ok(m("cortado", true, "V", "llave").value > 12 && m("cortado", true, "V", "entrada").value < 0.1);
  assert.ok(m("masa", true, "V", "salida").value > 12);
  assert.ok(m("corto", false, "Ω", "llave").value < 1);
  assert.ok(m("fusible", true, "V", "bateria").value > 12 && m("fusible", true, "V", "fusible").value < 0.1);
  assert.ok(m("fusible", false, "Ω", "llave").value > 5, "con el fusible quemado no hay corto");
  assert.ok(m("contacto", true, "V", "salida").value > 3);
  assert.deepEqual(benchFaults.map((f) => benchLight({ fault: f.id, key: true, mode: "V", red: null, black: null })), ["encendida", "apagada", "apagada", "apagada", "apagada", "débil"]);
});

test("el sensor engaña a la central solo con valores posibles", () => {
  for (let t = 0; t <= 120; t += 5) assert.equal(sensorView(t, "sano").code, null, `${t} °C`);
  assert.equal(sensorView(60, "cortado").code, "alta");
  assert.equal(sensorView(60, "masa").code, "baja");
  assert.deepEqual([sensorView(110, "miente").code, sensorView(110, "miente").fan], [null, false]);
  assert.equal(sensorView(100, "sano").fan, true);
});
