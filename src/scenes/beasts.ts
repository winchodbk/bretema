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

const FOX: Ramp = ['#3a160c', '#9a3f16', '#dc7a2c', '#ffc27a'], GREY: Ramp = [R.slate[1], R.slate[3], R.slate[4], R.slate[6]];
/** Raposo, y el lobo cuando ronda por el mapa. */
export function fox(pose: FoePose, z: Size, grey = false): HTMLCanvasElement {
  const s = start(z.w, z.h);
  canine(s, pose, { fur: grey ? GREY : FOX, eye: grey ? R.seal[4] : H.gold[3], k: grey ? 0.72 : 0.6, ox: z.x * 2, oy: z.y * 2 });
  return s.render();
}

/** Fuego fatuo: una llama azul con una cara que no acaba de estar. */
export function wisp(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, b = pose === 'idle1' ? 2 : 0, out = pose === 'leap', up = pose === 'crouch', Y = z.y * 2 - 26 - b - (up ? 8 : 0) + (out ? 6 : 0), at = (x: number, y: number): Pt => [X + x + (out ? -10 : 0), Y + y];
  const A: Ramp = [R.blue[0], R.blue[1], R.blue[2], R.blue[3]], B: Ramp = [R.blue[2], R.blue[3], R.seal[4], '#f2fffb'];
  for (const [x, u, v, w, d] of [[-7, -17, -20 + b, 9, -0.2], [7, 16, -24 - b, 9, -0.15], [-2, -8, -36 - b, 11, -0.05], [4, 8, -32 + b, 10, 0]]) s.lock(at(x, 2), at((x + u) / 2 + 3, v / 2), at(u, v), w, A, d).end(A);
  s.blob([[-13, 0], [-10, -11], [0, -17], [10, -11], [13, 0], [8, 10], [0, 13], [-8, 10]].map(([x, y]) => at(x, y)), A, { round: 7, bias: 0.12 }).end(A, 1);
  s.blob([[-8, 2], [-5, -7], [0, -14 - b], [5, -7], [8, 2], [4, 8], [-4, 8]].map(([x, y]) => at(x, y)), B, { round: 6, bias: 0.2 }).end(null);
  const [ex, ey] = at(-7, -3);
  s.dot(INK, ex, ey, 3, pose === 'hurt' ? 1 : 5).dot(INK, ex + 9, ey, 3, pose === 'hurt' ? 1 : 5);
  if (out || up) s.dot(INK, ex + 4, ey + 7, 4, 3); else s.dot(INK, ex + 4, ey + 7, 4, 1);
  for (const [x, y] of [[-18, -8], [19, -14], [-13, -30], [14, 9]]) s.dot(R.seal[4], ...at(x, y - b * 2), 2, 2);
  s.end(null);
  return s.render();
}

