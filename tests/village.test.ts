import { expect, it } from 'vitest';
import { blocked, GRID, LANDING, NPCS, PROPS, START } from '../src/data/village';
import * as script from '../src/data/script';
import { canCarve } from '../src/ui/capitals';

const STEP = 4;
/** Todo lo que se puede pisar desde el inicio, en pasos de 4 píxeles. */
function reachable(extra: { x: number; y: number; solid?: [number, number] }[]): Set<string> {
  const seen = new Set<string>([`${START.x},${START.y}`]), queue: [number, number][] = [[START.x, START.y]];
  for (const [x, y] of queue) {
    for (const [dx, dy] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
      const n: [number, number] = [x + dx, y + dy], k = n.join();
      if (seen.has(k) || blocked(...n, extra)) continue;
      seen.add(k);
      queue.push(n);
    }
  }
  return seen;
}
const closest = (seen: Set<string>, x: number, y: number) => Math.min(...[...seen].map((k) => k.split(',').map(Number)).map(([a, b]) => Math.hypot(a - x, b - y)));

it('todas las filas del mapa miden lo mismo', () => {
  expect(new Set(GRID.map((r) => r.length)).size).toBe(1);
});
it('desde casa se llega a todos los vecinos, a la red y a la barca', () => {
  const people = NPCS.map((n) => ({ ...n, solid: [5, 6] as [number, number] }));
  const seen = reachable([...people, { ...LANDING, solid: [34, 12] }]);
  for (const n of NPCS) expect(closest(seen, n.x, n.y), n.id).toBeLessThan(20);
  for (const id of ['ara', 'lareira', 'secadeiro', 'barca1', 'barca2']) {
    const p = PROPS.find((o) => o.id === id)!;
    expect(closest(seen, p.x, p.y), id).toBeLessThan(20);
  }
  expect(closest(seen, 296, 322)).toBeLessThan(6);
  expect(closest(seen, LANDING.x, LANDING.y - 12)).toBeLessThan(12);
});
it('los rótulos se pueden tallar', () => {
  for (const s of ['Brétema', script.CHAPTER.title, 'Formación', 'Fin del prólogo', 'El primer sello está roto', 'El río os lleva', 'La manada pasa']) expect(canCarve(s), s).toBe(true);
});
