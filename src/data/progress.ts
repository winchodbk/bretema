/** Experiencia y niveles. Cada personaje lleva la suya; todo el grupo cobra entero, también la reserva y los caídos. */
import { CHARACTERS } from './characters';

export const MAX_LEVEL = 20;
/** Experiencia total con la que se alcanza un nivel: 0, 20, 60, 120, 200, 300… */
export const xpAt = (level: number): number => 10 * level * (level - 1);
export function levelOf(xp: number): number {
  let l = 1;
  while (l < MAX_LEVEL && xp >= xpAt(l + 1)) l++;
  return l;
}

/** Experiencia total de cada miembro del grupo. */
export type Progress = Record<string, number>;

/** Entra en el grupo con su nivel de partida, salvo que ya tuviera más. */
export function join(p: Progress, id: string): void {
  p[id] = Math.max(p[id] ?? 0, xpAt(CHARACTERS[id].joins));
}

export interface Gain { id: string; from: number; to: number; before: number; after: number; learned: string[] }

/** Reparte la experiencia y devuelve lo que ha cambiado, para enseñarlo. */
export function award(p: Progress, ids: string[], xp: number): Gain[] {
  return ids.map((id) => {
    join(p, id);
    const before = p[id], from = levelOf(before), after = (p[id] = before + xp), to = levelOf(after);
    return { id, from, to, before, after, learned: CHARACTERS[id].learn.filter(([l]) => l > from && l <= to).map(([, s]) => s) };
  });
}
export const levels = (p: Progress): Record<string, number> => Object.fromEntries(Object.entries(p).map(([id, xp]) => [id, levelOf(xp)]));
