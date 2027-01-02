import { expect, it } from 'vitest';
import { hasGlyph } from '../src/ui/pixelfont';

// La letra es propia: un carácter sin dibujar saldría como "?".
it('la letra de píxel cubre todos los textos del juego', () => {
  const files = import.meta.glob<string>(['../src/data/*.ts', '../src/combat/*.ts', '../src/scenes/battle.ts', '../src/ui/menu.ts', '../src/map/*.ts', '../src/ui/party.ts', '../src/ui/saves.ts', '../src/scenes/saves.ts', '../src/scenes/title.ts', '../src/scenes/atlas.ts', '../src/ui/shop.ts', '../src/ui/dialog.ts', '../src/scenes/trophies.ts', '../src/trophies.ts', '../src/main.ts'], { query: '?raw', import: 'default', eager: true });
  const missing = new Set<string>();
  for (const src of Object.values(files)) {
    const code = src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    for (const [, a, b] of code.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)) {
      for (const c of a ?? b.replace(/\$\{[^}]*\}/g, '')) if (/[^\x00-\x7f]/.test(c) && !hasGlyph(c)) missing.add(c);
    }
  }
  expect(Object.keys(files).length).toBeGreaterThan(5);
  expect([...missing]).toEqual([]);
});
