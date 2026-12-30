/** Materia del paisaje: ruido, follaje, hierba, nubes y suelo. La comparten los mapas y los fondos de combate. */
import { bayer, INK, R, type Paint, type Ramp } from './pixels';

type Rnd = () => number;

/** Azar fijo por casilla, en [0, 1). */
export function hash(x: number, y: number, s = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const ease = (t: number) => t * t * (3 - 2 * t);
/** Ruido suave en [0, 1]. */
export function noise(x: number, y: number, s = 0): number {
  const ix = Math.floor(x), iy = Math.floor(y), u = ease(x - ix), v = ease(y - iy);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x: number, y: number, s = 0): number => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;
/** Tono de una rampa para `v` en [0, 1], con la trama justa en los cortes. */
export function tone(ramp: Ramp, v: number, x: number, y: number, soft = 0.35): string {
  const k = v * ramp.length + (bayer(x, y) - 0.5) * soft - 0.0001;
  return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(k)))];
}

/** Celdas irregulares: distancia al borde más próximo y número de celda. */
export function cells(x: number, y: number, size: number, s = 0): { edge: number; id: number; lit: boolean } {
  const gx = Math.floor(x / size), gy = Math.floor(y / size);
  let d1 = 1e9, d2 = 1e9, id = 0, cx = 0, cy = 0, nx = 0, ny = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const px = (gx + i + 0.15 + hash(gx + i, gy + j, s) * 0.7) * size, py = (gy + j + 0.15 + hash(gx + i, gy + j, s + 5) * 0.7) * size, d = Math.hypot(x - px, y - py);
    if (d < d1) { d2 = d1; nx = cx; ny = cy; d1 = d; id = hash(gx + i, gy + j, s + 9); cx = px; cy = py; } else if (d < d2) { d2 = d; nx = px; ny = py; }
  }
  return { edge: d2 - d1, id, lit: nx - cx + ny - cy < 0 };
}

/** Masa de hojas: bola de borde roto con hojitas a la luz de arriba a la izquierda. */
export function leaves(p: Paint, cx: number, cy: number, rx: number, ry: number, ramp: Ramp, seed: number, bias = 0): void {
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, h = hash((x + (y & 1)) >> 1, y, seed), d = nx * nx + ny * ny;
    if (d > 0.8 + h * 0.34) continue;
    const l = 0.5 - nx * 0.26 - ny * 0.42 + bias + (h - 0.5) * 0.42;
    p.px(ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))], x, y);
  }
}

/** Tronco con corteza, raíces y musgo en la umbría. */
export function trunk(p: Paint, x: number, foot: number, top: number, w: number, lean: number, seed: number, ramp: Ramp = R.wood, moss: Ramp = R.moss): void {
  for (let y = Math.round(top); y <= foot; y++) {
    const t = (foot - y) / (foot - top), flare = Math.max(0, 1 - (foot - y) / (w * 1.1)) ** 2 * w * 0.8, half = w / 2 * (1 - t * 0.3) + flare, cx = x + lean * t * t;
    for (let i = Math.ceil(cx - half); i < cx + half; i++) {
      const u = (i - cx) / half, crack = hash(i, Math.floor((y + hash(i, 0, seed) * 9) / 5), seed) > 0.68;
      const k = Math.max(0, Math.min(ramp.length - 1, Math.floor((0.62 - u * 0.42) * ramp.length) - (crack ? 1 : 0)));
      p.px(u > 0.1 && hash(i >> 1, y >> 1, seed + 3) < 0.22 - t * 0.25 ? moss[1] : ramp[k], i, y);
    }
  }
}

/** Árbol entero para fondos: tronco, un par de ramas y copa en varias masas. */
export function broadleaf(p: Paint, rnd: Rnd, x: number, foot: number, h: number, spread: number, seed: number, ramp: Ramp = R.moss.slice(0, 4)): void {
  const lean = (rnd() - 0.5) * 6, w = Math.max(4, h * 0.15);
  trunk(p, x, foot, foot - h, w, lean, seed);
  for (const s of [-1, 1]) p.line(R.wood[1], x + lean * 0.4, foot - h * 0.55, x + s * spread * 0.55, foot - h * 0.95, 2);
  const at: [number, number, number][] = [[-0.62, 0.08, 0.5], [0.62, 0.1, 0.5], [0, 0.2, 0.5], [-0.35, -0.2, 0.56], [0.38, -0.18, 0.52], [0, -0.42, 0.55]];
  at.forEach(([dx, dy, r], i) => leaves(p, x + lean + dx * spread, foot - h + dy * spread * 0.8, spread * r, spread * r * 0.68, ramp, seed + i, -0.06 + (i > 2 ? 0.05 : -0.06)));
}

