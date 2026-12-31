import { CHARACTERS } from '../data/characters';
import type { Outfit } from '../data/gear';
import { ENEMIES } from '../data/enemies';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import type { Encounter, Skill, StatusId, TargetKind } from '../data/types';
import { affinity, BLIND_HIT, rollDamage, type Affinity } from './formulas';
import type { Rng } from './rng';
import { alive, delay, enemyUnit, getStatus, knows, limitReady, LOW, partyUnit, type Unit } from './unit';

export const FIELD_SIZE = 4;

export type Action =
  | { type: 'skill'; skill: string; target?: string }
  | { type: 'item'; item: string; target: string }
  | { type: 'swap'; reserve: string }
  /** A un compañero que ha perdido el nombre. */
  | { type: 'call'; target: string }
  /** Al enemigo, por el suyo. */
  | { type: 'name'; name: string };

/** Respuesta a cada golpe de un ataque enemigo; null si no se acertó. */
export type Reaction = 'parry' | 'dodge' | null;
/** MP que devuelve cada golpe parado. */
export const PARRY_MP = 2;
/** Que lo llamen a uno por su nombre también da fuerzas. Equivocarse con el de otro, a él: fracción de sus HP. */
export const CALL_MP = 8, WRONG_NAME = 0.06;
/** Parte de su turno que pierde un enemigo al recibir su debilidad. Una vez por turno suyo, y sin turnos de regalo para nadie. */
export const STAGGER = 0.35, STAGGER_BOSS = 0.2;

/** Lo que trae el grupo de fuera. Sin ello, vale lo del encuentro. */
export interface Loadout { levels?: Record<string, number>; items?: Record<string, number>; worn?: Record<string, Outfit> }

/** Lo ocurrido, en orden. La escena lo reproduce; el motor no sabe nada de dibujo. */
export type BattleEvent =
  | { type: 'act'; unit: string; label: string; skill?: string; targets: string[]; mp: number; echo?: boolean }
  | { type: 'damage'; target: string; amount: number; hp: number; crit: boolean; affinity: Affinity; poison?: boolean }
  | { type: 'heal'; target: string; amount: number; hp: number }
  | { type: 'mp'; target: string; amount: number; mp: number }
  | { type: 'miss'; target: string }
  | { type: 'status'; target: string; status: StatusId; on: boolean }
  | { type: 'parry'; unit: string; mp: number }
  | { type: 'dodge'; unit: string }
  | { type: 'brace'; unit: string }
  | { type: 'cover'; unit: string; target: string }
  | { type: 'ko'; unit: string }
  | { type: 'revive'; unit: string; hp: number }
  | { type: 'charged'; unit: string }
  | { type: 'stagger'; unit: string }
  | { type: 'phase'; unit: string; text: string }
  | { type: 'join'; unit: string; hp: number }
  | { type: 'relief'; slot: number; out: string; in: string }
  | { type: 'swap'; slot: number; out: string; in: string }
  | { type: 'message'; text: string; warning?: boolean }
  | { type: 'end'; result: 'victory' | 'defeat' };

/** Si se llega con menos gente de la prevista: fuerza y vida, según cuántos sean. Seis es la medida. */
const FORCE = [0, 0.4, 0.52, 0.68, 0.82, 0.93, 1], LIFE = [0, 0.25, 0.42, 0.6, 0.78, 0.92, 1];
const ease = (table: number[], n: number, meant?: number): number => (meant ? Math.min(1, table[Math.min(6, n)] / table[meant]) : 1);

export class Battle {
  readonly field: Unit[];
  readonly reserve: Unit[];
  readonly enemies: Unit[];
  readonly items: Record<string, number>;
  now = 0;
  actor: Unit | null = null;
  result: 'victory' | 'defeat' | null = null;

  /** Se ganó llamándolo por su nombre. */
  named = false;
  readonly naming: Encounter['naming'];

  private doomed: boolean;
  /** Reacciones al ataque enemigo en curso. */
  private reactions: Reaction[] = [];
  private accuracy = 0;
  private rescue: Encounter['rescue'] | null;
  private level: number;

