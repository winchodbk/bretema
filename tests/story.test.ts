import { describe, expect, it } from 'vitest';
import { autoAction } from '../src/combat/autoplay';
import { Battle, STAGGER_BOSS, type BattleEvent } from '../src/combat/battle';
import { seeded } from '../src/combat/rng';
import { CATURO, AFOGADOS, COLADA, DECURION, ENTE, LATER, LUPA, MANADA, O_QUE_SOSTEN, OLLAPARO, PIOS, SAPOVELLO, SIDE, SOLPOR, URCO_PORTA, VAKNER, SOMBRAS, SERPE, VIXIAS, VOLTA, XABARIN } from '../src/data/encounters';
import { CHARACTERS } from '../src/data/characters';
import { dressed, STAGES, type Stage } from '../src/data/stages';
import { stall } from '../src/data/shops';
import { award, join, levelOf, reward, xpAt } from '../src/data/progress';
import { SKILLS } from '../src/data/skills';
import { CHORDS, hz, SONGS } from '../src/audio/songs';
import { blocked, SALGADOIRO, type MapDef } from '../src/data/village';
import { FURNAS, MAMOA } from '../src/data/dungeons';
import { GEAR, perks } from '../src/data/gear';
import { choices, dismiss, fielded, members, newWorld, parse, recruit, wear } from '../src/save';
import { OUTFITS } from '../src/scenes/people';
import { statsAt } from '../src/combat/unit';
import { CHAPTER_2 } from '../src/data/script';
import { canCarve } from '../src/ui/capitals';
import * as A from '../src/data/acts';
import * as L from '../src/data/lands';
import * as M from '../src/data/afterlands';
import { SOLIS, TEIXIDO, VAKNER as VAKNER_T } from '../src/data/solpor';
import type { Encounter } from '../src/data/types';
import { FIGHTS } from '../src/map/fights';
import { CARREGAL, XIABRE } from '../src/data/wilds';
import { QUESTS } from '../src/data/quests';

/** Lo que se gana con los encargos; el del Xiabre da una pieza u otra. */
const PRIZES = [...QUESTS.map((q) => q.gear), 'cinto', 'cairolobo', 'vara', 'presente'];

const MAPS: Record<string, MapDef> = { limia: L.LIMIA_MAP, monte: L.MONTE_MAP, ponte: L.PONTE_MAP, fraga: L.FRAGA_MAP, pico: L.PICO_MAP, vakner: L.VAKNER_MAP, teixido: L.TEIXIDO_MAP, solis: L.SOLIS_MAP, castro: L.CASTRO_MAP, alxibe: L.ALXIBE_MAP, libredon: L.LIBREDON_MAP, alen: L.ALEN_MAP };

function until(b: Battle, id: string): BattleEvent[] {
  const all: BattleEvent[] = [];
  for (let i = 0; i < 200; i++) {
    all.push(...b.advance());
    if (!b.actor || b.actor.id === id) return all;
    all.push(...b.perform(b.actor.enemy ? b.enemyAction() : { type: 'skill', skill: 'defend' }));
  }
  throw new Error(id);
}
const hit = (skill: string, target: string) => ({ type: 'skill', skill, target }) as const;

