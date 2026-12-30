import type { Action, Battle } from './battle';
import { getStatus, type Unit } from './unit';

/** Jugador automático razonable pero no óptimo. Lo usan el simulador y los tests. */
export function autoAction(b: Battle): Action {
  const u = b.actor!;
  const foes = b.targets('enemy'), foe = foes.find((e) => e.enemy?.inert) ?? foes[0];
  const allies = b.targets('ally');
  const ratio = (x: Unit) => x.hp / x.stats.hp;
  const low = allies.reduce((a, c) => (ratio(c) < ratio(a) ? c : a));
  const can = (skill: string, target = foe.id): Action | null => {
    const a: Action = { type: 'skill', skill, target };
    return b.invalid(a) ? null : a;
  };
  const item = (id: string, target: string): Action | null => {
    const a: Action = { type: 'item', item: id, target };
    return b.invalid(a) ? null : a;
  };
  const attack: Action = { type: 'skill', skill: 'attack', target: foe.id };

  if (u.limit && foe) {
    const special = can(u.limit);
    if (special) return special;
  }
  const fallen = b.targets('fallen')[0];
  if (fallen && !b.reserve.some((r) => r.hp > 0)) {
    const a = item('ondas', fallen.id);
    if (a) return a;
  }
  if (u.id === 'sabela' && ratio(low) < 0.65) {
    const a = can('mans', low.id);
    if (a) return a;
  }
  if (ratio(low) < 0.35) {
    const a = item('pan', low.id);
    if (a) return a;
  }
  const crowd = foes.filter((e) => !e.enemy?.inert).length > 1, hurt = allies.filter((a) => ratio(a) < 0.7).length;
  if (u.id === 'sabela' && hurt >= 3) {
    const a = can('nana');
    if (a) return a;
  }
  switch (u.id) {
    case 'breixo': return (crowd ? can('mare') : null) ?? can(foe.weak.includes('fuego') ? 'ferro' : 'fio') ?? can('ferro') ?? attack;
    case 'cernu': return (crowd ? can('treboada') : null) ?? can(foe.weak.includes('fuego') ? 'lume' : 'lostrego') ?? item('mel', u.id) ?? attack;
    case 'sabela': return (u.mp >= 13 ? can('luz') : null) ?? attack;
    case 'xabarin': return (getStatus(u, 'taunt') || ratio(u) < 0.5 ? null : can('bruar')) ?? (crowd ? can('fozar') : null) ?? can('embestida') ?? attack;
    case 'eira': return (foe.enemy?.inert ? attack : null) ?? (getStatus(foe, 'poison') ? null : can('gume')) ?? (getStatus(foe, 'blind') ? null : can('area')) ?? can('dousfios') ?? attack;
    case 'pincheroto': return (getStatus(foe, 'blind') ? null : can('curuxa')) ?? (foe.weak.includes('agua') ? can('londra') : null) ?? can('cervo') ?? attack;
    case 'artai': return (getStatus(u, 'focus') || ratio(u) < 0.5 || u.mp < 14 ? null : can('desatado')) ?? (foe.weak.includes('agua') ? can('sarabia') : null) ?? (crowd || foe.weak.includes('fuego') ? can('labarada') : null) ?? can('faisca') ?? item('mel', u.id) ?? attack;
    default: return attack;
  }
}
