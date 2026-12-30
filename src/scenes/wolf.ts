import { canine } from './beasts';
import { bayer, canvas, dense, mirror, R, tint, type Ramp } from './pixels';
import { Sculpt } from './sculpt';

export type WolfPose = 'idle0' | 'idle1' | 'crouch' | 'leap' | 'hurt';
export const WOLF = { w: 60, h: 40, x: 30, y: 36, head: [41, 21] };
const FUR: Ramp = [R.slate[1], R.slate[3], R.slate[4], R.slate[6]];

/** Lobo de niebla mirando a la derecha: sólido arriba, deshecho hacia las patas y el rabo. */
function paint(pose: WolfPose): HTMLCanvasElement {
  const s = new Sculpt(WOLF.w * 2, WOLF.h * 2);
  canine(s, pose, { fur: FUR, eye: R.seal[4], k: 0.72, ox: WOLF.w, oy: WOLF.y * 2 });
  const src = mirror(s.render()), [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (Math.max((y - 58) / 22, (40 - x) / 26) * 0.9 > bayer(x, y)) g.clearRect(x, y, 1, 1);
  return dense(c);
}

export interface WolfSheet { pose: Record<WolfPose, HTMLCanvasElement>; white: HTMLCanvasElement }
export function wolfSheet(): WolfSheet {
  const pose = Object.fromEntries((['idle0', 'idle1', 'crouch', 'leap', 'hurt'] as const).map((k) => [k, paint(k)])) as WolfSheet['pose'];
  return { pose, white: tint(pose.hurt, R.iron[3]) };
}