/** Mata de hierba: hojas en abanico. */
export function tuft(p: Paint, rnd: Rnd, x: number, y: number, h: number, ramp: Ramp): void {
  const n = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2, len = h * (1 - Math.abs(u) * 0.35) * (0.7 + rnd() * 0.4);
    p.line(ramp[Math.min(ramp.length - 1, i < n / 2 ? 2 : 1)], x + u, y, x + u * h * 0.55, y - len);
    if (rnd() > 0.4) p.px(ramp[ramp.length - 1], x + u * h * 0.55, y - len);
  }
}

/** Helecho: frondes curvas con sus foliolos. */
export function fern(p: Paint, rnd: Rnd, x: number, y: number, s: number, ramp: Ramp): void {
  for (const a of [-2.75, -2.3, -1.85, -1.25, -0.8, -0.35]) {
    const len = s * (0.8 + rnd() * 0.35);
    for (let i = 0; i <= len; i++) {
      const t = i / len, px = x + Math.cos(a) * i, py = y + Math.sin(a) * i * (1 - t * 0.35) + t * t * s * 0.3, c = ramp[a < -1.5 ? 2 : 1];
      p.px(c, px, py);
      if (i % 2 && t < 0.9) p.px(a < -1.5 ? ramp[3] : c, px, py - 1).px(ramp[1], px, py + 1);
    }
  }
}

/** Cielo cubierto: degradado roto por bancos de nubes. */
export function sky(p: Paint, y0: number, y1: number, ramp: Ramp, seed: number, stretch = 1): void {
  p.fill((x, y) => {
    const v = (y - y0) / (y1 - y0), n = fbm((x * 0.016) / stretch + seed, y * 0.075 + Math.sin(x * 0.01) * 0.6, seed), fine = noise(x * 0.07, y * 0.3, seed + 7);
    return tone(ramp, v * 0.72 + (n - 0.5) * 0.95 + (fine - 0.5) * 0.16 + 0.12, x, y, 0.5);
  }, y0, y1);
}

/** Loma con el canto iluminado y manchas de bosque. */
export function ridge(p: Paint, base: number, amp: number, floor: number, [dark, body, edge]: readonly string[], seed: number, woods = 0.5): void {
  for (let x = 0; x < p.w; x++) {
    const bump = noise(x * 0.35, 0, seed + 4) * 3 * woods, y = Math.round(base - (fbm(x * 0.012, 1, seed) - 0.45) * amp * 2 - bump);
    p.px(body, x, y, 1, floor - y).px(edge, x, y);
    for (let k = y + 2; k < floor; k++) if (fbm(x * 0.09, k * 0.22, seed + 3) > 0.62 - (k - y) * 0.003) p.px(dark, x, k);
  }
}

/** Suelo en perspectiva: lo lejano, apretado; lo cercano, con más dibujo. */
export function turf(p: Paint, y0: number, ramp: Ramp, seed: number, pick?: (x: number, y: number, depth: number) => Ramp | null): void {
  p.fill((x, y) => {
    const e = y0 + noise(x * 0.12, 0, seed) * 3;
    if (y < e) return null;
    const v = y - e, s = 1 / (0.45 + v / 42), r = pick?.(x, y, v) ?? ramp;
    const n = fbm((x - 160) * 0.05 * s, y * 0.17 * s, seed), g = noise((x - 160) * 0.3 * s, y * 0.7, seed + 6);
    return tone(r, 0.2 + n * 0.62 + (g - 0.5) * 0.34 - v / 260 - (v < 2 ? 0.2 : 0), x, y, 0.4);
  }, y0, p.h);
}

/** Primer plano a contraluz en las esquinas, para dar fondo a la escena. */
export function frame(p: Paint, rnd: Rnd, floor: number, ramp: Ramp = [INK, R.slate[0], R.moss[0], R.moss[1]]): void {
  for (const [x, s] of [[-2, 17], [9, 12], [20, 8], [322, 18], [311, 13], [299, 8]]) fern(p, rnd, x, floor + 3, s, ramp);
  for (let i = 0; i < 26; i++) { const e = rnd() ** 1.6 * 52; tuft(p, rnd, i % 2 ? e : 320 - e, floor + 2, 5 + rnd() * 7, ramp); }
}
