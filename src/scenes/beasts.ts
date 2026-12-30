/** Las bestias, modeladas como los personajes. Miran a la izquierda, con el origen entre las patas. */
import type { Pt } from './figure';
import type { FoePose } from './foes';
import { H, INK, R, type Ramp } from './pixels';
import { rich, Sculpt } from './sculpt';

const FANG = '#f6f2ea';
const wag = (n: number) => (x: number, y: number) => (Math.sin(x * 1.9 + Math.sin(y * 0.8) * 2) > 0.6 ? n : Math.sin(x * 1.1 - y * 0.9) > 0.65 ? -n : 0);

interface Hound { fur: Ramp; eye: string; k: number; ox: number; oy: number; weed?: boolean }
/** Perro o lobo. `k` lo escala sin perder grosor de línea. */
export function canine(s: Sculpt, pose: FoePose, o: Hound): void {
  const K = o.fur, k = o.k, low = pose === 'crouch', out = pose === 'leap', b = pose === 'idle1' ? 1 : 0, back = pose === 'hurt' ? 4 : 0;
  const dy = low ? 7 : out ? -4 : b, at = (x: number, y: number): Pt => [o.ox + (x + back) * k, o.oy + y * k], L = (pts: [number, number][], r: number[], bias = 0) => { s.limb(pts.map(([x, y]) => at(x, y)), r.map((v) => v * k), K, bias).end(K, 1); };
  const lock = (a: [number, number], m: [number, number], c: [number, number], w: number, bias = 0, ramp = K) => s.lock(at(...a), at(...m), at(...c), w * k, ramp, bias).end(ramp);
  const hind = (x: number, dim: number) => {
    const f = out ? x + 17 : x + 3;
    L([[f, -2], [f - 5, -1.6]], [2.6, 2], dim); L([[x, -24 + dy], [x + (out ? 8 : -1), -13 + dy * 0.6], [x + (out ? 15 : 7), -9], [f, -2]], [7, 5, 2.7, 2.4], dim);
  };
  const fore = (x: number, dim: number) => {
    const f = out ? x - 17 : low ? x - 6 : x;
    L([[f, -2], [f - 5, -1.6]], [2.6, 2], dim); L([[x, -24 + dy], [x + (out ? -9 : 1), -12 + dy * 0.5], [f, -3]], [5.6, 3.6, 2.5], dim);
  };
  for (const [ty, w, d] of [[-34, 6, -0.1], [-30, 7, 0], [-27, 5, -0.15]]) lock([20, -28 + dy], [31, ty + dy], [out ? 44 : 40, out ? ty + 4 : ty + (low ? 4 : 14)], w, d);
  hind(16, -0.3); fore(-8, -0.3);
  if (o.weed) for (let i = 0; i < 17; i++) { const u = i / 16, p = at(-15 + u * 62, -18 + dy + Math.sin(u * 1.75) * 16); s.limb([p], [i % 2 ? 1.3 : 2.1], H.steel, i % 2 ? -0.3 : 0).end(H.steel); }
  s.blob([[23, -27], [14, -33], [-4, -34], [-17, -33], [-21, -24], [-13, -14], [2, -17], [14, -19], [22, -20]].map(([x, y]) => at(x, y + dy)), K, { relief: wag(0.24), round: 7 }).end(K, 1);
  hind(20, 0.02); fore(-14, 0.02);
  const hy = low ? 5 : out ? 3 : b, hx = out ? -7 : low ? -3 : 0, hd = (x: number, y: number): [number, number] => [x + hx, y + hy];
  L([[-12, -25 + dy], hd(-23, -37)], [9, 7.4]);
  // Crin del cuello y del lomo.
  for (const [x, y, u, v] of [[-14, -20, -18, -9], [-19, -25, -24, -14], [-9, -30, -2, -24], [-13, -34, -5, -31], [-17, -38, -8, -38], [-2, -33, 6, -33], [7, -32, 15, -32]]) lock([x, y + dy], [(x + u) / 2 - 2, (y + v) / 2 + dy], [u, v + dy], 6, 0.05);
  // Fauces.
  const open = out ? 7 : low ? 4 : 0;
  L([hd(-25, -34), hd(-32, -32 + open * 0.6), hd(-39, -33 + open)], [3.4, 2.6, 1.7], -0.1);
  if (open) { s.limb([at(...hd(-27, -35 + open * 0.4)), at(...hd(-37, -36 + open * 0.6))], [1.7 * k, 1.2 * k], H.crimson, 0.1).end(H.crimson); }
  s.blob([[-17, -44], [-24, -47.5], [-31, -44], [-40, -41], [-43.5, -38.5], [-42, -35], [-33, -34], [-24, -33], [-17, -37]].map(([x, y]) => at(...hd(x, y))), K, { relief: wag(0.16), round: 5 }).end(K, 1);
  for (const x of [-40, -36, -31]) { const [fx, fy] = at(...hd(x, -35)); s.dot(FANG, fx, fy, 1, k > 0.8 ? 3 : 2); }
  if (open) for (const x of [-37, -33]) { const [fx, fy] = at(...hd(x, -35 + open * 0.8)); s.dot(FANG, fx, fy, 1, k > 0.8 ? 2 : 1); }
  s.dot(INK, ...at(...hd(-44, -40)), Math.round(4 * k), Math.round(3 * k)).end(null);
  const [ex, ey] = at(...hd(-31, -42));
  s.dot(INK, ex - 1, ey - 1, 5, 1).dot(o.eye, ex, ey, k > 0.8 ? 3 : 2, k > 0.8 ? 2 : 1).end(null);
  const flat = low || out;
  lock(hd(-23, -45), hd(flat ? -14 : -24, flat ? -51 : -56), hd(flat ? -7 : -19, flat ? -49 : -61), 7, -0.15); lock(hd(-19, -44), hd(flat ? -10 : -17, flat ? -48 : -54), hd(flat ? -2 : -11, flat ? -45 : -59), 7.5, 0.08);
  if (o.weed) {
    for (const [x, n] of [[-12, 13], [-2, 8], [7, 15], [-19, 9]]) lock([x, -34 + dy], [x - 2, -28 + dy], [x + 2, -34 + n + dy], 3.4, 0, WEED);
    for (const [x, y] of [[-16, -9], [0, -11], [17, -12], [-28, -27]]) s.dot(R.water[4], ...at(x, y + ((b + x) & 1)), 1, 3);
    s.end(null);
  }
}

