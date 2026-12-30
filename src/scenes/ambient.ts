import { AW, GROUND, makeBackdrops, makeFog, shore, TORCH } from './backdrop';
import { R } from './pixels';
import { drawFog, Rain } from './weather';

type G = CanvasRenderingContext2D;
const FOG_W = 384;

/** Fondo, lluvia, niebla, corriente y antorcha. */
export class Ambient {
  private t = 0;
  /** 0 = nivel normal, 1 = río retirado antes de la crecida. */
  ebb = 0;
  ebbTarget = 0;
  private backdrops = makeBackdrops();
  private far = makeFog(FOG_W, 34, R.slate[4], 0.3, 3);
  private near = makeFog(FOG_W, 26, R.slate[4], 0.17, 8);
  private rain = new Rain(80, GROUND + 4);
  private drops: { x: number; y: number; t: number }[] = [];
  private ripples = Array.from({ length: 40 }, () => ({ x: Math.random() * AW, y: Math.floor(87 + Math.random() * 42), w: 4 + Math.random() * 14, v: 4 + Math.random() * 8 }));
  private rocks = Array.from({ length: 30 }, () => ({ x: Math.random() * 190, y: Math.floor(100 + Math.random() * 27), w: 6 + Math.floor(Math.random() * 12), h: 0.35 + Math.random() * 0.6 }));

  update(dt: number): void {
    this.t += dt;
    this.ebb += (this.ebbTarget - this.ebb) * Math.min(1, dt * 3);
    this.rain.update(dt);
    if (Math.random() < dt * 34) this.drops.push({ x: Math.random() * AW, y: 90 + Math.random() * 38, t: 0 });
    for (const d of this.drops) d.t += dt;
    this.drops = this.drops.filter((d) => d.t < 0.24);
    for (const r of this.ripples) {
      r.x += r.v * dt * (1 - this.ebb * 0.8);
      if (r.x > AW) r.x = -r.w;
    }
  }

  /** Detrás de los personajes. */
  back(g: G): void {
    const flick = Math.floor(this.t * 8);
    g.drawImage(this.backdrops[(flick * 7) % 5 > 2 ? 1 : 0], 0, 0);
    drawFog(g, this.far, 58, this.t * 5);
    for (const r of this.ripples) {
      const w = Math.min(r.w, shore(r.y) - 2 - r.x);
      if (w <= 0) continue;
      g.fillStyle = Math.sin(this.t * 2 + r.w) > 0.2 ? R.water[3] : R.water[2];
      g.fillRect(Math.round(r.x), r.y, Math.round(w), 1);
    }
    for (const s of this.rocks) {
      // Las piedras afloran una a una según baja el río.
      const w = Math.min(s.w, shore(s.y) - 8 - s.x);
      if (this.ebb < s.h || w < 4) continue;
      const x = Math.round(s.x);
      g.fillStyle = R.slate[0];
      g.fillRect(x, s.y, w, 4);
      g.fillStyle = R.slate[2];
      g.fillRect(x + 1, s.y, w - 2, 2);
      g.fillStyle = R.slate[4];
      g.fillRect(x + 1, s.y, w - 3, 1);
    }
    g.fillStyle = R.water[4];
    for (const d of this.drops) {
      const k = d.t < 0.12 ? 1 : 2;
      g.fillRect(Math.round(d.x) - k, Math.round(d.y), 1, 1);
      g.fillRect(Math.round(d.x) + k, Math.round(d.y), 1, 1);
      if (k === 1) g.fillRect(Math.round(d.x), Math.round(d.y) - 1, 1, 1);
    }
    this.torch(g, flick % 4);
  }

  private torch(g: G, f: number): void {
    const { x, y } = TORCH, r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
    r(R.wood[0], -1, 5, 3, 26);
    r(R.wood[2], -1, 5, 1, 26);
    r(R.wood[1], -2, 3, 5, 3);
    const lean = [0, 1, 0, -1][f], tall = [0, 1, 2, 1][f];
    r(R.fire[0], -3, -2, 7, 5);
    r(R.fire[1], -2, -5, 5, 7);
    r(R.fire[1], lean, -7 - tall, 2, 4);
    r(R.fire[2], -1, -4, 4, 6);
    r(R.fire[3], 0, -2 - (f % 2), 2, 4);
    r(R.fire[4], 0, 0, 1, 2);
    r(R.fire[2], [3, -3, 1, -2][f], -11 + f, 1, 1);
  }

  /** Delante de los personajes. */
  front(g: G): void {
    drawFog(g, this.near, 110, this.t * 9);
    this.rain.draw(g);
  }
}
