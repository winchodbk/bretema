import { seeded } from '../combat/rng';
import { bayer, blend, canvas, INK, Paint, R, rgb, tint } from './pixels';

export const AW = 320;
export const AH = 180;
/** Altura visible: el resto lo tapa el panel de órdenes. */
export const GROUND = 130;
export const TORCH = { x: 312, y: 70 };

type Rnd = () => number;
/** Borde izquierdo de la orilla a cada altura. */
export const shore = (y: number): number => 214 - (y - 88) * 1.15 + Math.round(Math.sin(y * 0.7) * 2);

/** Degradado vertical tramado. */
export function gradient(g: CanvasRenderingContext2D, y0: number, y1: number, colors: readonly string[]): void {
  for (let y = y0; y < y1; y++) {
    const v = ((y - y0) / (y1 - y0)) * (colors.length - 1);
    for (let x = 0; x < AW; x++) {
      g.fillStyle = colors[Math.min(colors.length - 1, Math.floor(v) + (v % 1 > bayer(x, y) ? 1 : 0))];
      g.fillRect(x, y, 1, 1);
    }
  }
}

/** Sillería: cada piedra con canto iluminado, sombra y picado. */
function masonry(p: Paint, rnd: Rnd, x: number, y: number, w: number, h: number, ramp: readonly string[], size: number, shadeFrom = 1): void {
  for (let row = 0, cy = y; cy < y + h; row++, cy += size) {
    const ch = Math.min(size, y + h - cy);
    for (let cx = x - Math.floor(rnd() * size); cx < x + w;) {
      const cw = Math.floor(size * (1.1 + rnd() * 1.1));
      const a = Math.max(cx, x), b = Math.min(cx + cw, x + w), dark = (a - x) / w > shadeFrom ? 1 : 0;
      const k = Math.max(1, 2 + (rnd() > 0.7 ? 1 : 0) - dark), W = b - a;
      if (W > 1) {
        p.px(ramp[0], a, cy, W, ch).px(ramp[k], a, cy, W - 1, ch - 1);
        p.px(ramp[k + 1], a, cy, W - 1, 1).px(ramp[k + 1], a, cy, 1, ch - 1).px(ramp[k - 1], a + 1, cy + ch - 2, W - 2, 1).px(ramp[k - 1], a + W - 2, cy + 1, 1, ch - 2);
        for (let i = 0; i < W / 4; i++) p.px(ramp[k + (rnd() > 0.5 ? 1 : -1)], a + 1 + rnd() * (W - 4), cy + 1 + rnd() * (ch - 4), rnd() > 0.6 ? 2 : 1, 1);
        if (rnd() > 0.5) p.px(ramp[0], a, cy, 1, 1);
      }
      cx += cw;
    }
  }
}

function tree(p: Paint, rnd: Rnd, x: number, y: number, len: number, ang: number, w: number): void {
  if (len < 2) return;
  const bx = x + Math.cos(ang) * len, by = y + Math.sin(ang) * len;
  p.line(R.slate[0], x, y, bx, by, w > 1.5 ? 2 : 1);
  if (w > 1.5) p.line(R.slate[1], x, y, bx, by);
  for (const s of [-1, 1]) if (rnd() > 0.12) tree(p, rnd, bx, by, len * (0.55 + rnd() * 0.25), ang + s * (0.35 + rnd() * 0.45), w * 0.6);
}

function hut(p: Paint, x: number, y: number, s: number, lit: boolean): void {
  p.px(R.slate[2], x - s, y - s * 0.8, s * 2, Math.ceil(s * 0.8)).px(R.slate[3], x - s, y - s * 0.8, 1, Math.ceil(s * 0.8));
  for (let i = 0; i <= s * 1.2; i++) p.px(i % 2 ? R.slate[1] : R.wood[1], x - (s + 1) * (i / (s * 1.2)), y - s * 2 + i, Math.max(1, Math.round((s + 1) * 2 * (i / (s * 1.2)))), 1);
  p.px(lit ? R.fire[2] : R.slate[0], x - 1, y - 2, 2, 2);
}