  constructor(encounter: Encounter, private rng: Rng, order: string[] = encounter.party, private kit: Loadout = {}) {
    this.level = encounter.level;
    this.naming = encounter.naming;
    const party = order.map((id) => this.recruit(id));
    this.field = party.slice(0, FIELD_SIZE);
    this.reserve = party.slice(FIELD_SIZE);
    this.enemies = encounter.enemies.map((id, i) => enemyUnit(ENEMIES[id], i, (encounter.power ?? 1) * ease(FORCE, order.length, encounter.crowd), (encounter.bulk ?? encounter.power ?? 1) * ease(LIFE, order.length, encounter.crowd)));
    // Enemigos repetidos: A, B, C…
    for (const e of this.enemies) {
      const same = this.enemies.filter((x) => x.enemy === e.enemy);
      if (same.length > 1) e.name = `${e.enemy!.name} ${'ABCDEF'[same.indexOf(e)]}`;
    }
    this.items = { ...(kit.items ?? encounter.items) };
    this.doomed = !!encounter.doomed;
    this.rescue = encounter.rescue ?? null;
    if (this.doomed) for (const u of party) u.skills = [];
  }

  private recruit(id: string): Unit {
    return partyUnit(CHARACTERS[id], this.kit.levels?.[id] ?? this.level, this.kit.worn?.[id]);
  }

  get party(): Unit[] {
    return [...this.field, ...this.reserve];
  }

  unit(id: string): Unit {
    const u = [...this.party, ...this.enemies].find((x) => x.id === id);
    if (!u) throw new Error(`Unidad desconocida: ${id}`);
    return u;
  }

  /**
   * Quién ocupa cada turno pendiente. El hueco de un caído lo hereda el primer
   * suplente en pie, y conserva el instante en que le tocaba al caído.
   */
  private slots(): { unit: Unit; t: number; relieves: number }[] {
    const out = [...this.field, ...this.enemies].filter((u) => alive(u) && !u.enemy?.inert).map((unit) => ({ unit, t: unit.t, relieves: -1 }));
    const bench = this.reserve.filter(alive);
    this.field
      .map((unit, slot) => ({ slot, t: Math.max(unit.t, this.now), down: !alive(unit) }))
      .filter((f) => f.down)
      .sort((a, b) => a.t - b.t)
      .forEach((f, i) => {
        if (!bench[i]) return;
        // Sin nadie en pie en el campo, el primer relevo no puede esperar.
        const t = i === 0 && !this.field.some(alive) ? this.now : f.t;
        out.push({ unit: bench[i], t, relieves: f.slot });
      });
    return out;
  }

  /** Orden previsto de los próximos turnos, empezando por el actual. */
  upcoming(count: number): Unit[] {
    const line = this.slots().map((s) => ({ unit: s.unit, t: s.t }));
    const out: Unit[] = [];
    while (out.length < count && line.length) {
      const next = this.earliest(line);
      out.push(next.unit);
      next.t += delay(next.unit);
    }
    return out;
  }

  private earliest<T extends { unit: Unit; t: number }>(line: T[]): T {
    return line.reduce((a, b) => (b.t < a.t || (b.t === a.t && b.unit === this.actor) ? b : a));
  }

  /** Pasa al siguiente turno: relevo si hace falta y efectos de inicio de turno. */
  advance(): BattleEvent[] {
    const ev: BattleEvent[] = [];
    this.actor = null;
    while (!this.result) {
      const next = this.earliest(this.slots());
      const u = next.unit;
      this.now = Math.max(this.now, next.t);
      u.t = this.now;
      if (next.relieves >= 0) {
        const out = this.exchange(next.relieves, u);
        ev.push({ type: 'relief', slot: next.relieves, out: out.id, in: u.id });
      }
      this.startTurn(u, ev);
      if (this.result) break;
      if (alive(u)) {
        this.actor = u;
        break;
      }
    }
    return ev;
  }