/** Murciélago de cueva, con las alas abiertas. */
export function bat(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, b = pose === 'idle1', out = pose === 'leap', up = pose === 'crouch', Y = z.y * 2 - 38 + (b ? 3 : 0) + (out ? 10 : up ? -6 : 0), at = (x: number, y: number): Pt => [X + x + (out ? -8 : 0), Y + y];
  const F: Ramp = ['#170f1c', '#3f2b46', '#6f5273', '#b08fae'], W: Ramp = ['#20101c', '#5a2a3c', '#8d4656', '#c98a86'], h = b ? 9 : up ? -14 : out ? 4 : -8;
  for (const k of [-1, 1]) {
    s.blob([[k * 5, -4], [k * 17, h - 5], [k * 34, h], [k * 31, h + 9], [k * 25, h + 7], [k * 21, h + 15], [k * 14, h + 11], [k * 7, 8]].map(([x, y]) => at(x, y)), W, { sharp: true, bias: k > 0 ? -0.12 : 0.08 }).end(W, 1);
    s.limb([at(k * 5, -4), at(k * 17, h - 5), at(k * 34, h)], [2, 1.7, 0.9], F).end(F).line(F[1], at(k * 17, h - 4), at(k * 25, h + 7)).line(F[1], at(k * 16, h - 4), at(k * 14, h + 10)).end(null);
  }
  s.blob([[-8, -2], [-6, -10], [0, -12], [6, -10], [8, -2], [6, 9], [0, 14], [-6, 9]].map(([x, y]) => at(x, y)), F, { round: 5, relief: wag(0.24) }).end(F, 1);
  for (const k of [-1, 1]) s.lock(at(k * 4, -8), at(k * 6, -15), at(k * 9, -22), 7, F, k > 0 ? -0.1 : 0.1).end(F).limb([at(k * 3, 12), at(k * 3, 17)], [1.4, 0.8], F).end(F);
  const [ex, ey] = at(-5, -5), shut = pose === 'hurt';
  s.dot(shut ? INK : R.fire[3], ex, ey, 3, shut ? 1 : 3).dot(shut ? INK : R.fire[3], ex + 7, ey, 3, shut ? 1 : 3).dot(INK, ex + 1, ey + 1).dot(INK, ex + 8, ey + 1).dot(INK, ex + 2, ey + 6, 6, out ? 4 : 1).dot(FANG, ex + 2, ey + 6, 1, 3).dot(FANG, ex + 7, ey + 6, 1, 3).end(null);
  return s.render();
}

/** Penedo: un peñasco en pie, con musgo en los hombros. */
export function boulder(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, Y = z.y * 2, K: Ramp = [R.slate[1], R.slate[3], R.slate[4], R.slate[6]], b = pose === 'idle1' ? 1 : 0, out = pose === 'leap', up = pose === 'crouch', lean = out ? -9 : up ? 6 : pose === 'hurt' ? 4 : 0, at = (x: number, y: number): Pt => [X + x + lean * (-y / 50), Y + y + (y < -14 ? b : 0)];
  const crag = (x: number, y: number) => (Math.abs(Math.sin(x * 0.21 + Math.sin(y * 0.17) * 2)) < 0.12 ? -0.5 : Math.sin(x * 1.7 + y * 2.3) > 0.8 ? 0.16 : 0), rock = (pts: [number, number][], bias = 0) => s.blob(pts.map(([x, y]) => at(x, y)), K, { sharp: true, bias, relief: crag, round: 5 }).end(K, 1);
  rock([[8, -14], [21, -16], [23, 0], [7, 0]], -0.15);
  rock([[23, -44], [37, -38], [38, -22], [31, -10], [23, -14], [22, -30]], -0.18);
  rock([[-21, -14], [-6, -15], [-5, 0], [-23, 0]]);
  rock([[-24, -34], [-17, -56], [2, -66], [20, -58], [28, -36], [22, -15], [-2, -10], [-20, -15]], 0.02);
  const fist: [number, number][] = up ? [[-24, -56], [-40, -66], [-44, -52], [-34, -42], [-22, -44]] : out ? [[-22, -40], [-44, -36], [-50, -22], [-36, -14], [-20, -24]] : [[-22, -44], [-37, -38], [-40, -20], [-32, -9], [-22, -14]];
  rock(fist, 0.06);
  for (const [x, y, u, v] of [[-14, -58, -18, -46], [-6, -63, -9, -52], [4, -66, 3, -55], [13, -62, 14, -52], [28, -44, 30, -34], [33, -40, 36, -31]]) s.lock(at(x, y), at((x + u) / 2, y + 4), at(u, v), 8, WEED, 0.08).end(WEED);
  const [ex, ey] = at(-15, -40), shut = pose === 'hurt';
  s.dot(INK, ex - 1, ey - 2, 9, 1).dot(INK, ex, ey - 1, 7, 5).dot(shut ? INK : H.gold[3], ex + 1, ey, 3, 3).dot(INK, ex + 13, ey - 1, 7, 5).dot(shut ? INK : H.gold[3], ex + 14, ey, 3, 3).dot(INK, ex + 1, ey + 11, 17, up || out ? 5 : 2).end(null);
  return s.render();
}