describe('experiencia', () => {
  it('nivel y umbral coinciden', () => {
    expect([0, 19, 20, 59, 60, 120, 200].map(levelOf)).toEqual([1, 1, 2, 2, 3, 4, 5]);
    for (let l = 1; l < 20; l++) expect(levelOf(xpAt(l))).toBe(l);
  });
  it('cada uno aprende lo suyo al subir', () => {
    const p = { breixo: 24, cernu: 20 };
    const g = award(p, ['breixo', 'cernu'], 40);
    expect(g.map((x) => [x.from, x.to, x.learned])).toEqual([[2, 3, ['fio']], [2, 3, ['casca']]]);
    expect(p).toEqual({ breixo: 64, cernu: 60 });
  });
  it('quien se une lo hace con su nivel y no pierde el que tuviera', () => {
    const p: Record<string, number> = { eira: 500 };
    join(p, 'eira');
    join(p, 'sabela');
    expect(p).toEqual({ eira: 500, sabela: xpAt(4) });
  });
  it('en combate solo se conocen las técnicas del nivel propio', () => {
    const b = new Battle(CATURO, seeded(1), CATURO.party, { levels: { breixo: 1, eira: 6, cernu: 3 } });
    expect(b.party.map((u) => u.skills)).toEqual([['ferro'], ['man', 'gume', 'area'], ['lostrego', 'casca']]);
  });
  it('peleando con quien sale al paso se llega a cada jefe con su nivel, y al final entre el 27 y el 29', () => {
    const p: Record<string, number> = { breixo: 0 }, win = (e: Encounter) => award(p, ['breixo'], reward(e));
    const often = (list: { fight: string }[]) => { for (const o of list) win(FIGHTS[o.fight as keyof typeof FIGHTS].encounter); };
    const boss = (e: Encounter) => { expect(Math.abs(levelOf(p.breixo) - e.level), `${e.id}: nivel ${levelOf(p.breixo)}`).toBeLessThanOrEqual(1); win(e); };
    win(VOLTA); win(AFOGADOS); win(MANADA); often(MAMOA.prowlers); win(VIXIAS); often(FURNAS.prowlers); win(PIOS); boss(CATURO);
    often(L.MONTE_RONDA); boss(XABARIN); often(L.PONTE_RONDA); boss(O_QUE_SOSTEN); often(L.FRAGA_RONDA); boss(DECURION);
    often(L.PICO_RONDA); win(OLLAPARO); boss(SERPE); often(L.ALXIBE_RONDA); often(L.CASTRO_RONDA); boss(LUPA);
    often(L.VAKNER_RONDA); boss(VAKNER); boss(SAPOVELLO); often(L.SOLIS_RONDA); boss(URCO_PORTA); boss(SOLPOR); often(L.ALEN_RONDA); boss(ENTE);
    expect(levelOf(p.breixo)).toBeGreaterThanOrEqual(27);
    expect(levelOf(p.breixo)).toBeLessThanOrEqual(29);
  });
});

describe('ataque especial', () => {
  const ready = () => {
    const b = new Battle(O_QUE_SOSTEN, seeded(3));
    until(b, 'breixo');
    return b;
  };
  it('todos tienen uno, con sus tiempos en orden', () => {
    for (const c of Object.values(CHARACTERS)) {
      const beats = SKILLS[c.limit].beats!;
      expect([...beats].sort((x, y) => x - y)).toEqual(beats);
    }
  });
  it('solo con poca vida, y una vez por cada caída', () => {
    const b = ready(), u = b.actor!, a = hit('nove', 'sosten#0');
    expect(b.invalid(a)).not.toBeNull();
    u.hp = Math.floor(u.stats.hp / 3);
    expect(b.invalid(a)).not.toBeNull();
    u.charged = true;
    expect(b.invalid(a)).toBeNull();
    b.perform(a);
    expect(u.charged).toBe(false);
  });
  it('se carga al cruzar el tercio de los HP por un golpe', () => {
    for (let s = 1; s < 40; s++) {
      const b = new Battle(O_QUE_SOSTEN, seeded(s)), ev: BattleEvent[] = [];
      for (let i = 0; i < 60 && !b.result; i++) {
        ev.push(...b.advance());
        if (b.actor) ev.push(...b.perform(b.actor.enemy ? b.enemyAction() : hit('attack', 'sosten#0')));
      }
      const e = ev.find((x) => x.type === 'charged');
      if (e?.type === 'charged') {
        const i = ev.indexOf(e), d = ev.slice(0, i).reverse().find((x) => x.type === 'damage' && x.target === e.unit);
        expect(d?.type === 'damage' && d.hp).toBeLessThanOrEqual(b.unit(e.unit).stats.hp / 3);
        return;
      }
    }
    throw new Error('nadie cargó el especial');
  });
  it('acertar más pega más', () => {
    const dmg = [0, 0.5, 1].map((k) => {
      const b = ready(), u = b.actor!;
      u.hp = 1;
      u.crit = 0;
      u.charged = true;
      const e = b.perform(hit('nove', 'sosten#0'), [], k).find((x) => x.type === 'damage');
      return e?.type === 'damage' ? e.amount : 0;
    });
    expect(dmg[0]).toBeGreaterThan(0);
    expect(dmg[1]).toBeGreaterThan(dmg[0]);
    expect(dmg[2]).toBeGreaterThan(dmg[1] * 1.3);
  });
});