  private exchange(slot: number, incoming: Unit): Unit {
    const out = this.field[slot];
    this.reserve[this.reserve.indexOf(incoming)] = out;
    this.field[slot] = incoming;
    return out;
  }

  private startTurn(u: Unit, ev: BattleEvent[]): void {
    u.staggered = false;
    // La cobertura dura hasta que vuelve a tocarle a quien cubre.
    for (const ally of this.party) {
      const c = getStatus(ally, 'cover');
      if (c?.sourceId === u.id) this.clear(ally, 'cover', ev);
    }
    // Si ya nadie se acuerda de nada, no queda quien llame: alguien tiene que acordarse solo.
    if (u.side === 'party' && getStatus(u, 'nameless') && !this.party.some((x) => alive(x) && !getStatus(x, 'nameless'))) this.clear(u, 'nameless', ev);
    this.tick(u, ['defend', 'defUp', 'taunt'], ev);
    if (u.regen.hp && u.hp < u.stats.hp) this.heal(u, Math.max(1, Math.round(u.stats.hp * u.regen.hp)), ev);
    if (u.regen.mp && u.mp < u.stats.mp) {
      const amount = Math.min(u.stats.mp - u.mp, Math.max(1, Math.round(u.stats.mp * u.regen.mp)));
      u.mp += amount;
      ev.push({ type: 'mp', target: u.id, amount, mp: u.mp });
    }
    const poison = getStatus(u, 'poison');
    if (poison) {
      this.hurt(u, poison.value, { crit: false, affinity: null, poison: true }, ev);
      if (alive(u)) this.tick(u, ['poison'], ev);
    }
    const drain = u.enemy?.drain, sources = drain ? this.enemies.filter((e) => alive(e) && e.enemy!.id === drain.from).length : 0;
    if (drain && sources && alive(u) && u.hp < u.stats.hp) {
      ev.push({ type: 'message', text: drain.line });
      this.heal(u, drain.amount * sources, ev);
    }
    if (alive(u)) this.echo(u, ev);
    if (this.result) return;
  }

  /** La criatura llamada repite su golpe a la mitad y se va. */
  private echo(u: Unit, ev: BattleEvent[]): void {
    if (!u.echo) return;
    const { skill, target } = u.echo, s = SKILLS[skill];
    u.echo = undefined;
    const foes = this.targets('enemies', u);
    const hit = s.target === 'enemies' ? foes : [foes.find((f) => f.id === target) ?? foes[0]];
    ev.push({ type: 'act', unit: u.id, label: s.name, skill, targets: hit.map((t) => t.id), mp: u.mp, echo: true });
    for (const t of hit) {
      const { amount, crit } = rollDamage(u, t, s, this.rng);
      this.hurt(t, Math.max(1, Math.round(amount / 2)), { crit, affinity: affinity(t, s.element) }, ev);
    }
  }

  private tick(u: Unit, ids: StatusId[], ev: BattleEvent[]): void {
    for (const s of [...u.statuses]) {
      if (ids.includes(s.id) && --s.turns <= 0) this.clear(u, s.id, ev);
    }
  }

  private clear(u: Unit, id: StatusId, ev: BattleEvent[]): void {
    if (!getStatus(u, id)) return;
    u.statuses = u.statuses.filter((s) => s.id !== id);
    ev.push({ type: 'status', target: u.id, status: id, on: false });
  }

  /** Objetivos válidos para el actor. En habilidades enemigas, "enemy" es el grupo. */
  targets(kind: TargetKind, user: Unit | null = this.actor): Unit[] {
    if (!user) return [];
    const mine = user.side === 'party' ? this.field : this.enemies;
    const foes = user.side === 'party' ? this.enemies : this.field;
    switch (kind) {
      case 'enemy':
      case 'enemies': return foes.filter(alive);
      case 'allies':
      case 'ally': return mine.filter(alive);
      case 'otherAlly': return mine.filter((u) => alive(u) && u !== user);
      case 'self': return [user];
      case 'fallen': return this.party.filter((u) => !alive(u));
    }
  }

