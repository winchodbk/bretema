import { beforeEach, describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/data/characters';
import { SKILLS } from '../src/data/skills';
import { at, BASIC, BEATS, foeWay, lastHit, moveOf, MOVES, SPELLS } from '../src/scenes/moves';
import { high, low, nextQuality, pace, quality, setQuality, some, startQuality } from '../src/scenes/quality';

describe('coreografía de los ataques', () => {
  it('cada movimiento avanza en el tiempo, acaba en su sitio y golpea antes de volver', () => {
    for (const [id, m] of Object.entries(MOVES)) {
      m.frames.forEach((f, i) => i && expect(f.t, id).toBeGreaterThan(m.frames[i - 1].t));
      const last = m.frames[m.frames.length - 1];
      expect([last.go ?? 0, last.up ?? 0, last.seen ?? 1], id).toEqual([0, 0, 1]);
      expect(lastHit(m), id).toBeLessThan(last.t);
      expect(m.end, id).toBeLessThan(1.4);
      expect(at(m, 0), id).not.toBeNull();
      expect(at(m, m.end), id).toBeNull();
    }
  });
  it('cada cual turna al menos dos ataques, y entre todos hay variedad', () => {
    for (const id of Object.keys(CHARACTERS)) expect(new Set(BASIC[id]).size, id).toBeGreaterThan(1);
    const used = Object.values(CHARACTERS).flatMap((c) => c.learn.map(([, s]) => moveOf(c.id, s)));
    expect(new Set(used).size).toBeGreaterThan(14);
    expect(moveOf('breixo', 'attack', 0)).not.toBe(moveOf('breixo', 'attack', 1));
  });
  it('las tablas solo nombran técnicas que existen, y todo especial tiene sus golpes', () => {
    for (const id of [...Object.keys(SPELLS), ...Object.keys(BEATS)]) expect(SKILLS[id], id).toBeDefined();
    for (const c of Object.values(CHARACTERS)) expect(BEATS[c.limit], c.limit).toBeDefined();
  });
  it('los enemigos no llegan todos igual', () => {
    const foes = Object.values(SKILLS).filter((s) => s.hits).map((s) => foeWay(s.id));
    expect(new Set(foes.map((f) => f.way)).size).toBe(4);
    expect(new Set(foes.map((f) => f.fx)).size).toBeGreaterThan(10);
  });
});

describe('calidad gráfica', () => {
  beforeEach(() => setQuality('media', false));
  it('da la vuelta a las tres', () => {
    const seen = [quality()];
    for (let i = 0; i < 2; i++) { nextQuality(); seen.push(quality()); }
    expect(seen).toEqual(['media', 'alta', 'baja']);
    expect(low()).toBe(true);
    expect(some(100)).toBeLessThan(100);
  });
  it('sin elegir, baja sola si el equipo no llega; elegida, se respeta', () => {
    startQuality(false);
    expect(high()).toBe(true);
    for (let i = 0; i < 100; i++) pace(0.04);
    expect(quality()).toBe('media');
    setQuality('alta');
    for (let i = 0; i < 100; i++) pace(0.04);
    expect(quality()).toBe('alta');
  });
});
