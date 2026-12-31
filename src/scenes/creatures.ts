/** Las criaturas que llama Pincheroto: cuerpos de néboa del Alén con astas, algas y plumas de verdad. Miran a la izquierda. */
import type { CreatureId } from '../data/types';
import type { Pt } from './figure';
import { bayer, H, R, type Ramp } from './pixels';
import { pelt, rich, Sculpt, type Part } from './sculpt';

export const CREATURE = { w: 84, h: 66, x: 42, y: 60 };

const S: Ramp = [R.seal[0], R.seal[1], R.seal[2], R.seal[3]], PALE: Ramp = [R.seal[1], R.seal[2], R.seal[3], '#f4fff6'];
const EYE = '#fff3b0', INKY = '#0d1a1c';
const W: Ramp = [R.water[1], R.water[3], R.water[4], R.water[5]];

const DRAW: Record<CreatureId, (s: Sculpt) => void> = {
  cervo(s) {
    // Salto: patas traseras atrás, delanteras recogidas. Todo el cuerpo es una sola masa.
    const fur = pelt((_, y) => (y > 78 ? 1.2 : 0.1), 0.15, 7), leg = (p: Pt[], r: number[], z = 0): Part => ({ p, r, z });
    s.mass([leg([[108, 66], [130, 78], [146, 100]], [9, 4, 2]), leg([[146, 100], [150, 108]], [2.2, 2.8]), leg([[72, 72], [52, 86], [58, 104]], [7, 3.2, 2]), leg([[58, 104], [55, 109]], [2.2, 2.6])], S, { bias: -0.3, relief: fur }).end(S);
    s.coil([[118, 60], [128, 52], [134, 60]], [3, 4.4, 1], PALE, { bias: -0.1 }).end(S);
    s.mass([
      leg([[112, 66], [92, 64], [70, 66]], [12, 11, 14.6]),
      leg([[114, 68], [128, 88], [152, 98]], [11, 4.4, 2.2], 3), leg([[152, 98], [160, 104]], [2.4, 2.8], 3),
      leg([[66, 74], [44, 78], [38, 96]], [8, 3.4, 2.1], 3), leg([[38, 96], [35, 101]], [2.3, 2.7], 3),
      leg([[66, 60], [56, 46], [50, 34]], [13, 8, 6.4], 2), leg([[48, 33], [40, 37]], [6.6, 5], 4), leg([[38, 38], [27, 44]], [3.8, 2.6], 5),
    ], (x, y) => ((x > 72 && x < 108 && y > 71 && y < 80) || (x < 66 && x > 48 && y > 50 && y < 74 && x < 78 - y * 0.32) || (x < 34 && y > 43) ? PALE : S), { relief: fur, blend: 7 });
    // Crin de la gorguera.
    for (const [x, y, u, v] of [[52, 56, 44, 72], [58, 66, 52, 82], [48, 48, 40, 60]]) s.lock([x, y], [(x + u) / 2 - 2, (y + v) / 2], [u, v], 8, PALE, -0.08);
    s.end(S, 1);
    s.blob([[52, 30], [66, 24], [70, 28], [58, 36]], S, { round: 3 }).end(S).line(rich(S)[2], [56, 32], [66, 27]).end(null);
    // Astas de carballo, con hojas y alguna landra.
    for (const [o, d] of [[7, -0.25], [0, 0.08]] as const) {
      const beam: Pt[] = [[49 + o, 28], [56 + o * 1.5, 16], [50 + o * 2, 3]];
      for (const [a, b, c] of [[[54 + o * 1.3, 19], [64 + o, 16], [70 + o, 8]], [[54 + o * 1.6, 11], [62 + o, 6], [64 + o, 1]], [[52 + o, 22], [42 + o, 18], [37 + o, 11]]] as [Pt, Pt, Pt][]) s.coil([a, b, c], [2, 1.6, 0.8], H.root, { bias: d });
      s.coil(beam, [3, 2.5, 1.1], H.root, { bias: d, relief: (_, v) => (Math.sin(v * 6) > 0.7 ? -0.3 : 0) }).end(H.root);
      for (const [x, y, u, v] of [[70 + o, 9, 78 + o, 5], [64 + o, 3, 71 + o, 1], [38 + o, 12, 31 + o, 8], [50 + o * 2, 5, 43 + o * 2, 2]]) s.lock([x, y], [(x + u) / 2, y - 4], [u, v], 5.4, H.mossy, d + 0.1).end(H.mossy);
    }
    // Manta de musgo por el lomo.
    s.mass([0, 1, 2, 3, 4].map((i) => ({ p: [[70 + i * 9, 52 - Math.sin(i) * 1.5], [74 + i * 9, 55 + (i % 2) * 3]] as Pt[], r: [5.4, 4] })), H.mossy, { blend: 8, relief: (x, y) => ((x * 3 + y * 5) % 7 < 2 ? 0.24 : (x * 5 + y * 3) % 11 < 2 ? -0.24 : 0) });
    for (const [x, n] of [[72, 14], [84, 9], [95, 15], [106, 10]]) s.lock([x, 54], [x - 2, 60], [x + 1, 56 + n], 6, H.mossy, -0.05);
    s.end(H.mossy, 1).dot(INKY, 24, 41, 4, 3).dot(INKY, 40, 32, 5, 1).dot(EYE, 41, 33, 3, 3).dot('#ffffff', 41, 33).end(null);
  },
  londra(s) {
    // Un solo trazo del morro a la cola, arqueado sobre el agua.
    const path: Pt[] = [[46, 58], [62, 46], [86, 38], [110, 54], [122, 82], [142, 92], [160, 66]];
    for (const p of [[[74, 62], [62, 74], [46, 74]], [[70, 60], [54, 66], [38, 64]]] as Pt[][]) s.coil(p, [6, 4.4, 3.4], S, { bias: p[0][0] > 72 ? -0.25 : -0.05 }).end(S, 1);
    s.coil(path, [10, 12, 15, 15.4, 12, 7, 1.4], (_, v) => (v > 0.46 ? PALE : S), { relief: (t, v) => (Math.sin(t * 120 + Math.sin(v * 9) * 3) > 0.76 ? 0.12 : Math.sin(t * 90 + v * 14) > 0.86 ? -0.14 : 0) }).end(S, 1);
    s.mass([{ p: [[50, 55], [42, 55]], r: [12, 10.6] }, { p: [[34, 58], [27, 60]], r: [7.4, 5], z: 4 }, { p: [[52, 43]], r: [3.6], z: 3 }, { p: [[42, 44]], r: [3.2], z: 3 }], (x, y) => (y > 61 && x < 46 ? PALE : S), { blend: 7, relief: pelt(() => 0.2, 0.12, 5) }).end(S, 1);
    s.dot(INKY, 21, 56, 6, 4).dot(R.seal[4], 22, 56, 2, 1).dot(INKY, 34, 50, 5, 1).dot(EYE, 35, 51, 3, 3).line(rich(S)[1], [24, 64], [36, 66]);
    for (const [y, u] of [[60, 58], [62, 64], [64, 70]]) s.line(R.seal[4], [27, y], [10, u]);
    s.end(null);
    for (const [a, b, c] of [[[88, 24], [98, 30], [100, 46]], [[104, 32], [112, 44], [110, 60]], [[74, 34], [80, 42], [78, 52]]] as Pt[][]) s.lock(a, b, c, 7, H.mossy, 0.05).end(H.mossy, 1);
    // Corona de agua: láminas que se abren y se rompen en gotas.
    for (const [x, m, u, v, d] of [[108, 88, 80, 96, -0.12], [138, 158, 166, 94, -0.12], [114, 100, 95, 82, 0.04], [132, 146, 150, 80, 0.04]]) s.coil([[x, 113], [m, 104], [u, v]], [6, 4.4, 1.4], W, { bias: d, relief: (t, w) => (Math.sin(w * 7 + t * 5) > 0.6 ? 0.28 : t > 0.8 ? 0.3 : 0) }).end(rich(W)[1]);
    s.mass([{ p: [[78, 120], [100, 118], [123, 116], [146, 118], [166, 120]], r: [2, 5.4, 8, 5.4, 2] }], W, { bias: 0.06, relief: (x, y) => (Math.sin(x * 0.3 + y * 1.3) > 0.6 ? 0.32 : 0) }).end(rich(W)[1]);
    for (const [x, y, r] of [[74, 88, 2.4], [86, 74, 1.6], [168, 84, 2.4], [154, 70, 1.8], [94, 100, 1.4], [158, 102, 1.6], [70, 102, 1.4], [174, 98, 1.4]]) s.limb([[x, y]], [r], W, 0.35);
    s.end(rich(W)[1]);
  },
  curuxa(s) {
    // Alas abiertas en tres filas de plumas, y la máscara en corazón.
    for (const k of [-1, 1]) {
      const d = k > 0 ? -0.1 : 0.04, x = (v: number) => 84 + k * v;
      for (let i = 0; i < 9; i++) { const a = -0.2 + i * 0.17, r = 68 - i * 4, bx = 14 + (8 - i) * 4.6; s.lock([x(bx), 26 + i * 2.4], [x(bx + Math.cos(a) * r * 0.36), 28 + i * 2 + Math.sin(a) * r * 0.4], [x(12 + Math.cos(a) * r), 34 + Math.sin(a) * r], 11, S, d - (i % 2) * 0.08).end(rich(S)[1]); }
      for (let i = 0; i < 7; i++) { const a = -0.35 + i * 0.2, r = 40 - i * 2.4; s.lock([x(12 + (6 - i) * 3), 26 + i * 2], [x(12 + Math.cos(a) * r * 0.6), 26 + Math.sin(a) * r * 0.5], [x(12 + Math.cos(a) * r), 32 + Math.sin(a) * r], 10, PALE, d - 0.12 - (i % 2) * 0.08).end(rich(S)[2]); }
      s.coil([[x(10), 44], [x(30), 24], [x(56), 14], [x(72), 22]], [8, 7, 5, 2], S, { bias: d + 0.04, relief: (t, v) => (Math.sin(t * 34 + v * 3) > 0.62 ? -0.18 : 0) }).end(S, 1);
    }
    for (const o of [-9, 0, 9]) s.lock([84 + o * 0.7, 82], [84 + o, 98], [84 + o * 1.5, 114], 11, S, o > 0 ? -0.14 : 0);
    s.end(S);
    s.mass([{ p: [[84, 46], [84, 82]], r: [18, 11] }], (_, y) => (y > 50 ? PALE : S), { bias: -0.04, relief: (x, y) => { const q = (Math.floor(y / 5) % 2) * 3; return (x + q) % 6 < 2 && y % 5 < 2 && y > 48 ? -0.42 : 0; } }).end(S, 1);
    for (const x of [74, 94]) { s.coil([[x, 90], [x, 96], [x - 1, 102]], [2.6, 2.2, 1.6], H.gold); for (const o of [-4, 0, 4]) s.coil([[x - 1, 101], [x - 1 + o * 0.6, 104], [x - 1 + o, 108]], [1.4, 1.2, 0.6], H.gold); s.end(H.root); }
    s.mass([{ p: [[84, 32]], r: [20] }, { p: [[74, 20], [94, 20]], r: [9, 9] }], S, { blend: 6, relief: pelt(() => 1.5, 0.16, 4) }).end(S, 1);
    s.blob([[84, 20], [92, 14], [100, 19], [101, 30], [94, 42], [84, 50], [74, 42], [67, 30], [68, 19], [76, 14]], H.cream, { round: 6, bias: 0.12, relief: (x, y) => (Math.abs(x - 84) < 1.4 && y < 36 ? -0.24 : Math.sin(Math.atan2(y - 28, Math.abs(x - 84) - 8) * 9) > 0.86 ? -0.1 : 0) }).end(H.root);
    for (const x of [72, 88]) s.limb([[x + 4, 30]], [4.6], [INKY, INKY, INKY, INKY]).dot(EYE, x + 2, 28, 4, 4).dot('#ffffff', x + 2, 28, 2, 1).dot(INKY, x + 3, 30, 2, 2);
    s.end(null).lock([84, 34], [82, 39], [84, 44], 5, H.gold, 0.1).end(H.root);
  },
};

export function creatureSheet(): Record<CreatureId, HTMLCanvasElement> {
  return Object.fromEntries((Object.keys(DRAW) as CreatureId[]).map((id) => {
    const s = new Sculpt(CREATURE.w * 2, CREATURE.h * 2);
    DRAW[id](s);
    const c = s.render(), g = c.getContext('2d')!;
    // Lo que queda más bajo se deshace en néboa.
    if (id === 'cervo') for (let y = 84; y < c.height; y++) for (let x = 0; x < c.width; x++) if ((y - 84) / 34 > bayer(x, y)) g.clearRect(x, y, 1, 1);
    return [id, c];
  })) as Record<CreatureId, HTMLCanvasElement>;
}