/** Sapo de pozo: ancho, verrugoso y muy seguro de sí mismo. */
export function toad(pose: FoePose, z: Size, k = 1, S: Ramp = ['#20260f', '#555a24', '#8d8f3d', '#cfc873']): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, Y = z.y * 2, B: Ramp = H.sap, b = pose === 'idle1' ? 1 : 0, out = pose === 'leap', up = pose === 'crouch', h = out ? -14 : up ? 5 : 0, at = (x: number, y: number): Pt => [X + (x + (out ? -8 : 0)) * k, Y + (y + h * (y < -4 ? 1 : out ? 0.6 : 0)) * k], w = (...r: number[]) => r.map((v) => v * k);
  const wart = (x: number, y: number) => (Math.sin(x * 0.9) * Math.sin(y * 1.1 + x * 0.3) > 0.62 ? 0.4 : Math.sin(x * 0.9 + 0.6) * Math.sin(y * 1.1 + x * 0.3 + 0.6) > 0.66 ? -0.3 : 0);
  s.limb([at(14, -10), at(26, -13), at(24, -3)], w(8, 6.5, 4), S, -0.2).limb([at(24, -3), at(14, -2)], w(3, 2.4), S, -0.2).end(S, 1);
  s.blob([[-20, -14], [-15, -27], [0, -31 - b], [16, -25], [23, -11], [16, -2], [-8, -1], [-19, -5]].map(([x, y]) => at(x, y)), S, { round: 9 * k, relief: wart }).end(S, 1);
  s.blob([[-21, -12], [-9, -11], [-3, -4], [-9, -1], [-18, -3]].map(([x, y]) => at(x, y + (b && !out ? 1 : 0))), B, { round: 6, bias: 0.1 }).end(S);
  s.limb([at(-6, -10), at(-10, -5), at(-14, -1)], w(5, 3.6, 2.6), S, 0.05).limb([at(-14, -1), at(-20, -1)], w(2.4, 1.8), S).end(S, 1);
  for (const [x, y] of [[-14, -27], [-3, -31]]) { s.limb([at(x, y - b)], w(5), S, 0.15).end(S, 1); const [ex, ey] = at(x - 3, y - 2 - b); s.dot(pose === 'hurt' ? S[1] : H.gold[3], ex, ey, 6, 4).dot(INK, ex + 1, ey + 1, 4, pose === 'hurt' ? 1 : 2); }
  s.end(null).line(S[0], at(-22, -15), at(-10, -12)).line(S[0], at(-10, -12), at(2, -15)).end(null);
  if (out) s.limb([at(-20, -13), at(-34, -10), at(-46, -4)], [2, 1.7, 2.6], H.crimson, 0.15).end(H.crimson);
  return s.render();
}

/** El séptimo hijo: un lobo pardo, más grande de lo que debe, con ojos de persona. */
export function werewolf(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h);
  canine(s, pose, { fur: ['#1c1210', '#4b2f24', '#8a5f42', '#d0a878'], eye: R.blue[3], k: 1.04, ox: z.x * 2, oy: z.y * 2 });
  return s.render();
}