/** Fondo fijo con la luz de la antorcha ya aplicada; dos versiones para el parpadeo. */
export function makeBackdrops(): HTMLCanvasElement[] {
  const p = new Paint(AW, AH), g = p.c.getContext('2d')!, rnd = seeded(44);
  gradient(g, 0, 88, [R.slate[0], R.slate[1], R.slate[1], R.slate[2], R.slate[3], R.slate[4]]);

  // Nubes en jirones.
  for (let i = 0; i < 26; i++) {
    const x = rnd() * AW, y = 28 + rnd() * 26, w = 14 + rnd() * 40, k = y < 40 ? 2 : 3;
    for (let r = 0; r < 4; r++) p.px(R.slate[r === 0 ? k + 1 : k], x + r * 2 + rnd() * 5, y + r, Math.max(3, w * (1 - r * 0.22)), 1);
  }

  const ridge = (base: number, amp: number, f: number, color: string, edge: string) => {
    for (let x = 0; x < AW; x++) {
      const y = Math.round(base - Math.sin(x * f + base) * amp - Math.sin(x * f * 2.7) * amp * 0.35);
      p.px(color, x, y, 1, 90 - y).px(edge, x, y);
      if (rnd() > 0.7) p.px(edge, x, y + 2 + rnd() * 8, 2, 1);
    }
  };
  ridge(64, 8, 0.021, R.slate[3], R.slate[4]);
  // Un castro en la loma.
  for (let x = 158; x < 226; x++) {
    const y = Math.round(66 - Math.sin(((x - 158) / 68) * Math.PI) * 9);
    p.px(R.slate[2], x, y, 1, 30).px(x % 4 ? R.slate[3] : R.slate[1], x, y, 1, 2);
  }
  hut(p, 174, 60, 4, false);
  hut(p, 203, 59, 4, false);
  hut(p, 188, 58, 5, true);
  ridge(76, 4, 0.05, R.slate[1], R.slate[2]);
  for (const [x, len] of [[162, 9], [219, 11], [262, 12], [285, 10]]) tree(p, rnd, x, 84, len, -Math.PI / 2 + (rnd() - 0.5) * 0.3, 2.4);

  gradient(g, 84, 136, [R.water[2], R.water[1], R.water[1], R.water[0], R.water[0]]);
  p.px(R.slate[4], 0, 84, AW, 1);
  for (let i = 0; i < 90; i++) {
    const y = 86 + Math.floor(rnd() * 44);
    p.px(R.water[y < 100 ? 3 : 2], rnd() * AW, y, 3 + rnd() * 12, 1);
  }

  // Pilar lejano y tablero.
  masonry(p, rnd, 233, 28, 16, 57, R.slate, 6, 0.5);
  p.px(INK, 0, 16, AW, 13);
  for (let x = 0; x < AW;) {
    const w = 11 + Math.floor(rnd() * 5);
    p.px(R.wood[1], x, 17, w - 1, 5).px(R.wood[2], x, 17, w - 1, 1).px(R.wood[3], x + 1, 17, w * 0.5, 1).px(R.wood[0], x + 2, 19 + rnd() * 2, w - 6, 1);
    if (rnd() > 0.6) p.px(R.moss[1], x + rnd() * 6, 21, 3, 2).px(R.moss[2], x + 2, 21, 2, 1);
    p.px(R.wood[0], x + 3, 23, 6, 6).px(R.wood[1], x + 3, 23, 1, 5).px(R.wood[2], x + 4, 24, 3, 1);
    x += w;
  }
  for (const [x, l] of [[20, 9], [163, 14], [167, 8], [224, 11], [280, 7]]) for (let i = 0; i < l; i++) p.px(i % 3 ? R.moss[1] : R.moss[2], x + Math.round(Math.sin(i * 0.8)), 29 + i);

  // Orilla: losas de pizarra.
  for (let y = 88; y < 136; y++) p.px(R.slate[0], shore(y), y, AW - shore(y), 1);
  for (let y = 89, h = 3; y < 136; y += h, h = Math.min(7, h + (rnd() > 0.45 ? 1 : 0))) {
    for (let x = shore(y) + 1; x < AW;) {
      const w = Math.floor((8 + rnd() * 13) * (0.7 + h * 0.1)), k = 1 + (rnd() > 0.55 ? 1 : 0);
      p.px(R.slate[k], x, y, w - 1, h - 1).px(R.slate[k + 1], x + 1, y, w - 3, 1);
      if (rnd() > 0.5) p.px(R.slate[k + 1], x + rnd() * w * 0.6, y + 1 + rnd() * (h - 2), 3, 1);
      if (rnd() > 0.78) p.px(R.moss[1], x + rnd() * w * 0.6, y + h - 2, 4, 1).px(R.moss[2], x + rnd() * w * 0.6, y + h - 2, 2, 1);
      x += w;
    }
  }
  for (let y = 88; y < 134; y++) p.px(R.water[4], shore(y) - 1, y, 1 + (y % 3 === 0 ? 1 : 0), 1);
  // Juncos.
  for (let i = 0; i < 44; i++) {
    const y = 93 + Math.floor(rnd() * 38), x = shore(y) - 3 + rnd() * 8, h = 6 + rnd() * 9, lean = (rnd() - 0.5) * 5;
    p.line(R.moss[1 + Math.floor(rnd() * 3)], x, y, x + lean, y - h);
    if (rnd() > 0.7) p.px(R.wood[2], x + lean, y - h - 1, 1, 3);
  }

  const lit = (radius: number) => blend(p.c, R.fire[1], (x, y) => {
    const d = Math.hypot(x - TORCH.x, (y - TORCH.y - 8) * 1.25) / radius;
    return d < 1 && y > 28 ? (y < 84 ? 0.22 : 0.42) * (1 - d) ** 1.2 : 0;
  }, 22);
  return [lit(92), lit(100)];
}

