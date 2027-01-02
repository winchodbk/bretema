import { beforeEach, describe, expect, it } from 'vitest';
import { GEAR } from '../src/data/gear';
import { xpAt } from '../src/data/progress';
import { QUESTS } from '../src/data/quests';
import { newWorld } from '../src/save';
import { battled, earned, forget, fresh, review, TROPHIES, type Report } from '../src/trophies';
import { measure } from '../src/ui/pixelfont';

const plain: Report = { id: 'x', boss: false, named: false, crew: 4, parries: 0, threats: 5, hurt: 2, falls: 1, staggers: 0, perfect: 0, worst: 0.4 };
describe('trofeos', () => {
  beforeEach(forget);
  it('sin repetidos, y caben en su línea', () => {
    expect(new Set(TROPHIES.map((t) => t.id)).size).toBe(TROPHIES.length);
    for (const t of TROPHIES) { expect([t.world, t.fight, t.platinum].filter(Boolean), t.id).toHaveLength(1); expect(measure(t.desc), t.id).toBeLessThan(260); }
  });
  it('una partida nueva no trae ninguno, y una acabada trae los de la historia', () => {
    review(newWorld());
    expect(fresh).toHaveLength(0);
    review({ ...newWorld(), at: 'aviso' });
    expect(fresh.map((t) => t.id)).toEqual(['sal', 'ponte', 'serpe', 'lupa', 'oeste', 'fin']);
    fresh.length = 0;
    review({ ...newWorld(), at: 'aviso' });
    expect(fresh).toHaveLength(0);
  });
  it('los de combate cuentan entre partidas', () => {
    battled(plain);
    expect(fresh).toHaveLength(0);
    for (let i = 0; i < 10; i++) battled({ ...plain, parries: 20 });
    expect([earned('parada'), earned('paradas'), earned('limpo')]).toEqual([true, true, false]);
    battled({ ...plain, boss: true, hurt: 0, falls: 0 });
    expect([earned('limpo'), earned('enteiros')]).toEqual([true, true]);
  });
  it('los dos finales del Limia tienen el suyo', () => {
    review({ ...newWorld(), flags: ['limia-feito'] });
    review({ ...newWorld(), flags: ['limia-feito', 'limia-nome'] });
    expect([earned('forza'), earned('nome')]).toEqual([true, true]);
  });
  it('el de platino llega con el último de los demás, y no antes', () => {
    review({ ...newWorld({ breixo: xpAt(50) }), at: 'aviso', coins: 5000, owned: Object.keys(GEAR), flags: ['roi', 'limia-feito', 'limia-nome', 'post-sendebeda', 'post-torrado', 'post-eira', 'post-pincheroto', 'post-artai', 'post-xabarin', ...QUESTS.map((q) => `feito-${q.id}`), ...Array.from({ length: 7 }, (_, i) => `afiador-${i}`)] });
    for (let i = 0; i < 100; i++) battled({ ...plain, id: 'respondeu', crew: 2, boss: true, hurt: 0, falls: 0, parries: 2, staggers: 1, perfect: 1, worst: 0.01 });
    expect(TROPHIES.filter((t) => !earned(t.id)).map((t) => t.id)).toEqual(['platino', 'forza']);
    review({ ...newWorld(), flags: ['limia-feito'] });
    expect(fresh.at(-1)!.id).toBe('platino');
    expect(TROPHIES.every((t) => earned(t.id))).toBe(true);
    // Solo una vez.
    fresh.length = 0;
    review(newWorld());
    expect(fresh).toHaveLength(0);
  });
});
