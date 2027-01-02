import { describe, expect, it } from 'vitest';
import { Battle, type Reaction } from '../src/combat/battle';
import { seeded } from '../src/combat/rng';
import { getStatus } from '../src/combat/unit';
import { EARLY, LATER, RESPONDEU, SIDE } from '../src/data/encounters';
import { NAMES, RIGHT, VAO } from '../src/data/limia';
import { ENEMIES } from '../src/data/enemies';
import { CARREGAL, CLOTHES, WOLF_LOOP, XIABRE } from '../src/data/wilds';
import { blocked, type MapDef } from '../src/data/village';
import { ahead, known, PATHS, REGIONS, route, STORY } from '../src/data/regions';
import { QUESTS } from '../src/data/quests';
import { GEAR } from '../src/data/gear';
import { award, levelOf, xpAt } from '../src/data/progress';
import { BENCH, CHECKPOINTS, newWorld, recruit, replay, visit } from '../src/save';
import { chapter } from '../src/data/chapters';
import { dressed, STAGES } from '../src/data/stages';
import { SKILLS } from '../src/data/skills';
import { CHARACTERS } from '../src/data/characters';
import { FIGHTS } from '../src/map/fights';
import { ROAM } from '../src/map/roam';

type Flood = '' | 'm' | 'n' | 'mn';
/** Lo que se alcanza andando desde un punto, con el agua a esa altura. */
function walk(def: MapDef, from: { x: number; y: number }, flood = ''): Set<string> {
  const chests = (def.loot ?? []).filter((l) => l.kind === 'chest').map((l) => ({ ...l, solid: [10, 8] as [number, number] }));
  const seen = new Set([`${from.x},${from.y}`]), q = [[from.x, from.y]];
  for (const [x, y] of q) for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
    const k = `${x + dx},${y + dy}`;
    if (seen.has(k) || blocked(x + dx, y + dy, chests, def, flood)) continue;
    seen.add(k);
    q.push([x + dx, y + dy]);
  }
  return seen;
}
const gap = (seen: Set<string>, p: { x: number; y: number }, half = 0) => Math.min(...[...seen].map((k) => k.split(',').map(Number)).map(([x, y]) => Math.hypot(Math.max(0, Math.abs(x - p.x) - half), y - p.y)));

describe('mapa de regiones', () => {
  it('cada punto de la historia ocurre en un solo sitio, y todos salen en el orden', () => {
    expect([...STORY].sort()).toEqual([...CHECKPOINTS].sort());
    for (const at of STORY.filter((c) => !['fin', 'casa', 'campo'].includes(c))) expect(REGIONS.filter((r) => r.story.includes(at)), at).toHaveLength(1);
  });
  it('donde sigue la historia siempre se conoce y se llega andando', () => {
    for (const at of STORY.slice(STORY.indexOf('monte'))) {
      const open = known(at), ids = open.map((r) => r.id), goal = ahead(at);
      if (goal && !['enterro', 'tumba'].includes(at)) expect(ids, at).toContain(goal.id);
      for (const r of open) {
        const way = route('salgadoiro', r.id, ids);
        for (let i = 1; i < way.length; i++) expect(PATHS.some((p) => p.includes(way[i]) && p.includes(way[i - 1])), `${at}: ${way}`).toBe(true);
      }
    }
  });
  it('a todo sitio ya pasado se puede volver; en Libredón la historia sigue hasta el final', () => {
    for (const r of REGIONS) if (!r.shut && r.id !== 'libredon') expect(ROAM[r.id], r.id).toBeDefined();
  });
  it('hay un encargo por mazmorra, con su premio', () => {
    expect(new Set(QUESTS.map((q) => q.id)).size).toBe(QUESTS.length);
    for (const id of ['mamoa', 'furna', 'monte', 'fraga', 'pico', 'alxibe', 'castro', 'vakner', 'teixido', 'solis', 'alen', 'carregal', 'xiabre']) expect(QUESTS.filter((q) => q.where === id), id).toHaveLength(1);
    for (const q of QUESTS) if (q.id !== 'setimo') expect(GEAR[q.gear], q.id).toBeDefined();
  });
});

