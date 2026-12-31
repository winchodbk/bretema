/** Experiencia y niveles. Cada personaje lleva la suya: quien acaba en el campo cobra entero, aunque haya caído; la reserva, algo menos. */
import { CHARACTERS } from './characters';
import { ENEMIES } from './enemies';
import type { Encounter } from './types';

export const MAX_LEVEL = 50;
/** Hasta que no se acaba la historia no se pasa de aquí. */
export const STORY_LEVEL = 30;
/** Experiencia total con la que se alcanza un nivel: 0, 20, 60, 120, 200, 300… */
export const xpAt = (level: number): number => 10 * level * (level - 1);
export function levelOf(xp: number): number {
  let l = 1;
  while (l < MAX_LEVEL && xp >= xpAt(l + 1)) l++;
  return l;
}

/** Lo que da un combate a cada uno. Se mide en partes de nivel, para que cada zona rinda lo previsto. */
export const reward = (e: Encounter): number => (e.gain ? Math.round(e.gain * 20 * e.level) : e.enemies.reduce((n, id) => n + ENEMIES[id].xp, 0));
/** Monedas que sueltan los vencidos. */
export const purse = (e: Encounter): number => (e.doomed ? 0 : Math.round((e.gain ?? 0.5) * (40 + e.level * 20)));

/** Experiencia total de cada miembro del grupo. */
export type Progress = Record<string, number>;

/** Entra en el grupo con su nivel de partida, salvo que ya tuviera más. */
export function join(p: Progress, id: string): void {
  p[id] = Math.max(p[id] ?? 0, xpAt(CHARACTERS[id].joins));
}

export interface Gain { id: string; from: number; to: number; before: number; after: number; learned: string[] }

/** Reparte la experiencia (`share`, la parte de cada uno) y devuelve lo que ha cambiado, para enseñarlo. */
export function award(p: Progress, ids: string[], xp: number, share: (id: string) => number = () => 1, cap = MAX_LEVEL): Gain[] {
  return ids.map((id) => {
    join(p, id);
    const before = p[id], from = levelOf(before), after = (p[id] = Math.max(before, Math.min(xpAt(cap), before + Math.round(xp * share(id))))), to = levelOf(after);
    return { id, from, to, before, after, learned: CHARACTERS[id].learn.filter(([l]) => l > from && l <= to).map(([, s]) => s) };
  });
}
export const levels = (p: Progress): Record<string, number> => Object.fromEntries(Object.entries(p).map(([id, xp]) => [id, levelOf(xp)]));
