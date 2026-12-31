/* Números de la práctica libre, guardados en el navegador. Una clave por moto. */
export type Practice = { solved: number; unnecessary: number; credits: number; gaveUp: number };
export const EMPTY_PRACTICE: Practice = { solved: 0, unnecessary: 0, credits: 0, gaveUp: 0 };

function parse(raw: string | null): Practice {
  if (!raw) return EMPTY_PRACTICE;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null || Array.isArray(data)) return EMPTY_PRACTICE;
    const num = (k: keyof Practice) => {
      const v = (data as Record<string, unknown>)[k];
      return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
    };
    return { solved: num("solved"), unnecessary: num("unnecessary"), credits: num("credits"), gaveUp: num("gaveUp") };
  } catch {
    return EMPTY_PRACTICE;
  }
}

export function practiceStore(key: string) {
  const event = `${key}-change`;
  let raw: string | null | undefined;
  let cache = EMPTY_PRACTICE;
  return {
    read(): Practice {
      let now: string | null = null;
      try {
        now = window.localStorage.getItem(key);
      } catch {}
      if (now !== raw) {
        raw = now;
        cache = parse(now);
      }
      return cache;
    },
    subscribe(onChange: () => void) {
      window.addEventListener("storage", onChange);
      window.addEventListener(event, onChange);
      return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(event, onChange);
      };
    },
    write(next: Practice) {
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new Event(event));
    },
  };
}

/* Mejor resultado de cada caso, en créditos. */
export const parseBest = (raw: string): Record<string, number> => {
  try {
    const data: unknown = JSON.parse(raw);
    return typeof data === "object" && data !== null ? Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === "number" && Number.isFinite(v))) : {};
  } catch {
    return {};
  }
};
export function bestStore(key: string) {
  const event = `${key}-change`;
  return {
    read() {
      try {
        return window.localStorage.getItem(key) ?? "{}";
      } catch {
        return "{}";
      }
    },
    subscribe(onChange: () => void) {
      window.addEventListener("storage", onChange);
      window.addEventListener(event, onChange);
      return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(event, onChange);
      };
    },
    write(next: Record<string, number>) {
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new Event(event));
    },
  };
}
