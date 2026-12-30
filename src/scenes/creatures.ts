/** Las criaturas que llama Pincheroto: cuerpos de néboa del Alén con astas, algas y cortezas de verdad. Miran a la izquierda. */
import type { CreatureId } from '../data/types';
import { Figure, type Pt } from './figure';
import { H, R, type Ramp } from './pixels';

export const CREATURE = { w: 84, h: 66, x: 42, y: 60 };

const S: Ramp = [R.seal[0], R.seal[1], R.seal[2], R.seal[3]];
const EYE = '#fff3b0';

const DRAW: Record<CreatureId, (f: Figure) => void> = {
  cervo(f) {
    // Salto: patas traseras atrás, delanteras recogidas.
    f.add(S[0], (p) => p.strand([[56, 36], [66, 42], [72, 54]], 7, 2, S, -0.4).strand([[34, 38], [24, 44], [25, 52]], 5, 2, S, -0.4));
    f.add(S[0], (p) => p.strand([[30, 34], [44, 29], [60, 34]], 15, 14, S));
    f.add(S[0], (p) => p.strand([[59, 35], [64, 46], [76, 52]], 9, 2, S).strand([[31, 37], [20, 40], [18, 49]], 6, 2, S));
    f.add(S[0], (p) => p.strand([[31, 33], [25, 26], [23, 18]], 12, 7, S));
    f.add(S[0], (p) => p.lock([64, 29], [70, 27], [71, 33], 5, S));
    // Astas de carballo, con hojas.
    const horn = (o: number, k: number) => f.add(H.root[0], (p) => {
      p.strand([[24 + o, 14], [30 + o, 4], [23 + o * 1.4, 1]], 2.6, 1, H.root, k);
      for (const [a, b] of [[[27, 9], [34, 5]], [[27, 6], [29, 0]], [[25, 12], [18, 7]]] as [Pt, Pt][]) p.strand([[a[0] + o, a[1]], [b[0] + o, b[1]]], 1.6, 0.8, H.root, k);
      p.rect(H.mossy[2], 34 + o, 4, 2, 2).rect(H.mossy[3], 22 + o * 1.4, 0, 2, 2).rect(H.mossy[2], 29 + o, 0, 2, 1);
    });
    horn(5, -0.3);
    f.add(S[0], (p) => p.strand([[24, 16], [14, 22]], 8, 4.6, S).rect(S[0], 12, 21, 2, 2).lock([26, 15], [31, 14], [33, 18], 4, S));
    horn(0, 0.2);
    f.add(null, (p) => p.rect(EYE, 20, 16, 2, 2).line(R.seal[3], 30, 29, 54, 28));
    f.add(null, (p) => { for (let i = 0; i < 22; i++) p.rect(H.mossy[1], 35 + i, 24, 1, 2 + ((i * 7) % 4)).rect(H.mossy[i % 3 ? 2 : 3], 35 + i, 23 - (i % 2), 1, 2); });
  },
  londra(f) {
    // Cuerpo arqueado saliendo del agua.
    f.add(S[0], (p) => p.strand([[58, 38], [72, 46], [79, 34]], 8, 2, S));
    f.add(S[0], (p) => p.strand([[26, 30], [46, 14], [59, 42]], 13, 14, S));
    f.add(S[0], (p) => p.strand([[31, 32], [24, 39], [17, 38]], 5, 3, S).strand([[36, 33], [32, 42], [25, 43]], 5, 3, S, -0.3));
    f.add(S[0], (p) => p.strand([[27, 28], [18, 27]], 13, 10, S).strand([[16, 29], [13, 30]], 7, 5, S, 0.3).strand([[28, 21], [29, 21]], 4, 4, S));
    f.add(null, (p) => p.rect(INKY, 10, 28, 3, 2).rect(EYE, 18, 25, 2, 2).line(R.seal[3], 12, 32, 6, 34).line(R.seal[3], 13, 33, 8, 37).line(S[1], 13, 32, 19, 32));
    // Algas y espuma.
    f.add(H.mossy[0], (p) => p.lock([42, 23], [48, 18], [55, 28], 4, H.mossy).lock([48, 26], [54, 28], [54, 38], 3, H.mossy));
    f.add(R.water[0], (p) => {
      const W: Ramp = [R.water[1], R.water[3], R.water[4], R.water[5]];
      for (const [x, tx, ty] of [[50, 38, 44], [54, 47, 38], [68, 80, 42], [65, 71, 36]]) p.lock([x, 60], [(x + tx) / 2, ty], [tx, ty + 6], 7, W);
      p.poly(R.water[3], [[42, 61], [48, 56], [70, 56], [78, 61]]).line(R.water[5], 46, 57, 72, 57);
      for (const [x, y] of [[34, 47], [40, 38], [82, 40], [74, 33]]) p.rect(R.water[5], x, y, 2, 2);
    });
  },
  curuxa(f) {
    // Alas abiertas, plumas en abanico y máscara en corazón.
    const wing = (k: number) => f.add(S[0], (p) => {
      for (let i = 0; i < 6; i++) p.lock([42 + k * 6, 26], [42 + k * (22 - i), 6 + i * 6], [42 + k * (38 - i * 4), 14 + i * 7], 9, S);
      p.strand([[42 + k * 6, 25], [42 + k * 20, 9], [42 + k * 34, 12]], 7, 3, S, 0.4);
    });
    wing(1); wing(-1);
    f.add(S[0], (p) => { for (const o of [-4, 0, 4]) p.lock([42 + o * 0.6, 42], [42 + o, 50], [42 + o * 1.6, 58], 6, S); });
    f.add(S[0], (p) => p.strand([[42, 26], [42, 42]], 17, 11, S));
    f.add(null, (p) => { for (const [x, y] of [[39, 34], [44, 34], [41, 38], [46, 39], [38, 41], [43, 43]]) p.rect(S[1], x, y, 2, 1); });
    f.add(H.root[0], (p) => p.strand([[36, 50], [35, 54]], 2, 1.4, H.root).strand([[47, 50], [48, 54]], 2, 1.4, H.root));
    f.add(S[0], (p) => p.strand([[41, 17], [42, 17]], 18, 18, S));
    f.add(H.bark[0], (p) => p.poly(H.cream[2], [[33, 14], [36, 11], [40, 14], [44, 11], [48, 14], [47, 20], [41, 26], [35, 21]]).rect(INKY, 35, 15, 4, 4).rect(INKY, 42, 15, 4, 4).rect(EYE, 36, 16, 2, 2).rect(EYE, 43, 16, 2, 2).rect(H.gold[1], 40, 19, 1, 4));
  },
};
const INKY = '#0d1a1c';

export function creatureSheet(): Record<CreatureId, HTMLCanvasElement> {
  return Object.fromEntries((Object.keys(DRAW) as CreatureId[]).map((id) => {
    const f = new Figure(CREATURE.w, CREATURE.h, 2);
    DRAW[id](f);
    return [id, f.render()];
  })) as Record<CreatureId, HTMLCanvasElement>;
}
