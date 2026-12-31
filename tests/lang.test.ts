import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error: herramienta en JavaScript.
import { files, texts } from '../tools/texts.mjs';
import { CHARACTERS } from '../src/data/characters';
import { GEAR } from '../src/data/gear';
import { ITEMS } from '../src/data/items';
import { QUESTS } from '../src/data/quests';
import { REGIONS } from '../src/data/regions';
import { TROPHIES } from '../src/trophies';
import { wrap } from '../src/ui/draw';
import { missing, setLang, tr } from '../src/ui/lang';
import { hasGlyph, measure } from '../src/ui/pixelfont';

const all: string[] = [...new Set<string>((files() as string[]).flatMap((f) => texts(f)))];
const lists = import.meta.glob<[string, string][]>('../src/data/gl/*.ts', { eager: true, import: 'default' });
/** No se ven: avisos para quien programa y claves. */
const INNER = /^(8px|~w|Unidad desconocida)/;

describe('gallego', () => {
  beforeAll(() => setLang('gl', false));
  afterAll(() => setLang('es', false));

  it('todo lo que se lee tiene traducción', () => {
    expect(all.length).toBeGreaterThan(2000);
    const known = new Set(Object.values(lists).flat().map(([es]) => es));
    // Los recuentos de la victoria van por trozos.
    expect(all.filter((s) => !known.has(s) && !INNER.test(s))).toEqual([]);
  });
  it('conserva los huecos, y la letra tiene todos los signos', () => {
    for (const [es, gl] of Object.values(lists).flat()) {
      if (gl === '=') continue;
      expect(gl.split('{}').length, es).toBe(es.split('{}').length);
      expect(/[¿¡]/.test(gl), gl).toBe(false);
      expect([...gl.replaceAll('{}', '')].filter((c) => !hasGlyph(c)), gl).toEqual([]);
    }
  });
  it('traducir dos veces no cambia nada', () => {
    const twice = Object.values(lists).flat().filter(([es]) => !es.includes('{}')).map(([es]) => tr(es)).filter((s) => tr(s) !== s);
    expect(twice).toEqual([]);
  });
  it('rellena los huecos y traduce lo que va dentro', () => {
    expect(tr('Encuentras Pan de bellota ×2.')).toBe('Atopas Pan de landra ×2.');
    expect(tr('Breixo roba: Miel de brezo.')).toBe('Breixo rouba: Mel de breixo.');
    expect(tr('Pícara, nivel 12')).toBe('Pícara, nivel 12');
  });
  it('cabe donde cabía', () => {
    for (const t of TROPHIES) expect(measure(tr(t.desc)), t.id).toBeLessThan(262);
    for (const g of Object.values(GEAR)) { expect(measure(tr(g.desc)), g.id).toBeLessThan(300); if (g.who) expect(measure(tr(g.desc)), g.id).toBeLessThan(300); expect(measure(tr(g.name)), g.id).toBeLessThan(126); }
    for (const i of Object.values(ITEMS)) expect(wrap(tr(i.desc), 124).length, i.id).toBeLessThan(4);
    for (const r of Object.values(REGIONS)) expect(measure(tr(r.about)), r.id).toBeLessThan(296);
    for (const q of Object.values(QUESTS)) expect(measure(tr(q.brief)), q.id).toBeLessThan(296);
    for (const s of all) if (wrap(s, 296).length < 4) expect(wrap(tr(s), 296).length, s).toBeLessThan(4);
  });
  it('en castellano no toca nada', () => {
    setLang('es', false);
    for (const s of all) expect(tr(s)).toBe(s);
    setLang('gl', false);
    missing.clear();
  });
});
it('las habilidades de cada uno caben en su ficha', () => {
  for (const c of Object.values(CHARACTERS)) expect(c.learn.length, c.id).toBeLessThan(11);
});
