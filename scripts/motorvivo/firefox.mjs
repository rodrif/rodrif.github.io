/* Firefox recuerda los botones habilitados al recargar, y eso rompía la hidratación de React. Comprueba que ya no pase. */
import { spawn } from "node:child_process";

const DRIVER = "http://127.0.0.1:4455";
const PAGES = ["/sistemas", "/auto", "/inyeccion", ""];
const driver = spawn("geckodriver", ["--port", "4455"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (method, path, body) => {
  const r = await fetch(DRIVER + path, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
  const { value } = await r.json();
  if (value?.error) throw Error(value.message);
  return value;
};
let session;
let failed = 0;
try {
  for (let i = 0; i < 40 && !(await fetch(`${DRIVER}/status`).catch(() => null)); i++) await sleep(250);
  ({ sessionId: session } = await call("POST", "/session", { capabilities: { alwaysMatch: { "moz:firefoxOptions": { args: ["-headless"] } } } }));
  const run = (script) => call("POST", `/session/${session}/execute/sync`, { script, args: [] });
  for (const page of PAGES) {
    await call("POST", `/session/${session}/url`, { url: `http://localhost:3000/motorvivo/simulador${page}` });
    await sleep(3000);
    /* Con la llave puesta se habilitan botones que al cargar están deshabilitados. */
    await run("[...document.querySelectorAll('button')].find((b)=>b.textContent.trim().startsWith('Llave: OFF'))?.click()");
    await sleep(500);
    await run("location.reload()");
    await sleep(4000);
    const issue = await run("const r=document.querySelector('nextjs-portal')?.shadowRoot;return r?.querySelector('[data-next-badge][data-error=true]')?.textContent.trim()??null");
    const off = await run("return [...document.querySelectorAll('button:disabled')].map((b)=>b.textContent.trim())");
    if (issue) failed++;
    console.log(`${page || "/"}: ${issue ? `error de hidratación (${issue})` : "sin errores"}; deshabilitados: ${off.join(", ") || "ninguno"}`);
  }
} finally {
  if (session) await call("DELETE", `/session/${session}`).catch(() => {});
  driver.kill();
}
process.exit(failed ? 1 : 0);