  /** Los compañeros en pie que han olvidado quiénes son. */
  lost(): Unit[] { return this.party.filter((u) => alive(u) && getStatus(u, 'nameless')); }

  /** Por qué no se puede hacer una acción, o null si es válida. */
  invalid(a: Action): string | null {
    const u = this.actor;
    if (!u || this.result) return 'No es el turno de nadie.';
    if (a.type === 'swap') {
      return this.reserve.some((r) => r.id === a.reserve && alive(r)) ? null : 'No puede entrar.';
    }
    if (a.type === 'item') {
      const item = ITEMS[a.item];
      if (!item || !(this.items[a.item] > 0)) return 'No queda ninguno.';
      return this.targets(item.target).some((t) => t.id === a.target) ? null : 'Objetivo no válido.';
    }
    if (a.type === 'call' || a.type === 'name') {
      if (getStatus(u, 'nameless')) return 'No recuerda ni el suyo.';
      if (a.type === 'call') return this.lost().some((t) => t.id === a.target) ? null : 'Sabe quién es.';
      return this.naming?.names.includes(a.name) ? null : 'No conoce ese nombre.';
    }
    const s = SKILLS[a.skill];
    const known = ['attack', 'defend', ...(limitReady(u) ? [u.limit!] : []), ...knows(u), ...(u.enemy?.pattern ?? []), ...(u.enemy?.phase?.pattern ?? [])];
    if (!s || !known.includes(a.skill)) return 'No conoce esa habilidad.';
    if (u.mp < s.mp) return 'No tiene MP suficiente.';
    if (s.target === 'enemies' || s.target === 'allies' || s.target === 'self') return null;
    return this.targets(s.target).some((t) => t.id === a.target) ? null : 'Objetivo no válido.';
  }

  /** `reactions`: defensas del jugador ante un enemigo. `accuracy`: aciertos en un especial, de 0 a 1. */
  perform(a: Action, reactions: Reaction[] = [], accuracy = 0.6): BattleEvent[] {
    const why = this.invalid(a);
    if (why) throw new Error(why);
    const u = this.actor!;
    const ev: BattleEvent[] = [];
    this.reactions = u.enemy ? reactions : [];
    this.accuracy = accuracy;

    if (a.type === 'swap') {
      const incoming = this.unit(a.reserve);
      const slot = this.field.indexOf(u);
      for (const ally of this.party) {
        if (getStatus(ally, 'cover')?.sourceId === u.id) this.clear(ally, 'cover', ev);
      }
      this.clear(u, 'cover', ev);
      u.echo = undefined;
      this.exchange(slot, incoming);
      incoming.t = this.now + delay(incoming);
      ev.push({ type: 'swap', slot, out: u.id, in: incoming.id });
      this.actor = null;
      return ev;
    }

    u.t = this.now + delay(u);
    u.actions++;
    if (a.type === 'item') this.useItem(u, a.item, this.unit(a.target), ev);
    else if (a.type === 'call') this.call(u, this.unit(a.target), ev);
    else if (a.type === 'name') this.name(u, a.name, ev);
    else this.useSkill(u, SKILLS[a.skill], a.target, ev);
    if (alive(u)) this.tick(u, ['blind'], ev);

    const warning = !this.result && u.enemy && alive(u) ? u.enemy.warnings?.[this.nextMove(u)] : undefined;
    if (warning) ev.push({ type: 'message', text: warning, warning: true });
    this.actor = null;
    return ev;
  }

  private call(u: Unit, t: Unit, ev: BattleEvent[]): void {
    ev.push({ type: 'act', unit: u.id, label: `¡${t.name}!`, targets: [t.id], mp: u.mp });
    this.clear(t, 'nameless', ev);
    const amount = Math.min(CALL_MP, t.stats.mp - t.mp);
    if (!amount) return;
    t.mp += amount;
    ev.push({ type: 'mp', target: t.id, amount, mp: t.mp });
  }

