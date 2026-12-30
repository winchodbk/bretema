/** Estado de la partida y guardado automático. */
import { GEAR, type Outfit, type Slot } from './data/gear';
import { join, type Progress } from './data/progress';

export const CHECKPOINTS = ['salgadoiro', 'mamoa', 'eira', 'furna', 'caturo', 'monte', 'xabarin', 'ponte', 'sello', 'fraga', 'decurion', 'pico', 'serpe', 'castro', 'lupa', 'libredon', 'alen', 'ente', 'fin', 'casa'] as const;
export type Checkpoint = (typeof CHECKPOINTS)[number];
export interface World {
  at: Checkpoint;
  /** Experiencia de cada miembro del grupo. */
  xp: Progress;
  items: Record<string, number>;
  /** Equipo encontrado, y quién lo lleva. */
  owned: string[];
  worn: Record<string, Outfit>;
  /** Capítulo suelto: no se guarda. */
  trial?: boolean;
  /** Orden de combate: los cuatro primeros salen al campo. */
  order: string[];
  /** Cofres abiertos y cosas que solo pasan una vez. */
  flags: string[];
}
const KEY = 'bretema.partida';

export const newWorld = (xp: Progress = { breixo: 0 }): World => ({ at: 'salgadoiro', xp, items: { pan: 3, mel: 1 }, owned: [], worn: {}, order: Object.keys(xp), flags: [] });

/** El grupo, en su orden. */
export const members = (w: World): string[] => [...w.order.filter((id) => id in w.xp), ...Object.keys(w.xp).filter((id) => !w.order.includes(id))];
/** Los de `party` que ya son del grupo, en su orden, y quien se suma en esa misma pelea. */
export function fielded(w: World, party: string[], guests: string[] = []): string[] {
  const row = members(w), at = (id: string) => (row.includes(id) ? row.indexOf(id) : row.length);
  return party.filter((id) => id in w.xp || guests.includes(id)).sort((a, b) => at(a) - at(b));
}
/** Quien llega tarde no entra por debajo del último del grupo. */
export function recruit(w: World, id: string): void {
  const least = Math.min(...Object.values(w.xp));
  join(w.xp, id);
  w.xp[id] = Math.max(w.xp[id], least);
  w.order = members(w);
}
/** Se va: lo que llevaba queda libre y su sitio en la fila, para quien llegue. */
export function dismiss(w: World, id: string): void {
  delete w.xp[id];
  delete w.worn[id];
}

/** Piezas que `id` puede ponerse en ese hueco: las suyas y las que nadie lleva. */
export function choices(w: World, id: string, slot: Slot): string[] {
  const taken = Object.entries(w.worn).filter(([who]) => who !== id).flatMap(([, o]) => Object.values(o));
  return w.owned.filter((g) => GEAR[g].slot === slot && GEAR[g].who.includes(id) && !taken.includes(g));
}
export function wear(w: World, id: string, slot: Slot, gear?: string): void {
  const o = (w.worn[id] ??= {});
  if (gear) o[slot] = gear;
  else delete o[slot];
}

/** Las partidas de la primera versión solo guardaban punto y experiencia, y los puntos iban un tramo por delante. */
const OLD: Partial<Record<Checkpoint, Checkpoint>> = { eira: 'mamoa', caturo: 'furna' };

export function parse(text: string | null): World | null {
  try {
    const v = JSON.parse(text ?? 'null') as Partial<World> | null;
    if (!v || !CHECKPOINTS.includes(v.at!) || !v.xp || !Object.values(v.xp).every((n) => Number.isFinite(n))) return null;
    if (!v.flags) return { ...newWorld(v.xp), at: OLD[v.at!] ?? v.at! };
    return { ...newWorld(v.xp), ...v } as World;
  } catch { return null; }
}
export function load(): World | null {
  try { return parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function save(w: World): void {
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* sin almacenamiento se juega igual, sin guardar */ }
}
