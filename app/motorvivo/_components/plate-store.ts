/* Estado compartido de un dibujo: lo lee el visor en cada cuadro; la interfaz, con selectores gruesos. */
export type PlateStoreApi<S> = {
  get: () => S;
  set: (patch: Partial<S>) => void;
  subscribe: (listener: () => void) => () => void;
};

export function createPlateStore<S extends object>(initial: S): PlateStoreApi<S> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
