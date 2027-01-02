import { describe, expect, it } from 'vitest';
import { autoAction } from '../src/combat/autoplay';
import { Battle } from '../src/combat/battle';
import { seeded } from '../src/combat/rng';
import * as M from '../src/data/afterlands';
import { AFTER, BALEIRO, CINTOLO, QUEIMA, RESPONDEU, TRONANTE } from '../src/data/encounters';
import { award, levelOf, MAX_LEVEL, reward, STORY_LEVEL, xpAt } from '../src/data/progress';
import * as T from '../src/data/post';
import { LUME, REI } from '../src/data/post';
import { QUESTS } from '../src/data/quests';
import { CHARACTERS } from '../src/data/characters';
import { SKILLS } from '../src/data/skills';
import { dressed, STAGES, type Stage } from '../src/data/stages';
import { blocked, TILE, type MapDef } from '../src/data/village';
import { canCarve } from '../src/ui/capitals';
import { FIGHTS } from '../src/map/fights';
import { ROAM } from '../src/map/roam';
import { RUN } from '../src/map/map';
import { LEAK, TIDE } from '../src/map/post';
import { members, newWorld, parse, part, recruit, replay, wear } from '../src/save';
import { chapter } from '../src/data/chapters';

type P = { x: number; y: number };
/** Pasos de 4 píxeles hasta cada punto alcanzable. */
function walk(def: MapDef, from: P, gone: string[] = [], flood = ''): Map<string, number> {
  const d = { ...def, props: def.props.filter((p) => !gone.includes(p.id)) }, chests = (def.loot ?? []).filter((l) => l.kind === 'chest').map((l) => ({ ...l, solid: [10, 8] as [number, number] }));
  const seen = new Map([[`${from.x},${from.y}`, 0]]), q: [number, number][] = [[from.x, from.y]];
  for (const [x, y] of q) for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
    const k = `${x + dx},${y + dy}`;
    if (seen.has(k) || blocked(x + dx, y + dy, chests, d, flood)) continue;
    seen.set(k, seen.get(`${x},${y}`)! + 1);
    q.push([x + dx, y + dy]);
  }
  return seen;
}
const pts = (s: Map<string, number>) => [...s].map(([k, n]) => [...k.split(',').map(Number), n] as [number, number, number]);
const gap = (s: Map<string, number>, p: P & { solid?: [number, number] }) => Math.min(...pts(s).map(([x, y]) => Math.hypot(Math.max(0, Math.abs(x - p.x) - (p.solid?.[0] ?? 0)), p.solid ? y + 4 - p.y : y - p.y)));
/** Píxeles andados hasta poder tocar algo. */
const dist = (s: Map<string, number>, p: P & { solid?: [number, number] }) => Math.min(...pts(s).filter(([x, y]) => Math.hypot(Math.max(0, Math.abs(x - p.x) - (p.solid?.[0] ?? 0)), y + 4 - p.y) < 22).map(([, , n]) => n)) * 4;
const find = (d: MapDef, id: string) => d.props.find((p) => p.id === id)!;
const cell = (tx: number, ty: number): P => ({ x: tx * TILE + 8, y: ty * TILE + 8 });
const ALL: [MapDef & { exit?: P }, string[]][] = [[M.CINTOLO, ['reixa']], [M.BRASAS, ['lume0', 'lume1', 'lume2', 'lume3']], [M.PINDO, []], [M.MEDULAS, []]];

