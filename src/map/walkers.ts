/** Personajes de mapa: el mismo muñeco que en combate, en cuatro direcciones, de pie y andando. */
import type { Dir } from '../data/village';
import { outfitKey, SIZE, STEPS_OF_WALK, walker } from '../scenes/people';
import { BEASTS } from '../scenes/foes';
import { blend, canvas, density, like, mirror, R } from '../scenes/pixels';

export const WALK = SIZE;
export interface WalkSheet {
  /** Dibujo según hacia dónde mira y lo que lleva andado. */
  frame: (dir: Dir, walk: number) => HTMLCanvasElement;
  readonly ghost: HTMLCanvasElement;
  /** Adelanta un dibujo de los que faltan; false si ya están todos. */
  warm: () => boolean;
}

/** Desplaza el dibujo en horizontal, en medidas del escenario. */
function shift(src: HTMLCanvasElement, dx: number): HTMLCanvasElement {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, dx * density(src), 0);
  return like(c, src);
}

/** Los fotogramas se dibujan la primera vez que hacen falta: un grupo entero de golpe pararía el mapa. */
export function walkSheet(id: string): WalkSheet {
  const key = outfitKey(id);
  let s = SHEETS.get(key);
  if (!s) SHEETS.set(key, (s = makeSheet(id)));
  return s;
}
const SHEETS = new Map<string, WalkSheet>();

function makeSheet(id: string): WalkSheet {
  const beast = BEASTS[id], done = new Map<string, HTMLCanvasElement>();
  const draw = (dir: Dir, f: number): HTMLCanvasElement => {
    const key = `${dir}${f}`;
    let c = done.get(key);
    if (!c) {
      // El reflejo conserva el punto de los pies: el lienzo es algo más ancho que el doble.
      if (dir === 'right') c = shift(mirror(draw('left', f)), SIZE.x * 2 - SIZE.w);
      else c = beast ? beast(f % 4 > 1 ? 'idle1' : 'idle0') : walker(id, dir, f);
      done.set(key, c);
    }
    return c;
  };
  let ghost: HTMLCanvasElement | undefined;
  const pending = Array.from({ length: STEPS_OF_WALK + 1 }, (_, f) => f).flatMap((f) => (['down', 'left', 'right', 'up'] as Dir[]).map((d) => [d, f] as const));
  return { frame: (dir, walk) => draw(dir, walk ? 1 + (Math.floor(walk / 4.4) % STEPS_OF_WALK) : 0), get ghost() { return (ghost ??= blend(draw('up', 0), R.seal[3], () => 0.55)); }, warm: () => {
    for (let p = pending.shift(); p; p = pending.shift()) if (!done.has(`${p[0]}${p[1]}`)) { draw(p[0], p[1]); return true; }
    return false;
  } };
}
