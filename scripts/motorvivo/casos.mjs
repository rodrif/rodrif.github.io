/* Repara cada caso guiado desde la pantalla y comprueba que se entrega con su informe. */
import { join } from "node:path";
import { launch, SIM } from "./chrome.mjs";

const { cases } = await import(join(SIM, "cases.ts"));
const { faultInfo, parts, wires } = await import(join(SIM, "circuit.ts"));
const b = await launch();
const failed = [];
try {
  await b.size(1280, 900);
  await b.open();
  for (const c of cases) {
    try {
      const { fix } = faultInfo(c.fault);
      await b.click(`Caso ${c.id}`, 250);
      if (c.system !== "mecanica") await b.click("Circuito", 250);
      if ("part" in fix) {
        await b.tap(parts[fix.part].name);
        await b.click(parts[fix.part].action ?? "Cambiar por una nueva");
      } else {
        await b.tap(wires.find((w) => w.id === fix.wire).name);
        await b.click("Reparar cable");
      }
      await b.click("Entregar la moto");
      if (!(await b.waitFor("Caso resuelto")) || !(await b.waitFor("Tu recorrido"))) throw Error("no se entregó o no mostró el informe");
    } catch (e) {
      failed.push(`Caso ${c.id}: ${e.message}`);
    }
  }
} finally {
  await b.close();
}
console.log(`Casos resueltos: ${cases.length - failed.length} de ${cases.length}`);
for (const f of [...failed, ...b.errors]) console.error(f);
process.exit(failed.length || b.errors.length ? 1 : 0);
