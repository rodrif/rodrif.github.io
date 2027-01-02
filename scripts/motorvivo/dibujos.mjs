/* Recorre el dibujo 3D del ciclo en Chrome: tiempos, anclas sobre las piezas, guías, selección, giro, nombres, rueda y sin WebGL. */
import { launch } from "./chrome.mjs";

const WIDTHS = [
  [1280, 960],
  [820, 1180],
  [375, 800],
];
const STROKES = [
  ["admision", "Ir a la mitad de admisión"],
  ["compresion", "Ir a la mitad de compresión"],
  ["combustion", "Ir a la mitad de combustión"],
  ["escape", "Ir a la mitad de escape"],
];
const DPR = 2;
const LESSON = "/motor-4-tiempos/ciclo";
const STAGE = "[data-stage]";
const failed = [];
const check = (ok, msg) => {
  if (!ok) failed.push(msg);
};

/* Etiquetas visibles: no se superponen, quedan dentro del visor y dicen su pieza. */
const labelGeometry = `
  const stage = document.querySelector('[data-stage]').getBoundingClientRect();
  const labels = [...document.querySelectorAll('[data-stage] button')].filter((b) => b.style.display !== 'none' && b.getClientRects().length && b.className.includes('whitespace-nowrap'));
  const rects = labels.map((b) => ({ name: b.textContent.trim(), r: b.getBoundingClientRect() }));
  const overlaps = [];
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i].r, c = rects[j].r;
    if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) overlaps.push(rects[i].name + ' / ' + rects[j].name);
  }
  const outside = rects.filter(({ r }) => r.left < stage.left - 1 || r.right > stage.right + 1 || r.top < stage.top - 1 || r.bottom > stage.bottom + 1).map((x) => x.name);
  const chips = document.querySelectorAll('[role=group][aria-label=Piezas]').length;
  return { count: rects.length, overlaps, outside, chips };`;

/* Guías visibles: segmentos de la línea oscura, para ver si se cruzan. */
const leaders = `
  return [...document.querySelectorAll('[data-stage] svg line')].filter((l) => l.getAttribute('stroke') === '#0f172a' && l.style.opacity === '1').map((l) => ({ x1: +l.getAttribute('x1'), y1: +l.getAttribute('y1'), x2: +l.getAttribute('x2'), y2: +l.getAttribute('y2') }));`;

const cross = (a, b) => {
  const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  const p1 = { x: a.x1, y: a.y1 }, p2 = { x: a.x2, y: a.y2 }, p3 = { x: b.x1, y: b.y1 }, p4 = { x: b.x2, y: b.y2 };
  return o(p1, p2, p3) * o(p1, p2, p4) < 0 && o(p3, p4, p1) * o(p3, p4, p2) < 0;
};

/* Anclas: clic en el punto proyectado de cada etiqueta visible; la tarjeta debe nombrar esa pieza. */
const anchorsVisible = `
  const c = document.querySelector('[data-stage] canvas').getBoundingClientRect();
  return [...document.querySelectorAll('[data-stage] button')].filter((b) => b.style.display !== 'none' && b.dataset.ax && b.className.includes('whitespace-nowrap')).map((b) => ({ name: b.textContent.trim(), x: c.left + +b.dataset.ax, y: c.top + +b.dataset.ay }));`;

const card = `return document.querySelector('[data-stage] [aria-live=polite]').innerText`;

async function anchorCheck(b, w, stroke) {
  /* Espera a que el dibujo termine de moverse: dos lecturas iguales. */
  let list = await b.run(anchorsVisible);
  for (let i = 0, before = ""; i < 20 && before !== JSON.stringify(list); i++) {
    before = JSON.stringify(list);
    await new Promise((r) => setTimeout(r, 250));
    list = await b.run(anchorsVisible);
  }
  for (const a of list) {
    await b.clickAt(a.x, a.y);
    /* Sin segundo clic: volver a tocar la pieza la suelta. */
    let text = "";
    for (let i = 0; i < 15 && !text.includes(a.name); i++) {
      await new Promise((r) => setTimeout(r, 100));
      text = await b.run(card);
    }
    check(text.includes(a.name), `${w} px, ${stroke}: el punto de “${a.name}” no elige esa pieza (tarjeta: ${text.split("\n")[0]})`);
  }
}

