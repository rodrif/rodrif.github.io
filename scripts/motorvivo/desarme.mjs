/* Resuelve los casos de desarme como un alumno: prueba, desarma, mide, repara, arma y entrega. Deja una captura por tamaño. */
import { launch } from "./chrome.mjs";

const HEAD = ["Tapa de culata", "Árbol de levas y cadena", "Culata"];
const BORE = ["Cilindro", "Diámetro del cilindro, arriba", "Reloj de interiores"];
/* `wrong`: un instrumento que no corresponde para la última medida. */
const PLANS = {
  41: { open: [...HEAD, "Cilindro"], checks: [["Cilindro", "Diámetro del cilindro, abajo", "Reloj de interiores"], BORE], wrong: "Calibre", job: "Rectificar el cilindro" },
  42: { open: [...HEAD, "Cilindro", "Pistón y segmentos"], checks: [BORE, ["Segmentos", "Abertura de los segmentos", "Láminas"]], wrong: "Micrómetro", job: "Cambiar los segmentos" },
  43: { open: HEAD, checks: [["Junta de culata", "Marcas", "Mirar"], ["Culata", "Alabeo", "Láminas"]], wrong: "Calibre", job: "Rectificar la cara" },
  44: { open: [...HEAD, "Válvulas y resortes"], checks: [["Guías y retenes", "Goma", "Mirar"], ["Guías y retenes", "Interior de la guía de escape", "Reloj de interiores"]], wrong: "Micrómetro", job: "Cambiar las guías" },
  45: { open: HEAD.slice(0, 2), checks: [["Árbol de levas", "Altura del lóbulo de admisión", "Micrómetro"]], wrong: "Láminas", job: "Cambiar el árbol" },
  46: { open: [...HEAD, "Cilindro", "Pistón y segmentos"], checks: [BORE, ["Pistón", "Diámetro del pistón", "Micrómetro"]], wrong: "Calibre", job: "Cambiar el pistón" },
};
const SIZES = [[1280, 900], [820, 1180], [375, 800]];

const b = await launch(9334);
const failed = [];
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
const measure = async (piece, what, gauge) => {
  await b.clickIn("Piezas en la mesa", piece);
  await b.clickIn("Qué revisar", what);
  await b.clickIn("Con qué", gauge);
  await b.click(gauge === "Mirar" ? "Mirar la pieza" : "Medir la pieza");
  return b.run("return document.querySelector('[aria-labelledby=mesa] [role=status]').innerText");
};
try {
  for (const [w, h] of SIZES) {
    await b.size(w, h);
    await b.open();
    for (const [id, plan] of Object.entries(PLANS)) {
      try {
        await b.click(`Caso ${id}`, 250);
        await b.click("Acelerador a fondo");
        await b.click("Medir compresión", 300);
        await b.click("Desarme");
        await b.click(`Sacar: ${HEAD[0]}`);
        await b.click(`Sacar: ${HEAD[1]}`);
        check(await b.waitFor("Poné el pistón arriba", 1000), "deja sacar las levas con el pistón fuera de lugar");
        await b.click("Pistón arriba");
        for (const step of plan.open.slice(1)) await b.click(`Sacar: ${step}`);
        const [piece, what] = plan.checks.at(-1);
        check((await measure(piece, what, plan.wrong)).includes("no sirve"), "acepta un instrumento equivocado");
        for (const c of plan.checks) check(!(await measure(...c)).includes("no sirve"), `rechaza ${c.join(", ")}`);
        await b.click("Dar arranque");
        check(await b.waitFor("El motor está desarmado", 1000), "da arranque con el motor desarmado");
        if (id === "46") await b.shot(`desarme-${w}`, "body");
        await b.click(plan.job);
        for (const step of [...plan.open].reverse()) await b.click(`Poner: ${step}`);
        await b.click("Entregar la moto");
        check((await b.waitFor("Caso resuelto")) && (await b.waitFor("Tu recorrido")), "no se entregó o no mostró el informe");
        check(!(await b.overflow()), "se desborda a lo ancho");
      } catch (e) {
        failed.push(`${w} px, caso ${id}: ${e.message}`);
      }
    }
  }
} finally {
  await b.close();
}
const total = SIZES.length * Object.keys(PLANS).length;
console.log(`Desarmes resueltos: ${total - failed.length} de ${total}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