const start = (w: number, h: number) => new Sculpt(w * 2, h * 2);
type Size = { w: number; h: number; x: number; y: number };
const WEED: Ramp = [R.moss[0], R.moss[1], R.moss[2], R.moss[3]];
export const URCO: Ramp = ['#07080d', '#191c2a', '#373e55', '#8793ad'];

export function hound(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h);
  canine(s, pose, { fur: URCO, eye: R.seal[4], k: 1, ox: z.x * 2, oy: z.y * 2, weed: true });
  return s.render();
}

/** Cóbrega: medio cuerpo levantado, el resto enroscado. */
export function snake(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), S: Ramp = [H.mossy[0], '#33561d', H.mossy[2], H.sap[3]], B: Ramp = H.sap, X = z.x * 2, Y = z.y * 2, up = pose === 'crouch', out = pose === 'leap', bob = pose === 'idle1' ? 1 : 0, at = (x: number, y: number): Pt => [X + x, Y + y];
  const scales = (a: Pt, b: Pt, w: number) => { for (let i = 0; i < 14; i++) for (const o of [-0.45, 0, 0.45]) { const t = (i + (o ? 0.5 : 0)) / 14, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy); s.dot(rich(S)[o < 0 ? 5 : 1], a[0] + dx * t - (dy / m) * o * w, a[1] + dy * t + (dx / m) * o * w); } s.end(null); };
  s.limb([at(16, -5), at(30, -3), at(38, -7), at(42, -13)], [5, 4, 2.4, 0.9], S).end(S, 1);
  for (const [y, w, r] of [[-5, 25, 5.6], [-12, 20, 5.4], [-18, 14, 5]]) {
    s.limb([at(-w, y), at(-w * 0.5, y + 3), at(w * 0.5, y + 3), at(w, y)], [r * 0.8, r, r, r * 0.8], S, 0.04).end(S, 1);
    scales(at(-w * 0.8, y + 1), at(w * 0.8, y + 1), r * 1.3);
  }
  const h: Pt = out ? at(-36, -22) : up ? at(6, -54) : pose === 'hurt' ? at(6, -36) : at(-12, -43 + bob * 2), m: Pt = out ? at(2, -30) : [X + 14, h[1] + 14];
  s.limb([at(8, -18), m, [(m[0] + h[0]) / 2 + 2, h[1] + 5], h], [5.4, 5.8, 5.4, 4.8], S, 0.05).end(S, 1);
  scales(m, h, 7);
  // Vientre en escalones.
  for (let i = 0; i < 9; i++) { const t = i / 8, x = m[0] + (h[0] - m[0]) * t - 4, y = m[1] + (h[1] - m[1]) * t + 3; s.dot(rich(B)[i % 2 ? 3 : 4], x, y, 4, 2); }
  s.end(null);
  const g = (x: number, y: number): Pt => [h[0] + x, h[1] + y], gape = out ? 6 : 0;
  s.limb([g(2, 3), g(-12, 5 + gape)], [3.4, 1.8], B, 0.1).end(S);
  if (gape) s.limb([g(-2, 2), g(-12, 5)], [2, 1.5], H.crimson).end(H.crimson).dot(FANG, h[0] - 12, h[1] + 2, 1, 4).dot(FANG, h[0] - 8, h[1] + 2, 1, 3).end(null);
  s.blob([g(7, -3), g(2, -7), g(-6, -5), g(-15, -1), g(-15, 3), g(-4, 4), g(6, 4)], S, { relief: (x, y) => ((x + y * 2) % 5 === 0 ? -0.22 : 0), round: 4 }).end(S, 1);
  s.dot(INK, h[0] - 7, h[1] - 3, 5, 1).dot(R.fire[3], h[0] - 6, h[1] - 2, 3, 2).dot(INK, h[0] - 5, h[1] - 2, 1, 2).dot(INK, h[0] - 14, h[1]).end(null);
  if (!gape && bob) s.line(H.crimson[2], g(-16, 3), g(-22, 4)).line(H.crimson[2], g(-22, 4), g(-24, 2)).end(null);
  return s.render();
}

