/** La carga dura al menos esto aunque la precarga termine antes, para que no parpadee. */
export const CARGA_MINIMA_MS = 600;

/** Lo que el modo necesita antes de mostrar el inicio. Sin backend aun no hay nada que pedir. */
export async function precargarReparto(): Promise<void> {}

/** Espera la precarga real y el minimo, lo que tarde mas. */
export async function esperarCarga(precarga: () => Promise<void> = precargarReparto, minimoMs = CARGA_MINIMA_MS) {
  await Promise.all([precarga(), new Promise((r) => setTimeout(r, minimoMs))]);
}
