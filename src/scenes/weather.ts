import { AW } from './backdrop';
import { R } from './pixels';

type G = CanvasRenderingContext2D;

export class Rain {
  private drops: { x: number; y: number; v: number }[];
  constructor(count: number, private bottom: number) {
    this.drops = Array.from({ length: count }, () => ({ x: Math.random() * 380, y: Math.random() * bottom, v: 150 + Math.random() * 90 }));
  }

  update(dt: number): void {
    for (const d of this.drops) {
      d.y += d.v * dt;
      d.x -= d.v * 0.18 * dt;
      if (d.y > this.bottom) { d.y = -8; d.x = Math.random() * 380; }
    }
  }

  draw(g: G): void {
    for (const d of this.drops) {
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