/** Cóbrega: medio cuerpo levantado, el resto enroscado. Las viejas echan alas. */
export function snake(pose: FoePose, z: Size, old = false): HTMLCanvasElement {
  const s = start(z.w, z.h), S: Ramp = old ? ['#241b2c', '#5b4a63', '#978a94', '#dcd3c4'] : [H.mossy[0], '#33561d', H.mossy[2], H.sap[3]], B: Ramp = H.sap, X = z.x * 2, Y = z.y * 2, up = pose === 'crouch', out = pose === 'leap', bob = pose === 'idle1' ? 1 : 0, at = (x: number, y: number): Pt => [X + x, Y + y];
  const scales = (a: Pt, b: Pt, w: number) => { for (let i = 0; i < 14; i++) for (const o of [-0.45, 0, 0.45]) { const t = (i + (o ? 0.5 : 0)) / 14, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy); s.dot(rich(S)[o < 0 ? 5 : 1], a[0] + dx * t - (dy / m) * o * w, a[1] + dy * t + (dx / m) * o * w); } s.end(null); };
  if (old) {
    // Alas de murciélago, aún encogidas; al atacar se abren.
    const W: Ramp = ['#2b1524', '#6d2f45', '#b0586a', '#e6a4a0'], open = out || up ? 1.35 : 0.9 + bob * 0.08;
    for (const [k, dim] of [[1, -0.2], [0.72, 0.05]]) for (const [tx, ty, w] of [[40, -30, 9], [33, -40, 9], [22, -47, 9]]) s.lock(at(9, -24), at(9 + tx * 0.5 * k * open, -24 + (ty + 10) * open), at(9 + tx * k * open, -20 + ty * k * open + 12), w, W, dim).end(W);
    s.limb([at(9, -24), at(9 + 14 * open, -24 - 24 * open), at(9 + 22 * open, -24 - 30 * open)], [2.6, 2, 1], S).end(S, 1);
  }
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

/** Lagarto verde, a ras de suelo: así van a Teixido los que no fueron de vivos. */
export function lizard(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, Y = z.y * 2, b = pose === 'idle1' ? 1 : -1, G: Ramp = ['#12301c', '#2f7a3a', '#6dbb4a', '#d3ee86'], at = (x: number, y: number): Pt => [X + x, Y + y];
  s.limb([at(7, -4), at(15, -4 + b), at(23, -3 - b * 2)], [2.6, 1.8, 0.7], G).end(G);
  for (const [x, d] of [[-5, b], [6, -b]]) s.limb([at(x, -4), at(x + d * 3, -1)], [1.6, 1.1], G, -0.2).end(G);
  s.blob([[-9, -4], [-5, -8], [3, -8], [9, -5], [8, -2], [-7, -2]].map(([x, y]) => at(x, y)), G, { round: 3, relief: wag(0.3) }).end(G, 1);
  s.limb([at(-9, -6), at(-15, -6)], [3, 2], G, 0.1).end(G);
  s.dot(INK, ...at(-14, -8), 2, 2).dot(H.gold[3], ...at(-14, -8)).end(null);
  return s.render();
}

/** Cuervo del cabo, con las alas abiertas contra el viento. */
export function crow(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, b = pose === 'idle1', out = pose === 'leap', up = pose === 'crouch', Y = z.y * 2 - 34 + (b ? 2 : 0) + (out ? 10 : up ? -6 : 0), at = (x: number, y: number): Pt => [X + x + (out ? -10 : 0), Y + y];
  const F: Ramp = ['#0a0b14', '#20233a', '#434a6e', '#8d9ac6'], h = b ? 7 : up ? -20 : out ? -2 : -14;
  for (const [k, d] of [[1, -0.18], [-1, 0.06]] as const) {
    const w = k > 0 ? 1 : 0.86;
    for (let i = 0; i < 5; i++) s.lock(at(k * (8 + i * 4) * w, -2 + h * 0.3), at(k * (14 + i * 6) * w, h * 0.7 + 4), at(k * (17 + i * 6) * w, h + 17 - i * 3.4), 6, F, d - i * 0.02).end(F);
    s.limb([at(k * 4, -3), at(k * 17 * w, h), at(k * 36 * w, h + 3)], [4, 3.2, 1.4], F, d).end(F, 1);
  }
  for (const y of [8, 11, 14]) s.lock(at(5, 4), at(13, y - 2), at(22, y + 2), 5, F, -0.1).end(F);
  s.blob([[-11, -4], [-6, -10], [3, -9], [10, 0], [8, 8], [-2, 10], [-9, 5]].map(([x, y]) => at(x, y)), F, { round: 6, relief: wag(0.26) }).end(F, 1);
  s.limb([at(-10, -9)], [6.5], F, 0.06).end(F, 1);
  const K: Ramp = ['#2a2118', '#5d4a34', '#a38a5f', '#e6cf98'], open = out || pose === 'hurt' ? 4 : 0;
  s.limb([at(-15, -9), at(-25, -7 - open * 0.3)], [2.8, 0.8], K).end(K);
  if (open) s.limb([at(-15, -7), at(-23, -4 + open)], [2, 0.7], K).end(K);
  for (const x of [-2, 4]) s.limb([at(x, 9), at(x - 1, 16)], [1.4, 1], K).limb([at(x - 1, 16), at(x - 5, 17)], [1, 0.7], K).end(K);
  s.dot(pose === 'hurt' ? INK : R.fire[3], ...at(-13, -12), 3, pose === 'hurt' ? 1 : 3).dot(INK, ...at(-13, -11)).end(null);
  return s.render();
}

