import type { Action, Battle } from './battle';
import { SKILLS } from '../data/skills';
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
  const lost = b.lost().find((x) => x !== u);
  if (lost) {
    const a: Action = { type: 'call', target: lost.id };
    if (!b.invalid(a)) return a;
  }
  const crowd = foes.filter((e) => !e.enemy?.inert).length > 1, hurt = allies.filter((a) => ratio(a) < 0.7).length;
  if (u.id === 'sabela' && hurt >= 3) {
    const a = can('alborada') ?? can('arrolo') ?? can('nana');
    if (a) return a;
  }
  // Si conoce algo que le duela a quien tiene delante, lo usa: es lo que haría cualquiera tras probar una vez.
  const sore = foe?.enemy && !foe.enemy.inert ? u.skills.map((id) => SKILLS[id]).filter((k) => k.power && k.element && foe.weak.includes(k.element) && (k.target === 'enemy' || k.target === 'enemies')).sort((x, y) => y.power! - x.power!) : [];
  for (const k of sore) { const a = can(k.id); if (a) return a; }
  switch (u.id) {
    case 'breixo': return (crowd ? can('marfonda') : can('decima')) ?? (crowd ? can('novena') ?? can('mare') : null) ?? (foe.weak.includes('agua') ? can('salitre') : null) ?? can(foe.weak.includes('fuego') ? 'ferro' : 'fio') ?? can('ferro') ?? attack;
    case 'cernu': return (crowd ? can('treboada') : null) ?? can(foe.weak.includes('fuego') ? 'lume' : 'lostrego') ?? item('mel', u.id) ?? attack;
    case 'sabela': return (!crowd && u.mp >= 40 ? can('lumieira') : null) ?? (crowd && u.mp >= 26 ? can('faro') : null) ?? (u.mp >= 13 ? can('luz') : null) ?? attack;
    case 'xabarin': return (getStatus(u, 'taunt') || ratio(u) < 0.5 ? null : can('bruar')) ?? (crowd ? can('tremor') ?? can('fozar') : null) ?? can('penaviva') ?? can('testarada') ?? can('embestida') ?? attack;
    case 'eira': return (foe.enemy?.inert ? attack : null) ?? (getStatus(foe, 'poison') ? null : can('gume')) ?? (getStatus(foe, 'blind') ? null : can('area')) ?? (crowd ? can('troco') ?? can('chuvia') : null) ?? can('dobrefondo') ?? can('paso') ?? can('dousfios') ?? attack;
    case 'pincheroto': return (getStatus(foe, 'blind') ? null : can('curuxa')) ?? (foe.weak.includes('agua') ? can('londra') : null) ?? (hurt >= 3 ? can('resio') : null) ?? can('cenanos') ?? can('espinas') ?? can('cervo') ?? attack;
    case 'artai': return (getStatus(u, 'focus') || ratio(u) < 0.5 || u.mp < 14 ? null : can('desatado')) ?? (foe.weak.includes('agua') ? can('sarabia') : null) ?? can('trono') ?? (crowd ? can('borralla') : null) ?? (crowd || foe.weak.includes('fuego') ? can('labarada') : null) ?? (crowd ? can('estrelas') : null) ?? can('raio') ?? can('faisca') ?? item('mel', u.id) ?? attack;
    default: return attack;
  }
}
