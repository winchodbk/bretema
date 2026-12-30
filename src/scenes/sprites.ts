/** Hoja de combate de cada personaje. El dibujo está en `people.ts`. */
import { battler, SIZE, type PoseId } from './people';
import { blend, R, tint } from './pixels';

export type { PoseId };
/** Centro de la cabeza en cada sprite, para los retratos. */
export const HEADS: Record<string, [number, number]> = { breixo: [31, 19], cernu: [31, 20], sabela: [31, 19], xabarin: [30, 17], eira: [32, 19], pincheroto: [30, 25], artai: [31, 19] };
export const FOOT = { x: SIZE.x, y: SIZE.y };
const POSES: PoseId[] = ['idle0', 'idle1', 'windup', 'strike', 'cast', 'guard', 'hurt'];

export interface HeroSheet {
  pose: Record<PoseId, HTMLCanvasElement>;
  white: HTMLCanvasElement;
  /** Versión en penumbra para la reserva. */
  shade: HTMLCanvasElement;
  fallen: HTMLCanvasElement;
}

export function heroSheet(id: string): HeroSheet {
  const pose = Object.fromEntries(POSES.map((k) => [k, battler(id, k)])) as Record<PoseId, HTMLCanvasElement>;
  const dark = (c: HTMLCanvasElement, k: number) => blend(c, R.slate[0], () => k, 0, true);
  // Un giro de 90° exactos no deforma los píxeles.
  const fallen = document.createElement('canvas');
  fallen.width = SIZE.h;
  fallen.height = SIZE.w;
  const g = fallen.getContext('2d')!;
  g.translate(SIZE.h, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(dark(pose.hurt, 0.3), 0, 0);
  return { pose, white: tint(pose.hurt, R.iron[3]), shade: dark(pose.idle0, 0.5), fallen };
}
