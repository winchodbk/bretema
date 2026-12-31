import { title } from '../ui/capitals';
import { C, cursor, hints, panel, text } from '../ui/draw';
import { audio } from '../audio/audio';
import type { Input } from '../ui/input';
import { AW } from './backdrop';
import { halo } from './light';
import type { Scene } from './scene';
import { Shore } from './stage';

export interface Choice { label: string; go: () => void }

export class TitleScene implements Scene {
  private stage = new Shore();
  private index = 0;
  private t = 0;
  constructor(private input: Input, private choices: Choice[], private note = 'O que non contan os libros') {}

  /** Con muchas opciones se ven nueve, y la lista corre con el cursor. */
  private get shown(): number { return Math.min(9, this.choices.length); }
  private get first(): number { return Math.max(0, Math.min(this.index - 4, this.choices.length - this.shown)); }
  private get row(): number { return this.shown > 7 ? 10 : 12; }
  private get box(): number { return Math.min(115, 166 - this.shown * this.row - 12); }
  private top(i: number): number { return this.box + 7 + (i - this.first) * this.row; }
  private seen(i: number): boolean { return i >= this.first && i < this.first + this.shown; }

  update(dt: number): void {
    this.t += dt;
    audio.play('aldea');
    audio.ambience({ rain: 1, sea: 1 });
    const was = this.index;
    this.stage.update(dt);
    const { keys, mouse } = this.input, n = this.choices.length;
    const over = this.choices.findIndex((_, i) => this.seen(i) && mouse.x > 80 && mouse.x < 240 && mouse.y >= this.top(i) - 1 && mouse.y < this.top(i) + this.row - 1);
    if (over >= 0 && (mouse.moved || mouse.clicked)) this.index = over;
    for (const k of keys) {
      if (k === 'up') this.index = (this.index + n - 1) % n;
      if (k === 'down') this.index = (this.index + 1) % n;
    }
    if (this.index !== was) audio.sfx('move');
    if (keys.includes('ok') || (mouse.clicked && over >= 0)) {
      audio.sfx('ok');
      this.choices[this.index].go();
    }
  }

  draw(g: CanvasRenderingContext2D): void {
    this.stage.back(g);
    this.stage.front(g);
    halo(g);
    title(g, 'Brétema', AW / 2, this.box < 74 ? 30 : 56, { large: true });
    text(g, this.note, AW / 2, this.box < 74 ? 47 : 74, { align: 'center', outline: true });
    panel(g, 80, this.box, 160, this.shown * this.row + 12);
    this.choices.forEach((c, i) => {
      if (!this.seen(i)) return;
      const y = this.top(i), on = i === this.index;
      if (on) cursor(g, 88 + (Math.floor(this.t * 3) % 2), y + 4);
      text(g, c.label, 98, y + 8, { color: on ? C.gold : C.text });
    });
    if (this.first > 0) text(g, '…', 232, this.box + 12, { align: 'right', color: C.dim });
    if (this.first + this.shown < this.choices.length) text(g, '…', 232, this.top(this.first + this.shown - 1) + 8, { align: 'right', color: C.dim });
    text(g, hints.touch ? 'Toca una opción, o usa las flechas y A' : `Flechas y Enter, o el ratón   M: ${audio.muted ? 'con' : 'sin'} sonido`, AW / 2, 176, { align: 'center', color: C.dim, outline: true });
  }
}
