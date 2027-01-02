/** La lista de trofeos y el aviso de los nuevos. */
import { tr } from '../ui/lang';
import { audio } from '../audio/audio';
import { earned, fresh, TROPHIES, type Trophy } from '../trophies';
import { C, panel, text } from '../ui/draw';
import type { Input } from '../ui/input';
import { measure } from '../ui/pixelfont';
import { title } from '../ui/capitals';
import { AW } from './backdrop';
import { INK, R } from './pixels';
import type { Scene } from './scene';

type G = CanvasRenderingContext2D;
/** Un torque: el collar de los que se lo han ganado. */
const TORQUE = ['...ooooo...', '..o#####o..', '.o##---##o.', 'o##-...-##o', 'o#-.....-#o', 'o#-.....-#o', '##-.....-##', '.##-...-##.', '.oo-...-oo.', 'o##o...o##o', '.oo.....oo.'];
function torque(g: G, x: number, y: number, on: boolean, best = false): void {
  const [lit, mid, low] = on ? (best ? [R.iron[3], R.water[4], R.iron[0]] : [R.bronze[3], R.bronze[2], R.bronze[0]]) : [R.slate[3], R.slate[2], R.slate[1]];
  TORQUE.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { g.fillStyle = c === 'o' ? lit : c === '#' ? mid : low; g.fillRect(x + i, y + j, 1, 1); } }));
}

/** El de platino suelta un destello de cuando en cuando. */
function gleam(g: G, x: number, y: number, t: number): void {
  const k = (t * 0.7) % 3, i = Math.floor(k), d = k - i < 0.15 || k - i > 0.45 ? 1 : 2, [dx, dy] = [[2, 2], [9, 4], [5, 9]][i];
  if (k - i > 0.6) return;
  g.fillStyle = '#ffffff';
  g.fillRect(x + dx - d, y + dy, d * 2 + 1, 1);
  g.fillRect(x + dx, y + dy - d, 1, d * 2 + 1);
}

const ROWS = 5, ROW = 25;
export class TrophyScene implements Scene {
  private first = 0;
  private t = 0;
  constructor(private input: Input, private back: () => void) {}
  update(dt: number): void {
    this.t += dt;
    const { keys, mouse } = this.input, top = TROPHIES.length - ROWS, was = this.first;
    for (const k of keys) {
      if (k === 'back' || k === 'ok') { audio.sfx('back'); return this.back(); }
      if (k === 'up') this.first--;
      if (k === 'down') this.first++;
      if (k === 'left') this.first -= ROWS;
      if (k === 'right') this.first += ROWS;
    }
    if (mouse.clicked) {
      if (mouse.y < 34 || mouse.y > 168) return this.back();
      this.first += mouse.y < 100 ? -ROWS : ROWS;
    }
    this.first = Math.max(0, Math.min(top, this.first));
    if (this.first !== was) audio.sfx('move');
  }
  draw(g: G): void {
    g.fillStyle = INK;
    g.fillRect(0, 0, AW, 180);
    title(g, 'Trofeos', AW / 2, 20);
    const n = TROPHIES.filter((t) => earned(t.id)).length;
    text(g, `${n}/${TROPHIES.length}`, AW - 14, 20, { align: 'right', color: n === TROPHIES.length ? C.gold : C.dim });
    TROPHIES.slice(this.first, this.first + ROWS).forEach((t, i) => {
      const y = 34 + i * (ROW + 1), on = earned(t.id);
      panel(g, 10, y, AW - 26, ROW, on);
      torque(g, 18, y + 7, on, t.platinum);
      if (on && t.platinum) gleam(g, 18, y + 7, this.t);
      text(g, on || !t.secret ? t.name : '?', 38, y + 11, { color: !on ? C.dim : t.platinum ? R.iron[3] : C.gold });
      text(g, on || !t.secret ? t.desc : 'Un secreto. Ya aparecerá.', 38, y + 21, { color: on ? C.text : C.off });
    });
    const h = ROWS * (ROW + 1) - 1, k = h * (ROWS / TROPHIES.length);
    g.fillStyle = R.slate[1];
    g.fillRect(AW - 11, 34, 3, h);
    g.fillStyle = R.bronze[2];
    g.fillRect(AW - 11, 34 + Math.round(((h - k) * this.first) / (TROPHIES.length - ROWS)), 3, Math.round(k));
    text(g, 'Flechas: ver más   Esc: volver', AW / 2, 175, { align: 'center', color: C.dim });
  }
}

let now: Trophy | null = null, t = 0;
/** Aviso arriba, encima de lo que haya. */
export function toast(g: G, dt: number): void {
  if (!now) {
    now = fresh.shift() ?? null;
    t = 0;
    if (now) audio.sfx('level');
  }
  if (!now) return;
  t += dt;
  const stay = now.platinum ? 6 : 3.6, label = now.platinum ? 'Todos los trofeos' : 'Trofeo';
  const w = Math.max(measure(tr(now.name)), measure(tr(label))) + 40, y = Math.round(-30 + 34 * Math.min(1, t * 4, Math.max(0, (stay - t) * 4))), x = Math.round((AW - w) / 2);
  panel(g, x, y, w, 26, true);
  torque(g, x + 8, y + 7, true, now.platinum);
  if (now.platinum) gleam(g, x + 8, y + 7, t);
  text(g, label, x + 27, y + 11, { color: C.dim });
  text(g, now.name, x + 27, y + 21, { color: now.platinum ? R.iron[3] : C.gold });
  if (t > stay) now = null;
}