/** Centolla vieja: un caparazón con algas y púas, y dos pinzas que no hacen juego. */
export function crab(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2, Y = z.y * 2, b = pose === 'idle1' ? 1 : 0, out = pose === 'leap', up = pose === 'crouch', at = (x: number, y: number): Pt => [X + x + (out ? -9 : 0), Y + y + (y < -8 ? b : 0)];
  const C: Ramp = ['#3a0f12', '#8e2f24', '#cf6236', '#ffb98a'];
  for (const k of [1, -1]) for (let i = 0; i < 4; i++) {
    const x = 8 + i * 5, r = 26 + i * 4 - (i === 0 ? 4 : 0);
    s.limb([at(k * x, -16), at(k * (x + 11), -27 + i * 5 + (k > 0 ? b : -b)), at(k * r, -1)], [2.6, 2.1, 0.8], C, k > 0 ? -0.22 : -0.08).end(C);
  }
  s.blob([[-19, -14], [-14, -26], [0, -33], [14, -26], [19, -14], [10, -6], [-10, -6]].map(([x, y]) => at(x, y)), C, { round: 9, relief: wag(0.3) }).end(C, 1);
  for (const [x, y, u, v] of [[-14, -25, -19, -31], [-6, -31, -8, -38], [5, -32, 6, -39], [14, -25, 20, -30], [-18, -16, -24, -18], [18, -16, 24, -18]]) s.limb([at(x, y), at(u, v)], [2, 0.6], C, 0.1).end(C);
  for (const [x, y] of [[-8, -27], [2, -29], [10, -23]]) s.lock(at(x, y), at(x + 3, y + 6), at(x + 1, y + 12), 4, WEED).end(WEED);
  const claw = (x: number, y: number, k: number) => { s.limb([at(-13, -14), at(x + 9, y + 9), at(x, y)], [3, 2.8, 3], C).end(C); s.blob([[0, 5], [-7, 3], [-14, -4], [-9, -4], [-7, -1], [-6, -7], [-12, -11], [-3, -11], [4, -4]].map(([u, v]) => at(x + u * k, y + v * k)), C, { round: 4, bias: 0.08 }).end(C, 1); };
  claw(out ? -34 : -25, out ? -20 : up ? -38 : -14, 1.25);
  claw(-11, up ? -2 : -6, 0.75);
  for (const x of [-7, 1]) s.limb([at(x, -20), at(x - 1, -25)], [1.3, 1.6], C).end(C).dot(INK, ...at(x - 2, -26), 3, pose === 'hurt' ? 1 : 3).dot('#ffffff', ...at(x - 2, -26)).end(null);
  s.dot(INK, ...at(-7, -11), 8, out ? 3 : 1).end(null);
  return s.render();
}

