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

/** Parte de un cuerpo: por dónde pasa, su grosor en cada punto y cuánto se adelanta. */
export interface Part { p: readonly Pt[]; r: readonly number[]; z?: number }
const noise = (x: number, y: number): number => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Pelaje: trazos finos peinados en la dirección que diga `flow` (ángulo), de `n` de fuerza. */
export const pelt = (flow: (x: number, y: number) => number, n = 0.2, long = 6) => (x: number, y: number): number => {
  const a = flow(x, y), c = Math.cos(a), s = Math.sin(a), across = Math.floor((-x * s + y * c) / 1.5), v = noise(Math.floor((x * c + y * s) / long + noise(across, 7) * 3), across);
  return v > 0.78 ? n : v < 0.24 ? -n : 0;
};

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

  /**
   * Cuerpo de una sola pieza: suma las partes en un mismo relieve y lo ilumina entero, sin líneas entre ellas.
   * `z` adelanta una parte: donde pasa por encima de otra queda un pliegue suave, no un contorno.
   */
  mass(parts: readonly Part[], ramp: Ramp | ((x: number, y: number) => Ramp), o: { bias?: number; blend?: number; relief?: (x: number, y: number) => number; edge?: (x: number, y: number) => number } = {}): this {
    const K = o.blend ?? 4, m = Math.max(...parts.flatMap((p) => p.r)) + K, xs = parts.flatMap((p) => p.p.map((q) => q[0])), ys = parts.flatMap((p) => p.p.map((q) => q[1]));
    const x0 = Math.max(0, Math.floor(Math.min(...xs) - m)), y0 = Math.max(0, Math.floor(Math.min(...ys) - m)), W = Math.min(this.w, Math.ceil(Math.max(...xs) + m)) - x0, T = Math.min(this.h, Math.ceil(Math.max(...ys) + m)) - y0;
    if (W <= 0 || T <= 0) return this;
    const sd = new Float32Array(W * T).fill(99), hi = new Float32Array(W * T).fill(-99);
    for (const { p, r, z = 0 } of parts) {
      const own = new Float32Array(W * T).fill(99), up = new Float32Array(W * T).fill(-99), n = Math.max(1, p.length - 1);
      for (let i = 0; i < n; i++) {
        const [ax, ay] = p[i], [bx, by] = p[i + 1] ?? p[i], ra = r[i], rb = r[i + 1] ?? ra, len = (bx - ax) ** 2 + (by - ay) ** 2 || 1, g = Math.max(ra, rb) + K + 1;
        const u0 = Math.max(0, Math.floor(Math.min(ax, bx) - g) - x0), u1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + g) - x0), v0 = Math.max(0, Math.floor(Math.min(ay, by) - g) - y0), v1 = Math.min(T - 1, Math.ceil(Math.max(ay, by) + g) - y0);
        for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) {
          const X = u + x0 + 0.5, Y = v + y0 + 0.5, t = Math.max(0, Math.min(1, ((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / len)), R = ra + (rb - ra) * t, d = Math.hypot(X - ax - (bx - ax) * t, Y - ay - (by - ay) * t), k = v * W + u;
          if (d - R < own[k]) own[k] = d - R;
          const h = z + (d < R ? Math.sqrt(R * R - d * d) : R - d);
          if (h > up[k]) up[k] = h;
        }
      }
      for (let k = 0; k < sd.length; k++) {
        if (own[k] > 50) continue;
        // Unión suave: las juntas se rellenan un poco.
        const a = sd[k], b = own[k], e = Math.max(K - Math.abs(a - b), 0) / K;
        sd[k] = Math.min(a, b) - e * e * K * 0.25;
        const c = hi[k], d = up[k], f = Math.max(K - Math.abs(c - d), 0) / K;
        hi[k] = Math.max(c, d) + f * f * K * 0.25;
      }
    }
    const inside = (u: number, v: number) => u >= 0 && v >= 0 && u < W && v < T && sd[v * W + u] < (o.edge?.(u + x0, v + y0) ?? 0);
    const H = (u: number, v: number, or: number) => (inside(u, v) ? hi[v * W + u] : or - 2.2);
    for (let v = 0; v < T; v++) for (let u = 0; u < W; u++) {
      if (!inside(u, v)) continue;
      const h = hi[v * W + u], X = u + x0, Y = v + y0;
      const dx = (H(u + 1, v, h) - H(u - 1, v, h) + (H(u + 2, v, h) - H(u - 2, v, h)) * 0.5) / 4, dy = (H(u, v + 1, h) - H(u, v - 1, h) + (H(u, v + 2, h) - H(u, v - 2, h)) * 0.5) / 4, q = Math.hypot(dx, dy, 0.85);
      // En los pliegues, donde alrededor todo está más alto, entra menos luz.
      const pit = Math.max(0, Math.min(1, (H(u + 3, v, h) + H(u - 3, v, h) + H(u, v + 3, h) + H(u, v - 3, h)) / 4 - h));
      const l = (-dx * L[0] - dy * L[1] + 0.85 * L[2]) / q - pit * 0.3 + (o.bias ?? 0) + (o.relief?.(X, Y) ?? 0);
      this.put(pick(typeof ramp === 'function' ? ramp(X, Y) : ramp, l, X, Y), X, Y);
    }
    return this;
  }

  /**
   * Trazo continuo que pasa por los puntos: brazos, colas, serpientes. `skin` da el color según lo recorrido (`t`, de 0 a 1)
   * y a qué lado cae (`v`, de -1 a 1); `lift` levanta lo que pasa por encima de sí mismo.
   */
  coil(points: readonly Pt[], radii: readonly number[], skin: Ramp | ((t: number, v: number) => Ramp), o: { bias?: number; relief?: (t: number, v: number) => number; lift?: (t: number) => number; groove?: boolean } = {}): this {
    const path: { x: number; y: number; r: number; t: number; tx: number; ty: number; z: number }[] = [], n = points.length, S = 12, last = (n - 1) * S;
    for (let i = 0; i <= last; i++) {
      const k = Math.min(n - 2, Math.floor(i / S)), t = i / S - k, a = points[Math.max(0, k - 1)], b = points[k], c = points[k + 1], d = points[Math.min(n - 1, k + 2)];
      const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      path.push({ x: f(0), y: f(1), r: radii[k] + (radii[k + 1] - radii[k]) * t, t: i / last, tx: 0, ty: 0, z: o.lift?.(i / last) ?? 0 });
    }
    path.forEach((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(last, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.tx = (b.x - a.x) / d; p.ty = (b.y - a.y) / d; });
    const top = new Map<number, { h: number; t: number }>(), w = this.w;
    for (const p of path) for (let y = Math.floor(p.y - p.r); y <= p.y + p.r; y++) for (let x = Math.floor(p.x - p.r); x <= p.x + p.r; x++) {
      if (x < 0 || y < 0 || x >= w || y >= this.h) continue;
      const dx = x + 0.5 - p.x, dy = y + 0.5 - p.y, d2 = dx * dx + dy * dy;
      if (d2 > p.r * p.r) continue;
      const key = y * w + x, h = p.z + Math.sqrt(p.r * p.r - d2), was = top.get(key);
      if (was && was.h >= h) continue;
      top.set(key, { h, t: p.t });
      const v = Math.max(-1, Math.min(1, (-dx * p.ty + dy * p.tx) / p.r)), nx = (-p.ty * v), ny = p.tx * v;
      const l = nx * L[0] + ny * L[1] + Math.sqrt(1 - v * v) * L[2] + 0.1 + (o.bias ?? 0) + (o.relief?.(p.t, v) ?? 0);
      this.now.set(key, pick(typeof skin === 'function' ? skin(p.t, v) : skin, l, x, y));
    }
    // Donde una vuelta pasa sobre otra, la de abajo se oscurece.
    if (o.groove) for (const [key, { h, t }] of top) for (const [k, n] of [[key - w, 3], [key - 1, 2], [key + 1, 2], [key - 2 * w, 2], [key - 3 * w, 1]] as const) {
      const over = top.get(k);
      if (!over || over.h < h + 1.5 || Math.abs(over.t - t) < 0.05) continue;
      for (let i = 0; i < n; i++) this.now.set(key, darker(this.now.get(key)!));
      break;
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
