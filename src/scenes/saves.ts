/** Elegir una partida guardada: para seguirla, o para poner otra encima. */
import { audio } from '../audio/audio';
import { load, SLOTS, type World } from '../save';
import { title } from '../ui/capitals';
import { C, text } from '../ui/draw';
import type { Input } from '../ui/input';
import { saveCard } from '../ui/saves';
import { AW } from './backdrop';
import { Cover } from './cover';
import type { Scene } from './scene';

const TOP = 30, ROW = 35;
export class SavesScene implements Scene {
  private index = 0;
  private sure = -1;
  private cover = new Cover();
  private rows: { slot: number; label: string; world: World | null }[];
  /** `into`: se busca hueco donde guardar; el automático no cuenta. */
  constructor(private input: Input, private into: boolean, private pick: (slot: number, w: World | null) => void, private back: () => void) {
    this.rows = [...(into ? [] : [0]), ...SLOTS].map((slot) => ({ slot, label: slot ? `${slot}` : 'Automática', world: load(slot) }));
    if (!into) this.index = Math.max(0, this.rows.findIndex((r) => r.world));
  }
  update(dt: number): void {
    this.cover.update(dt);
    const { keys, mouse } = this.input, n = this.rows.length, over = Math.floor((mouse.y - TOP) / ROW), on = over >= 0 && over < n, was = this.index;
    if (on && (mouse.moved || mouse.clicked)) this.index = over;
    for (const k of keys) {
      if (k === 'back') { audio.sfx('back'); return this.back(); }
      if (k === 'up') this.index = (this.index + n - 1) % n;
      if (k === 'down') this.index = (this.index + 1) % n;
    }
    if (this.index !== was) { audio.sfx('move'); this.sure = -1; }
    if (mouse.clicked && !on) return this.back();
    if (!keys.includes('ok') && !mouse.clicked) return;
    const r = this.rows[this.index];
    if (!this.into && !r.world) return audio.sfx('back');
    if (this.into && r.world && this.sure !== this.index) { this.sure = this.index; return audio.sfx('move'); }
    audio.sfx('ok');
    this.pick(r.slot, r.world);
  }
  draw(g: CanvasRenderingContext2D): void {
    this.cover.draw(g);
    title(g, this.into ? 'Guardar' : 'Cargar', AW / 2, 21);
    this.rows.forEach((r, i) => saveCard(g, 20, TOP + i * ROW, 280, r.label, r.world, i === this.index));
    text(g, this.sure >= 0 ? 'Ya hay una partida. Enter otra vez para pisarla.' : this.into ? 'Enter: guardar aquí   Esc: volver' : 'Enter: cargar   Esc: volver', AW / 2, 177, { align: 'center', color: this.sure >= 0 ? C.gold : C.dim, outline: true });
  }
}
