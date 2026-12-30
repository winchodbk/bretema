/**
 * Escultor de personajes a doble densidad: dos píxeles suyos ocupan uno del escenario.
 * Cada pieza trae seis tonos, volumen con corte duro y un contorno del tono más hondo de su propio color.
 */
import type { Pt } from './figure';
import { canvas, dense, mix, type Ramp } from './pixels';

const DARKER = new Map<string, string>(), RICH = new Map<Ramp, readonly string[]>();
/** De cuatro tonos a seis: contorno, tres de sombra a medio, base y luz. */
export function rich(r: Ramp): readonly string[] {
  let q = RICH.get(r);
  if (!q) {
    q = [mix(r[0], '#0b0f14', 0.25), mix(r[0], r[1], 0.6), mix(r[1], r[2], 0.12), mix(r[1], r[2], 0.62), mix(r[2], r[3], 0.18), r[3]];
    q.forEach((c, i) => { if (!DARKER.has(c)) DARKER.set(c, q![Math.max(0, i - 1)]); });
    RICH.set(r, q);
  }
  return q;
}
const L = [-0.5, -0.66, 0.56];
/** Trama de 4×4: decide qué punto cae a un lado u otro de un escalón de luz. */
const WEAVE = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16 - 0.5);
const FINE = new Map<Ramp, string[]>();
/** Nueve tonos: los cinco de `rich` y el medio de cada dos. */
function fine(ramp: Ramp): string[] {
  let f = FINE.get(ramp);
  if (!f) {
    const q = rich(ramp);
    f = [];
    for (let i = 1; i < 6; i++) { f.push(q[i]); if (i < 5) f.push(mix(q[i], q[i + 1], 0.5)); }
    f.forEach((c, i) => { if (!DARKER.has(c)) DARKER.set(c, f![Math.max(0, i - 2)]); });
    FINE.set(ramp, f);
  }
  return f;
}
/** Tono según la luz que recibe, de -1 a 1. El paso de uno a otro se trama. */
export const pick = (ramp: Ramp, l: number, x = 0, y = 0): string => fine(ramp)[Math.max(0, Math.min(8, Math.round((l + 0.52) * 5.6 + WEAVE[(y & 3) * 4 + (x & 3)] * 0.9)))];
/** Oscurece un color cualquiera, recordando los ya hechos. */
const darker = (c: string): string => { let d = DARKER.get(c); if (!d) DARKER.set(c, (d = mix(c, '#0b0f14', 0.28))); return d; };
const SOFT = new Map<string, string>();
/** Línea entre dos piezas: solo un poco más honda que lo que tapa. */
const seam = (under: string, line: string): string => { const k = under + line; let c = SOFT.get(k); if (!c) SOFT.set(k, (c = mix(under, line, 0.42))); return c; };

export interface Skin {
  /** Más luz o más sombra. */
  bias?: number;
  /** Radio del canto redondeado. */
  round?: number;
  /** Pliegues, mechones o placas: lo que suma o resta luz en cada punto. */
  relief?: (x: number, y: number) => number;
  /** Orla en el borde de abajo. */
  hem?: { ramp: Ramp; n: number };
  /** Esquinas vivas en vez de curvas. */
  sharp?: boolean;
}

/** Curva cerrada que pasa por los puntos. */
function smooth(pts: readonly Pt[]): Pt[] {
  const out: Pt[] = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let k = 0; k < 5; k++) {
      const t = k / 5, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  return out;
}

/** Vecinos hasta a `r` píxeles, del más próximo al más lejano. */
const AROUND = new Map<number, [number, number, number][]>();
function around(r: number): [number, number, number][] {
  let v = AROUND.get(r);
  if (!v) {
    v = [];
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) v.push([i, j, i * i + j * j]);
    AROUND.set(r, v.sort((a, b) => a[2] - b[2]));
  }
  return v;
}

const PACKED = new Map<string, number>();
/** Color '#rrggbb' como lo guarda un ImageData. */
function packed(c: string): number {
  let v = PACKED.get(c);
  if (v === undefined) { const n = parseInt(c.slice(1), 16); PACKED.set(c, (v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0)); }
  return v;
}

export class Sculpt {
  private px = new Map<number, string>();
  private now = new Map<number, string>();
  /** Puntos que no se suavizan: los ojos. */
  private crisp = new Map<number, string>();
  constructor(readonly w: number, readonly h: number) {}

