/** Dibujo de golpes y magias grandes. Cada uno recibe el lienzo y `k`, de 0 a 1. Todo a medio píxel del escenario. */
import { AH, AW, GROUND } from './backdrop';
import { bayer, R } from './pixels';

type G = CanvasRenderingContext2D;
type Draw = (g: G, k: number) => void;
type Ramp = readonly string[];
const half = (v: number) => Math.round(v * 2) / 2;
const ink = (g: G, c: string, x: number, y: number, w = 1, h = w) => { g.fillStyle = c; g.fillRect(half(x), half(y), w, h); };

/** Filo en arco: sale por una punta y se apaga por la misma. Ángulos en grados, 0 a la derecha y 90 abajo. */
export function crescent(x: number, y: number, r: number, from: number, to: number, w: number, c: Ramp, squash = 1): Draw {
  const a0 = (from * Math.PI) / 180, a1 = (to * Math.PI) / 180, n = Math.ceil(Math.abs(a1 - a0) * (r + w) * 1.6);
  return (g, k) => {
    const head = Math.min(1, k * 2.6), tail = Math.max(0, (k - 0.3) / 0.7);
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      if (q > head || q < tail) continue;
      const a = a0 + (a1 - a0) * q, fat = w * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.08)) * (1 - tail * 0.6);
      for (let o = -fat; o <= fat * 0.55; o += 0.6) ink(g, o > fat * 0.12 ? c[3] : o > -fat * 0.4 ? c[2] : c[1], x + Math.cos(a) * (r + o), y + Math.sin(a) * (r + o) * squash);
    }
  };
}
/** Tajo recto, gordo en medio. */
export function streak(x0: number, y0: number, x1: number, y1: number, w: number, c: Ramp): Draw {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  return (g, k) => {
    const head = Math.min(1, k * 3.2), tail = Math.max(0, (k - 0.35) / 0.65), slim = 1 - tail * 0.5;
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      if (q > head || q < tail) continue;
      const s = w * Math.sin(Math.PI * q) * slim + 0.5, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
      ink(g, c[1], x - s, y - s, s * 2);
      ink(g, c[3], x - s / 2, y - s / 2, s);
    }
  };
}
/** Estallido de un golpe seco: estrella de puntas desiguales y un aro que se abre. */
export function star(x: number, y: number, r: number, c: Ramp, points = 9): Draw {
  return (g, k) => {
    if (k < 0.55) for (let i = 0; i < points; i++) {
      const a = (i / points) * 6.2832 + 0.3, long = r * (0.55 + ((i * 7) % 5) * 0.12) * Math.min(1, k * 5), from = k > 0.3 ? long * (k - 0.3) * 3 : 0;
      for (let d = from; d < long; d += 0.5) { const s = Math.max(0.5, (1 - d / long) * r * 0.24); ink(g, d < long * 0.45 ? c[3] : c[2], x + Math.cos(a) * d - s / 2, y + Math.sin(a) * d * 0.85 - s / 2, s); }
    }
    const rad = r * (0.4 + k * 0.9), n = Math.round(rad * 5);
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; if (bayer(i, i >> 2) > k * 1.1 - 0.1) ink(g, k < 0.4 ? c[3] : c[1], x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.8, k < 0.4 ? 1.5 : 1); }
  };
}
/** Onda que corre a ras de suelo hacia los dos lados. */
export function wave(x: number, y: number): Draw {
  return (g, k) => {
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
      const d = k * 92 - j * 9;
      if (d < 0) continue;
      const h = (13 - j * 2.4) * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.25));
      for (let u = -5; u <= 5; u += 0.5) { const t = h * (1 - Math.abs(u) / 5.5); ink(g, R.slate[1], x + s * d + u - 0.5, y - t - 0.5, 1.5, t + 1); ink(g, u * s < 0 ? R.slate[4] : R.wood[3], x + s * d + u, y - t, 0.5, t); }
    }
  };
}
/** Dos filas de dientes que se cierran. */
export function jaws(x: number, y: number): Draw {
  return (g, k) => {
    const open = k < 0.35 ? 15 * (1 - (k / 0.35) ** 2) : 0;
    if (k > 0.75 && Math.floor(k * 30) % 2) return;
    for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) {
      const long = 9 - Math.abs(i) * 1.1, bx = x + i * 5 + (s > 0 ? 2.5 : 0), by = y + s * (open + long + Math.abs(i) * -0.6);
      for (let d = 0; d < long; d += 0.5) { const w = (1 - d / long) * 4.6 + 0.5; ink(g, R.red[1], bx - w / 2 - 0.5, by - s * d, w + 1, 0.5); ink(g, R.cloth[4], bx - w / 2, by - s * d, w, 0.5); ink(g, R.iron[3], bx - w / 2, by - s * d, w * 0.4, 0.5); }
    }
  };
}
/** Cadena que llega dando un latigazo. */
export function chain(x: number, y: number): Draw {
  return (g, k) => {
    const head = Math.min(1, k * 2.8), off = Math.max(0, (k - 0.55) / 0.45);
    for (let i = 0; i < 30; i++) {
      const q = i / 29;
      if (q > head || q < off) continue;
      const px = x - 44 + q * 60, py = y - 20 + Math.sin(q * 5 + k * 5) * 13 * (1 - q * 0.4) + q * 18;
      ink(g, R.slate[0], px - 0.5, py - 0.5, i % 2 ? 3 : 4, i % 2 ? 4 : 3);
      ink(g, i % 2 ? R.iron[1] : R.iron[2], px, py, i % 2 ? 2 : 3, i % 2 ? 3 : 2);
    }
  };
}
/** Cosas que caen en diagonal sobre los blancos: puñales, granizo, estrellas o brasas. */
export function fall(kind: 'coitelo' | 'xeo' | 'estrela' | 'brasa', spots: [number, number][], each: number): Draw {
  const all = spots.flatMap(([x, y], s) => Array.from({ length: each }, (_, i) => ({ x: x + (Math.random() - 0.5) * 46, y: y + (Math.random() - 0.2) * 22, at: ((i + s * 0.4) / each) * 0.6 + Math.random() * 0.06 })));
  const lean = kind === 'coitelo' ? -0.75 : kind === 'estrela' ? 0.5 : 0.24, span = kind === 'estrela' ? 0.34 : 0.2;
  return (g, k) => {
    for (const p of all) {
      const u = (k - p.at) / span;
      if (u < 0 || u > 1.5) continue;
      const v = Math.min(1, u), x = p.x - lean * 120 * (1 - v), y = p.y - 120 * (1 - v);
      if (u > 1) {
        const c = kind === 'xeo' ? R.water : kind === 'coitelo' ? R.iron : R.fire;
        for (let a = 0; a < 6; a++) ink(g, c[3], x + Math.cos(a * 1.05) * (u - 1) * 14, y + Math.sin(a * 1.05) * (u - 1) * 8, 1);
        continue;
      }
      if (kind === 'coitelo') for (let d = 0; d < 9; d += 0.5) { ink(g, d < 2.5 ? R.bronze[1] : R.iron[1], x - 0.5 - lean * (d - 9) * -1, y - 9 + d, 2.5, 0.5); ink(g, d < 2.5 ? R.bronze[3] : R.iron[3], x - lean * (d - 9) * -1, y - 9 + d, 1, 0.5); }
      else if (kind === 'xeo') { ink(g, R.water[3], x - 1.5, y - 2, 4, 5); ink(g, R.water[5], x - 1, y - 2, 2.5, 3); ink(g, R.water[4], x - 1, y - 9, 0.5, 6); }
      else {
        const c = kind === 'estrela' ? [R.bronze[3], R.fire[4]] : [R.fire[1], R.fire[3]];
        for (let d = 0; d < (kind === 'estrela' ? 26 : 10); d += 1) if (bayer(d, all.indexOf(p)) > d / 28) ink(g, d < 6 ? c[1] : c[0], x - lean * d, y - d, d < 8 ? 1.5 : 1);
        ink(g, c[0], x - 2.5, y - 0.5, 6, 2); ink(g, c[0], x - 0.5, y - 2.5, 2, 6); ink(g, c[1], x - 1, y - 1, 3, 3);
      }
    }
  };
}
/** Muro de fuego que barre de derecha a izquierda. */
export function blaze(spots: [number, number][]): Draw {
  const x0 = Math.min(...spots.map((s) => s[0])) - 34, x1 = Math.max(...spots.map((s) => s[0])) + 34, base = Math.max(...spots.map((s) => s[1])) + 14;
  return (g, k) => {
    for (let x = x1; x > x0; x -= 1) {
      const q = (x1 - x) / (x1 - x0), u = (k * 1.7 - q) / 0.7;
      if (u < 0 || u > 1) continue;
      const h = Math.sin(Math.PI * u) * (30 + Math.sin(x * 0.5 + k * 40) * 7 + Math.sin(x * 1.3 - k * 60) * 5);
      for (let j = 0; j < h; j += 1) { const e = j / h; if (e > 0.55 && (1 - e) * 2 < bayer(x, j)) continue; ink(g, R.fire[e < 0.25 ? 4 : e < 0.5 ? 3 : e < 0.78 ? 2 : 1], x + Math.sin(j * 0.3 + k * 20) * e * 3, base - j); }
    }
  };
}
/** Haz de faro que gira por todo el campo. */
export function beam(ox: number, oy: number): Draw {
  return (g, k) => {
    const a = Math.PI - 0.05 + k * 0.95, wide = 0.13 * Math.sin(Math.PI * k) + 0.02;
    for (let d = 8; d < 260; d += 1.5) for (let s = -1; s <= 1; s += 1.4 / Math.max(2, d * wide)) {
      const x = ox + Math.cos(a + s * wide) * d, y = oy - Math.sin(a + s * wide) * d;
      if (x < 0 || y < 0 || y > GROUND || Math.abs(s) > 0.45 && (1 - Math.abs(s)) * 1.5 < bayer(Math.round(x), Math.round(y))) continue;
      ink(g, Math.abs(s) < 0.3 ? R.fire[4] : R.bronze[3], x, y, 1.5);
    }
  };
}
/** Una luz que crece sobre el blanco hasta taparlo, y se abre. */
export function orb(x: number, y: number, c: Ramp, r = 30): Draw {
  return (g, k) => {
    const rad = k < 0.5 ? r * (k / 0.5) ** 2 * 0.8 + 2 : r * (0.8 + (k - 0.5) * 1.3), hole = k > 0.55 ? rad * (k - 0.55) * 2.1 : 0, cy = y - (k < 0.5 ? (1 - k * 2) * 34 : 0);
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > rad || d < hole || d / rad > 0.6 && (1 - d / rad) * 2.4 < bayer(Math.round(x + dx), Math.round(cy + dy))) continue;
      ink(g, d < rad * 0.5 ? c[3] : d < rad * 0.8 ? c[2] : c[1], x + dx, cy + dy);
    }
  };
}
/** Rayo: `w` es el grosor del tronco. */
export function bolt(x: number, y: number, w: number): Draw {
  const make = () => { const pts: [number, number][] = [], legs: [number, number, number, number][] = []; let bx = x + (Math.random() - 0.5) * 60; for (let by = -4; by < y; by += 6) { pts.push([bx, by]); if (Math.random() < 0.3) legs.push([bx, by, bx + (Math.random() - 0.5) * 50, by + 10 + Math.random() * 18]); bx += (x - bx) * 0.24 + (Math.random() - 0.5) * 16; } pts.push([x, y]); return { pts, legs }; };
  const all = [make(), make(), make()];
  const line = (g: G, ax: number, ay: number, bx: number, by: number, s: number, c: string) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5); for (let i = 0; i <= n; i++) ink(g, c, ax + ((bx - ax) * i) / n - s / 2, ay + ((by - ay) * i) / n, s, 1.5); };
  return (g, k) => {
    if (Math.floor(k * 13) % 4 === 3) return;
    const { pts, legs } = all[Math.min(2, Math.floor(k * 3))], s = w * (1 - k * 0.6);
    for (const [c, f] of [[R.blue[2], 2.2], [R.blue[3], 1.4], [R.iron[3], 0.6]] as const) {
      for (let i = 1; i < pts.length; i++) line(g, ...pts[i - 1], ...pts[i], s * f, c);
      for (const l of legs) line(g, ...l, Math.max(0.5, s * f * 0.35), c);
    }
  };
}
/** Tojal que brota de golpe, con su flor. */
export function gorse(x: number, y: number): Draw {
  const all = Array.from({ length: 13 }, (_, i) => ({ x: x + (i - 6) * 5 + Math.random() * 3, h: 20 + Math.random() * 24 - Math.abs(i - 6) * 1.6, lean: (i - 6) * 0.09 + (Math.random() - 0.5) * 0.3, at: Math.abs(i - 6) * 0.03 }));
  return (g, k) => {
    for (const s of all) {
      const up = Math.min(1, Math.max(0, (k - s.at) * 6)) * (k > 0.75 ? (1 - k) * 4 : 1), h = s.h * up;
      for (let j = 0; j < h; j += 0.5) {
        const w = (1 - j / h) * 4.5 + 0.5, px = s.x + s.lean * j, py = y - j;
        ink(g, R.moss[0], px - w / 2 - 0.5, py, w + 1, 0.5); ink(g, R.moss[2], px - w / 2, py, w, 0.5); ink(g, R.moss[4], px - w / 2, py, w * 0.35, 0.5);
        if (j % 6 === 3) for (const d of [-1, 1]) ink(g, R.moss[3], px + d * (w / 2 + 1), py - 1, 1.5, 0.5);
      }
      if (up > 0.9) ink(g, R.bronze[3], s.x + s.lean * h * 0.8 - 1, y - h * 0.8, 2);
    }
  };
}
/** Fogonazo de todo el escenario, tramado para no deslumbrar. */
export function flash(c: string, most: number): Draw {
  return (g, k) => { const a = most * (1 - k); g.fillStyle = c; g.globalAlpha = a; g.fillRect(0, 0, AW, AH); g.globalAlpha = 1; };
}