async function runAt(b, [w, h]) {
  await b.size(w, h, DPR);
  await b.goto(LESSON, "Los cuatro tiempos");
  await b.waitFor("Ver la animación", 8000);
  await b.screen(`pagina-ciclo-teoria-${w}`);
  await b.shot(`figura-cuatro-tiempos-${w}`, "[role=tabpanel] figure");
  /* La flecha tiene que apuntar hacia donde va el pistón: la punta es el vértice suelto del triángulo. */
  const arrows = await b.run("return [...document.querySelectorAll('figure [data-piston]')].map((g)=>{const t=g.querySelector('[data-arrow]').points;return g.dataset.piston===(t[0].y<t[1].y?'sube':'baja')&&g.dataset.piston})");
  check(arrows.join() === "baja,sube,baja,sube", `${w} px: flechas del pistón ${arrows}`);
  await b.click("Ver la animación");
  await b.run(`return new Promise((r)=>{const t=Date.now();const i=setInterval(()=>{if(document.querySelector('canvas')||Date.now()-t>15000){clearInterval(i);r(1)}},200)})`);
  await new Promise((r) => setTimeout(r, 2000));
  check(!(await b.overflow()), `${w} px: hay desplazamiento horizontal`);
  await b.screen(`pagina-ciclo-mirar-${w}`);
  check((await b.run("return document.querySelector('[role=tab][aria-selected=true]').textContent")) === "Mirá y probá", `${w} px: la pestaña activa no es Mirá y probá`);

  for (const [name, button] of STROKES) {
    await b.click(button, 900);
    const g = await b.run(labelGeometry);
    check(g.overlaps.length === 0, `${w} px, ${name}: etiquetas encimadas: ${g.overlaps.join("; ")}`);
    check(g.outside.length === 0, `${w} px, ${name}: etiquetas fuera del visor: ${g.outside.join(", ")}`);
    if (w >= 640) check(g.chips === 0, `${w} px, ${name}: aparecen la lista de piezas y las etiquetas juntas`);
    if (w >= 640) {
      const crossings = [];
      const ls = await b.run(leaders);
      for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) if (cross(ls[i], ls[j])) crossings.push(`${i}/${j}`);
      check(crossings.length === 0, `${w} px, ${name}: guías que se cruzan (${crossings.join(" ")})`);
    }
    if (w === 1280) await anchorCheck(b, w, name);
    await b.shot(`dibujo-ciclo-${name}-${w}`, STAGE);
  }

  await b.click("Ir a la mitad de admisión", 400);
  await b.click("Cilindro", 500);
  const picked = await b.run(card);
  check(picked.includes("Cilindro"), `${w} px: la tarjeta no muestra la pieza elegida`);
  await b.shot(`dibujo-ciclo-seleccionado-${w}`, STAGE);
  await b.click("Cilindro", 200);

  await b.click("Girar a la izquierda", 200);
  await b.click("Girar a la izquierda", 500);
  if (w >= 640) {
    /* Elegir una pieza no tiene que deshacer el giro; "Volver a la vista inicial", sí. */
    const where = "return Number([...document.querySelectorAll('[data-stage] button')].find((x)=>x.dataset.ax&&x.textContent.trim()==='Conducto de escape').dataset.ax)";
    await new Promise((r) => setTimeout(r, 800));
    const turned = await b.run(where);
    await b.click("Cilindro", 400);
    const after = await b.run(where);
    check(Math.abs(after - turned) <= 3, `${w} px: elegir una pieza mueve la vista (${turned} a ${after})`);
    await b.click("Cilindro", 200);
    await b.shot(`dibujo-ciclo-girado-${w}`, STAGE);
    await new Promise((r) => setTimeout(r, 500));
    await b.click("Volver a la vista inicial", 500);
    check(Math.abs((await b.run(where)) - turned) > 10, `${w} px: no vuelve a la vista inicial (${turned} a ${await b.run(where)})`);
  }

  if (w >= 640) {
    await b.click("Nombres", 300);
    const hidden = await b.run(labelGeometry);
    check(hidden.count === 0, `${w} px: con Nombres apagado quedan ${hidden.count} etiquetas`);
    await b.click("Nombres", 300);
    check((await b.run(labelGeometry)).count === 16, `${w} px: no vuelven las 16 etiquetas`);
  }

  const y0 = await b.run("return scrollY");
  await b.wheel(Math.round(w / 2), 300, 300);
  await new Promise((r) => setTimeout(r, 500));
  const y1 = await b.run("return scrollY");
  check(y1 > y0, `${w} px: la rueda sobre el dibujo no desplaza la página`);
}