export const BOSS_W = 190;
export const BOSS_H = 118;
/** Centro del sello, en coordenadas del sprite. */
export const SEAL = { x: 80, y: 66 };
export type BossPose = 'idle' | 'raise' | 'slam';
export interface BossSheet { pose: Record<BossPose, HTMLCanvasElement>; white: HTMLCanvasElement }

const PILLAR = { x: 51, y: 0, w: 58, h: 118 };

function pillar(p: Paint): void {
  masonry(p, seeded(7), PILLAR.x, PILLAR.y, PILLAR.w, PILLAR.h, R.slate, 11, 0.62);
}

/** Cabeza de ahogado: calavera hinchada, boca abierta, pelo mojado. */
function drowned(p: Paint, rnd: Rnd, x: number, y: number, s: number): void {
  p.ball(x + 1, y + 1, s * 1.12, s * 1.28, [INK, R.flesh[0]]);
  p.ball(x, y, s, s * 1.12, R.flesh, 0.04).tube(x, y + s * 0.5, x, y + s * 0.95, s * 0.62, s * 0.5, R.flesh);
  for (const k of [-1, 1]) {
    p.ball(x + k * s * 0.42 - s * 0.1, y - s * 0.05, s * 0.3, s * 0.34, [INK, INK]);
    p.line(R.flesh[4], x + k * s * 0.42 - s * 0.35, y - s * 0.45, x + k * s * 0.42 + s * 0.1, y - s * 0.45);
  }
  p.ball(x - s * 0.05, y + s * 0.72, s * 0.3, s * 0.42, [INK, INK]);
  if (s > 7) p.px(R.flesh[4], x - 2, y + s * 0.4, 1, 2).px(R.flesh[4], x + 1, y + s * 0.4, 1, 1).px(R.flesh[1], x - 1, y + s * 0.15, 2, 2).px(R.seal[2], x - s * 0.5, y, 1, 1).px(R.seal[2], x + s * 0.35, y, 1, 1);
  for (let i = 0; i < s * 1.6; i++) {
    const hx = x - s * 0.9 + (i / (s * 1.6)) * s * 1.8, side = Math.abs(hx - x) / s;
    p.line(R.moss[rnd() > 0.65 ? 1 : 0], hx, y - s * (1.08 - side * 0.35), hx + (rnd() - 0.5) * 2, y - s * 0.6 + side * s * (0.9 + rnd()));
  }
}

