/* Resuelve los casos de sistemas del auto como un alumno: escáner, tablero eléctrico, pruebas del motor, reparar, borrar y entregar. */
import { launch, sleep } from "./chrome.mjs";

const GND = "Masa";
/* `codes`: lo que muestra el escáner. `volt`: [tablero, pieza, pin, pieza, pin, lo que marca], con llave. `ohm`: igual, sin llave. */
const PLANS = {
  1: { codes: ["P2127"], volt: ["Acelerador", "Central del motor", "A19", GND, "", /^0,00/], wire: "Celeste: señal B" },
  2: { codes: ["P2138"], volt: ["Acelerador", "Central del motor", "A18", GND, "", /^1,8/], part: "Pedal del acelerador" },
  3: { codes: ["P1659"], volt: ["Acelerador", "Caja de fusibles", "Nº 52", GND, "", /^0,00/], part: "Caja de fusibles", job: "Cambiar los fusibles cortados" },
  4: { codes: ["11-13"], ohm: ["ABS", "Módulo ABS", "18", "Sensor, rueda delantera derecha", "−", /^OL/], wire: "Rosa: retorno" },
  5: { codes: ["24-11"], scope: "Trasera izquierda", board: "ABS", part: "Rulemán, rueda trasera izquierda", job: "Cambiar el rulemán" },
  6: { codes: ["52-04"], ohm: ["Dirección", "Módulo de dirección", "4", "Cremallera", "1", /^OL/], wire: "Rojo: señal secundaria" },
  7: { codes: ["52-05"], volt: ["Dirección", "Módulo de dirección", "2", GND, "", /^3,3/], part: "Cremallera" },
  8: { codes: ["12-01"], volt: ["Dirección", "Fusible de la dirección", "Salida", GND, "", /^0,00/], part: "Fusible de la dirección" },
  9: { codes: ["P0303"], swaps: [["Bobinas", "3 y 4", 4]], back: ["Bobinas", "3 y 4"], board: "Inyectores y bobinas", part: "Bobina 3" },
  10: { codes: ["P0302"], swaps: [["Bobinas", "1 y 2", 2], ["Bujías", "1 y 2", 2], ["Inyectores", "1 y 2", 1]], back: ["Inyectores", "1 y 2"], board: "Inyectores y bobinas", part: "Inyector 2" },
  11: { codes: ["P0304"], compression: [4, "540 kPa"], engine: "Reparar válvulas, cilindro 4" },
  12: { codes: ["P0201", "P0301"], volt: ["Inyectores y bobinas", "Inyector 1", "1", GND, "", /^0,00/], wire: "Amarillo/Negro: alimentación del inyector 1" },
  13: { codes: ["P0351", "P0354"], volt: ["Inyectores y bobinas", "Caja de fusibles", "Nº 33", GND, "", /^0,00/], part: "Caja de fusibles", job: "Cambiar los fusibles cortados" },
  14: { codes: ["P0171"], smoke: "Sale humo", engine: "Manguera de vacío" },
  15: { codes: ["P0171"], smoke: "No sale humo", run: true, volt: ["Sensores del motor", "Central del motor", "B31", GND, "", /^1,3/], board: "Sensores del motor", part: "Medidor de aire" },
  16: { codes: ["P0171"], pressure: "230 kPa", engine: "Bomba de nafta" },
  17: { codes: ["P0135"], volt: ["Sensores del motor", "Caja de fusibles", "Nº 26", GND, "", /^0,00/], part: "Caja de fusibles", job: "Cambiar los fusibles cortados" },
  18: { codes: [], data: ["Temperatura del motor", /: (2|3)\d °C/], board: "Sensores del motor", part: "Sensor de temperatura del motor" },
};
const SIZES = [[1280, 900], [820, 1180], [375, 800]];
const b = await launch(9343);
const failed = [];
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
const measure = async ([board, p1, n1, p2, n2, shows]) => {
  await b.click(board);
  await b.click("Retirar puntas");
  for (const [part, pin] of [[p1, n1], [p2, n2]]) {
    if (part === GND) await b.click("Medir en Masa");
    else {
      await b.tap(part);
      await b.click(`Medir en Pin ${pin},`);
    }
  }
  const value = await b.run("return document.querySelector('output').textContent");
  check(shows.test(value), `el tester marca ${value}`);
};
const failing = () => b.run("return [...document.querySelectorAll('[aria-label=\"Pruebas del motor\"] li')].map((li,i)=>li.innerText.includes('Falla')?i+1:0).filter(Boolean).join()");
try {
  for (const [w, h] of SIZES) {
    await b.size(w, h);
    await b.open("/sistemas");
    for (const [id, plan] of Object.entries(PLANS)) {
      try {
        await b.click(`Caso ${id}`, 250);
        await b.click("Llave: OFF");
        await b.click("Enchufar el escáner");
        await b.click("Códigos");
        const text = await b.text();
        for (const c of plan.codes) check(text.includes(c), `falta el código ${c}`);
        if (!plan.codes.length) check(text.split("Ninguno.").length === 3, "no tenía que haber códigos");
        if (plan.data) {
          await b.click("Arrancar el motor");
          await b.click("Volver al menú");
          await b.click("Datos en vivo");
          const labels = await b.run("return [...document.querySelectorAll('[aria-label=\"Escáner\"] button')].map((x)=>x.getAttribute('aria-label')||'')");
          check(labels.some((l) => l.startsWith(plan.data[0]) && plan.data[1].test(l)), "el dato en vivo no es el esperado");
          if (w !== 820) await b.shot(`sistemas-datos-${w}`, "[aria-label='Escáner']");
          await b.click("Apagar el motor");
        }
        if (plan.scope) {
          await b.click("Arrancar el motor");
          await b.click("Salir a andar");
          await b.click("Osciloscopio de ruedas");
          await b.click(plan.scope);
          check(await b.waitFor("Faltan pulsos", 500), "el osciloscopio no muestra pulsos faltantes");
          if (w === 1280) await b.shot("sistemas-osciloscopio", "[aria-label='Osciloscopio']");
          await b.click("Apagar el motor");
        }
        if (plan.volt) {
          if (plan.run) await b.click("Arrancar el motor");
          await b.click("V");
          await measure(plan.volt);
          if (plan.run) await b.click("Apagar el motor");
          if (["2", "12"].includes(id)) await b.shot(`sistemas-${id === "2" ? "acelerador" : "encendido"}-${w}`, "body");
        }
        await b.click("Llave: ON");
        if (plan.ohm) {
          await b.click("Ω");
          await measure(plan.ohm);
          if (w === 1280) await b.shot(`sistemas-${id === "4" ? "abs" : "direccion"}-1280`, "[aria-label='Tablero eléctrico']");
        }
        if (plan.swaps || plan.compression || plan.smoke || plan.pressure) await b.click("Pruebas del motor");
        for (const [what, pair, cylinder] of plan.swaps ?? []) {
          await b.click(`${what}: cruzar ${pair}`);
          await b.click("Llave: OFF");
          await b.click("Arrancar el motor");
          check((await failing()) === String(cylinder), `${what}: falla ${await failing()}`);
          await b.click("Llave: ON");
        }
        if (id === "10" && w !== 820) await b.shot(`sistemas-pruebas-${w}`, "[aria-label='Pruebas del motor']");
        if (plan.back) await b.click(`${plan.back[0]}: cruzar ${plan.back[1]}`);
        if (plan.compression) {
          await b.click(`Medir la compresión del cilindro ${plan.compression[0]}`);
          check(await b.waitFor(plan.compression[1], 500), "compresión");
        }
        if (plan.smoke) {
          await b.click("Probar con humo");
          check(await b.waitFor(plan.smoke, 500), "humo");
        }
        if (plan.pressure) {
          await b.click("Conectar el manómetro");
          await b.click("Llave: OFF");
          check(await b.waitFor(plan.pressure, 500), "presión");
          await b.click("Llave: ON");
        }
        if (plan.engine) await b.click(plan.engine);
        else {
          if (plan.board) await b.click(plan.board);
          await b.tap(plan.part ?? plan.wire);
          await b.click(plan.job ?? (plan.part ? "Cambiar por una nueva" : "Reparar cable"));
        }
        await b.click("Entregar el auto");
        if (plan.codes.length) {
          check(await b.waitFor("Quedaron códigos guardados", 600), "tenía que pedir que se borren los códigos");
          await b.click("Llave: OFF");
          await b.click("Escáner");
          await b.click("Volver al menú");
          await b.click("Códigos");
          await b.click("Borrar códigos");
          check(await b.waitFor("Memoria borrada", 600), "no borró los códigos");
          await b.click("Entregar el auto");
        }
        check(await b.waitFor("Caso resuelto"), "no se entregó");
        check(await b.waitFor("Tu recorrido"), "no mostró el informe");
        check(!(await b.overflow()), "se desborda a lo ancho");
        if (w === 1280) console.log(`\nCaso ${id}\n${await b.run("return document.querySelector('[aria-labelledby=recorrido] ol').innerText")}`);
      } catch (e) {
        failed.push(`${w} px, caso ${id}: ${e.message}`);
      }
    }
  }
  await b.size(1280, 900);
  await b.open("/sistemas");
  const expect = async (text, what) => {
    if (!(await b.waitFor(text, 1200))) failed.push(what);
  };
  /* Emergencia, luz que parpadea y central nueva que no arregla. */
  await b.click("Caso 9");
  await b.click("Llave: OFF");
  await b.click("Arrancar el motor");
  await expect("La del motor parpadea", "la luz del motor no parpadea");
  await b.click("Pruebas del motor");
  await b.click("Bobinas: cruzar 3 y 4");
  await expect("Apagá el motor antes de cruzar", "deja cruzar piezas con el motor en marcha");
  await b.click("Inyectores y bobinas");
  await b.tap("Central del motor");
  await b.click("Cambiar por una nueva");
  await b.click("Entregar el auto");
  await expect("volvió a guardarse un código", "acepta la central nueva como solución");
  /* Pistas. */
  await b.click("Caso 14");
  for (let i = 0; i < 4; i++) for (const label of ["Pedir una pista", "Qué medir", "Qué significa"]) await b.click(label, 700).catch(() => {});
  console.log(await b.run("return document.querySelector('[aria-labelledby=pistas]').innerText"));
  /* Práctica libre. */
  await b.click("Práctica libre");
  if ((await b.text()).includes("¿Dejar este auto")) await b.click("Sí");
  await b.click("Nuevo auto", 1500);
  await b.click("Rendirse y ver la falla");
  await b.click("Sí");
  await expect("La falla era", "práctica libre: no muestra la falla");
  await expect("Tu recorrido", "práctica libre: no muestra el informe");
  await b.click("Nuevo auto", 1500);
  if ((await b.text()).includes("La falla era")) failed.push("práctica libre: el auto nuevo arranca con la falla a la vista");
  await sleep(100);
} finally {
  await b.close();
}
const total = SIZES.length * Object.keys(PLANS).length;
console.log(`Casos de sistemas resueltos: ${total - failed.filter((f) => f.includes("px, caso")).length} de ${total}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