  private put(c: string, x: number, y: number): void { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.now.set(y * this.w + x, c); }
  dot(c: string, x: number, y: number, w = 1, h = 1): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(c, Math.round(x) + i, Math.round(y) + j);
    return this;
  }
  line(c: string, a: Pt, b: Pt, w = 1): this {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) this.dot(c, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, w, w);
    return this;
  }
  stamp(rows: readonly string[], x: number, y: number, colors: Record<string, string>): this {
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { this.dot(colors[c], x + i, y + j); this.crisp.set(Math.round(y + j) * this.w + Math.round(x + i), colors[c]); } }));
    return this;
  }

  /** Cierra la pieza en curso: la contornea y, si toca, echa sombra sobre lo que tiene debajo. */
  end(line: Ramp | string | null, cast = 0): this {
    const w = this.w, c = line === null ? null : typeof line === 'string' ? line : rich(line)[0];
    if (cast) for (const k of this.now.keys()) for (let d = 1; d <= cast + 1; d++) {
      const n = k + w * d, under = this.px.get(n);
      if (under && !this.now.has(n) && !this.shadowed.has(n)) { this.px.set(n, darker(under)); this.shadowed.add(n); }
    }
    this.shadowed.clear();
    if (c) for (const k of this.now.keys()) {
      const x = k % w;
      for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (n >= 0 && n < w * this.h && !this.now.has(n)) { const under = this.px.get(n); this.px.set(n, under ? seam(under, c) : c); }
    }
    for (const [k, v] of this.now) this.px.set(k, v);
    this.now.clear();
    return this;
  }
  private shadowed = new Set<number>();

  /** Volumen de contorno libre: se abomba cerca del borde. */
  blob(points: readonly Pt[], ramp: Ramp, o: Skin = {}): this {
    const pts = o.sharp ? points : smooth(points), R = o.round ?? 5, ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
    const x0 = Math.floor(Math.min(...xs)) - 1, y0 = Math.floor(Math.min(...ys)) - 1, W = Math.ceil(Math.max(...xs)) - x0 + 2, T = Math.ceil(Math.max(...ys)) - y0 + 2, on = new Uint8Array(W * T);
    for (let y = 0; y < T; y++) {
      const cy = y + y0 + 0.5, cut: number[] = [];
      pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if (ay <= cy !== by <= cy) cut.push(ax + ((cy - ay) / (by - ay)) * (bx - ax)); });
      cut.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cut.length; i += 2) for (let x = Math.round(cut[i]); x < Math.max(Math.round(cut[i]) + 1, Math.round(cut[i + 1])); x++) if (x - x0 >= 0 && x - x0 < W) on[y * W + x - x0] = 1;
    }
    const near = around(R), at = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < T && on[y * W + x] === 1;
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) {
      if (!at(x, y)) continue;
      // Borde más próximo: hacia ahí se inclina la superficie.
      let best = R * R + 1, nx = 0, ny = 0;
      for (const [i, j, d] of near) if (!at(x + i, y + j)) { best = d; nx = i; ny = j; break; }
      const d = Math.sqrt(best), tilt = d > R ? 0 : 1 - (d - 1) / R, m = Math.hypot(nx, ny) || 1, X = x + x0, Y = y + y0;
      const l = (nx / m) * tilt * L[0] + (ny / m) * tilt * L[1] + Math.sqrt(Math.max(0, 1 - tilt * tilt)) * L[2] + (o.bias ?? 0) + (o.relief?.(X, Y) ?? 0);
      this.put(pick(o.hem && !at(x, y + o.hem.n) ? o.hem.ramp : ramp, l, X, Y), X, Y);
    }
    return this;
  }

  /** Miembro: tubo que pasa por varios puntos con su grosor en cada uno. */
  limb(pts: readonly Pt[], radii: readonly number[], ramp: Ramp, bias = 0): this {
    const m = Math.max(...radii) + 1, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
      let best = 1, l = 0;
      for (let i = 0; i < pts.length - 1 || i === 0; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1] ?? pts[i], len = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
        const t = Math.max(0, Math.min(1, ((x + 0.5 - ax) * (bx - ax) + (y + 0.5 - ay) * (by - ay)) / len)), r = radii[i] + ((radii[i + 1] ?? radii[i]) - radii[i]) * t;
        const nx = (x + 0.5 - ax - (bx - ax) * t) / r, ny = (y + 0.5 - ay - (by - ay) * t) / r, d = nx * nx + ny * ny;
        if (d < best) { best = d; l = nx * L[0] + ny * L[1] + Math.sqrt(1 - d) * L[2]; }
      }
      if (best < 1) this.put(pick(ramp, l + bias + 0.1, x, y), x, y);
    }
    return this;
  }

  /** Mechón: ancho en la raíz, punta afilada, un brillo corto y el lado de sombra bien oscuro. */
  lock(a: Pt, b: Pt, c: Pt, w: number, ramp: Ramp, bias = 0): this {
    const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - a[0], b[1] - a[1])) * 2 + 8, q = rich(ramp);
    const at = (t: number): Pt => { const s = 1 - t; return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]; };
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.04)), [x1, y1] = at(Math.max(0, t - 0.04)), d = Math.hypot(x2 - x1, y2 - y1) || 1;
      const nx = -(y2 - y1) / d, ny = (x2 - x1) / d, r = (w / 2) * Math.min(1, 1.25 * (1 - t) ** 0.75), side = nx * L[0] + ny * L[1] > 0 ? 1 : -1;
      for (let o = -r; o <= r; o += 0.4) {
        const k = (o * side) / Math.max(0.6, r), v = k * 0.62 + 0.3 + bias + (t > 0.14 && t < 0.44 && k > -0.1 ? 0.35 : 0) - (t > 0.75 ? 0.12 : 0);
        this.put(q[v > 0.92 ? 5 : v > 0.42 ? 4 : v > 0.1 ? 3 : v > -0.18 ? 2 : 1], Math.round(x + nx * o), Math.round(y + ny * o));
      }
    }
    return this;
  }

  render(): HTMLCanvasElement {
    const [c, g] = canvas(this.w, this.h);
    const img = g.createImageData(this.w, this.h), d = new Uint32Array(img.data.buffer);
    for (const [k, color] of this.px) d[k] = packed(color);
    // Cada punto interior toma algo de sus vecinos: las piezas se funden. El contorno y los ojos quedan nítidos.
    const from = d.slice(), w = this.w;
    for (const k of this.px.keys()) {
      const a = from[k - 1], b = from[k + 1], u = from[k - w], v = from[k + w];
      if (!a || !b || !u || !v || this.crisp.get(k) === this.px.get(k)) continue;
      let out = 0xff000000;
      for (const s of [0, 8, 16]) out |= Math.round(((from[k] >> s) & 255) * 0.68 + (((a >> s) & 255) + ((b >> s) & 255) + ((u >> s) & 255) + ((v >> s) & 255)) * 0.08) << s;
      d[k] = out >>> 0;
    }
    g.putImageData(img, 0, 0);
    return dense(c);
  }
}
