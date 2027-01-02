/** Ficha del grupo en el mapa: nivel, técnicas y equipo, con el personaje vestido como lo lleva. */
import { tr } from './lang';
import { audio } from '../audio/audio';
import { CHARACTERS } from '../data/characters';
import { bonus, GEAR, perks, SLOTS } from '../data/gear';
import { levelOf, MAX_LEVEL, xpAt } from '../data/progress';
import { SKILLS } from '../data/skills';
import { statsAt } from '../combat/unit';
import { choices, members, wear, type World } from '../save';
import { blit, crop, INK, R } from '../scenes/pixels';
import { battler, dress, outfitKey, SIZE, walker, type PoseId } from '../scenes/people';
import { HEADS } from '../scenes/sprites';
import { bar, C, cursor, panel, text } from './draw';
import { measure } from './pixelfont';
import type { Input } from './input';
import { coin, SavePage } from './saves';

type G = CanvasRenderingContext2D;
const drawn = new Map<string, HTMLCanvasElement>();
function figure(id: string, pose: PoseId | 'front'): HTMLCanvasElement {
  const key = `${outfitKey(id)}|${pose}`;
  if (!drawn.has(key)) drawn.set(key, pose === 'front' && id !== 'pincheroto' ? walker(id, 'down', 0) : battler(id, pose === 'front' ? 'idle0' : pose));
  return drawn.get(key)!;
}

export function face(g: G, id: string, x: number, y: number, n: number): void {
  const [cx, cy] = HEADS[id], img = figure(id, 'idle0');
  g.fillStyle = INK;
  g.fillRect(x - 1, y - 1, n + 2, n + 2);
  g.fillStyle = R.slate[2];
  g.fillRect(x, y, n, n);
  crop(g, img, cx, cy, n, x, y);
}

/** Parte del nivel ya recorrida, de 0 a 1. */
export function ratio(xp: number): number {
  const l = levelOf(xp);
  return l >= MAX_LEVEL ? 1 : (xp - xpAt(l)) / (xpAt(l + 1) - xpAt(l));
}

export class PartySheet {
  private index = 0;
  /** Hueco de equipo elegido; -1 mientras se elige personaje. */
  private slot = -1;
  private t = 0;
  /** Página de guardar y salir: la última fila de la lista. */
  private page: SavePage;
  private inside = false;
  constructor(private w: World, can: boolean) { this.page = new SavePage(w, can); }
  private get last(): boolean { return this.index === this.ids.length; }

  private get ids(): string[] { return members(this.w); }

  /** Devuelve true al cerrarse. */
  update(dt: number, { keys, mouse }: Input): boolean {
    this.t += dt;
    const n = this.ids.length;
    if (this.inside && !(mouse.clicked && mouse.x < 96)) {
      if (this.page.update({ keys, mouse } as Input)) this.inside = false;
      return false;
    }
    if (mouse.clicked && this.last && mouse.x > 98) { this.inside = true; return false; }
    if (mouse.clicked && mouse.x < 96 && mouse.y > 156 && mouse.y < 170) {
      audio.sfx('ok');
      this.index = n;
      this.slot = -1;
      this.inside = true;
      return false;
    }
    if (mouse.clicked) {
      const i = Math.floor((mouse.y - 13) / 24);
      if (mouse.x < 96 && i >= 0 && i < n) { this.index = i; this.slot = -1; this.inside = false; }
      else if (mouse.x > 98 && mouse.y > 102 && mouse.y < 140) {
        const s = Math.min(3, Math.floor((mouse.y - 103) / 9));
        if (this.slot === s) this.cycle(1);
        else this.slot = s;
      }
    }
    for (const k of keys) {
      audio.sfx(k === 'back' ? 'back' : k === 'ok' ? 'ok' : 'move');
      const d = k === 'up' || k === 'left' ? -1 : 1;
      if (this.slot < 0) {
        if (k === 'back') return true;
        if (k === 'ok' && this.last) { this.inside = true; return false; }
        if (k === 'ok') this.slot = 0;
        else if (k === 'left' || k === 'right') {
          // Cambia el orden de combate.
          const o = this.ids, j = this.index + d;
          if (o[j] && !this.last) {
            [o[this.index], o[j]] = [o[j], o[this.index]];
            this.w.order = o;
            this.index = j;
          }
        }
        else this.index = (this.index + d + n + 1) % (n + 1);
      } else if (k === 'back') this.slot = -1;
      else if (k === 'up' || k === 'down') this.slot = (this.slot + d + SLOTS.length) % SLOTS.length;
      else this.cycle(d);
    }
    return false;
  }

  /** Siguiente pieza disponible; también quedarse con lo de siempre. */
  private cycle(d: number): void {
    const id = this.ids[this.index], [slot] = SLOTS[this.slot], list = [undefined, ...choices(this.w, id, slot)];
    wear(this.w, id, slot, list[(list.indexOf(this.w.worn[id]?.[slot]) + d + list.length) % list.length]);
    dress(this.w.worn);
  }