async function runNoWebgl(b) {
  await b.size(1280, 900, 1);
  await b.goto(LESSON, "Los cuatro tiempos");
  await b.waitFor("Ver la animación", 8000);
  await b.click("Ver la animación");
  await new Promise((r) => setTimeout(r, 2500));
  const n = await b.run("return document.querySelectorAll('[data-stage] canvas').length");
  check(n === 0, `sin WebGL hay ${n} canvas`);
  const svg = await b.run("return !!document.querySelector('[data-stage] svg[role=img]')");
  check(svg, "sin WebGL no se ve el dibujo 2D");
  await b.shot("dibujo-ciclo-sin-webgl-1280", STAGE);
}

/* Distribución: tres disposiciones y tres mandos, con los mismos chequeos del ciclo. */
const LEVAS = "/distribucion/levas";
const LAYOUT_BUTTONS = ["OHV", "OHC", "DOHC"];
const DRIVE_BUTTONS = ["Cadena", "Correa dentada", "Engranajes"];
const setRange = (b, label, value) =>
  b.run(`const inp=[...document.querySelectorAll('input[type=range]')].find((i)=>i.closest('label')?.innerText.includes(${JSON.stringify(label)}));if(!inp)return 0;const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(inp,${value});inp.dispatchEvent(new Event('input',{bubbles:true}));return 1`);
const pressIn = (b, scope, name) =>
  b.run(`const el=[...document.querySelectorAll(${JSON.stringify(scope)} + ' button')].find((x)=>x.textContent.trim()===${JSON.stringify(name)});if(!el)return 0;el.click();return 1`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function sceneCheck(b, w, scene, layoutScope) {
  await layoutScope();
  await wait(900);
  const g = await b.run(labelGeometry);
  check(g.overlaps.length === 0, `${w} px, ${scene}: etiquetas encimadas: ${g.overlaps.join("; ")}`);
  check(g.outside.length === 0, `${w} px, ${scene}: etiquetas fuera del visor: ${g.outside.join(", ")}`);
  if (w >= 640) {
    const ls = await b.run(leaders);
    const crossings = [];
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) if (cross(ls[i], ls[j])) crossings.push(`${i}/${j}`);
    check(crossings.length === 0, `${w} px, ${scene}: guías que se cruzan (${crossings.join(" ")})`);
  }
  if (w === 1280) await anchorCheck(b, w, scene);
  await b.shot(`${scene}-${w}`, STAGE);
}

async function runLevas(b, [w, h]) {
  await b.size(w, h, DPR);
  await b.goto(LEVAS, "Qué es la distribución");
  await b.waitFor("Girar las levas", 8000);
  await b.click("Girar las levas");
  await b.run(`return new Promise((r)=>{const t=Date.now();const i=setInterval(()=>{if(document.querySelector('[data-stage] canvas')||Date.now()-t>15000){clearInterval(i);r(1)}},200)})`);
  await wait(1500);
  check(!(await b.overflow()), `${w} px, levas: hay desplazamiento horizontal`);
  await b.screen(`pagina-levas-${w}`);
  for (const name of LAYOUT_BUTTONS) {
    const scene = name.toLowerCase();
    await sceneCheck(b, w, `levas-${scene}`, async () => {
      await pressIn(b, "fieldset", name);
      await setRange(b, "Ángulo del cigüeñal", 105);
    });
    await setRange(b, "Ángulo del cigüeñal", 615);
    await wait(600);
    if (w === 1280) await b.shot(`levas-${scene}-615-${w}`, STAGE);
    const g = await b.run(labelGeometry);
    check(g.overlaps.length === 0, `${w} px, ${scene} 615°: etiquetas encimadas`);
    if (w === 1280) {
      await b.click("Girar a la izquierda", 200);
      await b.click("Girar a la izquierda", 500);
      await b.shot(`levas-${scene}-girado-${w}`, STAGE);
    }
  }
  await b.run(`const el=[...document.querySelectorAll('button')].find((x)=>x.textContent.trim()==='Mando');if(el)el.click();return 1`);
  for (const name of DRIVE_BUTTONS) {
    const scene = { Cadena: "cadena", "Correa dentada": "correa", Engranajes: "engranajes" }[name];
    await sceneCheck(b, w, `levas-${scene}`, async () => {
      await pressIn(b, "section[aria-labelledby=mando]", name);
    });
  }
}

