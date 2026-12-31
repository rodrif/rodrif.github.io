/* Resuelve los casos de red CAN como un alumno: escáner, tester, reparar, borrar y entregar. */
import { launch, sleep } from "./chrome.mjs";

/* `silent`: módulos que no contestan. `code`: uno que tiene que aparecer. `ohm` y `volt`: [módulo, pin, módulo, pin, lo que marca]; `off`: qué desconectar antes. */
const PLANS = {
  1: { silent: [], code: "B1170", ohm: ["Conector de diagnóstico", "6", "Módulo ABS", "1", /^\d{3} Ω/], wire: "CAN-H (blanco), del ABS" },
  2: { silent: ["Módulo ABS"], code: "U0121", volt: ["Módulo ABS", "24", "masa", "", /^12,/], from: "Módulo ABS", wire: "Masa (negro) del ABS" },
  3: { silent: ["Módulo ABS", "Dirección eléctrica"], code: "U0131", fuse: true },
  4: { silent: ["Central del motor"], code: "B1168", off: "Conector intermedio", ohm: ["Conector de diagnóstico", "6", "Conector de diagnóstico", "14", /^110 Ω/], wire: "CAN-H (blanco), del conector intermedio" },
  5: { silent: ["Central del motor"], code: "B1168", off: "Dirección eléctrica", ohm: ["Conector de diagnóstico", "6", "Conector de diagnóstico", "14", /^58 Ω/], module: "Dirección eléctrica" },
  6: { silent: [], ohm: ["Conector de diagnóstico", "6", "Conector de diagnóstico", "14", /^102 Ω/], module: "Módulo ABS" },
  7: { silent: [], code: "U0155", ohm: ["Conector de diagnóstico", "14", "Tablero", "29", /^\d{3} Ω/], wire: "CAN-L (rojo), entre los dos" },
  8: { silent: ["Central del motor"], ohm: ["Conector de diagnóstico", "6", "Conector de diagnóstico", "14", /^OL/], wire: "CAN-L (rojo), del conector de diagnóstico" },
  9: { silent: ["Inmovilizador y control remoto"], ohm: ["Tablero", "18", "Inmovilizador", "4", /kΩ/], wire: "Red de carrocería (verde claro), del inmovilizador" },
  10: { silent: ["Tablero", "Inmovilizador y control remoto"], code: "B1000", ohm: ["Tablero", "18", "Módulo de carrocería", "Q3", /kΩ/], wire: "Red de carrocería (verde claro), del módulo" },
  11: { silent: ["Tablero", "Inmovilizador y control remoto"], code: "B1000", off: "Inmovilizador", ohm: ["Módulo de carrocería", "Q3", "masa", "", /^5,\d kΩ/], module: "Inmovilizador" },
  12: { silent: ["Tablero", "Inmovilizador y control remoto"], code: "B1000", off: "Inmovilizador", ohm: ["Módulo de carrocería", "Q3", "masa", "", /^0,\d Ω/], wire: "Red de carrocería (verde claro), del tablero" },
  13: { silent: ["Central del motor"], code: "B1168", ohm: ["Conector de diagnóstico", "6", "Central del motor", "A3", /^\d{3} Ω/], wire: "CAN-H (blanco), de la central" },
  14: { silent: ["Tablero"], code: "B1011", volt: ["Tablero", "28", "masa", "", /^12,/], from: "Tablero", wire: "Masa (negro) del tablero" },
};
const SIZES = [[1280, 900], [820, 1180], [375, 800]];
const b = await launch(9341);
const failed = [];
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
const pick = async (name) => {
  await b.click("El auto y la red");
  await b.tap(name);
};
const probe = async (module, pin) => {
  if (module === "masa") return b.click("Masa");
  await b.tap(module);
  await b.click(`Medir en el pin ${pin},`);
};
const measure = async ([m1, p1, m2, p2, shows]) => {
  await b.click("El auto y la red");
  await b.click("Retirar puntas");
  await probe(m1, p1);
  await probe(m2, p2);
  const value = await b.run("return document.querySelector('output').textContent");
  check(shows.test(value), `el tester marca ${value}`);
};
const silent = () => b.run("return [...document.querySelectorAll('[aria-label=\"Escáner\"] li')].filter((li)=>li.innerText.includes('No contesta')).map((li)=>li.querySelector('span').textContent)");
try {
  for (const [w, h] of SIZES) {
    await b.size(w, h);
    await b.open("/auto");
    for (const [id, plan] of Object.entries(PLANS)) {
      try {
        await b.click(`Caso ${id}`, 250);
        await b.click("Llave: OFF");
        await b.click("Escáner");
        await b.click("Enchufar el escáner");
        await b.click("Red");
        const found = await silent();
        check(JSON.stringify(found) === JSON.stringify(plan.silent), `no contestan: ${found}`);
        if (id === "10" && w !== 820) await b.shot(`auto-escaner-${w}`, "[aria-label='Escáner']");
        await b.click("Volver al menú");
        await b.click("Códigos");
        if (plan.code) check((await b.text()).includes(plan.code), `falta el código ${plan.code}`);
        if (plan.volt) {
          await b.click("V");
          await measure(plan.volt);
        }
        await b.click("Llave: ON");
        if (plan.off) {
          await pick(plan.off);
          await b.click("Desconectar");
        }
        if (plan.ohm) {
          await b.click("Ω");
          await measure(plan.ohm);
        }
        if (id === "4") await b.shot(`auto-red-${w}`, "body");
        if (plan.off) {
          await pick(plan.off);
          await b.click("Conectar");
        }
        if (plan.fuse) {
          await pick("Fusibles");
          await b.click("Sacar y mirar");
          check(await b.waitFor("está cortado", 500), "el fusible no se ve cortado");
          await b.click("Cambiar el fusible");
        } else if (plan.module) {
          await pick(plan.module);
          await b.click("Cambiar por uno nuevo");
        } else if (plan.from) {
          await pick(plan.from);
          await b.click(plan.wire);
          await b.click("Reparar cable");
        } else {
          await pick(plan.wire);
          await b.click("Reparar cable");
        }
        await b.click("Llave: OFF");
        await b.click("Entregar el auto");
        if (await b.waitFor("Quedaron códigos guardados", 400)) {
          await b.click("Escáner");
          await b.click("Volver al menú");
          await b.click("Códigos");
          await b.click("Borrar códigos");
          check(await b.waitFor("Memoria borrada", 500), "no borró los códigos");
          await b.click("Entregar el auto");
        } else check(id === "8", "tenía que pedir que se borren los códigos");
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
  await b.open("/auto");
  const expect = async (text, what) => {
    if (!(await b.waitFor(text, 1200))) failed.push(what);
  };
  /* Osciloscopio: sana en carrocería, plana con un corto, y un módulo sano no arregla. */
  await b.click("Caso 5");
  await b.click("Llave: OFF");
  await b.click("Autodiagnóstico");
  await expect("Err 1", "el autodiagnóstico no da Err 1");
  await b.click("Osciloscopio");
  await expect("Nadie transmite", "con un corto la señal tenía que ser plana");
  await b.click("Carrocería");
  await expect("Hay mensajes", "la red de carrocería tenía que tener mensajes");
  await b.click("El auto y la red");
  await b.tap("Módulo ABS");
  await b.click("Cambiar por uno nuevo");
  await b.click("Entregar el auto");
  await expect("Todavía hay módulos", "acepta el ABS nuevo como solución");
  await b.tap("Dirección eléctrica");
  await b.click("Desconectar");
  await b.click("Osciloscopio");
  await b.click("Conector de diagnóstico");
  await expect("Hay mensajes", "sin la dirección la red tenía que volver");
  await b.shot("auto-osciloscopio", "[aria-label='Osciloscopio']");
  /* Al abrir ya hay pines a la vista, y se puede medir tocando el dibujo. */
  await b.click("Caso 6");
  await expect("Pines: Conector de diagnóstico", "no muestra pines al empezar");
  for (const pin of ["pin 6", "pin 14"]) {
    await b.run(`[...document.querySelectorAll('svg g[aria-hidden]')].find((g)=>g.textContent==='Conector de diagnóstico, ${pin}').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
    await sleep(150);
  }
  await expect("102 Ω", "no se puede medir desde el dibujo");
  /* Con la negra fija, la roja se mueve las veces que haga falta. */
  await b.click("Retirar puntas");
  await b.click("Llave: OFF");
  await b.click("V");
  await b.click("Medir en el pin 6,");
  await b.click("Masa");
  for (const [pin, label] of [["14", "CAN-L"], ["16", "Batería"], ["6", "CAN-H"], ["16", "Batería"]]) {
    await b.click(`Medir en el pin ${pin},`);
    await expect(`pin ${pin} (${label}) → Masa (chasis)`, `la negra no quedó fija al mover la roja al pin ${pin}`);
  }
  await b.click("Negra");
  for (const [pin, label] of [["4", "Masa"], ["14", "CAN-L"]]) {
    await b.click(`Medir en el pin ${pin},`);
    await expect(`pin 16 (Batería) → Conector de diagnóstico, pin ${pin} (${label})`, `la roja no quedó fija al mover la negra al pin ${pin}`);
  }
  await b.shot("auto-pines", "[aria-label='Red']");
  /* El airbag no se mide. */
  await b.click("El auto y la red");
  await b.tap("Módulo de airbag");
  await expect("En el airbag no se mide", "falta el aviso del airbag");
  /* Teclado sobre un cable. */
  await b.run("const g=[...document.querySelectorAll('svg [role=button]')].find((x)=>x.getAttribute('aria-label').startsWith('CAN-H (blanco), del ABS'));g.focus();g.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
  await expect("Cable seleccionado", "el teclado no elige un cable");
  /* Las pistas llegan a la falla. */
  await b.click("Caso 3");
  for (let i = 0; i < 3; i++) for (const label of ["Pedir una pista", "Qué medir", "Qué significa"]) await b.click(label, 500).catch(() => {});
  console.log(await b.run("return document.querySelector('[aria-labelledby=pistas]').innerText"));
  await b.click("Práctica libre");
  if ((await b.text()).includes("¿Dejar este auto")) await b.click("Sí");
  await b.click("Nuevo auto", 800);
  await b.click("Rendirse y ver la falla");
  await b.click("Sí");
  await expect("La falla era", "práctica libre: no muestra la falla");
  await expect("Tu recorrido", "práctica libre: no muestra el informe");
  await b.click("Nuevo auto", 800);
  if ((await b.text()).includes("La falla era")) failed.push("práctica libre: el auto nuevo arranca con la falla a la vista");
  await sleep(100);
} finally {
  await b.close();
}
const total = SIZES.length * Object.keys(PLANS).length;
console.log(`Casos de red resueltos: ${total - failed.filter((f) => f.includes("px, caso")).length} de ${total}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
