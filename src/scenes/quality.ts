/** Calidad gráfica. Media es el juego tal cual; baja quita luces y aire; alta añade halo, reflejos, rayos y más de todo. */
export type Quality = 'baja' | 'media' | 'alta';
export const LEVELS: readonly Quality[] = ['baja', 'media', 'alta'];
const KEY = 'bretema.graficos';

let now: Quality = 'media';
/** Nadie la ha elegido todavía: se puede bajar sola. */
let unasked = false;
let slow = 0;
export const quality = (): Quality => now;
export const low = (): boolean => now === 'baja';
export const high = (): boolean => now === 'alta';
/** Cuántas gotas, chispas u hojas se pintan de las `n` de siempre. */
export const some = (n: number): number => Math.round(n * (low() ? 0.45 : high() ? MORE : 1));
/** Lo más que se llega a pintar: quien guarda una lista fija la hace de este tamaño. */
export const MORE = 1.7;

export function setQuality(to: Quality, remember = true): void {
  now = to;
  if (remember) unasked = false;
  if (remember) try { localStorage.setItem(KEY, to); } catch { /* sin memoria */ }
}
export const nextQuality = (): void => setQuality(LEVELS[(LEVELS.indexOf(now) + 1) % LEVELS.length]);
/** La elegida o, la primera vez, alta en el ordenador y media en lo que se toca con el dedo. */
export function startQuality(touch: boolean): void {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* sin memoria */ }
  setQuality(LEVELS.includes(saved as Quality) ? (saved as Quality) : touch ? 'media' : 'alta', false);
  unasked = !LEVELS.includes(saved as Quality);
}
/** Si nadie ha elegido y el equipo no llega con la alta durante un par de segundos, baja a media. */
export function pace(dt: number): void {
  if (!unasked || !high()) return;
  slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 80) setQuality('media', false);
}
