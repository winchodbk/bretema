/**
 * Dibujo de personajes por piezas, como se pinta un sprite a mano: cada pieza
 * (mechón, manga, faldón) lleva su propio contorno del tono más oscuro de su color.
 */
import { canvas, dense, INK, type Ramp } from './pixels';
import { pick } from './sculpt';

export type Pt = readonly [number, number];

export class Piece {
  readonly px = new Map<number, string>();
  /** `k`: píxeles del dibujo por cada uno del escenario. Las medidas que se dan son siempre del escenario. */
  constructor(readonly w: number, readonly h: number, readonly k = 1) {}

  dot(c: string, x: number, y: number): this {
    const k = this.k, X = Math.round(x * k), Y = Math.round(y * k);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.raw(c, X + i, Y + j);
    return this;
  }
  private raw(c: string, x: number, y: number): this {
    const X = Math.round(x), Y = Math.round(y);
    if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.px.set(Y * this.w + X, c);
    return this;
  }
  rect(c: string, x: number, y: number, w: number, h: number): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(c, x + i, y + j);
    return this;
  }
  line(c: string, ax: number, ay: number, bx: number, by: number): this {
    const n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) this.dot(c, ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n);
    return this;
  }

  /** Recorre un polígono por filas, con `u` = posición de 0 a 1 en el ancho de la fila. */
  private scan(at: readonly Pt[], fn: (x: number, y: number, u: number, v: number) => void): void {
    const pts = at.map(([x, y]): Pt => [x * this.k, y * this.k]);
    const top = Math.floor(Math.min(...pts.map((p) => p[1]))), bottom = Math.ceil(Math.max(...pts.map((p) => p[1])));
    for (let y = top; y <= bottom; y++) {
      const cy = y + 0.5, xs: number[] = [];
      pts.forEach(([ax, ay], i) => {
        const [bx, by] = pts[(i + 1) % pts.length];
        if (ay <= cy !== by <= cy) xs.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const l = Math.round(xs[i]), r = Math.max(l + 1, Math.round(xs[i + 1]));
        for (let x = l; x < r; x++) fn(x, y, (x + 0.5 - l) / (r - l), (y - top) / Math.max(1, bottom - top));
      }
    }
  }

  poly(c: string, pts: readonly Pt[]): this {
    this.scan(pts, (x, y) => this.raw(c, x, y));
    return this;
  }

  /** Tela con sombra de borde duro: luz a la izquierda, sombra a la derecha y pliegues. */
  cloth(pts: readonly Pt[], ramp: Ramp, folds = 0, shade = 0.62): this {
    this.scan(pts, (x, y, u, v) => {
      let k = u < 0.2 ? 3 : u < shade ? 2 : 1;
      if (folds) {
        const f = Math.sin(u * Math.PI * 2 * folds + v * 1.2);
        if (f < -0.55 && v > 0.2) k = Math.max(1, k - 1);
        if (f > 0.86 && v > 0.12 && u < 0.8) k = Math.min(3, k + 1);
      }
      this.raw(ramp[k], x, y);
    });
    return this;
  }

  /** Miembro o cuerda: curva que se afina, con un lado en luz y otro en sombra. */
  strand(path: readonly Pt[], a0: number, a1: number, ramp: Ramp, bright = 0): this {
    const K = this.k, pts = path.map(([x, y]): Pt => [x * K, y * K]), w0 = a0 * K, w1 = a1 * K;
    const n = 28 * K, at = (t: number): Pt => {
      if (pts.length === 2) return [pts[0][0] + (pts[1][0] - pts[0][0]) * t, pts[0][1] + (pts[1][1] - pts[0][1]) * t];
      const [a, b, c] = pts, s = 1 - t;
      return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]];
    };
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = at(t), r = (w0 + (w1 - w0) * t) / 2;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy > r * r + 0.3) continue;
        const l = (-dx * 0.8 - dy * 0.6) / Math.max(1, r) + bright;
        this.raw(K > 1 ? pick(ramp, l * 0.8 + 0.3) : ramp[l > 0.45 ? 3 : l > -0.35 ? 2 : 1], x + dx, y + dy);
      }
    }
    return this;
  }

  /** Mechón: base gruesa, punta afilada y un brillo corto cerca del nacimiento. */
  lock(p0: Pt, p1: Pt, p2: Pt, width: number, ramp: Ramp, shine = true): this {
    const K = this.k, [a, b, c] = [p0, p1, p2].map(([x, y]): Pt => [x * K, y * K]), w = width * K;
    const n = 26 * K, at = (t: number): Pt => {
      const s = 1 - t;
      return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]];
    };
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.05)), [x1, y1] = at(Math.max(0, t - 0.05));
      const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, r = (w / 2) * (1 - t) ** 0.7;
      const side = nx * -0.8 + ny * -0.6 > 0 ? 1 : -1;
      for (let o = -r; o <= r; o += 0.5) {
        const k = (o * side) / Math.max(0.5, r);
        this.raw(ramp[k < -0.35 ? 1 : shine && k > 0.05 && t > 0.18 && t < 0.52 ? 3 : 2], x + nx * o, y + ny * o);
      }
    }
    return this;
  }

  /** Estampa hecha con caracteres; el punto es transparente. */
  stamp(rows: readonly string[], x: number, y: number, colors: Record<string, string>): this {
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') this.dot(colors[c], x + i, y + j); }));
    return this;
  }
}

const DARK = new Set(['#16101c', INK]);

export class Figure {
  private px = new Map<number, string>();
  readonly w: number;
  readonly h: number;
  constructor(w: number, h: number, readonly k = 1) {
    this.w = w * k;
    this.h = h * k;
  }

  /** Añade una pieza encima, separada de lo anterior por su línea. Sin `line`, se funde. */
  add(line: string | null, draw: (p: Piece) => void): this {
    const p = new Piece(this.w, this.h, this.k);
    draw(p);
    if (line) for (const k of p.px.keys()) {
      const x = k % this.w;
      for (const n of [x > 0 ? k - 1 : -1, x < this.w - 1 ? k + 1 : -1, k - this.w, k + this.w]) {
        if (n >= 0 && n < this.w * this.h && !p.px.has(n)) this.px.set(n, line);
      }
    }
    for (const [k, c] of p.px) this.px.set(k, c);
    return this;
  }

  /** Contorno de toda la silueta. Donde una pieza ya trae su línea no se repite. */
  outline(color: string): this {
    for (const [k, c] of [...this.px]) {
      if (DARK.has(c)) continue;
      const x = k % this.w;
      for (const n of [x > 0 ? k - 1 : -1, x < this.w - 1 ? k + 1 : -1, k - this.w, k + this.w]) if (n >= 0 && n < this.w * this.h && !this.px.has(n)) this.px.set(n, color);
    }
    return this;
  }

  render(): HTMLCanvasElement {
    const [c, g] = canvas(this.w, this.h);
    for (const [k, color] of this.px) {
      g.fillStyle = color;
      g.fillRect(k % this.w, Math.floor(k / this.w), 1, 1);
    }
    return this.k > 1 ? dense(c) : c;
  }
}