  private name(u: Unit, name: string, ev: BattleEvent[]): void {
    const foe = this.enemies.find((e) => alive(e) && e.enemy!.boss)!, n = this.naming!;
    ev.push({ type: 'act', unit: u.id, label: `¡${name}!`, targets: [foe.id], mp: u.mp });
    if (name !== n.right) {
      ev.push({ type: 'message', text: n.wrong });
      return this.heal(foe, Math.round(foe.stats.hp * WRONG_NAME), ev);
    }
    // Antes de tiempo lo oye, pero no se lo cree.
    if (!foe.phased) {
      ev.push({ type: 'message', text: n.deaf });
      return this.stagger(foe, ev);
    }
    this.named = true;
    this.result = 'victory';
    ev.push({ type: 'message', text: n.done, warning: true }, { type: 'end', result: 'victory' });
  }

  private useItem(u: Unit, id: string, target: Unit, ev: BattleEvent[]): void {
    const item = ITEMS[id];
    this.items[id]--;
    ev.push({ type: 'act', unit: u.id, label: item.name, targets: [target.id], mp: u.mp });
    if (item.revive) {
      target.hp = Math.ceil(target.stats.hp * item.revive);
      // En el campo espera un turno normal; desde la reserva entrará cuando toque.
      target.t = this.now + delay(target);
      ev.push({ type: 'revive', unit: target.id, hp: target.hp });
    }
    if (item.cleanse) for (const id of ['poison', 'blind'] as const) this.clear(target, id, ev);
    if (item.hp) this.heal(target, item.hp, ev);
    if (item.mp) {
      const amount = Math.min(item.mp, target.stats.mp - target.mp);
      target.mp += amount;
      ev.push({ type: 'mp', target: target.id, amount, mp: target.mp });
    }
  }

  private useSkill(u: Unit, skill: Skill, targetId: string | undefined, ev: BattleEvent[]): void {
    let s = skill;
    if (s.beats) {
      u.charged = false;
      // Sin acertar nada pega la mitad; bordarlo da un quinto más.
      s = { ...s, power: s.power! * (0.5 + this.accuracy / 2) * (this.accuracy >= 1 ? 1.2 : 1) };
    }
    const targets = s.target === 'enemies' || s.target === 'allies' ? this.targets(s.target, u) : [s.target === 'self' ? u : this.unit(targetId!)];
    u.mp -= s.mp;
    const focus = s.kind === 'magic' && getStatus(u, 'focus');
    if (focus) s = { ...s, power: s.power! * focus.value };
    ev.push({ type: 'act', unit: u.id, label: s.name, skill: s.id, targets: targets.map((t) => t.id), mp: u.mp });
    if (s.line) ev.push({ type: 'message', text: s.line });
    for (const t of targets) this.apply(u, s, t, ev);
    if (focus) this.clear(u, 'focus', ev);
    if (s.cost) this.hurt(u, Math.min(u.hp - 1, Math.round(u.stats.hp * s.cost)), { crit: false, affinity: null }, ev);
    if (s.summon) u.echo = { skill: s.id, target: targets[0].id };
  }

