import type { Battle, Action } from '../combat/battle';
import { alive, getStatus, knows, limitReady, type Unit } from '../combat/unit';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import type { TargetKind } from '../data/types';

export interface Entry {
  label: string;
  right?: string;
  desc: string;
  disabled?: boolean;
  /** Unidades señaladas mientras la entrada está seleccionada. */
  points?: string[];
  /** Especial cargado: se pinta distinto. */
  hot?: boolean;
  pick: () => void;
}

export interface Menu { title: string; entries: Entry[]; index: number }

/** Pila de menús de un turno. No dibuja; solo decide qué se puede elegir. */
export class TurnMenu {
  stack: Menu[] = [];

  constructor(private b: Battle, private actor: Unit, private commit: (a: Action) => void) {
    const lost = getStatus(actor, 'nameless'), skills = knows(actor);
    const special = limitReady(actor) ? SKILLS[actor.limit!] : null;
    const entries: Entry[] = [
      ...(special ? [{
        label: special.name, desc: special.desc, hot: true,
        pick: () => this.aim(special.target, (target) => ({ type: 'skill', skill: special.id, target })),
      }] : []),
      { label: 'Atacar', desc: SKILLS.attack.desc, pick: () => this.aim('enemy', (target) => ({ type: 'skill', skill: 'attack', target })) },
      { label: 'Habilidades', desc: lost ? 'No recuerda ninguna. Alguien tiene que llamarlo.' : skills.length ? 'Técnicas propias. Gastan MP.' : 'Todavía no conoce ninguna.', disabled: !skills.length, pick: () => this.skills() },
      ...(!lost && (b.naming || b.lost().length) ? [{ label: 'Llamar', desc: 'Por su nombre. Gasta el turno.', pick: () => this.call() }] : []),
      { label: 'Objetos', desc: 'Usa algo del zurrón.', disabled: !this.usable().length, pick: () => this.items() },
      { label: 'Defender', desc: SKILLS.defend.desc, pick: () => commit({ type: 'skill', skill: 'defend' }) },
      { label: 'Cambiar', desc: 'Cede el sitio a alguien de la reserva. Gasta el turno.', disabled: !b.reserve.some(alive), pick: () => this.swap() },
    ];
    this.open(lost ? '¿…?' : actor.name, entries);
  }

  get top(): Menu { return this.stack[this.stack.length - 1]; }

  private open(title: string, entries: Entry[]): void {
    this.stack.push({ title, entries, index: Math.max(0, entries.findIndex((e) => !e.disabled)) });
  }

  move(d: number): void {
    const n = this.top.entries.length;
    this.top.index = (this.top.index + d + n) % n;
  }

  pick(): void {
    const e = this.top.entries[this.top.index];
    if (e && !e.disabled) e.pick();
  }

  back(): void {
    if (this.stack.length > 1) this.stack.pop();
  }

  private usable(): string[] {
    return Object.keys(this.b.items).filter((id) => this.b.items[id] > 0);
  }

  private skills(): void {
    this.open('Habilidades', this.actor.skills.map((id) => {
      const s = SKILLS[id];
      return {
        label: s.name, right: s.mp ? `${s.mp} MP` : '', desc: s.desc, disabled: this.actor.mp < s.mp,
        pick: () => s.target === 'self' ? this.commit({ type: 'skill', skill: id })
          : this.aim(s.target, (target) => ({ type: 'skill', skill: id, target })),
      };
    }));
  }

  private call(): void {
    const n = this.b.naming, foe = this.b.enemies.find((e) => e.enemy!.boss);
    this.open('Llamar', [
      ...this.b.lost().map((u) => ({ label: u.name, points: this.b.field.includes(u) ? [u.id] : [], desc: 'Recuerda quién es, y con ello sus técnicas.', pick: () => this.commit({ type: 'call' as const, target: u.id }) })),
      ...(n && foe ? [{ label: 'Al soldado', right: '…', points: [foe.id], desc: 'Uno de los nombres de la lista tiene que ser el suyo.', pick: () => this.open('Llamarlo', n.names.map((name) => ({ label: name, points: [foe.id], desc: 'Si no es el suyo, se lo queda y se cura un poco.', pick: () => this.commit({ type: 'name' as const, name }) }))) }] : []),
    ]);
  }

  private items(): void {
    this.open('Objetos', this.usable().map((id) => {
      const item = ITEMS[id];
      return {
        label: item.name, right: `×${this.b.items[id]}`, desc: item.desc, disabled: !this.b.targets(item.target).length,
        pick: () => this.aim(item.target, (target) => ({ type: 'item', item: id, target: target! })),
      };
    }));
  }

  private swap(): void {
    this.open('Cambiar por', this.b.reserve.map((u) => ({
      label: u.name, right: `${u.hp} HP`, desc: alive(u) ? 'Entra y espera su turno.' : 'Está fuera de combate.', disabled: !alive(u),
      pick: () => this.commit({ type: 'swap', reserve: u.id }),
    })));
  }

  private aim(kind: TargetKind, make: (id?: string) => Action): void {
    const list = this.b.targets(kind);
    // Los de grupo no se eligen: se marcan todos y se confirma de una vez.
    if (kind === 'enemies' || kind === 'allies') {
      const foes = kind === 'enemies';
      return this.open(foes ? 'Contra todos' : 'Para todos', [{ label: foes ? 'Todos los enemigos' : 'Todo el grupo', desc: foes ? 'Alcanza a todos a la vez.' : 'Llega a todos los que están en el campo.', points: list.map((u) => u.id), pick: () => this.commit(make()) }]);
    }
    // Con un solo enemigo no hay nada que elegir.
    if (kind === 'enemy' && list.length === 1) return this.commit(make(list[0].id));
    this.open('¿A quién?', list.map((u) => ({
      label: u.name, right: `${u.hp}/${u.stats.hp}`, points: [u.id],
      desc: this.b.reserve.includes(u) ? 'Está en la reserva.' : 'Elige objetivo.',
      pick: () => this.commit(make(u.id)),
    })));
  }
}
