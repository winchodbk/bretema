/** Hoja de combate de cada personaje. El dibujo está en `people.ts`. */
import { battler, SIZE, type PoseId } from './people';
import { blend, density, like, R, tint } from './pixels';

export type { PoseId };
/** Centro de la cabeza en cada sprite, para los retratos. */
const FACE = (dx: number, up: number): [number, number] => [SIZE.x + dx, SIZE.y - up];
export const HEADS: Record<string, [number, number]> = { breixo: FACE(-1, 24), cernu: FACE(-1, 24), sabela: FACE(-1, 24), xabarin: FACE(-4, 22), eira: FACE(0, 24), pincheroto: FACE(-3, 15), artai: FACE(-1, 24) };
export const FOOT = { x: SIZE.x, y: SIZE.y };
const POSES: PoseId[] = ['idle0', 'idle1', 'windup', 'strike', 'cast', 'guard', 'hurt', 'low', 'rise', 'slam', 'thrust', 'leap', 'ram', 'aim', 'pray'];

export interface HeroSheet {
  pose: Record<PoseId, HTMLCanvasElement>;
  white: HTMLCanvasElement;
  /** Versión en penumbra para la reserva. */
  shade: HTMLCanvasElement;
  fallen: HTMLCanvasElement;
}

export function heroSheet(id: string): HeroSheet {
  // Cada postura se pinta la primera vez que hace falta.
  const pose = {} as Record<PoseId, HTMLCanvasElement>, done: Partial<Record<PoseId, HTMLCanvasElement>> = {};
  for (const k of POSES) Object.defineProperty(pose, k, { enumerable: true, get: () => (done[k] ??= battler(id, k)) });
  const dark = (c: HTMLCanvasElement, k: number) => blend(c, R.slate[0], () => k, 0, true);
  // Un giro de 90° exactos no deforma los píxeles.
  const fallen = document.createElement('canvas');
  const k = density(pose.hurt);
  fallen.width = SIZE.h * k;
  fallen.height = SIZE.w * k;
  const g = fallen.getContext('2d')!;
  g.translate(SIZE.h * k, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(dark(pose.hurt, 0.3), 0, 0);
  like(fallen, pose.hurt);
  return { pose, white: tint(pose.hurt, R.iron[3]), shade: dark(pose.idle0, 0.5), fallen };
}
