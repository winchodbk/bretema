/** Las partidas guardadas: cómo se enseña cada una, y la página «Partida» de la ficha del grupo. */
import { audio } from '../audio/audio';
import { whereabouts } from '../data/chapters';
import { levelOf } from '../data/progress';
import { load, members, SLOTS, type World } from '../save';
import { dress } from '../scenes/people';
import { INK, R } from '../scenes/pixels';
import { C, cursor, panel, text } from './draw';
import type { Input } from './input';
import { tr } from './lang';
import { face } from './party';
import { measure } from './pixelfont';

type G = CanvasRenderingContext2D;

/** Lo que puede pedir el menú. Lo pone main.ts, que es quien sabe cambiar de escena. */
export const system = {
  save: (_w: World, _slot: number): boolean => false,
  /** Deja la revisita y vuelve a la lista de capítulos. */
  leave: (): void => {},
  quit: (_w: World): void => {},
};

/** Tiempo jugado: «42 min» o «5 h 07 min». */
export function played(seconds: number): string {
  const m = Math.floor(seconds / 60), h = Math.floor(m / 60);
  return h ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`;
}
export const topLevel = (w: World): number => Math.max(...Object.values(w.xp).map(levelOf));

/** Una moneda de 5×5. */
export function coin(g: G, x: number, y: number): void {
  for (const [c, dx, dy, w, h] of [[INK, -1, 0, 7, 5], [INK, 0, -1, 5, 7], [R.bronze[2], 0, 1, 5, 3], [R.bronze[2], 1, 0, 3, 5], [R.bronze[3], 1, 1, 2, 2], [R.bronze[1], 3, 3, 1, 1]] as const) { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); }
}

/** La tarjeta de una partida: sitio, tiempo, grupo, nivel y monedas. */
export function saveCard(g: G, x: number, y: number, w: number, label: string, s: World | null, on: boolean): void {
  panel(g, x, y, w, 34, on);
  if (on) cursor(g, x + 6, y + 9);
  text(g, label, x + 14, y + 12, { color: C.bronze });
  const at = x + 20 + measure(tr(label));
  if (!s) return text(g, 'Vacío', at, y + 12, { color: C.off });
  text(g, whereabouts(s), at, y + 12, { color: on ? C.gold : C.text });
  text(g, played(s.time), x + w - 8, y + 12, { align: 'right', color: C.text });
  dress(s.worn);
  members(s).forEach((id, i) => face(g, id, x + 15 + i * 17, y + 17, 13));
  text(g, `Nv ${topLevel(s)}`, x + w - 46, y + 27, { align: 'right', color: C.dim });
  text(g, `${s.coins}`, x + w - 8, y + 27, { align: 'right', color: C.gold });
}

/** Tres huecos para guardar y, debajo, las salidas. */
export class SavePage {
  private index = 0;
  private slots = SLOTS.map((n) => load(n));
  /** Hueco ocupado a la espera de un segundo Enter. */
  private sure = -1;
  private note = '';
  constructor(private w: World, private can: boolean) {}

  private get exits(): { label: string; go: () => void }[] {
    return [...(this.w.revisit ? [{ label: 'Dejar el capítulo', go: () => system.leave() }] : []), { label: 'Volver al título', go: () => system.quit(this.w) }];
  }

  /** Devuelve true al volver a la lista. */
  update({ keys, mouse }: Input): boolean {
    const n = SLOTS.length + this.exits.length;
    if (mouse.clicked && mouse.x > 98) {
      const i = mouse.y < 132 ? Math.floor((mouse.y - 24) / 36) : SLOTS.length + Math.floor((mouse.y - 138) / 11);
      if (i >= 0 && i < n) { if (i !== this.index) this.sure = -1; this.index = i; this.pick(); }
    }
    for (const k of keys) {
      if (k === 'back') { audio.sfx('back'); return true; }
      if (k === 'ok') { this.pick(); continue; }
      audio.sfx('move');
      this.index = (this.index + (k === 'up' || k === 'left' ? n - 1 : 1)) % n;
      this.sure = -1;
      this.note = '';
    }
    return false;
  }

  private pick(): void {
    const i = this.index;
    if (i >= SLOTS.length) { audio.sfx('ok'); return this.exits[i - SLOTS.length].go(); }
    if (!this.can) { audio.sfx('back'); this.note = this.w.revisit ? 'Una revisita no cambia tu partida.' : 'Aquí todavía no se puede guardar.'; return; }
    if (this.slots[i] && this.sure !== i) { audio.sfx('move'); this.sure = i; this.note = 'Ya hay una partida. Enter otra vez para pisarla.'; return; }
    const ok = system.save(this.w, SLOTS[i]);
    audio.sfx(ok ? 'found' : 'back');
    this.note = ok ? 'Guardada. Se retoma al principio de este tramo.' : 'No se ha podido guardar.';
    this.slots[i] = load(SLOTS[i]);
    this.sure = -1;
  }

  draw(g: G, active: boolean): void {
    panel(g, 98, 4, 218, 18);
    text(g, whereabouts(this.w), 107, 16, { color: C.gold });
    if (this.can) text(g, played(this.w.time), 307, 16, { align: 'right' });
    this.slots.forEach((s, i) => saveCard(g, 98, 24 + i * 36, 218, `${i + 1}`, s, active && this.index === i));
    dress(this.w.worn);
    panel(g, 98, 132, 218, 36);
    this.exits.forEach((e, i) => {
      const y = 145 + i * 11, on = active && this.index === SLOTS.length + i;
      if (on) cursor(g, 105, y - 4);
      text(g, e.label, 113, y, { color: on ? C.gold : C.text });
    });
    text(g, !active ? 'Enter: guardar o salir   Esc: cerrar' : this.note || (this.index < SLOTS.length ? 'Enter: guardar aquí   Esc: volver' : this.can ? 'Enter: salir, guardando   Esc: volver' : 'Enter: salir   Esc: volver'), 160, 177, { align: 'center', color: this.note ? C.gold : C.dim });
  }
}