  private apply(u: Unit, s: Skill, t: Unit, ev: BattleEvent[]): void {
    switch (s.kind) {
      case 'physical':
      case 'magic': {
        if (s.kind === 'physical' && getStatus(u, 'blind') && this.rng() >= BLIND_HIT) {
          ev.push({ type: 'miss', target: t.id });
          return;
        }
        let victim = t;
        let mult = 1;
        const guard = s.target === 'enemy' ? this.guardOf(t) : undefined;
        if (guard) {
          ev.push({ type: 'cover', unit: guard.id, target: t.id });
          victim = guard;
          mult = 0.5;
        }
        mult *= this.react(u, victim, s, ev);
        if (!mult) return;
        const { amount, crit } = rollDamage(u, victim, s, this.rng);
        this.hurt(victim, Math.max(1, Math.round(amount * mult)), { crit, affinity: affinity(victim, s.element) }, ev);
        if (affinity(victim, s.element) === 'weak') this.stagger(victim, ev);
        if (s.status && alive(victim)) this.inflict(u, victim, s, ev);
        return;
      }
      case 'heal': return this.heal(t, Math.round(u.stats.mag * (s.power ?? 1)), ev);
      case 'status': return this.inflict(u, t, s, ev);
      case 'cleanse':
        for (const id of ['poison', 'blind'] as const) this.clear(t, id, ev);
        return;
      case 'steal': {
        const loot = t.enemy?.steal;
        if (!loot || t.stolen) ev.push({ type: 'message', text: 'No le queda nada que robar.' });
        else if (this.rng() < loot.chance) {
          t.stolen = true;
          this.items[loot.item] = (this.items[loot.item] ?? 0) + 1;
          ev.push({ type: 'message', text: `${u.name} roba: ${ITEMS[loot.item].name}.` });
        } else ev.push({ type: 'message', text: 'No consigue robar nada.' });
      }
    }
  }

  private stagger(t: Unit, ev: BattleEvent[]): void {
    if (!t.enemy || t.enemy.inert || t.staggered || !alive(t) || this.result) return;
    t.staggered = true;
    t.t += delay(t) * (t.enemy.boss ? STAGGER_BOSS : STAGGER);
    ev.push({ type: 'stagger', unit: t.id });
  }

  /** Quien se pone delante de `t`, si alguien lo cubre. */
  private guardOf(t: Unit): Unit | undefined {
    const cover = getStatus(t, 'cover');
    return cover && this.field.find((x) => x.id === cover.sourceId && alive(x));
  }

  /** Quiénes van a recibir una acción enemiga: los que pueden reaccionar. */
  defenders(a: Action): Unit[] {
    if (a.type !== 'skill') return [];
    if (SKILLS[a.skill].target === 'enemies') return this.targets('enemies');
    const t = this.unit(a.target!);
    return [this.guardOf(t) ?? t];
  }

  /** Aplica las reacciones y devuelve la fracción de daño que llega. Pararlo todo permite responder. */
  private react(u: Unit, victim: Unit, s: Skill, ev: BattleEvent[]): number {
    // El mismo ataque puede llegar con distinto número de golpes: manda lo que se ha visto.
    const r = this.reactions, n = r.length;
    if (!r.some(Boolean)) return 1;
    if (s.brace) {
      ev.push({ type: 'brace', unit: victim.id });
      return 0.5;
    }
    const parried = r.filter((x) => x === 'parry').length, stopped = r.filter(Boolean).length;
    if (parried) {
      victim.mp = Math.min(victim.stats.mp, victim.mp + parried * PARRY_MP);
      ev.push({ type: 'parry', unit: victim.id, mp: victim.mp });
    } else ev.push({ type: 'dodge', unit: victim.id });
    // En una pelea perdida se puede parar, pero no responder.
    if (parried === n && !this.doomed) this.counter(victim, u, ev);
    return 1 - stopped / n;
  }

  /** Cada cual responde con lo mejor que tiene, sea ATQ o MAG. */
  private counter(u: Unit, foe: Unit, ev: BattleEvent[]): void {
    const s = SKILLS.contra, best = { ...u, stats: { ...u.stats, atq: Math.max(u.stats.atq, u.stats.mag) } };
    ev.push({ type: 'act', unit: u.id, label: s.name, skill: s.id, targets: [foe.id], mp: u.mp });
    const { amount, crit } = rollDamage(best, foe, s, this.rng);
    this.hurt(foe, amount, { crit, affinity: null }, ev);
  }

  private inflict(u: Unit, t: Unit, s: Skill, ev: BattleEvent[]): void {
    const spec = s.status!;
    if (t.immune.includes(spec.id)) return;
    const value = spec.id === 'poison' ? Math.max(1, Math.round(u.stats.atq * (spec.value ?? 0))) : spec.value ?? 0;
    // Reaplicar renueva; no se acumula.
    t.statuses = t.statuses.filter((x) => x.id !== spec.id);
    t.statuses.push({ id: spec.id, turns: spec.turns, value, sourceId: u.id });
    ev.push({ type: 'status', target: t.id, status: spec.id, on: true });
  }

