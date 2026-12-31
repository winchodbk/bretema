/** El puesto del Afiador: comprar, ponerse lo comprado y vender lo que sobra. */
import { audio } from '../audio/audio';
import { statsAt } from '../combat/unit';
import { CHARACTERS } from '../data/characters';
import { fits, GEAR, perks, SLOTS } from '../data/gear';
import { ITEMS } from '../data/items';
import { levelOf } from '../data/progress';
import { stall, type Shop, type ShopId } from '../data/shops';
import { members, wear, type World } from '../save';
import { dress, walker } from '../scenes/people';
import { blit, INK, R } from '../scenes/pixels';
import { C, cursor, panel, text, wrap } from './draw';
import { tr } from './lang';
import type { Input } from './input';
import { face } from './party';

interface Row { id: string; name: string; right: string; price: number; gear: boolean; dim: boolean }
const VISIBLE = 9;

export class ShopSheet {
  private index = 0;
  private selling = false;
  private note = '';
  private t = 0;
  private stock: Shop;
  private man = walker('afiador', 'down', 0);
  constructor(private w: World, id: ShopId) { this.stock = stall(id); }

  /** Lo que se puede llevar alguien del grupo, y quien sea. */
  private get rows(): Row[] {
    const w = this.w, ids = members(w);
    if (this.selling) return [
      ...Object.keys(w.items).filter((id) => w.items[id] > 0 && ITEMS[id]).map((id): Row => ({ id, name: ITEMS[id].name, right: `×${w.items[id]}`, price: Math.floor(ITEMS[id].price / 2), gear: false, dim: false })),
      ...w.owned.filter((id) => !this.wearer(id)).map((id): Row => ({ id, name: GEAR[id].name, right: '', price: Math.floor(GEAR[id].price / 2), gear: true, dim: false })),
    ];
    return [
      ...this.stock.goods.map((id): Row => ({ id, name: ITEMS[id].name, right: w.items[id] ? `×${w.items[id]}` : '', price: ITEMS[id].price, gear: false, dim: w.coins < ITEMS[id].price })),
      ...this.stock.gear.filter((id) => !GEAR[id].who || ids.includes(GEAR[id].who!)).map((id): Row => ({ id, name: GEAR[id].name, right: w.owned.includes(id) ? 'Tuyo' : '', price: GEAR[id].price, gear: true, dim: !w.owned.includes(id) && w.coins < GEAR[id].price })),
    ];
  }
  private wearer(id: string): string | undefined { return Object.keys(this.w.worn).find((who) => Object.values(this.w.worn[who]).includes(id)); }

  /** Devuelve true al cerrarse. */
  update(dt: number, { keys, mouse }: Input): boolean {
    this.t += dt;
    const n = Math.max(1, this.rows.length);
    if (mouse.clicked) {
      const i = Math.floor((mouse.y - 32) / 11);
      if (mouse.y < 26 && mouse.x < 96) this.turn(mouse.x >= 50);
      else if (mouse.x < 176 && i >= 0 && i < VISIBLE) {
        const to = this.first + i;
        if (to === this.index) this.pick();
        else if (to < n) { this.index = to; this.note = ''; }
      }
    }
    for (const k of keys) {
      if (k === 'back') { audio.sfx('back'); return true; }
      if (k === 'ok') this.pick();
      else {
        audio.sfx('move');
        if (k === 'left' || k === 'right') this.turn(k === 'right');
        else this.index = (this.index + (k === 'up' ? -1 : 1) + n) % n;
        this.note = '';
      }
    }
    return false;
  }
  private turn(selling: boolean): void { this.selling = selling; this.index = 0; this.note = ''; }
  private get first(): number { return Math.max(0, Math.min(this.index - 4, this.rows.length - VISIBLE)); }

  private pick(): void {
    const r = this.rows[this.index], w = this.w;
    if (!r) return;
    if (this.selling) {
      if (r.gear) w.owned = w.owned.filter((id) => id !== r.id);
      else w.items[r.id]--;
      w.coins += r.price;
      this.note = `Vendes ${r.name} por ${r.price}.`;
      this.index = Math.min(this.index, Math.max(0, this.rows.length - 1));
      return audio.sfx('coin');
    }
    if (r.gear && w.owned.includes(r.id)) {
      const g = GEAR[r.id], who = g.who ?? members(w).find((id) => !w.worn[id]?.accesorio) ?? 'breixo', on = this.wearer(r.id);
      if (on) { this.note = `Ya lo lleva ${CHARACTERS[on].name}.`; return audio.sfx('back'); }
      wear(w, who, g.slot, r.id);
      dress(w.worn);
      this.note = `${CHARACTERS[who].name} se lo pone.`;
      return audio.sfx('ok');
    }
    if (w.coins < r.price) { this.note = 'No te llega.'; return audio.sfx('back'); }
    w.coins -= r.price;
    if (r.gear) w.owned.push(r.id);
    else w.items[r.id] = (w.items[r.id] ?? 0) + 1;
    this.note = r.gear ? 'Tuyo. Enter otra vez para ponérselo.' : `Te llevas ${r.name}.`;
    audio.sfx('coin');
  }

