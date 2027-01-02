/** Plano de la esquina: un punto por casilla, y solo lo que ya se ha visto. */
import { TILE, type MapDef } from '../data/village';
import { canvas, INK, R } from '../scenes/pixels';
import { questMark } from '../ui/draw';

const VIEW_W = 52, VIEW_H = 36;
const WALL = 'T%#~w';
export interface Mark { x: number; y: number; color: string; blink?: boolean; /** Alguien con un encargo: se ve siempre, aunque no se haya llegado. */ quest?: 'new' | 'open' }

export class Minimap {
  private seen: Uint8Array;
  private img: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private at = -1;
  hidden = false;

  /** `store` es la memoria de la partida: una cifra hexadecimal por cada cuatro casillas. */
  constructor(private def: MapDef, private store: Record<string, string> | null, private id: string) {
    const w = def.grid[0].length, h = def.grid.length, was = store?.[id] ?? '';
    this.seen = new Uint8Array(w * h);
    [this.img, this.g] = canvas(w, h);
    for (let i = 0; i < w * h; i++) if (parseInt(was[i >> 2] ?? '0', 16) & (1 << (i & 3))) { this.seen[i] = 1; this.paint(i); }
  }

  private paint(i: number): void {
    const w = this.def.grid[0].length, x = i % w, y = Math.floor(i / w), c = this.def.grid[y][x];
    this.g.fillStyle = c === '~' || c === 'w' ? R.water[2] : c === 'T' ? R.moss[1] : c === '#' ? R.slate[4] : c === '%' ? R.slate[2] : c === ',' || c === '=' || c === ':' ? R.cloth[1] : this.def.dark || this.def.deep ? R.slate[4] : R.moss[3];
    this.g.fillRect(x, y, 1, 1);
  }

  /** Cambia el terreno sin olvidar lo visto. */
  redraw(def: MapDef): void { this.def = def; this.seen.forEach((v, i) => { if (v) this.paint(i); }); }

  /** Descubre lo que se alcanza a ver andando, sin atravesar paredes. */
  reveal(px: number, py: number): void {
    const { grid } = this.def, w = grid[0].length, h = grid.length, tx = Math.floor(px / TILE), ty = Math.floor(py / TILE), start = ty * w + tx;
    if (start === this.at || tx < 0 || ty < 0 || tx >= w || ty >= h) return;
    this.at = start;
    const reach = this.def.dark ? 6 : 10, far = new Map([[start, 0]]), queue = [start];
    for (const i of queue) {
      const n = far.get(i)!, x = i % w, y = Math.floor(i / w);
      if (!this.seen[i]) { this.seen[i] = 1; this.paint(i); }
      if (n >= reach || (WALL.includes(grid[y][x]) && i !== start)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx, b = y + dy, k = b * w + a;
        if (a >= 0 && b >= 0 && a < w && b < h && !far.has(k)) { far.set(k, n + 1); queue.push(k); }
      }
    }
    if (!this.store) return;
    let s = '';
    for (let i = 0; i < w * h; i += 4) s += (this.seen[i] | (this.seen[i + 1] << 1) | (this.seen[i + 2] << 2) | (this.seen[i + 3] << 3)).toString(16);
    this.store[this.id] = s;
  }

  knows(x: number, y: number): boolean { return !!this.seen[Math.floor(y / TILE) * this.def.grid[0].length + Math.floor(x / TILE)]; }

  draw(g: CanvasRenderingContext2D, right: number, top: number, me: { x: number; y: number }, marks: Mark[], t: number): void {
    const w = this.def.grid[0].length, h = this.def.grid.length, vw = Math.min(VIEW_W, w), vh = Math.min(VIEW_H, h), x0 = right - vw, mx = Math.floor(me.x / TILE), my = Math.floor(me.y / TILE);
    const ox = Math.max(0, Math.min(w - vw, mx - (vw >> 1))), oy = Math.max(0, Math.min(h - vh, my - (vh >> 1)));
    g.fillStyle = R.bronze[1];
    g.fillRect(x0 - 2, top - 2, vw + 4, vh + 4);
    g.fillStyle = INK;
    g.fillRect(x0 - 1, top - 1, vw + 2, vh + 2);
    g.drawImage(this.img, ox, oy, vw, vh, x0, top, vw, vh);
    const dot = (x: number, y: number, c: string) => {
      const dx = Math.floor(x / TILE) - ox, dy = Math.floor(y / TILE) - oy;
      if (dx < 0 || dy < 0 || dx >= vw || dy >= vh) return;
      g.fillStyle = INK;
      g.fillRect(x0 + dx - 1, top + dy - 1, 3, 3);
      g.fillStyle = c;
      g.fillRect(x0 + dx - 0.5, top + dy - 0.5, 2, 2);
    };
    for (const m of marks) if (!m.quest && this.knows(m.x, m.y) && (!m.blink || Math.floor(t * 3) % 3)) dot(m.x, m.y, m.color);
    // Si cae fuera del recorte, se queda en el borde, hacia su lado.
    for (const m of marks) if (m.quest) questMark(g, x0 + Math.max(3, Math.min(vw - 4, Math.floor(m.x / TILE) - ox)), top + Math.max(4, Math.min(vh - 4, Math.floor(m.y / TILE) - oy)), m.quest === 'open', true);
    dot(me.x, me.y, Math.floor(t * 3) % 2 ? R.cloth[4] : R.red[3]);
  }
}
