/* Resuelve los casos de inyección como un alumno: lee la luz, mide en la caja de pines, repara, borra la memoria y entrega. */
import { launch } from "./chrome.mjs";

/* `blinks`: lo que tiene que mostrar la luz. `pins`: roja y negra en la caja. `shows`: lo que marca el tester. */
const PLANS = {
  1: { blinks: ["7 cortos"], pins: ["Pin 24:", "Pin 4:"], shows: /^4,9|^5,0/, wire: "Amarillo/Azul (temperatura del aceite)" },
  2: { blinks: ["8 cortos"], pins: ["Pin 5:", "Pin 4:"], shows: /^0,00/, part: "Unidad de sensores" },
  3: { blinks: ["9 cortos"], pins: ["Pin 14:", "Pin 4:"], shows: /^-?0,0/, wire: "Gris/Azul (temperatura del aire)" },
  4: { blinks: ["1 corto", "8 cortos", "9 cortos"], pins: ["Pin 14:", "Pin 4:"], shows: /^4,9|^5,0/, wire: "Verde/Blanco (a la unidad de sensores)", decoy: "Central de inyección" },
  5: { stored: ["2 largos y 1 corto"], pins: ["Pin 3:", "Masa"], shows: /^0,/, part: "Sensor de oxígeno" },
  6: { pins: ["Pin 12:", "Pin 23:"], tool: "Pico", crank: true, shows: /^0,0/, part: "Sensor de cigüeñal" },
  7: { pins: ["Pin 18:", "Masa"], shows: /^0,/, power: true, part: "Fusible secundario" },
  8: { blinks: ["1 corto", "8 cortos", "5 largos y 4 cortos"], pins: ["Pin 6:", "Pin 4:"], shows: /^-?0,0/, wire: "Amarillo/Rojo (a la unidad de sensores)" },
};
const SIZES = [[1280, 900], [820, 1180], [375, 800]];

const b = await launch(9335);
const failed = [];
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
const written = () => b.run("return [...document.querySelectorAll('[aria-label=\"Parpadeos anotados\"] .sr-only')].map((e)=>e.textContent)");
const lightIs = (text, ms = 4000) => b.waitFor(text, ms);
const show = async () => {
  if (await b.run("return [...document.querySelectorAll('button')].some((x)=>x.textContent==='Ver los parpadeos anotados')")) await b.click("Ver los parpadeos anotados");
  return written();
};
const erase = async () => {
  await b.click("Poner el puente");
  await b.click("Sacar el puente");
  check(await b.waitFor("Volvé a poner el puente ahora", 1000), "no avisa que se puede borrar");
  await b.click("Poner el puente");
  check(await lightIs("memoria borrada", 1500), "no borró la memoria");
  await b.click("Sacar el puente");
};
try {
  for (const [w, h] of SIZES) {
    await b.size(w, h);
    await b.open("/inyeccion");
    for (const [id, plan] of Object.entries(PLANS)) {
      try {
        await b.click(`Caso ${id}`, 250);
        await b.click("Llave: OFF");
        if (plan.blinks) {
          check(await lightIs("Parpadea: contá"), "la luz no parpadea");
          check(JSON.stringify(await show()) === JSON.stringify(plan.blinks), `parpadeos: ${await written()}`);
        } else {
          check(await b.waitFor("Apagada", 4000), "la luz tenía que apagarse");
        }
        if (plan.stored) {
          await b.click("Poner el puente");
          check(JSON.stringify(await show()) === JSON.stringify(plan.stored), `guardados: ${await written()}`);
          await b.click("Sacar el puente");
        }
        await b.click("Conectar la caja");
        check(await b.waitFor("Cortá la llave antes", 500), "deja conectar la caja con la llave puesta");
        await b.click("Llave: ON");
        await b.click("Conectar la caja");
        await b.click("Llave: OFF");
        await b.click(plan.tool ?? "V");
        for (const pin of plan.pins) await b.click(pin);
        if (plan.crank) await b.click("Dar arranque", 300);
        const value = await b.run("return document.querySelector('output').textContent");
        check(plan.shows.test(value), `el tester marca ${value}`);
        if (id === "1" && w === 1280) await b.shot("inyeccion-sensores-1280", "body");
        if (plan.power) await b.click("Alimentación");
        else await b.click("Sensores");
        if (id === "7") await b.shot(`inyeccion-alimentacion-${w}`, "body");
        await b.click("Llave: ON");
        if (plan.decoy) {
          await b.tap(plan.decoy);
          await b.click("Cambiar por una nueva");
          await b.click("Entregar la moto");
          check(await b.waitFor("Todavía no.", 1000), "acepta la central nueva como solución");
        }
        await b.tap(plan.part ?? plan.wire);
        await b.click(plan.part ? "Cambiar por una nueva" : "Reparar cable");
        await b.click("Llave: OFF");
        /* La central nueva del caso 4 ya viene con la memoria vacía. */
        if ((plan.blinks || plan.stored) && !plan.decoy) {
          await b.click("Entregar la moto");
          check(await b.waitFor("Quedó un código guardado", 1000), "deja entregar sin borrar la memoria");
          await erase();
        }
        await b.click("Dar arranque", 1200);
        check(await b.waitFor("en marcha a", 3000), "no arranca reparada");
        await b.click("Entregar la moto");
        check(await b.waitFor("Caso resuelto"), "no se entregó");
        check(!(await b.overflow()), "se desborda a lo ancho");
      } catch (e) {
        failed.push(`${w} px, caso ${id}: ${e.message}`);
      }
    }
  }
  await b.size(1280, 900);
  await b.open("/inyeccion");
  await b.click("Moto", 5000);
  await b.clickIn("Piezas", "Central de inyección", 2500);
  await b.shot("inyeccion-moto-1280", "body");
} finally {
  await b.close();
}
const total = SIZES.length * Object.keys(PLANS).length;
console.log(`Casos de inyección resueltos: ${total - failed.length} de ${total}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