describe('Caturo', () => {
  const start = () => { const b = new Battle(CATURO, seeded(2)); until(b, 'breixo'); return b; };
  it('las estacas no tienen turno y lo curan mientras siguen en pie', () => {
    const b = start();
    expect(b.upcoming(12).some((u) => u.id.startsWith('estaca'))).toBe(false);
    b.unit('caturo#0').hp = 200;
    const ev = [...b.perform({ type: 'skill', skill: 'defend' }), ...until(b, 'breixo')];
    expect(ev).toContainEqual(expect.objectContaining({ type: 'heal', target: 'caturo#0', amount: 36 }));
  });
  it('romper las dos suelta a Sabela', () => {
    const b = start();
    b.unit('estaca#1').hp = 0;
    b.unit('estaca#2').hp = 1;
    const ev = b.perform(hit('attack', 'estaca#2'));
    expect(ev).toContainEqual(expect.objectContaining({ type: 'join', unit: 'sabela' }));
    expect(b.field.map((u) => u.id)).toContain('sabela');
    expect(b.result).toBeNull();
  });
  it('se gana aunque queden estacas en pie', () => {
    const b = start();
    b.unit('caturo#0').hp = 1;
    b.perform(hit('attack', 'caturo#0'));
    expect(b.result).toBe('victory');
  });
  it('jugando bien se gana casi siempre', () => {
    let wins = 0;
    for (let s = 1; s <= 100; s++) {
      const b = new Battle(CATURO, seeded(s), CATURO.party, { worn: dressed(STAGES.furna) });
      for (let i = 0; i < 500 && !b.result; i++) { b.advance(); if (b.actor) b.perform(b.actor.enemy ? b.enemyAction() : autoAction(b)); }
      if (b.result === 'victory') wins++;
    }
    expect(wins).toBeGreaterThan(80);
  });
});

/** Todo lo pisable, en pasos de 4 píxeles, contando las comportas que se puedan accionar por el camino. */
function walk(def: MapDef, start = def.start, gone: string[] = [], switches: string[] = [], tides = ['']): [number, number][] {
  const d = { ...def, props: def.props.filter((p) => !gone.includes(p.id)) }, chests = (def.loot ?? []).filter((l) => l.kind === 'chest').map((l) => ({ ...l, solid: [10, 8] as [number, number] }));
  const seen = new Set<string>(), q: [number, number, number][] = [[start.x, start.y, 0]], levers = def.props.filter((p) => switches.includes(p.id));
  for (const [x, y, t] of q) {
    const next: [number, number, number][] = [[4, 0], [-4, 0], [0, 4], [0, -4]].map(([dx, dy]) => [x + dx, y + dy, t]);
    if (levers.some((l) => Math.hypot(l.x - x, l.y - y) < 20)) next.push([x, y, 1 - t]);
    for (const n of next) {
      if (seen.has(n.join()) || blocked(n[0], n[1], chests, d, tides[n[2]])) continue;
      seen.add(n.join());
      q.push(n);
    }
  }
  return q.map(([x, y]) => [x, y]);
}
const far = (q: [number, number][], p: { x: number; y: number; solid?: [number, number] }) => Math.min(...q.map(([a, b]) => Math.hypot(Math.max(0, Math.abs(a - p.x) - (p.solid?.[0] ?? 0)), b - p.y + (p.solid ? 4 : 0))));
const loot = (def: MapDef, ...ids: string[]) => def.loot!.filter((l) => ids.includes(l.id)).map((l) => ({ ...l, solid: l.kind === 'chest' ? [10, 8] as [number, number] : undefined }));
const prop = (def: MapDef, id: string) => def.props.find((p) => p.id === id)!;