function hand(p: Paint, x: number, y: number, ang: number, size: number, ramp: readonly string[]): void {
  p.ball(x, y, size, size, ramp, 0.03);
  for (let i = -1.5; i <= 1.5; i++) {
    const a = ang + i * 0.33, l = size * 2.1;
    p.limb([[x, y], [x + Math.cos(a) * l * 0.65, y + Math.sin(a) * l * 0.65], [x + Math.cos(a + 0.2) * l, y + Math.sin(a + 0.2) * l]], size * 0.42, size * 0.24, ramp, 0.05);
  }
}

type Pt = [number, number];
const ARM_L: Pt[] = [[55, 34], [34, 40], [19, 60], [17, 84]];
const ARM_R: Record<BossPose, Pt[]> = {
  idle: [[105, 34], [126, 40], [140, 60], [141, 84]],
  raise: [[105, 34], [130, 36], [145, 24], [139, 12]],
  slam: [[105, 34], [130, 44], [150, 62], [168, 84]],
};

/** Un brazo enorme hecho de brazos. */
function giantArm(p: Paint, rnd: Rnd, path: Pt[], fingers: number): void {
  p.limb(path, 10, 6, R.slate.slice(0, 5));
  for (let i = 0; i < 11; i++) {
    const seg = Math.min(2, Math.floor((i / 11) * 3)), [a, b] = [path[seg], path[seg + 1]], t = (i / 11) * 3 - seg;
    const off = () => (rnd() - 0.5) * 10;
    const s: Pt = [a[0] + (b[0] - a[0]) * t + off(), a[1] + (b[1] - a[1]) * t + off()];
    const n = path[Math.min(3, seg + 1)], m: Pt = [(s[0] + n[0]) / 2 + off() * 0.7, (s[1] + n[1]) / 2 + off() * 0.7], e: Pt = [n[0] + off() * 0.8, n[1] + off() * 0.8];
    p.limb([s, m, e], 2.9, 1.8, R.flesh, rnd() * 0.12 - 0.08);
    if (i % 3 === 0) hand(p, e[0], e[1], Math.atan2(e[1] - m[1], e[0] - m[0]), 2, R.flesh);
  }
  const [x, y] = path[3];
  hand(p, x - 4, y + 2, fingers + 0.35, 3.6, R.flesh);
  hand(p, x + 4, y, fingers - 0.25, 3.8, R.flesh);
}

