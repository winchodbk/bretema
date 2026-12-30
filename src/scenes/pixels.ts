/** Paleta única y herramientas para pintar píxel a píxel con ella. */

export const INK = '#0b0f14';

/** Rampas de sombra a luz. Todo lo que se ve sale de aquí. */
export const R = {
  slate: ['#141c24', '#1f2a33', '#2e3d45', '#43555b', '#5f7475', '#8a9c98', '#bccac2'],
  water: ['#0f1f27', '#1a343e', '#2b525c', '#437681', '#74a5a8', '#d3e6df'],
  moss: ['#1b271d', '#33452c', '#51633a', '#7c8a4c', '#aab368'],
  skin: ['#5a3327', '#8a5440', '#b97d59', '#dca77a'],
  red: ['#3a1519', '#642223', '#933a2c', '#bd5f3d'],
  bronze: ['#5a3a1c', '#8f6228', '#c9933e', '#f0cc6c'],
  wood: ['#2a1c17', '#46301f', '#6b4a2d', '#8f6a42'],
  cloth: ['#4f4639', '#7a6d56', '#a8997a', '#d0c19a', '#ece3c6'],
  blue: ['#1f2c44', '#334a66', '#51708c', '#86a5b5'],
  seal: ['#1f4644', '#2f6b62', '#58a48e', '#a0dcbc', '#e4fbe4'],
  fire: ['#7a2418', '#c24a20', '#ee8d34', '#ffd76a', '#fff3b8'],
  fur: ['#1d1614', '#32261f', '#4b392d', '#6c5341'],
  iron: ['#43555b', '#8a9c98', '#bccac2', '#eef4ec'],
  flesh: ['#26352f', '#3f5349', '#5d7363', '#839580', '#aebb9f'],
} as const;

/** Rampas solo para personajes: más vivas, para que destaquen sobre el fondo. Sombra a luz. */
export const H = {
  skin: ['#5c2e2e', '#a8654f', '#e2a47e', '#fbdcb9'],
  brown: ['#24130f', '#4e2b1c', '#87502d', '#d1935a'],
  copper: ['#47151a', '#8f2c1f', '#d25a2a', '#ffa65c'],
  raven: ['#11101c', '#2a2840', '#4b4c70', '#9aa3c9'],
  white: ['#4c566e', '#8f9db3', '#d2dce2', '#ffffff'],
  crimson: ['#360d1c', '#74182b', '#b52c38', '#ec6656'],
  indigo: ['#171b3d', '#2b3a78', '#4a6bb8', '#97c1ec'],
  leaf: ['#11261f', '#22503b', '#418558', '#93cb80'],
  gold: ['#58310f', '#a7691e', '#e8b03f', '#fff0a4'],
  cream: ['#5b4a45', '#a08a76', '#dccaa8', '#fff8e2'],
  leather: ['#22120e', '#4b2a1b', '#82522f', '#c08d57'],
  steel: ['#2f3a55', '#6b7e99', '#b5c8d6', '#ffffff'],
  slate: ['#161a28', '#2c3448', '#4c5a74', '#8494ab'],
  bark: ['#1e1210', '#46291f', '#74492f', '#a9784c'],
  root: ['#2a1812', '#5b3825', '#8e5f3c', '#c4935f'],
  sap: ['#4a4a22', '#98904a', '#d6cd82', '#f4efb8'],
  mossy: ['#1d2e12', '#3f6420', '#76a032', '#b9d85e'],
  boar: ['#1a100f', '#3b241e', '#694232', '#a87350'],
} as const;

export type Ramp = readonly string[];
type RGB = [number, number, number];

export const rgb = (c: string): RGB => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const PALETTE: RGB[] = [...new Set([INK, ...Object.values(R).flat()])].map(rgb);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Umbral de tramado ordenado en (0, 1). */
export const bayer = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

const HERO_PALETTE: RGB[] = [...PALETTE, ...Object.values(H).flat().map(rgb)];

const caches = new Map<RGB[], Map<number, RGB>>();
function nearest(r: number, g: number, b: number, palette: RGB[]): RGB {
  if (!caches.has(palette)) caches.set(palette, new Map());
  const nearestCache = caches.get(palette)!;
  const key = (r << 16) | (g << 8) | b;
  let best = nearestCache.get(key);
  if (!best) {
    let min = Infinity;
    for (const p of palette) {
      const d = 2 * (p[0] - r) ** 2 + 4 * (p[1] - g) ** 2 + 3 * (p[2] - b) ** 2;
      if (d < min) { min = d; best = p; }
    }
    nearestCache.set(key, best!);
  }
  return best!;
}