/** Olláparo: gigante de un ojo, con pieles y un tronco por porra. */
export function giant(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), K: Ramp = ['#3a1f1c', '#8a5440', '#c08562', '#efc096'], F = H.boar, X = z.x * 2, Y = z.y * 2, up = pose === 'crouch', out = pose === 'leap', d = pose === 'hurt' ? 4 : out ? -7 : 0, b = pose === 'idle1' ? 1 : 0;
  const at = (x: number, y: number): Pt => [X + x, Y + y], q = rich(K);
  s.limb([at(17 + d, -46 + b), at(28 + d, -34), at(25 + d, -20)], [7, 6, 5], K, -0.2).end(K).limb([at(25 + d, -18)], [5.4], K, -0.1).end(K);
  for (const [x, f, dim] of [[9, 13, -0.2], [-8, out ? -17 : -12, 0.03]]) { s.limb([at(x + d, -24), at(f + 1, -13), at(f, -5)], [9, 7, 5.4], K, dim).end(K, 1).limb([at(f, -3.6), at(f - 6, -3)], [4, 3.2], K, dim).end(K, 1); for (const t of [-8, -5, -2]) s.dot(q[5], X + f + t, Y - 3, 2, 1); s.end(null); }
  s.blob([[-16, -48], [-4, -53], [13, -51], [20, -40], [17, -24], [2, -19], [-14, -23], [-20, -35]].map(([x, y]) => at(x + d, y + b)), K, { round: 9, relief: (x, y) => (Math.hypot(x - X - d + 5, (y - Y + 33) * 1.1) < 1.6 ? -0.8 : 0) }).end(K, 1);
  s.line(q[2], at(-13 + d, -42 + b), at(-5 + d, -39 + b)).line(q[2], at(-1 + d, -39 + b), at(9 + d, -42 + b)).line(q[2], at(-11 + d, -27 + b), at(4 + d, -25 + b));
  for (let i = 0; i < 12; i++) s.dot(F[1], X + d - 7 + ((i * 7) % 13), Y - 46 + b + ((i * 5) % 9), 1, 2);
  s.end(null);
  for (let i = 0; i < 9; i++) s.lock(at(-16 + i * 4 + d, -26), at(-17 + i * 4.3 + d, -19), at(-17 + i * 4.4 + d, -9 - (i % 3) * 2), 8, F, i % 2 ? 0.05 : -0.1).end(F);
  s.limb([at(-17 + d, -26), at(0 + d, -23), at(18 + d, -26)], [2.2, 2.4, 2.2], H.leather, 0.1).end(H.leather, 1).lock(at(0 + d, -24), at(3 + d, -27), at(5 + d, -31), 4, H.cream).end(H.bark);
  // Cabeza: greña, barba y un ojo que lo ocupa todo.
  const h = (x: number, y: number): Pt => at(x - 5 + d, y - 60 + b);
  for (const [x, y, u, v] of [[6, -8, 19, 0], [8, -3, 18, 11], [6, 3, 14, 17], [2, -10, 14, -14]]) s.lock(h(x, y), h(x + 8, y), h(u, v), 9, F).end(F);
  s.blob([[-12, -7], [-6, -13], [5, -12], [11, -3], [8, 8], [-2, 12], [-11, 7], [-14, 0]].map(([x, y]) => h(x, y)), K, { round: 6, bias: 0.05 }).end(K, 1);
  s.limb([h(-13, 3), h(-17, 5)], [3, 2.6], K, 0.1).end(K);
  if (pose === 'hurt') s.dot(INK, ...h(-12, -2), 9, 2); else s.limb([h(-7, -2)], [4.6], [q[1], '#c9c2b0', FANG, '#ffffff'], 0.4).end(K).dot(R.bronze[2], ...h(-10, -4), 4, 4).dot(INK, ...h(-9, -4), 2, 4).dot('#ffffff', ...h(-10, -4), 1, 1).dot(q[2], ...h(-12, -7), 10, 2);
  s.end(null);
  for (const [x, u] of [[-9, -12], [-4, -6], [1, 0], [6, 7]]) s.lock(h(x, 6), h(x - 1, 12), h(u, 19), 7, F).end(F, 1);
  s.dot(q[0], ...h(-11, 7), 7, 2).dot(FANG, ...h(-10, 6), 2, 3).dot(FANG, ...h(-6, 6), 1, 2).end(null);
  for (const [x, y, u, v] of [[3, -11, -8, -14], [6, -10, -1, -18], [8, -8, 8, -19]]) s.lock(h(x, y), h((x + u) / 2, y - 6), h(u, v), 8, F).end(F);
  const g: Pt = up ? at(8, -72) : out ? at(-34, -24) : at(-27 + d, -24), tip: Pt = up ? at(44, -74) : out ? at(-60, -10) : at(-34 + d, 0);
  const club = () => { const u = (t: number): Pt => [g[0] + (tip[0] - g[0]) * t, g[1] + (tip[1] - g[1]) * t]; s.limb([u(-0.2), u(0.4), u(1)], [2.6, 4.4, 7.4], H.bark, 0.05).end(H.bark); for (let i = 0; i < 9; i++) { const [x, y] = u(0.2 + i * 0.09); s.dot(rich(H.bark)[i % 2 ? 1 : 5], x + ((i * 5) % 7) - 3, y + ((i * 3) % 5) - 2, 2, 1); } s.end(null).limb([u(0.7)], [2.2], H.bark, 0.4).end(H.bark); };
  club();
  s.limb([at(-15 + d, -45 + b), up ? at(-9, -62) : out ? at(-29, -38) : at(-27 + d, -36), g], [7.4, 6.4, 5], K, 0.05).end(K, 1).limb([g], [5.4], K, 0.15).end(K);
  return s.render();
}

