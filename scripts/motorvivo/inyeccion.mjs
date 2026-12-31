/* Resuelve los casos de inyección como un alumno: lee la luz, mide en la caja de pines, repara, borra la memoria y entrega. */
import { launch, sleep } from "./chrome.mjs";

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
  9: { pressure: 0, flow: 0, part: "Bomba de nafta" },
  10: { pressure: 200, flow: 150, fuel: "Manguera de nafta", job: "Cambiar la manguera" },
  11: { pressure: 294, flow: 150, part: "Inyector" },
  12: { blinks: ["1 largo y 2 cortos"], pins: ["Pin 16:", "Masa"], shows: /^0,0/, power: true, part: "Inyector" },
  13: { blinks: ["2 largos y 9 cortos"], pins: ["Pin 21:", "Pin 4:"], shows: /^4,9|^5,0/, part: "Válvula de ralentí" },
  14: { blinks: ["2 largos y 9 cortos"], pins: ["Pin 20:", "Pin 4:"], shows: /^4,9|^5,0/, wire: "Marrón/Negro (al ralentí)" },
  15: { pressure: 180, flow: 80, part: "Bomba de nafta" },
  17: { scan: "Sin comunicación", wire: "Amarillo (al conector de diagnóstico)", power: true },
  18: { data: "Temperatura del aceite: 35 °C", part: "Sensor de temperatura del aceite" },
  19: { data: "Acelerador: 11 %", part: "Unidad de sensores" },
  20: { scan: "Sin energía", wire: "Negro/Azul (al conector de diagnóstico)", power: true },
  16: { pressure: 390, flow: 150, part: "Bomba de nafta" },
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
        for (const pin of plan.pins ?? []) await b.click(pin);
        if (plan.crank) await b.click("Dar arranque", 300);
        if (plan.pins) {
          const value = await b.run("return document.querySelector('output').textContent");
          check(plan.shows.test(value), `el tester marca ${value}`);
        } else if (plan.scan || plan.data) {
          await b.click("Escáner");
          await b.click("Enchufar el escáner");
          if (plan.scan) check(await b.waitFor(plan.scan, 1000), "el escáner no avisa");
          else {
            await b.click("Códigos");
            check((await b.text()).split("Ninguno.").length === 3, "no tenía que haber códigos");
            await b.click("Volver al menú");
            await b.click("Dar arranque", 1200);
            check(await b.waitFor("en marcha a", 3000), "no arranca");
            await b.click("Motor frío: calentar");
            await b.click("Datos en vivo");
            check((await b.run("return [...document.querySelectorAll('[aria-label]')].map((e)=>e.getAttribute('aria-label'))")).includes(plan.data), `no muestra ${plan.data}`);
            await b.click(plan.data.split(":")[0], 1500);
            if (id === "18") await b.shot(`inyeccion-escaner-${w}`, "[aria-label='Escáner']");
            await b.click("Apagar");
            await b.click("Llave: OFF");
          }
        } else {
          await b.click("Nafta");
          await b.click("Conectar el manómetro");
          check(await b.waitFor("descargá la presión", 500), "deja tocar la línea con la llave puesta");
          await b.click("Medir el caudal");
          check(await b.waitFor(`Caudal: ${plan.flow} cm³`, 4000), "caudal");
          await b.click("Llave: ON");
          await b.click("Conectar el manómetro");
          await b.click("Llave: OFF");
          check(await b.waitFor(`Presión: ${plan.pressure} kPa`, 1000), "presión");
          if (id === "10") await b.shot(`inyeccion-nafta-${w}`, "body");
        }
        if (id === "1" && w === 1280) await b.shot("inyeccion-sensores-1280", "body");
        if (plan.power) await b.click("Alimentación");
        else if (plan.pins || plan.data) await b.click("Sensores");
        if (id === "7") await b.shot(`inyeccion-alimentacion-${w}`, "body");
        await b.click("Llave: ON");
        if (plan.decoy) {
          await b.tap(plan.decoy);
          await b.click("Cambiar por una nueva");
          await b.click("Entregar la moto");
          check(await b.waitFor("Todavía no.", 1000), "acepta la central nueva como solución");
        }
        await b.tap(plan.part ?? plan.fuel ?? plan.wire);
        await b.click(plan.job ?? (plan.part ? "Cambiar por una nueva" : "Reparar cable"));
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
        check(await b.waitFor("Tu recorrido"), "no mostró el informe");
        if (w === 1280) console.log(`\nCaso ${id}\n${await b.run("return document.querySelector('[aria-labelledby=recorrido] ol').innerText")}`);
        check(!(await b.overflow()), "se desborda a lo ancho");
      } catch (e) {
        failed.push(`${w} px, caso ${id}: ${e.message}`);
      }
    }
  }
  await b.size(1280, 900);
  await b.open("/inyeccion");
  /* Las pistas llevan hasta una sola pieza. */
  await b.click("Caso 10");
  for (const label of ["Pedir una pista", "Qué medir", "Qué significa"]) {
    await b.click(label, 1500);
    console.log(await b.run("return document.querySelector('[aria-labelledby=pistas] > p.text-base').innerText"));
  }
  if (!(await b.waitFor("Queda un solo lugar: Manguera de nafta", 1000))) failed.push("las pistas del caso 10 no llegan a la manguera");
  /* Escáner con una falla presente: el código vuelve, y después de reparar se borra. */
  await b.click("Caso 13");
  await b.click("Llave: OFF");
  await b.click("Escáner");
  await b.click("Enchufar el escáner");
  await b.shot("inyeccion-escaner-menu", "[aria-label='Escáner']");
  await b.click("Poner el puente");
  if (!(await b.waitFor("El escáner ocupa el conector", 500))) failed.push("deja poner el puente con el escáner enchufado");
  await b.click("Códigos");
  await b.click("Borrar códigos");
  if (!(await b.waitFor("el código volvió enseguida", 500))) failed.push("el código no vuelve con la falla presente");
  await b.click("Sensores");
  await b.tap("Válvula de ralentí");
  await b.click("Cambiar por una nueva");
  await b.click("Escáner");
  await b.click("Borrar códigos");
  if (!(await b.waitFor("Memoria borrada", 500))) failed.push("no borra después de reparar");
  await b.click("Volver al menú");
  await b.click("Pruebas activas");
  await b.click("Accionar la bomba");
  if (!(await b.waitFor("Se oye girar la bomba", 500))) failed.push("la prueba activa de la bomba no responde");
  await b.click("Entregar la moto");
  if (!(await b.waitFor("Caso resuelto"))) failed.push("no entrega después de borrar con el escáner");
  /* Práctica libre: una moto al azar, rendirse y pedir otra. */
  await b.click("Práctica libre");
  if ((await b.text()).includes("¿Dejar esta moto")) await b.click("Sí");
  await b.click("Nueva moto", 1500);
  await b.click("Rendirse y ver la falla");
  await b.click("Sí");
  if (!(await b.waitFor("La falla era")) || !(await b.waitFor("Tu recorrido"))) failed.push("práctica libre: no muestra la falla o el informe");
  await b.click("Nueva moto", 1500);
  if ((await b.text()).includes("La falla era")) failed.push("práctica libre: la moto nueva arranca con la falla a la vista");
  await b.click("Sensores");
  await b.run("[...document.querySelectorAll('[role=tab]')].find((x)=>x.textContent==='Moto').click()");
  await sleep(5000);
  await b.clickIn("Piezas", "Central de inyección", 2500);
  await b.shot("inyeccion-moto-1280", "body");
} finally {
  await b.close();
}
const total = SIZES.length * Object.keys(PLANS).length;
console.log(`Casos de inyección resueltos: ${total - failed.length} de ${total}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