async function runPiezas(b, [w, h]) {
  await b.size(w, h, DPR);
  await b.goto("/motor-4-tiempos/piezas", "Tres grupos");
  await b.waitFor("Ver las piezas", 8000);
  await b.click("Ver las piezas");
  await b.run(`return new Promise((r)=>{const t=Date.now();const i=setInterval(()=>{if(document.querySelector('[data-stage] canvas')||Date.now()-t>15000){clearInterval(i);r(1)}},200)})`);
  await wait(1500);
  check(!(await b.overflow()), `${w} px, piezas: hay desplazamiento horizontal`);
  await b.screen(`pagina-piezas-${w}`);
  await sceneCheck(b, w, "piezas-separadas", async () => {});
  await b.click("Juntar", 4000);
  await sceneCheck(b, w, "piezas-juntas", async () => {});
  await b.click("Separar", 4000);
  /* El ejercicio: cada acierto lleva la pieza a su lugar. */
  const steps = ["Cigüeñal y biela", "Segmentos", "Pistón", "Bulón", "Cilindro", "Junta de culata", "Culata", "Bujía"];
  for (const [i, name] of steps.entries()) {
    const ok = await b.run(`const el=[...document.querySelectorAll('section[aria-labelledby=armado] button')].find((x)=>x.textContent.trim()===${JSON.stringify(name)});if(!el)return 0;el.click();return 1`);
    check(ok === 1, `${w} px, armado: no está “${name}”`);
    await wait(i === 3 || i === 7 ? 3500 : 300);
    if (i === 3) await b.shot(`piezas-armando-${w}`, STAGE);
  }
  check((await b.text()).includes("Motor armado en orden"), `${w} px: el armado no termina`);
  check(await b.run("return [...document.querySelectorAll('[data-stage] button')].some((x)=>x.textContent.trim()==='Separar')"), `${w} px: con el motor armado, el botón no ofrece separar`);
  await b.shot(`piezas-armado-${w}`, STAGE);
}

async function runReglaje(b, [w, h]) {
  await b.size(w, h, DPR);
  await b.goto("/distribucion/reglaje", "Por qué hay holgura");
  await b.waitFor("Reglar", 8000);
  await b.click("Reglar");
  await b.run(`return new Promise((r)=>{const t=Date.now();const i=setInterval(()=>{if(document.querySelector('[data-stage] canvas')||Date.now()-t>15000){clearInterval(i);r(1)}},200)})`);
  await wait(1500);
  check(!(await b.overflow()), `${w} px, reglaje: hay desplazamiento horizontal`);
  await b.screen(`pagina-reglaje-${w}`);
  const says = async (text) => check((await b.text()).includes(text), `${w} px, reglaje: no dice “${text}”`);
  await sceneCheck(b, w, "reglaje-sin-galga", async () => {});
  await b.click("Pasar la galga", 1500);
  await says("entra floja");
  await sceneCheck(b, w, "reglaje-floja", async () => {});
  await setRange(b, "Girar el tornillo", 10);
  await says("pasa con un leve roce");
  await sceneCheck(b, w, "reglaje-justa", async () => {});
  await b.click("Comprobar desafío 1", 200);
  await says("Logrado:");
  await b.click("Escape", 1500);
  await says("no entra");
  await sceneCheck(b, w, "reglaje-no-entra", async () => {});
  await b.click("Caliente", 2000);
  await says("la válvula quedó abierta");
  await sceneCheck(b, w, "reglaje-caliente", async () => {});
}

const b = await launch(9344);
try {
  const only = process.argv[2];
  if (!only || only === "ciclo") for (const size of WIDTHS) await runAt(b, size);
  if (!only || only === "levas") for (const size of WIDTHS) await runLevas(b, size);
  if (!only || only === "reglaje") for (const size of WIDTHS) await runReglaje(b, size);
  if (!only || only === "piezas") for (const size of WIDTHS) await runPiezas(b, size);
} finally {
  await b.close();
}
const off = await launch(9345, ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"]);
try {
  await runNoWebgl(off);
} finally {
  await off.close();
}

const errors = [...b.errors, ...off.errors];
console.log(`Dibujos 3D: ${WIDTHS.length} anchos a escala ${DPR}, anclas, guías, rueda, nombres y sin WebGL.`);
for (const f of [...failed, ...errors]) console.error(f);
process.exit(failed.length || errors.length ? 1 : 0);
