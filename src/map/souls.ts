/** Los tonos del Alén, puestos una sola vez al cargar: el suelo claro, la roca negra y el canto encendido. */
import { TILE, type MapDef } from '../data/village';
import { bayer, canvas, INK, like, R, rgb } from '../scenes/pixels';

const RAMP = [INK, R.slate[0], ...R.seal].map(rgb);

/** Lleva los claros y oscuros de un dibujo al tramo `lo`–`hi` de la rampa. */
export function soulTint(src: HTMLCanvasElement, lo: number, hi: number, at?: (x: number, y: number) => [number, number]): HTMLCanvasElement {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) {
    if (!d[i + 3]) continue;
    const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, [a, b] = at ? at(x, y) : [lo, hi];
    const p = RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(a + Math.min(1, l * 1.5) * (b - a) + bayer(x, y) * 0.9)))];
    [d[i], d[i + 1], d[i + 2]] = p;
  }
  g.putImageData(img, 0, 0);
  return like(c, src);
}

const FLOOR: [number, number] = [2.3, 4.6], ROCK: [number, number] = [0, 0.3], POOL: [number, number] = [1, 2];
export function soulGround({ grid }: MapDef, ground: HTMLCanvasElement): HTMLCanvasElement {
  const tile = (x: number, y: number) => grid[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? '%';
  const c = soulTint(ground, 0, 0, (x, y) => { const t = tile(x, y); return t === '%' ? ROCK : t === 'w' ? POOL : FLOOR; });
  const g = c.getContext('2d')!;
  // Canto de luz donde el camino se acaba.
  grid.forEach((row, ty) => [...row].forEach((t, tx) => {
    if (t === '%') return;
    const x = tx * TILE, y = ty * TILE;
    for (const [dx, dy, ex, ey, w, h] of [[-1, 0, x, y, 2, TILE], [1, 0, x + TILE - 2, y, 2, TILE], [0, 1, x, y + TILE - 2, TILE, 2]]) {
      if (grid[ty + dy]?.[tx + dx] !== '%') continue;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const edge = dx ? (dx < 0 ? i === 0 : i === 1) : j === 1;
        if (edge || bayer(ex + i, ey + j) > 0.5) { g.fillStyle = edge ? R.seal[4] : R.seal[3]; g.fillRect(ex + i, ey + j, 1, 1); }
      }
    }
  }));
  return c;
}