describe('mapas', () => {
  it('las filas miden lo mismo', () => {
    for (const d of [SALGADOIRO, MAMOA, FURNAS]) expect(new Set(d.grid.map((r) => r.length))).toEqual(new Set([d.w / 16]));
  });
  it('el derrumbe obliga a pasar por la mámoa, y el portón por la furna', () => {
    const west = walk(SALGADOIRO), mid = walk(SALGADOIRO, { x: 364, y: 122 }), yard = walk(SALGADOIRO, { x: 564, y: 306 });
    expect(Math.max(...west.map(([x]) => x))).toBeLessThan(400);
    expect(Math.min(...mid.map(([x]) => x))).toBeGreaterThan(300);
    expect(Math.max(...mid.map(([x]) => x))).toBeLessThan(540);
    expect(Math.min(...yard.map(([x]) => x))).toBeGreaterThan(530);
    for (const p of [prop(SALGADOIRO, 'mamoa'), ...loot(SALGADOIRO, 's-sago', 's-pan', 's-ondas'), { x: 328, y: 316, solid: [24, 0] as [number, number] }]) expect(far(west, p)).toBeLessThan(20);
    for (const p of [prop(SALGADOIRO, 'furna'), prop(SALGADOIRO, 'ara')]) expect(far(mid, p), p.id).toBeLessThan(20);
    for (const p of [...SALGADOIRO.props.filter((o) => o.x > 580), ...loot(SALGADOIRO, 's-mel', 's-pan2')]) expect(far(yard, p), p.id).toBeLessThan(20);
  });
  it('la mámoa se abre con las dos lámparas, que se alcanzan antes', () => {
    const shut = walk(MAMOA), open = walk(MAMOA, MAMOA.start, ['lousa']);
    for (const id of ['candea1', 'candea2', 'lousa', 'gravado']) expect(far(shut, prop(MAMOA, id)), id).toBeLessThan(60);
    for (const id of ['candea1', 'candea2']) expect(far(shut, prop(MAMOA, id)), id).toBeLessThan(20);
    expect(far(shut, MAMOA.exit)).toBeGreaterThan(40);
    expect(far(open, MAMOA.exit)).toBeLessThan(8);
    for (const l of loot(MAMOA, ...MAMOA.loot!.map((x) => x.id))) expect(far(open, l), l.id).toBeLessThan(20);
  });
  it('las furnas necesitan las dos comportas y todo queda a mano', () => {
    const none = walk(FURNAS, FURNAS.start, [], [], ['m']), one = walk(FURNAS, FURNAS.start, [], ['comporta1'], ['m', 'n']), all = walk(FURNAS, FURNAS.start, [], ['comporta1', 'comporta2'], ['m', 'n']);
    expect(far(none, prop(FURNAS, 'comporta2'))).toBeGreaterThan(40);
    expect(far(one, FURNAS.exit)).toBeGreaterThan(40);
    expect(far(all, FURNAS.exit)).toBeLessThan(8);
    for (const l of loot(FURNAS, ...FURNAS.loot!.map((x) => x.id))) expect(far(all, l), l.id).toBeLessThan(20);
  });
  it('quien ronda empieza y da la vuelta en suelo firme', () => {
    for (const d of [MAMOA, FURNAS]) for (const o of d.prowlers) for (const p of [o.from, o.to]) expect(blocked(p.x, p.y, [], d), o.fight).toBe(false);
  });
});

