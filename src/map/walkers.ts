/** Personajes de mapa: el mismo muñeco que en combate, en cuatro direcciones y cuatro fotogramas. */
import type { Dir } from '../data/village';
import { SIZE, walker } from '../scenes/people';
import { BEASTS } from '../scenes/foes';
import { blend, R } from '../scenes/pixels';

export const WALK = SIZE;
export interface WalkSheet { frames: Record<Dir, HTMLCanvasElement[]>; ghost: HTMLCanvasElement }

export function walkSheet(id: string): WalkSheet {
  const beast = BEASTS[id];
  const set = (view: 'left' | 'down' | 'up') => [0, 1, 2, 3].map((f) => (beast ? beast(f % 2 ? 'idle1' : 'idle0') : walker(id, view, f)));
  const left = set('left');
  const right = left.map((c) => {
    const m = document.createElement('canvas');
    m.width = c.width;
    m.height = c.height;
    const g = m.getContext('2d')!;
    // El reflejo conserva el punto de los pies.
    g.translate(SIZE.x * 2, 0);
    g.scale(-1, 1);
    g.drawImage(c, 0, 0);
    return m;
  });
  const frames = { down: set('down'), up: set('up'), left, right };
  return { frames, ghost: blend(frames.up[0], R.seal[3], () => 0.55) };
}
