/* Maneja Chrome por su protocolo de depuración, sin dependencias. Necesita `pnpm dev` corriendo. */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URL_SIM = process.env.SIM_URL ?? "http://localhost:3000/motorvivo/simulador";
export const SHOTS = join(import.meta.dirname, "capturas");
export const SIM = join(import.meta.dirname, "../../app/motorvivo/simulador");
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch(port = 9333, extraFlags = []) {
  const profile = mkdtempSync(join(tmpdir(), "motorvivo-"));
  const chrome = spawn(process.env.CHROME ?? "google-chrome", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-first-run", ...extraFlags, "about:blank"], { stdio: "ignore" });
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    await sleep(250);
    page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === "page")).catch(() => null);
  }
  if (!page) throw Error("Chrome no arrancó");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let last = 0;
  const waiting = new Map();
  const errors = [];
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) waiting.get(m.id)?.(m);
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      waiting.set(++last, r);
      ws.send(JSON.stringify({ id: last, method, params }));
    });
  await send("Runtime.enable");
  await send("Page.enable");

  const run = async (code) => {
    const { result } = await send("Runtime.evaluate", { expression: `(()=>{${code}})()`, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description);
    return result.result.value;
  };
  const press = async (find, name, wait) => {
    const r = await run(`const name=${JSON.stringify(name)};const label=(b)=>(b.getAttribute('aria-label')||b.textContent).trim();const all=${find};
      const b=all.find((x)=>label(x)===name)||all.find((x)=>label(x).startsWith(name));
      if(!b)return 'no está';if(b.disabled)return 'deshabilitado';b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));return 'ok'`);
    await sleep(wait);
    return r;
  };
  const must = (name, r) => {
    if (r !== "ok") throw Error(`“${name}”: ${r}`);
  };
  return {
    run,
    errors,
    text: () => run("return document.body.innerText"),
    wheel: (x, y, deltaY, ctrl = false) => send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY, modifiers: ctrl ? 2 : 0 }),
    size: (width, height, dpr = 1) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile: false }),
    clickAt: async (x, y) => {
      await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
    },
    overflow: () => run("return document.documentElement.scrollWidth>innerWidth"),
    async open(path = "") {
      await send("Page.navigate", { url: URL_SIM + path });
      for (let i = 0; i < 100; i++) {
        await sleep(300);
        if (await run("return [...document.querySelectorAll('button')].some((b)=>b.textContent.startsWith('Caso 1'))").catch(() => false)) return sleep(1500);
      }
      throw Error(`No abre ${URL_SIM}. ¿Está corriendo pnpm dev?`);
    },
    /* Cualquier página del sitio, por su dirección desde /motorvivo. */
    async goto(path, ready) {
      await send("Page.navigate", { url: new URL(`/motorvivo${path.replace("/../..", "")}`, URL_SIM).href });
      for (let i = 0; i < 100; i++) {
        await sleep(200);
        if (await run(`return location.pathname.endsWith(${JSON.stringify(path.replace("/../..", ""))})&&document.body.innerText.toLowerCase().includes(${JSON.stringify(ready.toLowerCase())})`).catch(() => false)) return sleep(700);
      }
      throw Error(`No abre ${path}`);
    },
    /* Botón por su nombre, o por cómo empieza. */
    click: async (name, wait = 150) => must(name, await press("[...document.querySelectorAll('button')].filter((b)=>b.getClientRects().length)", name, wait)),
    clickIn: async (group, name, wait = 100) => must(name, await press(`[...document.querySelectorAll('[aria-label="${group}"] button')]`, name, wait)),
    /* Pieza o cable de un dibujo. */
    tap: async (name, wait = 150) => must(name, await press("[...document.querySelectorAll('svg [role=button]')]", name, wait)),
    async waitFor(text, ms = 6000) {
      for (let t = 0; t < ms; t += 200) {
        if ((await run("return document.body.innerText")).includes(text)) return true;
        await sleep(200);
      }
      return false;
    },
    /* Ventana visible completa, sin recorte. */
    async screen(name) {
      const { result } = await send("Page.captureScreenshot", { format: "png" });
      mkdirSync(SHOTS, { recursive: true });
      writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(result.data, "base64"));
    },
    async shot(name, selector) {
      const clip = await run(`document.querySelectorAll('.sticky,[class*="md:sticky"]').forEach((e)=>e.style.position='static');const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1,bottom:scrollY+innerHeight}`);
      const { result } = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: clip.y + clip.height > clip.bottom });
      mkdirSync(SHOTS, { recursive: true });
      writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(result.data, "base64"));
    },
    async close() {
      ws.close();
      const gone = new Promise((r) => chrome.once("exit", r));
      chrome.kill();
      await gone;
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}
