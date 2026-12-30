import { bayer, canvas, R, tint } from './pixels';

export type WolfPose = 'idle0' | 'idle1' | 'crouch' | 'leap' | 'hurt';
export const WOLF = { w: 44, h: 28, x: 21, y: 25, head: [30, 11] };

// a…d niebla de sombra a luz · o ojo · n hocico · w colmillo
const BODY = {
  stand: [
    '...................c..c......', '...................dc.dc.....', '...................cdccdc....', '..c...............cddddddc...', '.cc............ccddddobdddnn.',
    'cdc....ccccccccdddddddddddcn.', 'cdcc.ccdddddddddddddcccwbw...', '.cdccdddcccccccddddccbb......', '..ccccccccccccccddccb........', '...bccccbbbbbccccccb.........', '...bcccb....abbcccb..........',
    '...bccb.......bcccb..........', '..bccab........bcbab.........', '..bcaab........bc.ab.........', '..cb..ab.......cb..b.........', '..cb..ab.......cb..ab........', '..cc..cb.......cc..cb........',
  ],
  low: [
    '...................c..c......', '...................ddcdd.....', '..................cddddddc...', '.c....cccccccccccddddobdddnn.', 'cdc.ccdddddddddddddddddddwcn.',
    'cdccdddcccccccdddddddcwbwb...', '.cccccccccccccccdddccbbb.....', '..bcccccbbbbbccccccb.........', '..bcccb.....abcccccb.........', '.bccaab.......bccbbab........', '.cb..aab......cb...aab.......', '.cc...cb......cc....cb.......',
  ],
  leap: [
    '......................c..c......', '......................ddcdd.....', '.....................cddddddc...', 'c..........cccccccccddddobdddnn.', 'cc....cccccdddddddddddddddwcccn.',
    '.cdcccdddddddddddddddddddcw.b...', '..cccccccccccccccccccddcccbbw...', '...bcccccbbbbbbbccccccccb.......', '..bccccb........abbbccb.ccb.....', '.bccab.............abbccb.cc....', '.cbab.................abcc......', 'cc.b....................bcc.....', 'c.cc............................',
  ],
};
const TONE: Record<string, string> = { a: R.slate[2], b: R.slate[3], c: R.slate[4], d: R.slate[5], o: R.seal[4], n: R.slate[1], w: R.iron[3] };

/** Lobo de niebla mirando a la derecha: sólido arriba, deshecho hacia las patas. */
function paint(pose: WolfPose): HTMLCanvasElement {
  const [c, g] = canvas(WOLF.w, WOLF.h);
  const rows = pose === 'leap' ? BODY.leap : pose === 'crouch' || pose === 'hurt' ? BODY.low : BODY.stand;
  const x0 = 7 + (pose === 'leap' ? 1 : pose === 'hurt' ? -2 : 0), y0 = WOLF.y - rows.length + 1 - (pose === 'leap' ? 4 : 0);
  const put = (dx: number, dy: number, color?: string) => rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    // Al respirar baja el lomo, no las patas.
    const sink = pose === 'idle1' && y < 9 ? 1 : 0;
    g.fillStyle = color ?? TONE[ch];
    g.fillRect(x0 + x + dx, y0 + y + dy + sink, 1, 1);
  }));
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(dx, dy, R.slate[0]);
  put(0, 0);
  for (let y = 0; y < WOLF.h; y++) for (let x = 0; x < WOLF.w; x++) {
    const k = Math.max((y - 19) / 12, (9 - x) / 9);
    if (k > 0 && k * 0.9 > bayer(x, y)) g.clearRect(x, y, 1, 1);
  }
  return c;
}

export interface WolfSheet { pose: Record<WolfPose, HTMLCanvasElement>; white: HTMLCanvasElement }
export function wolfSheet(): WolfSheet {
  const pose = Object.fromEntries((['idle0', 'idle1', 'crouch', 'leap', 'hurt'] as const).map((k) => [k, paint(k)])) as WolfSheet['pose'];
  return { pose, white: tint(pose.hurt, R.iron[3]) };
}