describe('mazmorras opcionales', () => {
  it('filas iguales, y quien ronda pisa suelo firme', () => {
    for (const d of [CARREGAL, XIABRE]) {
      expect(new Set(d.grid.map((r) => r.length))).toEqual(new Set([d.w / 16]));
      for (const o of d.prowlers) for (const p of [o.from, o.to]) expect(blocked(p.x, p.y, [], d), `${o.fight} ${p.x},${p.y}`).toBe(false);
    }
    for (const p of WOLF_LOOP) expect(blocked(p.x, p.y, [], XIABRE), `lobo ${p.x},${p.y}`).toBe(false);
  });
  it('la cidade asulagada se resuelve, y ningún cuerno deja encerrado a nadie', () => {
    // Estado: dónde se está (la zona que se alcanza) y cómo está el agua.
    const horn = (id: string) => CARREGAL.props.find((p) => p.id === id)!, floods: Flood[] = ['', 'm', 'n', 'mn'];
    const blow = (id: string, f: string): string => (id === 'alto' ? '' : id === 'baixo' ? [...'mn'].filter((c) => (c === 'm' ? !f.includes('m') : f.includes('n'))).join('') : f.includes('n') ? 'm' : 'n');
    const queue: { from: { x: number; y: number }; flood: string }[] = [{ from: CARREGAL.start, flood: 'mn' }], done = new Map<string, boolean>(), next = new Map<string, string[]>();
    const spot = (z: Set<string>, h: { x: number; y: number }) => { const [x, y] = [...z].map((k) => k.split(',').map(Number)).sort((a, b) => Math.hypot(a[0] - h.x, a[1] - h.y) - Math.hypot(b[0] - h.x, b[1] - h.y))[0]; return { x, y }; };
    const key = (z: Set<string>, f: string) => `${f}|${[...z].sort()[0]}|${z.size}`;
    for (const { from, flood } of queue) {
      expect(floods).toContain(flood);
      const zone = walk(CARREGAL, from, flood), k = key(zone, flood);
      if (done.has(k)) continue;
      done.set(k, gap(zone, horn('alto')) < 20);
      next.set(k, []);
      for (const id of ['baixo', 'medio']) if (gap(zone, horn(id)) < 20) {
        const f = blow(id, flood), p = spot(zone, horn(id));
        next.get(k)!.push(key(walk(CARREGAL, p, f), f));
        queue.push({ from: p, flood: f });
      }
    }
    expect([...done.values()].some(Boolean)).toBe(true);
    for (let i = 0; i < done.size; i++) for (const [k, to] of next) if (to.some((n) => done.get(n))) done.set(k, true);
    expect([...done.entries()].filter(([, ok]) => !ok).map(([k]) => k)).toEqual([]);
    // Con el agua ya fuera, todo a mano.
    const dry = walk(CARREGAL, CARREGAL.start, '');
    for (const l of CARREGAL.loot!) expect(gap(dry, l, l.kind === 'chest' ? 10 : 0), l.id).toBeLessThan(20);
    expect(gap(dry, { x: 488, y: 100 })).toBeLessThan(12);
    expect(gap(dry, CARREGAL.exit)).toBeLessThan(8);
  });
  it('en el Xiabre se alcanzan las tres prendas, la hoguera y los cofres', () => {
    const z = walk(XIABRE, XIABRE.start);
    for (const [x, y] of CLOTHES) expect(gap(z, { x: x * 16 + 8, y: y * 16 + 8 }), `${x},${y}`).toBeLessThan(16);
    for (const l of XIABRE.loot!) expect(gap(z, l, l.kind === 'chest' ? 10 : 0), l.id).toBeLessThan(20);
    expect(gap(z, XIABRE.props.find((p) => p.id === 'lareira')!, 11)).toBeLessThan(20);
    expect(gap(z, XIABRE.exit)).toBeLessThan(8);
  });
});

describe('niveles', () => {
  it('cambiar de capítulo no toca el nivel de nadie', () => {
    const own = newWorld({ breixo: xpAt(19), cernu: xpAt(14), eira: xpAt(17), sabela: xpAt(16), xabarin: xpAt(15) });
    own.at = 'pico';
    const before = { ...own.xp };
    for (const id of Object.keys(before)) recruit(own, id);
    expect(own.xp).toEqual(before);
    const w = replay(own, chapter('fraga')!);
    for (const id of Object.keys(before)) expect(w.xp[id], id).toBe(before[id]);
    expect(w.trial).toBe(true);
    expect(own.xp).toEqual(before);
  });
  it('sin partida, un capítulo suelto no iguala a todos', () => {
    const w = visit('castro', 'castro');
    expect(new Set(Object.values(w.xp).map(levelOf)).size).toBeGreaterThan(1);
  });
  it('la reserva aprende algo menos que quien pelea', () => {
    const p = { breixo: 1000, cernu: 1000 };
    award(p, ['breixo', 'cernu'], 100, (id) => (id === 'breixo' ? 1 : BENCH));
    expect(p).toEqual({ breixo: 1100, cernu: 1000 + 100 * BENCH });
  });
});

