/* Recorre las lecciones nuevas, el libro y el glosario, y usa cada laboratorio. */
import { launch } from "./chrome.mjs";
import { baseLessons } from "../../app/motorvivo/content-base.ts";
import { autoLessons } from "../../app/motorvivo/content-auto.ts";

const ROOT = "/../..";
const PATHS = { ...Object.fromEntries(Object.keys(baseLessons).map((s) => [s, "primeros-pasos"])), "centrales-y-sensores": "auto-electronica", escaner: "auto-electronica", can: "auto-redes", carroceria: "auto-redes" };
const met = (b) => b.run("return (document.body.innerText.match(/Logrado:/g)||[]).length");
/* Botones que completan los desafíos: [acciones previas, número de desafío]. */
const DO = {
  "buscar-fallas": async (b, ok) => {
    await b.click("Pasar pilas y lámpara juntas");
    await b.click("Unir los dos lados");
    await b.click("Interruptor");
    await ok("lo sabías antes");
  },
  tester: async (b, ok) => {
    await b.click("Medir en: Entrada");
    await b.click("Llave: OFF");
    await ok("12,");
    await b.click("Comprobar desafío 1");
    await b.click("Llave: ON");
    await b.click("Ω");
    await b.click("Negra");
    await b.click("Medir en: Salida");
    await ok("7,0 Ω");
    await b.click("Comprobar desafío 3");
    await b.click("Medir en: Después de la llave");
    await b.click("Comprobar desafío 2");
    await b.click("Medir en: Batería +");
    await b.click("Comprobar desafío 4");
    if ((await met(b)) !== 4) throw Error("no se lograron los 4 desafíos");
  },
  "leer-circuitos": async (b, ok) => {
    await b.click("Apretar el botón");
    await ok("suena la bocina");
    for (const p of ["Batería", "Fusible", "Llave del relé", "Bocina", "Chapa"]) await b.tap(p);
    await ok("Ese es el recorrido");
  },
  "tipos-de-falla": async (b, ok) => {
    await b.click("Medir en: Salida");
    await ok("12,6");
    await b.click("Fusible quemado");
    await ok("daría otras medidas");
    await b.click("Cable de masa cortado");
    await ok("Es esa");
    await b.click("Otra falla");
  },
  osciloscopio: async (b, ok) => {
    await b.click("Rueda con un diente roto");
    await b.click("Comprobar desafío 2");
    await ok("Logrado");
  },
  "centrales-y-sensores": async (b, ok) => {
    await b.click("Cable cortado");
    await ok("señal alta");
    await b.click("Comprobar desafío 2");
    await ok("Logrado");
  },
  escaner: async (b, ok) => {
    await b.click("Códigos");
    await b.click("Medir el cable");
    await ok("no hay continuidad");
    await b.click("Sensor roto por dentro");
    await ok("no era eso");
    await b.click("Cable de señal cortado");
    await b.click("Borrar códigos");
    await ok("no volvió");
  },
  can: async (b, ok) => {
    await ok("56 Ω");
    await b.click("Módulo ABS");
    await ok("106 Ω");
    await b.click("Comprobar desafío 1");
    await b.click("Un módulo en corto");
    await ok("Los cables están unidos");
    await b.click("Tablero");
    await b.click("Comprobar desafío 3");
    if ((await met(b)) !== 2) throw Error("no se lograron los 2 desafíos");
  },
  carroceria: async (b, ok) => {
    await b.click("Corte en la red del motor");
    await ok("No se traban");
    await b.click("Comprobar desafío 1");
    await b.click("Corte en la red de carrocería");
    await ok("15,0 kΩ");
    await b.click("Comprobar desafío 3");
    await ok("Logrado");
  },
};
const b = await launch(9347);
const failed = [];
let runs = 0;
const go = async (path, ready) => {
  await b.goto(`${ROOT}${path}`, ready);
};
try {
  for (const [w, h] of [[1280, 900], [820, 1180], [375, 800]]) {
    await b.size(w, h);
    for (const [slug, section] of Object.entries(PATHS)) {
      const where = `${w} px, ${slug}`;
      const lesson = { ...baseLessons, ...autoLessons }[slug];
      try {
        await go(`/${section}/${slug}`, "Teoría");
        const ok = async (text) => {
          if (!(await b.waitFor(text, 1500))) throw Error(`no aparece “${text}”`);
        };
        await ok(lesson.theory[0].title);
        if (await b.overflow()) throw Error("se desborda en la teoría");
        if (w !== 820) await b.shot(`teoria-${slug}-${w}`, "article");
        const term = await b.run("const t=document.querySelector('[role=tabpanel] button[aria-expanded]');if(!t)return true;t.click();return new Promise((r)=>setTimeout(()=>r(Boolean(document.getElementById(t.getAttribute('aria-controls'))?.textContent)),150))");
        if (!term) throw Error("la palabra del glosario no se abre");
        await b.click(lesson.visualLabel, 400);
        await DO[slug]?.(b, ok);
        if (await b.overflow()) throw Error("se desborda en el laboratorio");
        if (w !== 820) await b.shot(`lab-${slug}-${w}`, "article");
        /* Cuestionario completo. */
        await b.run("[...document.querySelectorAll('[role=tab]')].find((t)=>t.textContent==='Comprobá').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0}))");
        for (const q of lesson.quiz) await b.click(q.options.find((o) => o.correct).text, 60);
        await ok(`Puntaje: ${lesson.quiz.length} de ${lesson.quiz.length}`);
        await b.run("[...document.querySelectorAll('[role=tab]')].find((t)=>t.textContent==='Diagnosticá').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0}))");
        for (const q of lesson.workshop.steps) await b.click(q.options.find((o) => o.correct).text, 80);
        await ok("Caso resuelto");
        runs++;
      } catch (e) {
        failed.push(`${where}: ${e.message}`);
      }
    }
    for (const [name, path, ready] of [["portada", "", "Base común"], ["libro", "/libro", "Capítulo 1"], ["capitulo", "/libro/red-can", "Fuentes consultadas"], ["glosario", "/glosario", "Puerta de enlace"], ["seccion", "/auto-redes", "La red CAN"]]) {
      await go(path, ready);
      if (await b.overflow()) failed.push(`${w} px, ${name}: se desborda`);
      if (w !== 820) await b.shot(`pagina-${name}-${w}`, "main");
    }
    await go("/simulador/auto", "Orden de trabajo");
    if (!(await b.run("return [...document.querySelectorAll('details a')].some((a)=>a.textContent==='La red CAN')"))) failed.push(`${w} px: el caso no enlaza a sus lecciones`);
  }
} finally {
  await b.close();
}
console.log(`Lecciones recorridas: ${runs} de ${3 * Object.keys(PATHS).length}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
