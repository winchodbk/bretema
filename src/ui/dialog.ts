import type { Line } from '../data/script';
import { AH, AW } from '../scenes/backdrop';
import { R } from '../scenes/pixels';
import { C, panel, text, wrap } from './draw';
import { audio } from '../audio/audio';
import type { Input } from './input';
import { tr } from './lang';

const Y = 127;

/** Caja de diálogo con texto que se va escribiendo. */
export class Dialog {
  private i = 0;
  private t = 0;
  constructor(private lines: Line[]) {}

  /** Devuelve true cuando se ha leído todo. */
  update(dt: number, input: Input): boolean {
    const l = this.lines[this.i];
    if (!l) return true;
    const before = Math.floor(this.t / 3);
    this.t += dt * 52;
    if (this.t < tr(l.text).length && Math.floor(this.t / 3) !== before) audio.sfx('text');
    if (input.keys.includes('back')) return true;
    if (!input.keys.includes('ok') && !input.mouse.clicked) return false;
    if (this.t < tr(l.text).length) this.t = 1e6;
    else {
      this.i++;
      audio.sfx('move');
      this.t = 0;
    }
    return this.i >= this.lines.length;
  }

  draw(g: CanvasRenderingContext2D): void {
    const l = this.lines[Math.min(this.i, this.lines.length - 1)];
    if (!l) return;
    panel(g, 1, Y, AW - 2, AH - Y - 1);
    if (l.who) text(g, l.who, 10, Y + 14, { color: C.gold });
    let left = Math.floor(this.t);
    wrap(tr(l.text), AW - 24).forEach((s, i) => {
      text(g, s.slice(0, Math.max(0, left)), 10, Y + (l.who ? 26 : 16) + i * 11, { color: l.who ? C.text : R.slate[6], raw: true });
      left -= s.length + 1;
    });
    text(g, 'Enter: seguir   Esc: saltar', AW - 9, AH - 7, { color: C.off, align: 'right' });
  }
}
