import { title } from '../ui/capitals';
import { C, cursor, hints, panel, text } from '../ui/draw';
import { audio } from '../audio/audio';
import { whereabouts } from '../data/chapters';
import type { World } from '../save';
import { earned } from '../trophies';
import type { Input } from '../ui/input';
import { played, topLevel } from '../ui/saves';
import { AW, makeFog } from './backdrop';
import { Cover } from './cover';
import { bayer, canvas, dissolve, INK, R } from './pixels';
import type { Scene } from './scene';
import { drawFog } from './weather';

export interface Choice { label: string; go: () => void }
interface Look {
  /** Línea pequeña, debajo del título. */
  note?: string;
  /** La portada: el menú a la izquierda y el grupo de esta partida en la orilla. */
  cover?: { world: World | null };
  /** Con Esc se vuelve. */
  back?: () => void;
}
const LEFT = 26, TOP = 93;

export class TitleScene implements Scene {
  private stage: Cover;
  private index = 0;
  private t = 0;
  private mist = makeFog(384, 26, R.slate[4], 0.5, 21);
  /** La niebla solo destapa el nombre la primera vez. */
  private static met = false;
  private fresh = !TitleScene.met;
  constructor(private input: Input, private choices: Choice[], private look: Look = {}) {
    this.stage = new Cover(look.cover?.world ?? null);
    if (look.cover) TitleScene.met = true;
  }

  /** Con muchas opciones se ven nueve, y la lista corre con el cursor. */
  private get shown(): number { return Math.min(9, this.choices.length); }
  private get first(): number { return Math.max(0, Math.min(this.index - 4, this.choices.length - this.shown)); }
  private get row(): number { return this.shown > 7 ? 11 : 12; }
  private get box(): number { return this.look.cover ? TOP - 7 : Math.min(84, 168 - this.shown * this.row - 12); }
  private top(i: number): number { return this.box + 7 + (i - this.first) * this.row; }
  private seen(i: number): boolean { return i >= this.first && i < this.first + this.shown; }
  private get span(): [number, number] { return this.look.cover ? [LEFT - 12, LEFT + 112] : [70, 250]; }

  update(dt: number): void {
    this.t += dt;
    audio.play('aldea');
    audio.ambience({ sea: 1, wind: 0.25 });
    const was = this.index;
    this.stage.update(dt);
    const { keys, mouse } = this.input, n = this.choices.length, [x0, x1] = this.span;
    const over = this.choices.findIndex((_, i) => this.seen(i) && mouse.x > x0 && mouse.x < x1 && mouse.y >= this.top(i) - 1 && mouse.y < this.top(i) + this.row - 1);
    if (over >= 0 && (mouse.moved || mouse.clicked)) this.index = over;
    for (const k of keys) {
      if (k === 'back' && this.look.back) { audio.sfx('back'); return this.look.back(); }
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
    this.stage.draw(g, !!this.look.cover);
    if (this.look.cover) this.drawCover(g);
    else this.drawList(g);
  }

  private drawCover(g: CanvasRenderingContext2D): void {
    const show = this.fresh ? Math.min(1, this.t / 2.2) : 1;
    // El nombre sale de la niebla, y la niebla no se acaba de ir.
    const [c, p] = this.sign ??= canvas(AW, 60);
    p.clearRect(0, 0, AW, 60);
    title(p, 'Brétema', AW / 2, 44, { large: true, ramp: earned('platino') ? R.iron : R.cloth });
    dissolve(g, c, 0, 6, show);
    drawFog(g, this.mist, 35, this.t * 7);
    if (show < 1) return;
    const note = this.look.note ?? 'O que non contan os libros';
    text(g, note, AW / 2, 67, { align: 'center', outline: true });
    for (const s of [-1, 1]) for (let i = 0; i < 34; i++) {
      // Dos filetes de bronce que se gastan hacia fuera.
      if (i > 12 && bayer(i, 2) < (i - 12) / 24) continue;
      const x = AW / 2 + s * (78 + i);
      g.fillStyle = INK;
      g.fillRect(x, 65, 1, 1);
      g.fillStyle = i < 2 ? R.bronze[3] : R.bronze[2];
      g.fillRect(x, 64, 1, 1);
    }
    this.choices.forEach((o, i) => {
      const y = this.top(i), on = i === this.index;
      if (on) {
        // Una franja de sombra que se deshace, en vez de un marco.
        g.fillStyle = INK;
        for (let x = 0; x < 128; x++) for (let k = 0; k < 11; k++) if (1 - x / 128 > bayer(x, k)) g.fillRect(LEFT - 14 + x, y - 1 + k, 1, 1);
        cursor(g, LEFT - 9 + (Math.floor(this.t * 3) % 2), y + 4);
      }
      text(g, o.label, LEFT + (on ? 3 : 0), y + 8, { color: on ? C.gold : C.text, outline: true });
    });
    const w = this.look.cover!.world;
    if (w) {
      text(g, whereabouts(w), AW - 8, 165, { align: 'right', color: C.gold, outline: true });
      text(g, `Nv ${topLevel(w)}   ${played(w.time)}`, AW - 8, 176, { align: 'right', color: C.text, outline: true });
    }
    text(g, hints.touch ? 'Flechas y A, o toca' : `Flechas y Enter   M: ${audio.muted ? 'con' : 'sin'} sonido`, 8, 176, { color: C.dim, outline: true });
  }
  private sign: [HTMLCanvasElement, CanvasRenderingContext2D] | null = null;

  private drawList(g: CanvasRenderingContext2D): void {
    const high = this.box < 62;
    title(g, 'Brétema', AW / 2, high ? 24 : 42);
    if (this.look.note) text(g, this.look.note, AW / 2, high ? 38 : 60, { align: 'center', outline: true });
    panel(g, 70, this.box, 180, this.shown * this.row + 12);
    this.choices.forEach((c, i) => {
      if (!this.seen(i)) return;
      const y = this.top(i), on = i === this.index;
      if (on) cursor(g, 78 + (Math.floor(this.t * 3) % 2), y + 4);
      text(g, c.label, 88, y + 8, { color: on ? C.gold : C.text });
    });
    if (this.first > 0) text(g, '…', 242, this.box + 12, { align: 'right', color: C.dim });
    if (this.first + this.shown < this.choices.length) text(g, '…', 242, this.top(this.first + this.shown - 1) + 8, { align: 'right', color: C.dim });
    text(g, 'Enter: elegir   Esc: volver', AW / 2, 177, { align: 'center', color: C.dim, outline: true });
  }
}
