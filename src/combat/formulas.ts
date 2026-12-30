import type { Element, Skill } from '../data/types';
import type { Rng } from './rng';
import { getStatus, type Unit } from './unit';

export const WEAK_MULT = 1.5;
export const RESIST_MULT = 0.5;
export const CRIT_MULT = 1.5;
export const BLIND_HIT = 0.5;

export type Affinity = 'weak' | 'resist' | null;

export function affinity(target: Unit, element?: Element): Affinity {
  if (!element) return null;
  if (target.weak.includes(element)) return 'weak';
  return target.resist.includes(element) ? 'resist' : null;
}

/** Daño antes de variación, crítico y Defender. */
export function baseDamage(user: Unit, target: Unit, skill: Skill): number {
  const power = skill.power ?? 1;
  const def = target.stats.def * (1 + (getStatus(target, 'defUp')?.value ?? 0));
  const raw = skill.kind === 'magic'
    ? user.stats.mag * power - target.stats.mag / 2
    : user.stats.atq * power - def / 2;
  const aff = affinity(target, skill.element);
  return Math.max(1, raw) * (aff === 'weak' ? WEAK_MULT : aff === 'resist' ? RESIST_MULT : 1);
}

export function rollDamage(user: Unit, target: Unit, skill: Skill, rng: Rng): { amount: number; crit: boolean } {
  const crit = skill.kind === 'physical' && rng() < user.crit;
  const n = baseDamage(user, target, skill) * (0.9 + rng() * 0.2) * (crit ? CRIT_MULT : 1)
    * (getStatus(target, 'defend') ? 0.5 : 1);
  return { amount: Math.max(1, Math.round(n)), crit };
}