describe('los cuatro sitios', () => {
  it('filas iguales, y quien ronda pisa suelo firme', () => {
    for (const d of [M.CINTOLO, M.BRASAS, M.PINDO, M.MEDULAS]) {
      expect(new Set(d.grid.map((r) => r.length))).toEqual(new Set([d.w / TILE]));
      expect(blocked(d.start.x, d.start.y, [], d)).toBe(false);
      for (const o of d.prowlers) { expect(FIGHTS[o.fight as keyof typeof FIGHTS], o.fight).toBeDefined(); for (const p of [o.from, o.to]) expect(blocked(p.x, p.y, [], d), `${o.fight} ${p.x / 16},${p.y / 16}`).toBe(false); }
    }
  });
  it('todo se alcanza', () => {
    for (const [d, gone] of ALL) {
      const s = walk(d, d.start, gone);
      expect(gap(s, d.exit!), 'salida').toBeLessThan(9);
      for (const l of d.loot!) expect(gap(s, { ...l, solid: l.kind === 'chest' ? [10, 8] : undefined }), l.id).toBeLessThan(20);
      for (const p of d.props) if (p.solid && !gone.includes(p.id)) expect(gap(s, p), p.id).toBeLessThan(24);
    }
    const c = walk(M.CINTOLO, M.CINTOLO.start);
    for (const [x, y] of M.MIRRORS) expect(gap(c, cell(x, y))).toBeLessThan(14);
    const m = walk(M.MEDULAS, M.MEDULAS.start, [], 'n');
    for (const [x, y] of M.MINERS) expect(gap(m, cell(x, y))).toBeLessThan(18);
    for (const [d, gone, p, r] of [[M.CINTOLO, ['reixa'], { x: 696, y: 420 }, 46], [M.BRASAS, ['lume0', 'lume2'], { x: 180, y: 200 }, 30], [M.PINDO, [], { x: 560, y: 208 }, 36], [M.MEDULAS, [], { x: 712, y: 280 }, 30]] as const) expect(gap(walk(d, d.start, [...gone]), p)).toBeLessThan(r - 6);
  });
  it('nadie llega al jefe sin pasar por él: la escena salta en el único paso', () => {
    const shut = (d: MapDef, p: P, r: number, gone: string[]) => { const grid = d.grid.map((row, y) => [...row].map((c, x) => (Math.hypot(x * 16 + 8 - p.x, y * 16 + 8 - p.y) < r - 4 ? '%' : c)).join('')); return walk({ ...d, grid }, d.start, gone); };
    expect(gap(shut(M.BRASAS, { x: 180, y: 200 }, 30, ['lume0', 'lume1', 'lume2', 'lume3']), { x: 88, y: 170 })).toBeGreaterThan(30);
    expect(gap(shut(M.PINDO, { x: 560, y: 208 }, 36, []), { x: 400, y: 110 })).toBeGreaterThan(30);
    expect(gap(shut(M.MEDULAS, { x: 712, y: 280 }, 34, []), { x: 824, y: 214 })).toBeGreaterThan(30);
  });
  it('la reja, el fuego y el agua cierran de verdad', () => {
    expect(gap(walk(M.CINTOLO, M.CINTOLO.start), { x: 700, y: 400 })).toBeGreaterThan(40);
    for (const i of [0, 1, 2]) expect(gap(walk(M.CINTOLO, M.CINTOLO.start), find(M.CINTOLO, `conta${i}`))).toBeLessThan(20);
    expect(gap(walk(M.BRASAS, M.BRASAS.start), find(M.BRASAS, 'fonte1'))).toBeGreaterThan(40);
    expect(gap(walk(M.BRASAS, M.BRASAS.start, ['lume0']), { x: 80, y: 176 })).toBeGreaterThan(30);
    expect(gap(walk(M.MEDULAS, M.MEDULAS.start, [], 'n'), { x: 824, y: 214 })).toBeGreaterThan(40);
    expect(gap(walk(M.MEDULAS, M.MEDULAS.start, [], 'n'), find(M.MEDULAS, 'comporta'))).toBeLessThan(20);
  });
  it('el caldero llega corriendo a cada fuego y a cada arbolito', () => {
    const open = ['lume0', 'lume1', 'lume2', 'lume3'];
    for (const id of [...open, 'arbo0', 'arbo1', 'arbo2', 'arbo3']) {
      const best = Math.min(...['fonte0', 'fonte1'].map((f) => { const o = find(M.BRASAS, f); return dist(walk(M.BRASAS, { x: o.x, y: o.y + 4 }, open.filter((x) => x !== id)), find(M.BRASAS, id)); }));
      expect(best / RUN, id).toBeLessThan(LEAK * 0.75);
    }
  });
  it('las galerías se pasan andando entre un golpe de agua y el siguiente', () => {
    for (const n of [16 * TILE, 12 * TILE]) expect(n / 66).toBeLessThan(TIDE.dry);
  });
});

