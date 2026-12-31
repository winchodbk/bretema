import { AW } from './backdrop';
import { R } from './pixels';
import { low, MORE, some } from './quality';

type G = CanvasRenderingContext2D;

export class Rain {
  private drops: { x: number; y: number; v: number }[];
  constructor(private count: number, private bottom: number) {
    this.drops = Array.from({ length: Math.ceil(count * MORE) }, () => ({ x: Math.random() * 380, y: Math.random() * bottom, v: 150 + Math.random() * 90 }));
  }

  update(dt: number): void {
    for (const d of this.drops) {
      d.y += d.v * dt;
      d.x -= d.v * 0.18 * dt;
      if (d.y > this.bottom) { d.y = -8; d.x = Math.random() * 380; }
    }
  }

  draw(g: G): void {
    for (const d of this.drops.slice(0, some(this.count))) {
      const near = d.v > 200, x = Math.round(d.x), y = Math.round(d.y);
      g.fillStyle = near ? R.slate[5] : R.slate[4];
      g.fillRect(x, y, 1, near ? 3 : 2);
      g.fillRect(x - 1, y + (near ? 3 : 2), 1, near ? 2 : 1);
    }
  }
}

/** Repite en horizontal un banco de niebla. */
export function drawFog(g: G, img: HTMLCanvasElement, y: number, scroll: number): void {
  const w = img.width, x = -Math.floor(((scroll % w) + w) % w);
  for (let i = x; i < AW; i += w) g.drawImage(img, i, y);
}

export type Drift = 'leaf' | 'fly' | 'dust' | 'soul' | 'ember';
const DRIFT: Record<Drift, { vx: number; vy: number; colors: readonly string[] }> = {
  leaf: { vx: -13, vy: 11, colors: [R.bronze[1], R.wood[3], R.moss[3]] },
  fly: { vx: 3, vy: -2, colors: [R.fire[3], R.moss[4]] },
  dust: { vx: 2, vy: -1.5, colors: [R.slate[4], R.cloth[1]] },
  soul: { vx: 1, vy: -7, colors: [R.seal[2], R.seal[3], R.seal[4]] },
  ember: { vx: 5, vy: -13, colors: [R.fire[1], R.fire[2], R.fire[3]] },
};
/** Cosas menudas en el aire. Son del mundo: al mover la cámara se quedan en su sitio. */
export class Motes {
  private t = 0;
  private all: { x: number; y: number; k: number }[];
  constructor(private kind: Drift, private count: number, private h = 180) { this.all = Array.from({ length: Math.ceil(count * MORE) }, () => ({ x: Math.random() * 340, y: Math.random() * h, k: Math.random() * 6.28 })); }
  get glows(): boolean { return this.kind === 'fly' || this.kind === 'soul'; }
  update(dt: number): void { this.t += dt; }
  draw(g: G, ox = 0, oy = 0): void {
    const { vx, vy, colors } = DRIFT[this.kind], wrap = (v: number, n: number) => ((v % n) + n) % n;
    this.all.slice(0, some(this.count)).forEach((m, i) => {
      const x = Math.round(wrap(m.x + vx * this.t * (0.7 + (i % 5) * 0.15) + Math.sin(this.t * 0.9 + m.k) * 8 - ox, 340) - 10), y = Math.round(wrap(m.y + vy * this.t * (0.7 + (i % 3) * 0.25) + Math.sin(this.t * 1.3 + m.k * 2) * 4 - oy, this.h + 10) - 5);
      if (y >= this.h) return;
      const beat = Math.sin(this.t * 2.2 + m.k * 3);
      if (this.kind !== 'leaf' && beat < -0.25) return;
      g.fillStyle = colors[i % colors.length];
      if (this.kind === 'leaf') g.fillRect(x, y, beat > 0 ? 2 : 1, beat > 0 ? 1 : 2);
      else g.fillRect(x, y, 1, 1);
      if (this.kind === 'fly' && beat > 0.6) { g.fillStyle = R.moss[2]; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillRect(x + dx, y + dy, 1, 1); }
    });
  }
}

/** Gotas que rompen en el suelo entre `top` y `bottom`. */
export function drawSplashes(g: G, t: number, count: number, top: number, bottom: number, ox = 0, oy = 0): void {
  if (low()) return;
  for (let i = 0, n = some(count); i < n; i++) {
    const life = t * 2.6 + i * 0.37, n = Math.floor(life), k = life - n;
    if (k > 0.45) continue;
    const rx = Math.abs(Math.sin(n * 91.7 + i * 37.3) * 4375.85) % 1, ry = Math.abs(Math.sin(n * 53.1 + i * 71.9) * 2437.61) % 1;
    const x = Math.round((((rx * 330 - ox) % 330) + 330) % 330), y = Math.round(top + ((((ry * (bottom - top) - oy) % (bottom - top)) + (bottom - top)) % (bottom - top)));
    g.fillStyle = R.slate[5];
    if (k < 0.15) g.fillRect(x, y - 1, 1, 2);
    else { const d = k < 0.3 ? 1 : 2; g.fillRect(x - d, y - (d === 1 ? 1 : 0), 1, 1); g.fillRect(x + d, y - (d === 1 ? 1 : 0), 1, 1); }
  }
}
