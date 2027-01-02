import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chapter, chapterAt, CHAPTERS, finished, whereabouts } from '../src/data/chapters';
import { levelOf, xpAt } from '../src/data/progress';
import { STORY } from '../src/data/regions';
import { STAGES } from '../src/data/stages';
import { CHECKPOINTS, load, members, newWorld, parse, part, reached, replay, save, type World } from '../src/save';
import { played } from '../src/ui/saves';

const disk = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => { disk.set(k, v); } });
const SIX = ['breixo', 'sabela', 'eira', 'xabarin', 'pincheroto', 'artai'];
const late = (): World => ({ ...newWorld(Object.fromEntries(SIX.map((id, i) => [id, xpAt(33 - i)]))), at: 'despois', coins: 777, time: 40000, owned: ['bronce'], worn: { breixo: { arma: 'bronce' } }, flags: CHAPTERS.flatMap((c) => [c.flag ?? '', `visto-${c.id}`]).filter(Boolean) });

describe('partidas guardadas', () => {
  beforeEach(() => disk.clear());
  it('cada hueco es suyo, y guarda equipo, niveles y tiempo', () => {
    const w = late();
    expect(save(w, 2)).toBe(true);
    expect([load(), load(1), load(3)]).toEqual([null, null, null]);
    expect(load(2)).toEqual(w);
    save({ ...w, coins: 1 });
    expect([load()!.coins, load(2)!.coins]).toEqual([1, 777]);
  });
  it('las partidas de antes valen, con el reloj a cero', () => {
    const { time, ...old } = late();
    void time;
    disk.set('bretema.partida', JSON.stringify(old));
    expect(load()).toEqual({ ...old, time: 0 });
    expect(parse('{"at":"pico","xp":{"breixo":100}}')!.time).toBe(0);
  });
  it('sin sitio donde guardar, lo dice', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('lleno'); } });
    expect(save(late())).toBe(false);
    vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => { disk.set(k, v); } });
  });
  it('el tiempo se lee', () => { expect([0, 59, 60, 3600, 3600 * 5 + 60 * 7 + 30].map(played)).toEqual(['0 min', '0 min', '1 min', '1 h 00 min', '5 h 07 min']); });
});

describe('revisitar capítulos', () => {
  it('cada punto de la historia es de un capítulo, y toda partida dice dónde está', () => {
    for (const at of CHECKPOINTS) { expect(chapterAt(at), at).toBeDefined(); expect(whereabouts({ ...newWorld(), at }), at).not.toBe(''); }
  });
  it('solo cuando se han acabado', () => {
    const open = (at: World['at']) => CHAPTERS.filter((c) => finished({ ...newWorld(), at }, c)).map((c) => c.id);
    expect(open('caturo')).toEqual([]);
    expect(open('monte')).toEqual(['salgadoiro']);
    expect(open('alxibe')).toEqual(['salgadoiro', 'monte', 'ponte', 'fraga', 'pico']);
    expect(open('campo')).not.toContain('libredon');
    expect(open('aviso')).toContain('libredon');
    for (const c of CHAPTERS) expect(finished(late(), c), c.id).toBe(true);
  });
  it('se entra con lo de ahora, al principio, y la partida no cambia', () => {
    for (const c of CHAPTERS) {
      const own = late(), was = structuredClone(own), w = replay(own, c);
      expect(w.trial, c.id).toBe(true);
      expect(finished({ ...w, at: 'despois' }, { ...c, flag: c.flag ?? 'nada' }), c.id).toBe(false);
      if (c.at) expect(w.at).toBe([...c.at].sort((a, b) => STORY.indexOf(a) - STORY.indexOf(b))[0]);
      expect(w.coins).toBe(777);
      for (const id of members(w)) if (SIX.includes(id)) expect(w.xp[id], `${c.id} ${id}`).toBe(was.xp[id]);
      if (c.stage) expect(members(w).sort(), c.id).toEqual([...STAGES[c.stage].ids].sort());
      if (c.find) expect(members(w), c.id).not.toContain(c.find);
      expect(reached(w)).toBe('despois');
      w.xp.breixo += 999; w.worn.breixo = {}; w.flags.push('x'); w.coins = 0;
      expect(own, c.id).toEqual(was);
    }
  });
  it('quien ya no viaja con el grupo vuelve, con su equipo de entonces y sin quedarse atrás', () => {
    const w = replay(late(), chapter('pico')!);
    expect(levelOf(w.xp.cernu)).toBe(28);
    expect(w.worn.cernu.arma).toBeDefined();
    for (const g of Object.values(w.worn.cernu)) expect(w.owned).toContain(g);
    const apart = late();
    part(apart, ['breixo', 'sabela']);
    expect(levelOf(replay(apart, chapter('castro')!).xp.artai)).toBe(32);
  });
  it('a la cueva del rey se vuelve con los cofres cerrados; en lo demás, lo cogido cogido está', () => {
    const own = late(), loot = chapter('cintolo')!.also!;
    own.flags.push(...loot, 'n-pan');
    expect(loot.length).toBeGreaterThan(3);
    expect(replay(own, chapter('cintolo')!).flags.filter((f) => loot.includes(f))).toEqual([]);
    expect(replay(own, chapter('pindo')!).flags).toEqual(expect.arrayContaining([...loot, 'n-pan']));
  });
});