  draw(g: CanvasRenderingContext2D): void {
    const w = this.w, rows = this.rows, first = this.first, now = rows[this.index];
    g.fillStyle = INK;
    g.fillRect(0, 0, 320, 180);
    // Toldo a rayas sobre todo el puesto.
    for (let x = 0; x < 320; x += 16) {
      g.fillStyle = (x / 16) % 2 ? R.cloth[4] : R.red[2];
      g.fillRect(x, 0, 16, 7);
      g.fillRect(x + 2, 7, 12, 2);
      g.fillStyle = (x / 16) % 2 ? R.cloth[2] : R.red[1];
      g.fillRect(x, 5, 16, 1);
    }
    text(g, 'Comprar', 12, 22, { color: this.selling ? C.off : C.gold });
    text(g, 'Vender', 60, 22, { color: this.selling ? C.gold : C.off });
    text(g, `${w.coins} monedas`, 312, 22, { align: 'right', color: C.gold });
    panel(g, 4, 27, 172, 108);
    if (!rows.length) text(g, 'Nada que vender.', 16, 44, { color: C.dim });
    rows.slice(first, first + VISIBLE).forEach((r, i) => {
      const y = 40 + i * 11, on = first + i === this.index;
      if (on) { g.fillStyle = R.slate[1]; g.fillRect(8, y - 8, 164, 11); cursor(g, 9 + (Math.floor(this.t * 3) % 2), y - 4); }
      text(g, r.name, 18, y, { color: r.dim ? C.off : on ? C.gold : r.gear ? C.text : R.blue[3] });
      text(g, r.right === 'Tuyo' ? r.right : `${r.price}`, 169, y, { align: 'right', color: r.right === 'Tuyo' ? C.heal : r.dim ? C.off : C.dim });
    });
    if (first + VISIBLE < rows.length && Math.floor(this.t * 2) % 2) { g.fillStyle = C.gold; for (let k = 0; k < 3; k++) g.fillRect(87 + k, 130 + k, 7 - k * 2, 1); }

    panel(g, 178, 27, 138, 108);
    if (now?.gear) this.drawGear(g, now.id);
    else {
      blit(g, this.man, 247 - 40, 92 - 50);
      if (now) wrap(tr(ITEMS[now.id].desc), 124).forEach((l, i) => text(g, l, 186, 108 + i * 10, { color: C.dim, raw: true }));
      if (now) text(g, `${now.price} monedas`, 186, 41, { color: C.gold });
      if (now?.right) text(g, `Tienes ${now.right.slice(1)}`, 308, 41, { align: 'right', color: C.dim });
    }
    panel(g, 4, 137, 312, 28);
    const line = this.note || (now?.gear ? GEAR[now.id].desc : 'Mira sin miedo. Tocar también es gratis.');
    text(g, line, 12, 149, { color: this.note ? C.gold : C.text });
    if (now?.gear) text(g, perks(GEAR[now.id]), 12, 160, { color: R.blue[3], raw: true });
    text(g, 'Izq. y der.: comprar o vender   Enter: elegir   Esc: salir', 160, 176, { align: 'center', color: C.dim });
  }

  /** A quién le va, y qué cambia respecto a lo que lleva. */
  private drawGear(g: CanvasRenderingContext2D, id: string): void {
    const w = this.w, it = GEAR[id], ids = members(w).filter((who) => fits(it, who));
    text(g, tr(SLOTS.find(([s]) => s === it.slot)![1]) + tr(it.who ? ` de ${CHARACTERS[it.who].name}` : ' para cualquiera'), 186, 41, { color: C.gold, raw: true });
    text(g, `${GEAR[id].price} monedas`, 186, 51, { color: C.dim });
    ids.slice(0, it.who ? 1 : 6).forEach((who, i) => {
      const lv = levelOf(w.xp[who]), worn = w.worn[who] ?? {}, a = statsAt(CHARACTERS[who], lv, worn), b = statsAt(CHARACTERS[who], lv, { ...worn, [it.slot]: id });
      if (!it.who) {
        const x = 186 + (i % 3) * 42, y = 58 + Math.floor(i / 3) * 36;
        face(g, who, x + 8, y, 18);
        if (worn.accesorio) text(g, worn.accesorio === id ? 'Lo lleva' : 'Otro', x + 17, y + 28, { align: 'center', color: C.off });
        return;
      }
      face(g, who, 188, 58, 24);
      (['hp', 'mp', 'atq', 'def', 'mag', 'vel'] as const).forEach((k, j) => {
        const x = 186 + (j % 2) * 64, y = 97 + Math.floor(j / 2) * 11, d = b[k] - a[k];
        text(g, `${k.toUpperCase()} ${b[k]}`, x, y, { color: C.dim });
        if (d) text(g, `${d > 0 ? '+' : ''}${d}`, x + 60, y, { align: 'right', color: d > 0 ? C.heal : C.low });
      });
      const old = worn[it.slot];
      wrap(tr(`Lleva: ${old ? GEAR[old].name : it.slot === 'arma' ? CHARACTERS[who].weapon.name : 'nada'}`), 88).forEach((l, j) => text(g, l, 220, 66 + j * 10, { color: C.dim, raw: true }));
    });
  }
}