describe('elementos y enemigos', () => {
  const ELEMENTS = ['fuego', 'agua', 'tierra', 'trueno', 'sagrado', 'oscuro'] as const, met = [...new Set([...EARLY, ...LATER, ...SIDE].flatMap((e) => e.enemies))].filter((id) => id !== 'estaca');
  it('ningún elemento manda, y todos sirven contra alguien', () => {
    const n = ELEMENTS.map((x) => met.filter((id) => ENEMIES[id].weak.includes(x)).length), all = n.reduce((a, c) => a + c, 0);
    n.forEach((k, i) => { expect(k, ELEMENTS[i]).toBeGreaterThanOrEqual(3); expect(k / all, ELEMENTS[i]).toBeLessThan(0.28); });
  });
  it('en cada tramo hacen falta al menos tres elementos, y el grupo los tiene', () => {
    for (const [name, list] of [['principio', EARLY], ['monte y puente', LATER.slice(0, 6)], ['fraga y pico', LATER.slice(6, 13)], ['castro y Alén', LATER.slice(13)], ['opcional', SIDE]] as const) {
      const need = new Set(list.flatMap((e) => e.enemies.flatMap((id) => ENEMIES[id].weak)));
      expect(need.size, name).toBeGreaterThanOrEqual(3);
      expect(new Set(list.flatMap((e) => e.enemies)).size, name).toBeGreaterThanOrEqual(6);
      const top = Math.max(...list.map((e) => e.level)), ids = new Set(list.flatMap((e) => e.party));
      const own = new Set([...ids].flatMap((id) => CHARACTERS[id].learn.filter(([l]) => l <= top).map(([, s]) => SKILLS[s].element)));
      for (const x of need) if (!['oscuro', 'sagrado', 'agua'].includes(x) || name !== 'principio') expect(own.has(x), `${name}: ${x}`).toBe(true);
    }
  });
  it('todo enemigo sale en algún sitio', () => {
    const used = new Set(Object.values(FIGHTS).flatMap((f) => f.encounter.enemies));
    for (const id of Object.keys(ENEMIES)) if (id !== 'urco_mar') expect(used.has(id), id).toBe(true);
  });
});

describe('el vado del Limia', () => {
  const start = (phased = false) => {
    const b = new Battle(RESPONDEU, seeded(3), RESPONDEU.party, { worn: dressed(STAGES.limia) }), foe = b.enemies[0];
    foe.phased = phased;
    return { b, foe, turn: (id: string) => { b.actor = b.unit(id); } };
  };
  const steal = (b: Battle, target: string, r: Reaction[]) => { b.actor = b.enemies[0]; return b.perform({ type: 'skill', skill: 'x_nome', target }, r); };
  it('el golpe quita el nombre, y con él las técnicas; pararlo entero, no', () => {
    const { b, turn } = start(), who = b.field[1];
    steal(b, who.id, ['parry']);
    expect(getStatus(who, 'nameless')).toBeUndefined();
    steal(b, who.id, [null]);
    expect(getStatus(who, 'nameless')).toBeDefined();
    turn(who.id);
    expect(who.skills.length).toBeGreaterThan(0);
    for (const s of who.skills) expect(b.invalid({ type: 'skill', skill: s, target: b.enemies[0].id })).not.toBeNull();
    expect(b.invalid({ type: 'skill', skill: 'attack', target: b.enemies[0].id })).toBeNull();
    expect(b.invalid({ type: 'call', target: who.id })).not.toBeNull();
  });
  it('un compañero lo devuelve llamándolo, y gasta su turno', () => {
    const { b, turn } = start(), [who, friend] = b.field;
    steal(b, who.id, [null]);
    turn(friend.id);
    b.now = 50;
    b.perform({ type: 'call', target: who.id });
    expect(getStatus(who, 'nameless')).toBeUndefined();
    expect(friend.t).toBeGreaterThan(50);
    expect(b.actor).toBeNull();
    turn(friend.id);
    expect(b.invalid({ type: 'call', target: who.id })).not.toBeNull();
  });
  it('a él solo se le llama por su nombre y cuando escucha; otro nombre lo cura', () => {
    const n = RESPONDEU.naming!, early = start(), late = start(true), wrong = start(true);
    early.turn('breixo');
    early.b.perform({ type: 'name', name: n.right });
    expect(early.b.result).toBeNull();
    late.turn('breixo');
    late.b.perform({ type: 'name', name: n.right });
    expect([late.b.result, late.b.named]).toEqual(['victory', true]);
    wrong.foe.hp = 100;
    wrong.turn('breixo');
    wrong.b.perform({ type: 'name', name: n.names.find((x) => x !== n.right)! });
    expect(wrong.foe.hp).toBeGreaterThan(100);
    expect(wrong.b.result).toBeNull();
  });
  it('sin la lista no hay nombres que probar', () => {
    const b = new Battle({ ...RESPONDEU, naming: undefined }, seeded(3));
    b.actor = b.field[0];
    expect(b.invalid({ type: 'name', name: RESPONDEU.naming!.right })).not.toBeNull();
  });
  it('las pistas dejan un solo nombre', () => {
    const said = [...VAO.list.slice(1), ...VAO.grave.slice(0, 1), ...VAO.boots.slice(0, 1)].map((l) => l.text).join(' ');
    expect(NAMES.filter((n) => !said.includes(n.split(' ')[0]))).toEqual([RIGHT]);
  });
});