describe('mapas de los tres actos', () => {
  const at = (x: number, y: number) => ({ x, y }), near = (q: [number, number][], p: { x: number; y: number }, r = 20) => expect(far(q, p), JSON.stringify(p)).toBeLessThan(r);
  const reach = (def: MapDef, ...gone: string[]) => walk(def, def.start, gone);
  it('filas iguales, inicio libre y rondas en suelo firme', () => {
    for (const d of Object.values(MAPS)) {
      expect(new Set(d.grid.map((r) => r.length))).toEqual(new Set([d.w / 16]));
      expect(blocked(d.start.x, d.start.y, [], d)).toBe(false);
    }
    for (const [d, list] of [[L.MONTE_MAP, L.MONTE_RONDA], [L.PONTE_MAP, L.PONTE_RONDA], [L.FRAGA_MAP, L.FRAGA_RONDA], [L.PICO_MAP, L.PICO_RONDA], [L.CASTRO_MAP, L.CASTRO_RONDA], [L.VAKNER_MAP, L.VAKNER_RONDA], [L.SOLIS_MAP, L.SOLIS_RONDA], [L.ALXIBE_MAP, L.ALXIBE_RONDA], [L.ALEN_MAP, L.ALEN_RONDA]] as const) {
      for (const o of list) for (const p of [o.from, o.to]) expect(blocked(p.x, p.y, [], d), `${o.fight} ${p.x},${p.y}`).toBe(false);
    }
  });
  it('todo lo que hay que tocar se alcanza, y los cofres también', () => {
    const open: [MapDef, string[]][] = [[L.MONTE_MAP, []], [L.PONTE_MAP, []], [L.FRAGA_MAP, []], [L.PICO_MAP, ['abalar']], [L.CASTRO_MAP, ['porta']], [L.VAKNER_MAP, []], [L.TEIXIDO_MAP, []], [L.SOLIS_MAP, []], [L.LIMIA_MAP, []], [L.ALXIBE_MAP, []], [L.LIBREDON_MAP, []], [L.ALEN_MAP, ['paso']]];
    for (const [d, gone] of open) {
      const q = reach(d, ...gone);
      for (const l of loot(d, ...d.loot!.map((x) => x.id))) expect(far(q, l), l.id).toBeLessThan(20);
      if (d.stall) near(q, { x: d.stall.x + 4, y: d.stall.y + 7 });
      for (const p of d.props) if (p.solid && !gone.includes(p.id)) expect(far(q, p), p.id).toBeLessThan(24);
    }
  });
  it('los puntos donde salta la historia están en el camino', () => {
    const m = reach(L.MONTE_MAP);
    for (const p of [at(468, 406), at(888, 330), at(880, 292)]) near(m, p, 8);
    for (const p of L.ESTADEA_LOOP) near(m, p, 8);
    const f = reach(L.FRAGA_MAP);
    for (const p of [at(560, 256), at(664, 248), at(724, 256)]) near(f, p, 8);
    const c = reach(L.PICO_MAP, 'abalar');
    for (const p of [at(672, 378), at(672, 294), at(672, 214)]) near(c, p, 8);
    near(reach(L.CASTRO_MAP, 'porta'), at(432, 168), 8);
    for (const p of [at(448, 136), at(448, 84)]) near(reach(L.ALEN_MAP, 'paso'), p, 8);
    near(reach(L.PONTE_MAP), at(376, 268), 8);
    near(reach(L.LIBREDON_MAP), at(170, 262), 8);
  });
  it('no hay atajos: la guarida, el claro del jabalí y la salida del aljibe quedan al final', () => {
    // Pasos de 4 píxeles hasta un punto.
    const steps = (d: MapDef, p: { x: number; y: number }, gone: string[] = []) => { const q = reach(d, ...gone); return q.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 8) / q.length; };
    expect(steps(L.PICO_MAP, at(672, 378), ['abalar'])).toBeGreaterThan(0.5);
    expect(steps(L.MONTE_MAP, at(880, 292))).toBeGreaterThan(0.5);
    expect(steps(L.ALXIBE_MAP, at(336, 80))).toBeGreaterThan(0.5);
  });
  it('la piedra, la puerta y el paso cierran de verdad', () => {
    expect(far(reach(L.PICO_MAP), at(300, 660))).toBeGreaterThan(20);
    expect(far(reach(L.CASTRO_MAP), at(432, 150))).toBeGreaterThan(20);
    expect(far(reach(L.ALEN_MAP), at(448, 84))).toBeGreaterThan(40);
    for (const id of ['fio1', 'fio2']) expect(far(reach(L.CASTRO_MAP), prop(L.CASTRO_MAP, id)), id).toBeLessThan(20);
    for (const id of ['luz1', 'luz2', 'luz3']) expect(far(reach(L.ALEN_MAP), prop(L.ALEN_MAP, id)), id).toBeLessThan(20);
  });
});

describe('el camino del oeste', () => {
  it('el Vákner se cruza sin volverse, y quien se equivoca de camino no llega', () => {
    // El recorrido más corto del fuego al corro: cuánto se anda hacia atrás.
    const d = L.VAKNER_MAP, chests = d.loot!.filter((l) => l.kind === 'chest').map((l) => ({ ...l, solid: [10, 8] as [number, number] }));
    const from = new Map<string, string | null>([['896,288', null]]), q: [number, number][] = [[896, 288]];
    let end = '';
    for (const [x, y] of q) {
      if (Math.hypot(x - 104, y - 252) < 24) { end = `${x},${y}`; break; }
      for (const [dx, dy] of [[-4, 0], [0, 4], [0, -4], [4, 0]]) { const k = `${x + dx},${y + dy}`; if (!from.has(k) && !blocked(x + dx, y + dy, chests, d)) { from.set(k, `${x},${y}`); q.push([x + dx, y + dy]); } }
    }
    expect(end).not.toBe('');
    let back = 0;
    for (let k: string | null = end; k; k = from.get(k)!) { const p = from.get(k); if (p) back += Math.max(0, Number(k.split(',')[0]) - Number(p.split(',')[0])); }
    expect(back).toBeLessThan(30);
  });
  it('los que cruzan la cuesta la cruzan entera, y los que esperan están en su camino', () => {
    const q = walk(L.TEIXIDO_MAP);
    for (const p of [...L.SOULS, ...L.PLANTS, { x: 328, y: 168 }]) expect(far(q, p), `${p.x},${p.y}`).toBeLessThan(18);
    for (const [row, x0, x1] of L.LIZARDS) for (let x = Math.min(x0, x1) + 2; x < Math.max(x0, x1) - 1; x++) expect(L.TEIXIDO_MAP.grid[row][x], `${row},${x}`).toBe('.');
  });
  it('la luz llega al altar girando los discos, y solo de una manera', () => {
    expect(L.sunbeam(L.DISCS).lit).toBe(false);
    const lit = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n & 1, (n >> 1) & 1, n >> 2]).filter((t) => L.sunbeam(t).lit);
    expect(lit).toEqual([L.ALIGNED]);
    const seen = new Set([L.DISCS.join()]), q = [L.DISCS];
    for (const t of q) for (const i of [0, 1, 2]) { const n = L.turn(t, i); if (!seen.has(n.join())) { seen.add(n.join()); q.push(n); } }
    expect(seen.has(L.ALIGNED.join())).toBe(true);
  });
  it('una partida que ya iba por Libredón pasa antes por el oeste, y el final no se toca', () => {
    const w = { ...newWorld({ breixo: 5000 }), at: 'alen' as const };
    expect(parse(JSON.stringify(w))!.at).toBe('vakner');
    expect(parse(JSON.stringify({ ...w, flags: ['cunchas'] }))!.at).toBe('alen');
    expect(parse(JSON.stringify({ ...w, at: 'casa' }))!.at).toBe('casa');
  });
  it('el sol cambia de debilidad al ponerse rojo', () => {
    const b = new Battle(SOLPOR, seeded(3)), s = b.enemies[0];
    until(b, 'breixo');
    s.hp = Math.ceil(s.stats.hp * 0.5) + 1;
    b.perform(hit('attack', s.id));
    expect(s.weak).toEqual(['oscuro']);
  });
});