/** El Vákner: un lobo de monte más grande de lo que cabe, con tojo en el lomo y cuernos de corzo. */
export function vakner(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), low = pose === 'crouch', out = pose === 'leap', X = z.x * 2, Y = z.y * 2, F: Ramp = ['#0f1712', '#2b3b2c', '#5a6c4c', '#a8b184'], N: Ramp = ['#2f2418', '#6e573a', '#b59a68', '#ecdcae'];
  canine(s, pose, { fur: F, eye: R.fire[3], k: 1.12, ox: X + 2, oy: Y });
  const dx = out ? -10 : low ? -4 : 0, dy = low ? 9 : out ? -1 : pose === 'idle1' ? 1 : 0, at = (x: number, y: number): Pt => [X + x + dx, Y + y + dy];
  for (const [x, d] of [[-16, 0.05], [-26, -0.12]]) {
    const q = x < -20 ? -1 : 1;
    s.limb([at(x, -52), at(x + q * 5, -61), at(x + q * 4, -71)], [2.4, 1.9, 0.8], N, d).end(N);
    s.limb([at(x + q * 5, -60), at(x + q * 12, -65)], [1.6, 0.7], N, d).limb([at(x + q * 4, -65), at(x - q * 2, -69)], [1.4, 0.6], N, d).end(N);
  }
  // Tojo florecido en el lomo.
  for (let i = 0; i < 9; i++) { const x = -6 + i * 4, y = -38 - Math.sin(i * 1.7) * 2; s.lock([X + x + 2, Y + y + 4 + dy * 0.6], [X + x + 3, Y + y - 4 + dy * 0.6], [X + x + (i % 2 ? 7 : -1), Y + y - 9 + dy * 0.6], 3.4, WEED).end(WEED); }
  for (let i = 0; i < 7; i++) s.dot(H.gold[3], X - 4 + i * 5, Y - 44 + ((i * 3) % 5) + dy * 0.6, 2, 2);
  s.end(null);
  return s.render();
}

/** O Solpor: el sol de cerca, con cara de pocos amigos. No es más grande que una persona, pero quema igual. */
export function sunset(pose: FoePose, z: Size): HTMLCanvasElement {
  const s = start(z.w, z.h), X = z.x * 2 + (pose === 'leap' ? -9 : 0), b = pose === 'idle1' ? 1 : 0, up = pose === 'crouch', Y = z.y * 2 - 38 - b * 2, k = up ? 1.16 : pose === 'leap' ? 1.08 : 1;
  const A: Ramp = ['#6b1420', '#c93a1e', '#f58a2a', '#ffd873'], B: Ramp = ['#c4481c', '#f59a2e', '#ffd257', '#fff6c8'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283 + b * 0.12, r = (i % 2 ? 31 : 38) * k, w = a + 0.22;
    s.lock([X + Math.cos(a) * 17, Y + Math.sin(a) * 17], [X + Math.cos(w) * 26, Y + Math.sin(w) * 26], [X + Math.cos(a + 0.06) * r, Y + Math.sin(a + 0.06) * r], 8, A, i % 2 ? -0.12 : 0.05).end(A);
  }
  s.blob(Array.from({ length: 14 }, (_, i): Pt => [X + Math.cos((i / 14) * 6.283) * 21 * k, Y + Math.sin((i / 14) * 6.283) * 21 * k]), B, { round: 11, bias: 0.06 }).end(A[1], 1);
  const shut = pose === 'hurt', E = '#7a1d14';
  for (const x of [-12, 1]) {
    s.line(E, [X + x - 1, Y - 9 + (x < 0 ? 0 : 3)], [X + x + 7, Y - 9 + (x < 0 ? 3 : 0)], 2);
    s.dot(shut ? E : '#fffbe6', X + x, Y - 5, 7, shut ? 2 : 5);
    if (!shut) s.dot(E, X + x + 1, Y - 4, 3, 4);
  }
  s.line(B[1], [X - 3, Y - 2], [X - 5, Y + 4], 2);
  if (up || pose === 'leap') s.dot(E, X - 9, Y + 8, 14, 7).dot('#fffbe6', X - 7, Y + 8, 10, 2); else s.line(E, [X - 9, Y + 11], [X - 2, Y + 8], 2).line(E, [X - 2, Y + 8], [X + 6, Y + 11], 2);
  for (const x of [-15, 11]) s.dot('#f58a2a', X + x, Y + 3, 4, 2);
  s.end(null);
  return s.render();
}