/** Mezcla cada píxel con un color y lo devuelve a la paleta. `amount` puede variar por píxel. */
export function blend(src: HTMLCanvasElement, color: string, amount: (x: number, y: number) => number, dither = 0, hero = false): HTMLCanvasElement {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data, to = rgb(color);
  for (let y = 0, i = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++, i += 4) {
      const k = d[i + 3] ? amount(x, y) : 0;
      if (k <= 0) continue;
      const j = (bayer(x, y) - 0.5) * dither;
      const [r, gg, b] = [0, 1, 2].map((n) => Math.max(0, Math.min(255, Math.round(d[i + n] + (to[n] - d[i + n]) * k + j))));
      const p = nearest(r, gg, b, hero ? HERO_PALETTE : PALETTE);
      d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2];
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Silueta de un solo color. */
export function tint(src: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

const scratch = new Map<string, [HTMLCanvasElement, CanvasRenderingContext2D]>();
/** Dibuja una imagen deshaciéndose en trama, en vez de con transparencia. */
export function dissolve(g: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, visible: number): void {
  if (visible >= 1) return void g.drawImage(img, x, y);
  if (visible <= 0) return;
  const key = `${img.width}x${img.height}`;
  if (!scratch.has(key)) scratch.set(key, canvas(img.width, img.height));
  const [c, s] = scratch.get(key)!;
  s.clearRect(0, 0, c.width, c.height);
  s.drawImage(img, 0, 0);
  for (let by = 0; by < 4; by++) {
    for (let bx = 0; bx < 4; bx++) {
      if (bayer(bx, by) < visible) continue;
      for (let py = by; py < c.height; py += 4) for (let px = bx; px < c.width; px += 4) s.clearRect(px, py, 1, 1);
    }
  }
  g.drawImage(c, x, y);
}

const LIGHT = [-0.45, -0.68, 0.58];

/** Lienzo con volúmenes sombreados por bandas, luz desde arriba a la izquierda. */
export class Paint {
  readonly c: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  constructor(readonly w: number, readonly h: number) {
    [this.c, this.g] = canvas(w, h);
  }

  px(color: string, x: number, y: number, w = 1, h = 1): this {
    this.g.fillStyle = color;
    this.g.fillRect(Math.round(x), Math.round(y), w, h);
    return this;
  }

  private shade(ramp: Ramp, nx: number, ny: number, bias = 0): string {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const l = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
    const i = Math.floor(((l + 0.35) / 1.3 + bias) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  ball(cx: number, cy: number, rx: number, ry: number, ramp: Ramp, bias = 0): this {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.px(this.shade(ramp, nx, ny, bias), x, y);
      }
    }
    return this;
  }

  tube(ax: number, ay: number, bx: number, by: number, ra: number, rb: number, ramp: Ramp, bias = 0): this {
    const m = Math.max(ra, rb) + 1, len = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    for (let y = Math.floor(Math.min(ay, by) - m); y <= Math.max(ay, by) + m; y++) {
      for (let x = Math.floor(Math.min(ax, bx) - m); x <= Math.max(ax, bx) + m; x++) {
        const px = x + 0.5, py = y + 0.5;
        const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / len));
        const r = ra + (rb - ra) * t;
        const nx = (px - ax - (bx - ax) * t) / r, ny = (py - ay - (by - ay) * t) / r;
        if (nx * nx + ny * ny <= 1) this.px(this.shade(ramp, nx, ny, bias), x, y);
      }
    }
    return this;
  }

  limb(pts: readonly (readonly [number, number])[], r0: number, r1: number, ramp: Ramp, bias = 0): this {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      this.tube(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + ((r1 - r0) * i) / n, r0 + ((r1 - r0) * (i + 1)) / n, ramp, bias);
    }
    return this;
  }

  /** Tela que cae entre dos anchos, con pliegues. */
  robe(l0: number, r0: number, y0: number, l1: number, r1: number, y1: number, ramp: Ramp, folds = 2, bias = 0): this {
    for (let y = Math.round(y0); y < y1; y++) {
      const t = (y - y0) / (y1 - y0), l = Math.round(l0 + (l1 - l0) * t), r = Math.round(r0 + (r1 - r0) * t);
      for (let x = l; x < r; x++) {
        const u = (x + 0.5 - l) / (r - l);
        const fold = Math.sin(u * Math.PI * 2 * folds + 0.6) * 0.17 * t;
        this.px(this.shade(ramp, (u * 2 - 1) * 0.92, -0.1, bias + fold), x, y);
      }
    }
    return this;
  }

  /** Recta de un píxel de grosor. */
  line(color: string, ax: number, ay: number, bx: number, by: number, w = 1): this {
    const n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) this.px(color, ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n, w, w);
    return this;
  }

  /** Remate: luz cálida de la antorcha en el canto derecho y contorno oscuro. */
  finish(rim = 0.45): HTMLCanvasElement {
    const src = this.g.getImageData(0, 0, this.w, this.h), d = src.data;
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < this.w && y < this.h && d[(y * this.w + x) * 4 + 3] > 0;
    const lit = rim > 0 ? blend(this.c, R.fire[2], (x, y) => (!solid(x + 1, y) && solid(x - 1, y) ? rim : 0)) : this.c;
    const [c, g] = canvas(this.w, this.h);
    g.fillStyle = INK;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (!solid(x, y) && (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1))) g.fillRect(x, y, 1, 1);
      }
    }
    g.drawImage(lit, 0, 0);
    return c;
  }
}