/** El equipo con que se suele llegar a ese nivel. */
const stage = (level: number): Stage => Object.values(STAGES).filter((s) => s.level <= level).pop()!;

describe('reglas de los jefes nuevos', () => {
  const one = (e: Encounter, id: string) => { const b = new Battle(e, seeded(3)); until(b, id); return b; };
  it('Xabarín se para, no muere', () => {
    const b = one(XABARIN, 'breixo'), x = b.enemies[0];
    x.hp = Math.ceil(x.stats.hp * 0.3) + 1;
    expect(b.perform(hit('attack', x.id)).some((e) => e.type === 'ko')).toBe(false);
    expect(b.result).toBe('victory');
    expect(x.hp).toBeGreaterThan(0);
  });
  it('la sierpe cambia de movimientos una vez', () => {
    const b = one(SERPE, 'breixo'), x = b.enemies[0];
    x.hp = Math.ceil(x.stats.hp * 0.4) + 1;
    expect(b.perform(hit('attack', x.id)).filter((e) => e.type === 'phase')).toHaveLength(1);
    expect(b.nextMove(x)).toBe('e_morde');
  });
  it('Alento desatado dobla el siguiente hechizo, se gasta y no mata', () => {
    const b = one(ENTE, 'artai'), a = b.actor!, damage = (ev: ReturnType<Battle['perform']>) => { const e = ev.find((x) => x.type === 'damage'); return e?.type === 'damage' ? e.amount : 0; };
    const plain = damage(b.perform(hit('faisca', 'ente#0')));
    b.actor = a;
    a.hp = 2;
    b.perform(hit('desatado', a.id));
    expect(a.hp).toBe(1);
    b.actor = a;
    expect(damage(b.perform(hit('faisca', 'ente#0')))).toBeGreaterThan(plain * 1.8);
    expect(a.statuses).toHaveLength(0);
  });
  it('jugando bien, sin parar nada, se gana casi siempre', () => {
    for (const e of [...LATER, ...SIDE]) {
      let wins = 0;
      for (let s = 1; s <= 30; s++) {
        const b = new Battle(e, seeded(s), e.party, { worn: dressed(stage(e.level)) });
        for (let i = 0; i < 700 && !b.result; i++) { b.advance(); if (b.actor) b.perform(b.actor.enemy ? b.enemyAction() : autoAction(b)); }
        if (b.result === 'victory') wins++;
      }
      expect(wins, e.id).toBeGreaterThanOrEqual(23);
    }
  });
});

describe('grupo', () => {
  it('el orden se conserva, y quien se va deja libre lo suyo', () => {
    const w = newWorld({ breixo: 0 });
    for (const id of ['cernu', 'eira']) recruit(w, id);
    w.order = ['eira', 'cernu', 'breixo'];
    w.owned.push('acivro');
    w.owned.push('dente');
    wear(w, 'cernu', 'arma', 'acivro');
    wear(w, 'cernu', 'accesorio', 'dente');
    dismiss(w, 'cernu');
    recruit(w, 'artai');
    expect(members(w)).toEqual(['eira', 'breixo', 'artai']);
    expect(w.owned).toEqual(['dente']);
    expect(choices(w, 'artai', 'accesorio')).toEqual(['dente']);
  });
});