  private heal(t: Unit, amount: number, ev: BattleEvent[]): void {
    const real = Math.min(amount, t.stats.hp - t.hp);
    t.hp += real;
    ev.push({ type: 'heal', target: t.id, amount: real, hp: t.hp });
  }

  private hurt(t: Unit, amount: number, info: { crit: boolean; affinity: Affinity; poison?: boolean }, ev: BattleEvent[]): void {
    const low = t.stats.hp * LOW, above = t.hp > low;
    const { mercy, phase } = t.enemy ?? {};
    t.hp = Math.max(mercy ? 1 : 0, t.hp - amount);
    ev.push({ type: 'damage', target: t.id, amount, hp: t.hp, ...info });
    if (mercy && !this.result && t.hp <= t.stats.hp * mercy.at) {
      this.result = 'victory';
      ev.push({ type: 'message', text: mercy.line, warning: true }, { type: 'end', result: 'victory' });
      return;
    }
    if (phase && !t.phased && alive(t) && t.hp <= t.stats.hp * phase.at) {
      t.phased = true;
      if (phase.weak) t.weak = phase.weak;
      t.actions = 0;
      ev.push({ type: 'phase', unit: t.id, text: phase.line });
    }
    if (alive(t)) {
      if (above && t.limit && t.hp <= low) {
        t.charged = true;
        if (limitReady(t)) ev.push({ type: 'charged', unit: t.id });
      }
      return;
    }
    t.charged = false;
    t.statuses = [];
    t.echo = undefined;
    ev.push({ type: 'ko', unit: t.id });
    if (this.result) return;
    if (!this.enemies.some((e) => alive(e) && !e.enemy!.inert)) this.result = 'victory';
    else if (!this.party.some(alive)) this.result = 'defeat';
    if (this.result) ev.push({ type: 'end', result: this.result });
    else if (this.rescue && t.enemy?.id === this.rescue.when && !this.enemies.some((e) => alive(e) && e.enemy === t.enemy)) this.free(this.rescue.unit, ev);
  }

  /** El cautivo se suma con la mitad de los HP y espera un turno normal. */
  private free(id: string, ev: BattleEvent[]): void {
    this.rescue = null;
    const u = this.recruit(id);
    u.hp = Math.ceil(u.stats.hp / 2);
    u.t = this.now + delay(u);
    (this.field.length < FIELD_SIZE ? this.field : this.reserve).push(u);
    ev.push({ type: 'join', unit: id, hp: u.hp });
  }

  nextMove(u: Unit): string {
    const p = u.phased ? u.enemy!.phase!.pattern : u.enemy!.pattern;
    return p[u.actions % p.length];
  }

  /** Decisión del enemigo: movimiento según su patrón, objetivo al azar salvo provocación. */
  enemyAction(): Action {
    const u = this.actor!;
    let skill = this.nextMove(u);
    if (SKILLS[skill].target === 'ally') {
      const mates = this.targets('ally', u).filter((m) => !m.enemy!.inert), ratio = (m: Unit) => m.hp / m.stats.hp;
      const worst = mates.reduce((a, m) => (ratio(m) < ratio(a) ? m : a));
      if (ratio(worst) < 0.8) return { type: 'skill', skill, target: worst.id };
      // Con todos sanos, ataca.
      skill = u.enemy!.pattern.find((k) => SKILLS[k].target !== 'ally')!;
    }
    if (SKILLS[skill].target === 'self') return { type: 'skill', skill, target: u.id };
    const foes = this.targets('enemy', u);
    const target = foes.find((f) => getStatus(f, 'taunt')) ?? foes[Math.floor(this.rng() * foes.length)];
    return { type: 'skill', skill, target: target.id };
  }
}