  draw(g: G): void {
    const p = this.w.xp, last = this.last, id = this.ids[last ? 0 : this.index], def = CHARACTERS[id], lv = levelOf(p[id]), worn = this.w.worn[id] ?? {}, s = statsAt(def, lv, worn);
    g.fillStyle = INK;
    g.fillRect(0, 0, 320, 180);
    panel(g, 4, 4, 92, 164);
    this.ids.forEach((who, i) => {
      const y = 11 + i * 24;
      face(g, who, 20, y, 18);
      if (i === this.index) cursor(g, 9, y + 9);
      text(g, CHARACTERS[who].name, 43, y + 8, { color: i === this.index ? C.gold : C.text });
      text(g, `Nv ${levelOf(p[who])}`, 43, y + 18, { color: C.dim });
      if (i > 3) text(g, 'Res.', 91, y + 18, { color: C.bronze, align: 'right' });
    });
    if (this.ids.length < 5) {
      // De cuerpo entero; al mirar las armas, la enseña.
      g.fillStyle = R.slate[1];
      g.fillRect(12, 104, 76, 48);
      g.fillStyle = R.slate[2];
      g.fillRect(12, 142, 76, 10);
      const front = figure(id, 'front'), side = figure(id, this.slot === 0 ? (Math.floor(this.t * 1.4) % 2 ? 'strike' : 'windup') : 'idle0');
      blit(g, front, 30 - SIZE.x, 146 - SIZE.y);
      blit(g, side, 66 - SIZE.x, 146 - SIZE.y);
    }

    if (last) cursor(g, 9, 159);
    text(g, 'Partida', 16, 163, { color: last ? C.gold : C.text });
    text(g, `${this.w.coins}`, 90, 163, { align: 'right', color: C.gold });
    coin(g, 82 - measure(`${this.w.coins}`), 157);
    if (last) return this.page.draw(g, this.inside);
    panel(g, 98, 4, 218, 50);
    text(g, def.name, 107, 17, { color: C.gold });
    text(g, `${def.role}, nivel ${lv}`, 307, 17, { align: 'right', color: C.dim });
    bar(g, 107, 21, 120, ratio(p[id]), R.bronze);
    text(g, lv >= MAX_LEVEL ? 'Nivel máximo' : `Faltan ${xpAt(lv + 1) - p[id]}`, 307, 28, { align: 'right', color: C.dim });
    const stats: [string, number][] = [['HP', s.hp], ['MP', s.mp], ['ATQ', s.atq], ['DEF', s.def], ['MAG', s.mag], ['VEL', s.vel]];
    stats.forEach(([k, v], i) => {
      const x = 107 + (i % 3) * 68, y = 38 + Math.floor(i / 3) * 10;
      text(g, k, x, y, { color: C.dim });
      text(g, `${v}`, x + 46, y, { align: 'right' });
    });

    panel(g, 98, 55, 218, 46);
    def.learn.forEach(([at, skill], i) => {
      const x = 107 + (i % 2) * 105, y = 65 + Math.floor(i / 2) * 8, known = at <= lv, k = SKILLS[skill];
      text(g, k.name, x, y, { color: known ? C.text : C.off });
      text(g, known ? `${k.mp}` : `Nv ${at}`, x + 97, y, { align: 'right', color: known ? R.blue[3] : C.bronze });
    });

    panel(g, 98, 102, 218, 39, this.slot >= 0);
    SLOTS.forEach(([slot, label], i) => {
      const y = 112 + i * 9, piece = worn[slot] ? GEAR[worn[slot]!] : null, on = this.slot === i, more = choices(this.w, id, slot).length > 0;
      if (on) cursor(g, 101, y - 4);
      text(g, label, 108, y, { color: C.dim });
      const none = slot === 'arma' ? def.weapon.name : slot === 'roupa' ? 'La de siempre' : 'Nada';
      text(g, piece?.name ?? none, 163, y, { color: on ? C.gold : more ? C.text : C.dim });
      if (more) text(g, '+', 155, y, { color: on ? C.gold : C.bronze });
      if (on && more) { g.fillStyle = C.gold; for (let k = 0; k < 3; k++) { g.fillRect(302 - k, y - 5 + k, 1, 5 - k * 2); g.fillRect(308 + k, y - 5 + k, 1, 5 - k * 2); } }
    });

    panel(g, 98, 142, 218, 26);
    if (this.slot >= 0) {
      const slot = SLOTS[this.slot][0], gear = worn[slot];
      text(g, gear ? GEAR[gear].desc : 'Lo que traía puesto.', 107, 153, { color: C.dim });
      text(g, gear ? perks(GEAR[gear]) : slot === 'arma' ? bonus({ atq: def.weapon.atq || undefined, mag: def.weapon.mag || undefined }) : '', 107, 163, { color: R.blue[3], raw: true });
    } else {
      const limit = SKILLS[def.limit];
      text(g, `${limit.name}:`, 107, 153, { color: C.gold });
      text(g, 'Especial', 307, 153, { align: 'right', color: C.low });
      text(g, `${tr(limit.desc).split('. ')[0].replace(/\.$/, '')}.`, 107, 163, { color: C.dim, raw: true });
    }
    text(g, this.slot < 0 ? 'Arriba y abajo: elegir   Izq. y der.: orden   Enter: equipo' : 'Izquierda y derecha: cambiar   Esc: listo', 160, 177, { align: 'center', color: C.dim });
  }
}