/** Raigame: raíz con boca, que sale del suelo. */
export function rootling(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), T: Ramp = [INK, R.seal[0], R.seal[1], R.seal[3]], X = z.x * 2, Y = z.y * 2, k = pose === 'idle1' ? 2 : 0, out = pose === 'leap', up = pose === 'crouch', at = (x: number, y: number): Pt => [X + x, Y + y];
  const h: Pt = out ? at(-34, -20) : up ? at(14, -54) : at(-5 + k, -50 + k);
  for (const [a, b, w] of [[-30, -22, 8], [28, -17, 8], [-17, -32, 8], [20, -34, 8], [-40, -4, 7], [38, -3, 7]]) s.lock(at(a * 0.25, 0), at(a, b * 0.2), at(a * 1.08 + k, b), w, T, -0.15).end(T);
  const m: Pt = at(out ? 10 : 17, -32);
  s.limb([at(0, -1), at(7, -14), m, [(m[0] + h[0]) / 2 + 3, h[1] + 3], h], [9, 8, 7, 6.4, 6], T).end(T, 1);
  for (let i = 0; i < 26; i++) { const t = i / 26, p = t < 0.5 ? [X + 4 + t * 22, Y - 4 - t * 54] : [m[0] + (h[0] - m[0]) * (t * 2 - 1), m[1] + (h[1] - m[1]) * (t * 2 - 1)]; s.dot(rich(T)[i % 3 ? 1 : 4], p[0] + ((i * 5) % 9) - 4, p[1], i % 2 ? 1 : 2, 3); }
  s.end(null);
  const g = (x: number, y: number): Pt => [h[0] + x, h[1] + y], open = out ? 9 : 5;
  s.limb([g(3, 4), g(-13, 3 + open)], [4.6, 2.6], T, -0.1).end(T, 1).limb([g(-2, 1), g(-14, 1 + open * 0.4)], [3.4, open * 0.4], [INK, INK, INK, INK]).end(null);
  s.blob([g(9, 0), g(5, -9), g(-5, -10), g(-17, -4), g(-17, 0), g(-3, 1), g(6, 6)], T, { relief: wag(0.26), round: 5 }).end(T, 1);
  for (let i = 0; i < 5; i++) s.dot(R.seal[4], h[0] - 16 + i * 3, h[1], 1, 3).dot(R.seal[4], h[0] - 14 + i * 3, h[1] + open, 1, 2);
  s.dot(INK, h[0] - 6, h[1] - 6, 6, 3).dot(R.seal[4], h[0] - 5, h[1] - 5, 3, 2).end(null);
  for (const [u, v] of [[14, -20], [5, -23], [20, -10]]) s.lock(g(4, -6), g(u * 0.6, v), g(u, v), 5, T).end(T);
  return s.render();
}
