import { GEAR, type Gear, type Outfit } from '../data/gear';
import type { CharacterDef, Element, EnemyDef, Stats, StatusId } from '../data/types';

export interface Status {
  id: StatusId;
  turns: number;
  value: number;
  sourceId: string;
}

export interface Unit {
  id: string;
  name: string;
  side: 'party' | 'enemy';
  hp: number;
  mp: number;
  stats: Stats;
  level: number;
  crit: number;
  /** Ataque especial y si está cargado: se carga al caer a un tercio de los HP. */
  limit?: string;
  charged: boolean;
  skills: string[];
  weak: Element[];
  resist: Element[];
  statuses: Status[];
  /** Instante de su próximo turno. */
  t: number;
  /** Acciones realizadas; los enemigos lo usan para seguir su patrón. */
  actions: number;
  enemy?: EnemyDef;
  stolen: boolean;
  /** Ya ha cambiado de movimientos. */
  phased?: boolean;
  /** Ya descolocado: no se le puede retrasar otra vez hasta que actúe. */
  staggered: boolean;
  /** Lo que da el equipo, aparte de las estadísticas. */
  regen: { hp: number; mp: number };
  immune: StatusId[];
  /** Criatura llamada que aún debe repetir su golpe. */
  echo?: { skill: string; target: string };
}

export const delay = (u: Unit): number => 100 / u.stats.vel;
export const alive = (u: Unit): boolean => u.hp > 0;
/** Con esta fracción de HP o menos se puede usar el especial. */
export const LOW = 1 / 3;
/** Lo que sabe hacer ahora mismo: sin nombre no se sabe nada. */
export const knows = (u: Unit): string[] => (getStatus(u, 'nameless') ? [] : u.skills);
export const limitReady = (u: Unit): boolean => !!u.limit && u.charged && knows(u).length > 0 && alive(u) && u.hp <= u.stats.hp * LOW;
export const getStatus = (u: Unit, id: StatusId): Status | undefined => u.statuses.find((s) => s.id === id);

export const pieces = (worn: Outfit): Gear[] => Object.values(worn).map((id) => GEAR[id]).filter(Boolean);

export function statsAt(def: CharacterDef, level: number, worn: Outfit = {}): Stats {
  const at = (k: keyof Stats) => Math.floor(def.base[k] + def.growth[k] * (level - 1));
  const s: Stats = { hp: at('hp'), mp: at('mp'), atq: at('atq'), def: at('def'), mag: at('mag'), vel: at('vel') };
  for (const plus of [worn.arma ? {} : { atq: def.weapon.atq, mag: def.weapon.mag }, ...pieces(worn).map((g) => g.stats)] as Partial<Stats>[]) {
    for (const k of Object.keys(plus) as (keyof Stats)[]) s[k] += plus[k]!;
  }
  return s;
}

function build(id: string, name: string, side: Unit['side'], stats: Stats): Unit {
  return {
    id, name, side, stats, hp: stats.hp, mp: stats.mp, level: 1, charged: false, crit: 0.05, skills: [], weak: [], resist: [], regen: { hp: 0, mp: 0 }, immune: [],
    statuses: [], t: 100 / stats.vel, actions: 0, stolen: false, staggered: false,
  };
}

export function partyUnit(def: CharacterDef, level: number, worn: Outfit = {}): Unit {
  const kit = pieces(worn), sum = (f: (g: Gear) => number | undefined) => kit.reduce((n, g) => n + (f(g) ?? 0), 0), resist = [...new Set([...(def.resist ?? []), ...kit.flatMap((g) => g.resist ?? [])])];
  return { ...build(def.id, def.name, 'party', statsAt(def, level, worn)), level, limit: def.limit, crit: def.crit + sum((g) => g.crit), regen: { hp: sum((g) => g.regen?.hp), mp: sum((g) => g.regen?.mp) }, immune: kit.flatMap((g) => g.immune ?? []), skills: def.learn.filter(([l]) => l <= level).map(([, s]) => s), // Lo que protege contra una debilidad la anula, sin llegar a resistencia.
    weak: (def.weak ?? []).filter((e) => !resist.includes(e)), resist: resist.filter((e) => !def.weak?.includes(e)) };
}

export function enemyUnit(def: EnemyDef, index: number, power = 1, bulk = power): Unit {
  const s = def.stats, up = (n: number) => Math.round(n * power);
  return { ...build(`${def.id}#${index}`, def.name, 'enemy', { ...s, hp: Math.round(s.hp * bulk), atq: up(s.atq), mag: up(s.mag) }), weak: def.weak, resist: def.resist, enemy: def };
}