describe('equipo', () => {
  it('cada pieza cambia el dibujo y las cuentas, y está en algún sitio', () => {
    const found = [SALGADOIRO, MAMOA, FURNAS, CARREGAL, XIABRE, M.CINTOLO, M.BRASAS, M.PINDO, M.MEDULAS, ...Object.values(MAPS)].flatMap((d) => d.loot!.map((l) => l.gear));
    for (const g of Object.values(GEAR)) {
      // Lo de Pincheroto se pinta aparte: no tiene cuerpo de persona.
      if (g.slot !== 'accesorio' && g.who !== 'pincheroto') expect(OUTFITS[g.id], g.id).toBeDefined();
      expect(!g.who, g.id).toBe(g.slot === 'accesorio');
      expect(found.includes(g.id) || PRIZES.includes(g.id) || ['capelo', 'lino', 'falcata', 'teixo', 'purpura'].includes(g.id) || stall('alen').gear.includes(g.id), g.id).toBe(true);
      const def = CHARACTERS[g.who ?? 'breixo'];
      if (Object.keys(g.stats).length) expect(statsAt(def, 5, { [g.slot]: g.id })).not.toEqual(statsAt(def, 5));
      else expect(perks(g), g.id).not.toBe('');
    }
  });
  it('una pieza solo la lleva uno', () => {
    const w = newWorld({ breixo: 0, eira: 0 });
    w.owned.push('figa', 'bronce', 'oso');
    wear(w, 'breixo', 'accesorio', 'figa');
    expect(choices(w, 'eira', 'accesorio')).toEqual([]);
    expect(choices(w, 'breixo', 'arma')).toEqual(['bronce']);
    expect(choices(w, 'eira', 'arma')).toEqual(['oso']);
    wear(w, 'breixo', 'accesorio');
    expect(choices(w, 'eira', 'accesorio')).toEqual(['figa']);
  });
  it('lee partidas antiguas y rechaza las rotas', () => {
    expect(parse('{"at":"eira","xp":{"breixo":64}}')).toMatchObject({ at: 'mamoa', xp: { breixo: 64 }, items: { pan: 3 } });
    for (const bad of [null, '{', '{"at":"x","xp":{}}', '{"at":"eira"}', '{"at":"eira","xp":{"a":"b"}}']) expect(parse(bad)).toBeNull();
    const w = { ...newWorld(), at: 'furna' as const, flags: ['manada'] };
    expect(parse(JSON.stringify(w))).toEqual(w);
    // Una partida anterior al reparto de ropa: se queda lo que sigue valiendo.
    const old = { ...w, owned: ['bronce', 'yanoexiste'], worn: { breixo: { arma: 'bronce' }, eira: { arma: 'bronce', roupa: 'sago' } } };
    expect(parse(JSON.stringify(old))).toMatchObject({ owned: ['bronce'], worn: { breixo: { arma: 'bronce' }, eira: {} } });
  });
});

describe('debilidad', () => {
  it('retrasa al enemigo una sola vez hasta que actúa, y no regala turnos', () => {
    const b = new Battle(O_QUE_SOSTEN, seeded(4)), boss = b.enemies[0];
    until(b, 'cernu');
    const t = boss.t, a = hit('lostrego', boss.id), n = b.actor!;
    expect(b.perform(a)).toContainEqual({ type: 'stagger', unit: boss.id });
    expect(boss.t).toBeCloseTo(t + (100 / boss.stats.vel) * STAGGER_BOSS);
    expect(n.t).toBeGreaterThan(b.now);
    boss.staggered = true;
    const t2 = boss.t;
    b.actor = n;
    expect(b.perform(a).some((e) => e.type === 'stagger')).toBe(false);
    expect(boss.t).toBe(t2);
  });
  it('la lavandeira cura a la peor parada y, si nadie lo necesita, ataca', () => {
    const b = new Battle(COLADA, seeded(2)), l = b.enemies[1];
    b.actor = l;
    l.actions = 1;
    expect(b.enemyAction()).toMatchObject({ skill: 'd_saba' });
    b.enemies[2].hp = 5;
    expect(b.enemyAction()).toMatchObject({ skill: 'd_lavar', target: b.enemies[2].id });
    expect(b.perform(b.enemyAction())).toContainEqual(expect.objectContaining({ type: 'heal', target: b.enemies[2].id }));
  });
});

