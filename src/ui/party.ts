/** Ficha del grupo en el mapa: nivel, técnicas y equipo, con el personaje vestido como lo lleva. */
import { audio } from '../audio/audio';
import { CHARACTERS } from '../data/characters';
import { bonus, GEAR, type Slot } from '../data/gear';
import { levelOf, MAX_LEVEL, xpAt } from '../data/progress';
import { SKILLS } from '../data/skills';
import { statsAt } from '../combat/unit';
import { choices, members, wear, type World } from '../save';
import { INK, R } from '../scenes/pixels';
import { battler, dress, outfitKey, SIZE, walker, type PoseId } from '../scenes/people';
import { HEADS } from '../scenes/sprites';
import { bar, C, cursor, panel, text, wrap } from './draw';
import type { Input } from './input';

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
  g.drawImage(img, cx - n / 2, cy - n / 2, n, n, x, y, n, n);
}

/** Parte del nivel ya recorrida, de 0 a 1. */
export function ratio(xp: number): number {
  const l = levelOf(xp);
  return l >= MAX_LEVEL ? 1 : (xp - xpAt(l)) / (xpAt(l + 1) - xpAt(l));
}

const SLOTS: [Slot, string][] = [['arma', 'Arma'], ['roupa', 'Ropa']];

export class PartySheet {
  private index = 0;
  /** Hueco de equipo elegido; -1 mientras se elige personaje. */
  private slot = -1;
  private t = 0;
  constructor(private w: World) {}

  private get ids(): string[] { return members(this.w); }

  /** Devuelve true al cerrarse. */
  update(dt: number, { keys, mouse }: Input): boolean {
    this.t += dt;
    const n = this.ids.length;
    if (mouse.clicked) {
      const i = Math.floor((mouse.y - 13) / 24);
      if (mouse.x < 96 && i >= 0 && i < n) { this.index = i; this.slot = -1; }
      else if (mouse.x > 98 && mouse.y > 107 && mouse.y < 137) {
        const s = mouse.y < 122 ? 0 : 1;
        if (this.slot === s) this.cycle(1);
        else this.slot = s;
      }
    }
    for (const k of keys) {
      audio.sfx(k === 'back' ? 'back' : k === 'ok' ? 'ok' : 'move');
      const d = k === 'up' || k === 'left' ? -1 : 1;
      if (this.slot < 0) {
        if (k === 'back') return true;
        if (k === 'ok') this.slot = 0;
        else if (k === 'left' || k === 'right') {
          // Cambia el orden de combate.
          const o = this.ids, j = this.index + d;
          if (o[j]) {
            [o[this.index], o[j]] = [o[j], o[this.index]];
            this.w.order = o;
            this.index = j;
          }
        }
        else this.index = (this.index + d + n) % n;
      } else if (k === 'back') this.slot = -1;
      else if (k === 'up' || k === 'down') this.slot = 1 - this.slot;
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
    const p = this.w.xp, id = this.ids[this.index], def = CHARACTERS[id], lv = levelOf(p[id]), worn = this.w.worn[id] ?? {}, s = statsAt(def, lv, worn);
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
      g.fillRect(12, 112, 76, 48);
      g.fillStyle = R.slate[2];
      g.fillRect(12, 150, 76, 10);
      const front = figure(id, 'front'), side = figure(id, this.slot === 0 ? (Math.floor(this.t * 1.4) % 2 ? 'strike' : 'windup') : 'idle0');
      g.drawImage(front, 30 - SIZE.x, 154 - SIZE.y);
      g.drawImage(side, 66 - SIZE.x, 154 - SIZE.y);
    }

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

    panel(g, 98, 55, 218, 49);
    def.learn.forEach(([at, skill], i) => {
      const y = 68 + i * 10, known = at <= lv, k = SKILLS[skill];
      text(g, k.name, 107, y, { color: known ? C.text : C.off });
      text(g, known ? `${k.mp} MP` : `Nivel ${at}`, 307, y, { align: 'right', color: known ? R.blue[3] : C.bronze });
    });

    panel(g, 98, 105, 218, 31, this.slot >= 0);
    SLOTS.forEach(([slot, label], i) => {
      const y = 118 + i * 12, piece = worn[slot] ? GEAR[worn[slot]!] : null, on = this.slot === i, more = choices(this.w, id, slot).length > 0;
      if (on) cursor(g, 103, y - 4);
      text(g, label, 110, y, { color: C.dim });
      text(g, piece?.name ?? (slot === 'arma' ? def.weapon.name : 'La de siempre'), 138, y, { color: on ? C.gold : more ? C.text : C.dim });
      if (on && more) text(g, '+', 130, y, { color: C.gold });
      const plus = piece ? bonus(piece.stats) : slot === 'arma' ? bonus({ atq: def.weapon.atq || undefined, mag: def.weapon.mag || undefined }) : '';
      text(g, plus, 309, y, { align: 'right', color: R.blue[3] });
    });

    panel(g, 98, 137, 218, 31);
    if (this.slot >= 0) {
      const gear = worn[SLOTS[this.slot][0]];
      wrap(gear ? GEAR[gear].desc : 'Lo que traía puesto.', 200).forEach((l, i) => text(g, l, 107, 150 + i * 10, { color: C.dim }));
    } else {
      const limit = SKILLS[def.limit];
      text(g, `${limit.name}:`, 107, 150, { color: C.gold });
      text(g, 'Especial', 307, 150, { align: 'right', color: C.low });
      text(g, `${limit.desc.split('. ')[0].replace(/\.$/, '')}.`, 107, 161, { color: C.dim });
    }
    text(g, this.slot < 0 ? 'Arriba y abajo: elegir   Izq. y der.: orden   Enter: equipo' : 'Izquierda y derecha: cambiar   Esc: listo', 160, 177, { align: 'center', color: C.dim });
  }
}