describe('un año después', () => {
  it('cada uno se va con lo suyo y vuelve con ello, sin quedarse atrás', () => {
    const w = newWorld({ breixo: xpAt(29), sabela: xpAt(28), eira: xpAt(27), artai: xpAt(26) });
    w.owned.push('oso', 'dente');
    wear(w, 'eira', 'arma', 'oso');
    wear(w, 'eira', 'accesorio', 'dente');
    part(w, ['breixo', 'sabela']);
    expect(members(w)).toEqual(['breixo', 'sabela']);
    expect(parse(JSON.stringify({ ...w, at: 'xuntar' }))!.away).toEqual(w.away);
    w.xp.breixo = xpAt(36);
    w.xp.sabela = xpAt(35);
    recruit(w, 'eira');
    expect(levelOf(w.xp.eira)).toBe(35);
    expect(w.worn.eira).toEqual({ arma: 'oso' });
    expect(w.away!.eira).toBeUndefined();
  });
  it('el tope es 30 hasta el final, y 50 después', () => {
    const p = { breixo: xpAt(29) };
    award(p, ['breixo'], 1e6, () => 1, STORY_LEVEL);
    expect(levelOf(p.breixo)).toBe(STORY_LEVEL);
    award(p, ['breixo'], 1e6);
    expect([MAX_LEVEL, levelOf(p.breixo)]).toEqual([50, 50]);
    for (const c of Object.values(CHARACTERS)) if (c.id !== 'cernu') expect(c.learn.filter(([l]) => l > 30).map(([l, s]) => [l <= 50, !!SKILLS[s]]), c.id).toEqual([[true, true], [true, true]]);
  });
  it('repetir el capítulo empieza otra vez por el emisario, y no toca la partida', () => {
    const own = { ...newWorld({ breixo: xpAt(44), sabela: xpAt(44) }), at: 'despois' as const, flags: ['post-aviso', 'post-eira', 'limia-feito', 'visto-post-aviso', 'n-camala', 'tumba'] };
    const w = replay(own, chapter('aviso')!);
    expect(w.flags).toEqual(['post-eira', 'limia-feito', 'n-camala', 'tumba']);
    expect(own.flags).toHaveLength(6);
  });
  it('un encargo en cada sitio, y a todos se puede entrar', () => {
    for (const id of ['cintolo', 'brasas', 'pindo', 'medulas'] as const) { expect(QUESTS.filter((q) => q.where === id)).toHaveLength(1); expect(ROAM[id]).toBeDefined(); }
  });
  it('los rótulos se pueden tallar y la suma de la reja es la de las tablas', () => {
    for (const s of [T.AVISO.title, T.DESPOIS.title, T.DESPOIS.close, REI.title, LUME.title, T.TREBOADA.title, T.MINA.title, 'Presente', 'Sin nombre', ...Object.values(FIGHTS).map((f) => f.title)]) expect(canCarve(s), s).toBe(true);
    expect(REI.gateA[1]).toBe(String(4 * 10 + 25 - 7 + 12 * 2));
  });
});

/** Lo que gana jugando solo un grupo de `ids`, a ese nivel. */
function rate(e: (typeof AFTER)[number], ids: string[], level: number, n = 30): number {
  const s: Stage = { ...Object.values(STAGES).filter((x) => x.level <= level).pop()!, ids };
  let wins = 0;
  for (let i = 1; i <= n; i++) {
    const b = new Battle(e, seeded(i), ids, { worn: dressed(s), levels: Object.fromEntries(ids.map((id) => [id, level])) });
    for (let g = 0; g < 700 && !b.result; g++) { b.advance(); if (b.actor) b.perform(b.actor.enemy ? b.enemyAction() : autoAction(b)); }
    if (b.result === 'victory') wins++;
  }
  return wins / n;
}
const CREW = ['breixo', 'sabela', 'eira', 'pincheroto', 'artai', 'xabarin'];
describe('dificultad', () => {
  it('con el grupo previsto se gana casi siempre, sin parar nada', () => {
    for (const e of AFTER) expect(rate(e, CREW.slice(0, e.crowd), e.level), e.id).toBeGreaterThanOrEqual(0.75);
  });
  it('ir a por todos deja más cerca del 50, y con seis niveles menos se nota', () => {
    const p = { breixo: xpAt(29) };
    const dungeon = (d: { prowlers: { fight: string }[] }, boss: (typeof AFTER)[number]) => { for (const o of d.prowlers) award(p, ['breixo'], reward(FIGHTS[o.fight as keyof typeof FIGHTS].encounter)); award(p, ['breixo'], reward(boss)); return levelOf(p.breixo); };
    const levels = [dungeon(M.CINTOLO, CINTOLO), dungeon(M.BRASAS, QUEIMA), dungeon(M.PINDO, TRONANTE), dungeon(M.MEDULAS, BALEIRO)];
    expect(levels[0]).toBeGreaterThanOrEqual(31);
    expect(levels[3]).toBeGreaterThanOrEqual(43);
    expect(levels[3]).toBeLessThanOrEqual(48);
    expect(rate(BALEIRO, CREW.slice(0, 2), 30)).toBeLessThan(0.5);
  });
  it('el Limia se puede intentar siendo dos, pero no sale gratis', () => {
    expect(rate(RESPONDEU, CREW.slice(0, 2), 46)).toBeGreaterThan(0.3);
    expect(rate(RESPONDEU, CREW.slice(0, 2), 30)).toBeLessThan(0.35);
  });
});