it('los ritmos dejan tiempo para reaccionar y los amagos no se confunden con el golpe', () => {
  for (const s of Object.values(SKILLS)) for (const { hits, feints = [] } of s.rhythms ?? []) {
    expect([...hits].sort((a, b) => a - b), s.id).toEqual(hits);
    expect(hits[0], s.id).toBeGreaterThanOrEqual(0.7);
    for (let i = 1; i < hits.length; i++) expect(hits[i] - hits[i - 1], s.id).toBeGreaterThanOrEqual(0.33);
    for (const f of feints) for (const h of hits) expect(Math.abs(h - f), s.id).toBeGreaterThanOrEqual(0.5);
  }
});
it('los rótulos nuevos se pueden tallar', () => {
  for (const s of [CHAPTER_2.title, 'Victoria', 'Amanece', 'Fin del capítulo', 'La manada pasa', 'Salmuera', 'El agua se cierra', 'Los tres', 'Sal', 'Risas', 'A oscuras', 'Sin nombre', 'La colada', 'Resaca', 'A Mámoa', 'As Furnas', ...[A.MONTE, A.PONTE, A.FRAGA, A.PICO, A.CASTRO, A.ENTERRO, A.ALXIBE, A.ALEN, VAKNER_T, TEIXIDO, SOLIS].map((t) => t.title), A.ALEN.deep, A.ALEN.tomb.title, A.ALEN.field.title, 'Esa noche', 'Brétema', ...Object.values(FIGHTS).map((f) => f.title), 'Fin del Acto Primero', 'Fin del Acto Segundo', 'Antes del alba', 'Fin', 'Breixo y Sabela', 'A aldea']) expect(canCarve(s), s).toBe(true);
});
it('las canciones tienen drones y paso válidos', () => {
  for (const s of Object.values(SONGS)) {
    expect(s.step).toBeGreaterThan(0.05);
    for (const f of s.drone) expect(f).toBeGreaterThan(20);
  }
});
it('las partituras cuadran: compases de seis, notas y acordes que existen', () => {
  for (const [id, s] of Object.entries(SONGS)) {
    const bars = s.lead.split('|').map((b) => b.trim().split(/\s+/));
    for (const b of bars) expect(b, `${id}: ${b.join(' ')}`).toHaveLength(6);
    for (const n of `${s.lead} ${s.bass}`.split(/[\s|]+/).filter((c) => /[A-Z]/.test(c))) expect(hz(n), `${id} ${n}`).toBeGreaterThan(40);
    if (s.chords) {
      expect(s.chords.split(' '), id).toHaveLength(bars.length);
      for (const c of s.chords.split(' ').filter((c) => c !== '.')) expect(CHORDS[c]?.split(' '), c).toHaveLength(6);
    }
    for (const part of [s.bass, s.drum]) expect(part ? part.split(' ').length % 6 : 0, id).toBe(0);
  }
});

describe('quién sale a pelear', () => {
  it('nadie pelea ni gana experiencia antes de unirse', () => {
    const w = newWorld({ breixo: 0, xabarin: 0, cernu: 0, sabela: 0, eira: 0 });
    expect(fielded(w, FIGHTS.patrulla.encounter.party)).toEqual(['breixo', 'xabarin', 'cernu', 'sabela', 'eira']);
    recruit(w, 'pincheroto');
    expect(fielded(w, FIGHTS.patrulla.encounter.party)).toContain('pincheroto');
  });
  it('Eira entra en la pelea de los vixías sin ser aún del grupo', () => {
    const w = newWorld({ breixo: 0, cernu: 0 });
    expect(fielded(w, VIXIAS.party, VIXIAS.guests)).toEqual(['breixo', 'cernu', 'eira']);
  });
  it('quien llega tarde entra al nivel del último del grupo', () => {
    const w = newWorld({ breixo: xpAt(12), eira: xpAt(11) });
    recruit(w, 'artai');
    expect(levelOf(w.xp.artai)).toBe(11);
  });
  it('se respeta el orden elegido', () => {
    const w = newWorld({ breixo: 0, cernu: 0 });
    w.order = ['cernu', 'breixo'];
    expect(fielded(w, SOMBRAS.party)).toEqual(['cernu', 'breixo']);
  });
});