export function makeBoss(): BossSheet {
  const make = (pose: BossPose) => {
    const p = new Paint(BOSS_W, BOSS_H), rnd = seeded(21);
    pillar(p);
    giantArm(p, rnd, ARM_L, Math.PI / 2);
    giantArm(p, rnd, ARM_R[pose], pose === 'raise' ? -Math.PI / 2 : pose === 'slam' ? 0.7 : Math.PI / 2);
    p.ball(57, 34, 11, 9, R.slate.slice(0, 5)).ball(103, 34, 11, 9, R.slate.slice(0, 5), -0.08);
    for (const [x, y, s] of [[59, 33, 6], [101, 32, 6.5], [60, 56, 5.5], [101, 57, 5.5], [65, 95, 6], [95, 97, 6.5]]) {
      p.limb([[x + (x < 80 ? -7 : 7), y + 13], [x + (x < 80 ? -4 : 4), y + s + 2], [x, y + s]], 2, 2.6, R.flesh);
      drowned(p, rnd, x, y, s);
    }
    drowned(p, rnd, 80, 21, 11.5);
    // Losa del sello, sujeta por manos.
    p.px(INK, SEAL.x - 14, SEAL.y - 13, 28, 26).px(R.slate[1], SEAL.x - 13, SEAL.y - 12, 26, 24).px(R.slate[3], SEAL.x - 13, SEAL.y - 12, 26, 1).px(R.slate[2], SEAL.x - 13, SEAL.y - 12, 1, 24);
    p.limb([[62, 86], [69, 83]], 2, 1.8, R.flesh);
    hand(p, 69, 81, -0.9, 2, R.flesh);
    p.limb([[99, 86], [92, 83]], 2, 1.8, R.flesh);
    hand(p, 92, 81, -2.2, 2, R.flesh);
    for (let i = 0; i < 46; i++) {
      const x = 52 + rnd() * 56, y = rnd() * 112;
      if (Math.abs(x - 80) < 17 && y < 82) continue;
      const l = 2 + rnd() * 6;
      p.line(R.moss[1], x, y, x, y + l).px(R.moss[2 + (rnd() > 0.7 ? 1 : 0)], x, y, 2, 1);
    }
    return p.finish(0.28);
  };
  const pose = { idle: make('idle'), raise: make('raise'), slam: make('slam') };
  return { pose, white: tint(pose.idle, R.iron[3]) };
}

/** Lo que queda del pilar al romper el sello: mismo sillar, rajado y vacío. */
export function makeCrackedPillar(): HTMLCanvasElement {
  const p = new Paint(BOSS_W, BOSS_H), rnd = seeded(12);
  pillar(p);
  p.px(INK, SEAL.x - 14, SEAL.y - 13, 28, 26).px(R.slate[0], SEAL.x - 12, SEAL.y - 11, 25, 24);
  let x = 76;
  for (let y = 0; y < BOSS_H; y++) {
    x = Math.max(68, Math.min(92, x + Math.round((rnd() - 0.5) * 3)));
    p.px(INK, x, y, y > 40 && y < 90 ? 3 : 2, 1).px(R.slate[4], x - 1, y);
    if (rnd() > 0.88) p.line(INK, x, y, x + (rnd() > 0.5 ? 8 : -8), y + (rnd() - 0.5) * 6);
  }
  return p.finish(0.28);
}

/** Puntos de la espiral del sello. */
export const SPIRAL: [number, number][] = Array.from({ length: 70 }, (_, i) => {
  const a = i * 0.26, r = 0.8 + i * 0.128;
  return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)];
});

/** Halo tramado, en tres intensidades. */
export function makeGlow(color: string, radius: number): HTMLCanvasElement[] {
  return [0.45, 0.6, 0.75].map((k) => {
    const [c, g] = canvas(radius * 2, radius * 2);
    g.fillStyle = color;
    for (let y = 0; y < radius * 2; y++) {
      for (let x = 0; x < radius * 2; x++) {
        const d = Math.hypot(x + 0.5 - radius, y + 0.5 - radius) / radius;
        if ((1 - d) * k > bayer(x, y)) g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  });
}

/** Banco de niebla tramado que se repite en horizontal. */
export function makeFog(w: number, h: number, color: string, density: number, seed: number): HTMLCanvasElement {
  const [c, g] = canvas(w, h), rnd = seeded(seed);
  const blobs = Array.from({ length: 15 }, () => [rnd() * w, h * (0.3 + rnd() * 0.4), 22 + rnd() * 46, h * (0.2 + rnd() * 0.28)]);
  const [r, gg, b] = rgb(color), img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (const [bx, by, rx, ry] of blobs) {
        const dx = Math.min(Math.abs(x - bx), w - Math.abs(x - bx)) / rx, d = dx * dx + ((y - by) / ry) ** 2;
        if (d < 1) v += (1 - d) * density;
      }
      if (Math.min(0.62, v) > bayer(x, y)) img.data.set([r, gg, b, 255], (y * w + x) * 4);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
