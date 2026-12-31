import assert from "node:assert/strict";
import { test } from "node:test";
import { benchFaults, benchLight, benchMeasure, sensorView } from "./bench.ts";
import { chapters } from "./book.ts";
import { sections } from "./content.ts";
import { glossary } from "./glossary.ts";
import { lessonsFor, practice, simLinks } from "./lesson-links.ts";
import { richLessons } from "./rich-lessons.ts";
import { carCases } from "./simulador/car-cases.ts";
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

/* Regla de suficiencia: lo que un caso nombra tiene que estar explicado en sus lecciones. */
test("los casos de red usan solo lo que enseñan sus lecciones", () => {
  const base = ["tester", "llave", "masa", "Ω", "OL", "pin", "conector", "fusible", "código", "presente", "guardado", "escáner", "datos en vivo", "osciloscopio", "CAN-H", "CAN-L", "60 Ω", "resistencia final", "línea K", "desconect", "conector intermedio", "2,5 V", "alimentación", "2.600 Ω", "pines 6 y 14", "contesta", "empalme", "mazo", "tramo", "red anulada", "zona"];
  const body = ["tablero", "carrocería", "inmovilizador", "un solo cable", "contra la chapa", "Err 1", "Err 2", "kΩ", "velocidad"];
  for (const c of carCases) {
    const { lessons, complete } = lessonsFor("red", c.id);
    assert.ok(complete);
    for (const l of lessons) assert.ok(available.has(l), l);
    const text = textOf(lessons.map((l) => richLessons[l])).toLowerCase();
    for (const word of c.group === "carroceria" ? [...base, ...body] : base) assert.ok(text.includes(word.toLowerCase()), `caso ${c.id}: falta “${word}”`);
    /* Sin adelantar la solución: las quejas no aparecen como ejemplo. */
    assert.ok(!text.includes(c.complaint.toLowerCase()), c.id);
  }
});

test("los enlaces van y vuelven", () => {
  for (const [slug, list] of Object.entries(practice)) {
    assert.ok(available.has(slug), slug);
    for (const p of list) assert.ok(simLinks[p.sim]);
  }
  for (const sim of Object.keys(simLinks)) for (const l of lessonsFor(sim, "1").lessons) assert.ok(available.has(l));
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
