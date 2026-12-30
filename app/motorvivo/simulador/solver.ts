/* Análisis nodal: calcula la tensión de cada nodo respecto de `ref`. */
export type Element =
  | { kind: "r"; id: string; a: string; b: string; ohms: number }
  | { kind: "v"; id: string; a: string; b: string; volts: number; ohms: number }
  | { kind: "i"; id: string; a: string; b: string; amps: number };

/* Fuga mínima a `ref`: evita nodos sin definir cuando algo queda desconectado. */
const LEAK = 1e-10;

export function solve(elements: Element[], ref: string) {
  const index = new Map<string, number>();
  for (const e of elements) for (const n of [e.a, e.b]) if (n !== ref && !index.has(n)) index.set(n, index.size);
  const size = index.size;
  const m = Array.from({ length: size }, (_, i) => {
    const row = new Array<number>(size + 1).fill(0);
    row[i] = LEAK;
    return row;
  });
  const add = (row: string, col: string, g: number) => {
    const i = index.get(row);
    const j = index.get(col);
    if (i !== undefined && j !== undefined) m[i][j] += g;
  };
  const inject = (node: string, amps: number) => {
    const i = index.get(node);
    if (i !== undefined) m[i][size] += amps;
  };
  for (const e of elements) {
    if (e.kind !== "i") {
      const g = 1 / e.ohms;
      add(e.a, e.a, g);
      add(e.b, e.b, g);
      add(e.a, e.b, -g);
      add(e.b, e.a, -g);
    }
    /* La fuente empuja corriente hacia `a`, su positivo. */
    const amps = e.kind === "i" ? e.amps : e.kind === "v" ? e.volts / e.ohms : 0;
    inject(e.a, amps);
    inject(e.b, -amps);
  }
  for (let c = 0; c < size; c++) {
    let p = c;
    for (let r = c + 1; r < size; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = c + 1; r < size; r++) {
      const f = m[r][c] / m[c][c];
      if (f !== 0) for (let k = c; k <= size; k++) m[r][k] -= f * m[c][k];
    }
  }
  const x = new Array<number>(size).fill(0);
  for (let r = size - 1; r >= 0; r--) {
    let sum = m[r][size];
    for (let k = r + 1; k < size; k++) sum -= m[r][k] * x[k];
    x[r] = sum / m[r][r];
  }
  const volts = (node: string) => (node === ref ? 0 : x[index.get(node) ?? -1] ?? 0);
  /* Corriente de `a` a `b` por dentro del elemento. */
  const amps = (id: string) => {
    const e = elements.find((el) => el.id === id);
    if (!e || e.kind === "i") return 0;
    return (volts(e.a) - volts(e.b) - (e.kind === "v" ? e.volts : 0)) / e.ohms;
  };
  return { volts, amps };
}
