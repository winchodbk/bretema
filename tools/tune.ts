/** Ayuda para equilibrar: `npx vite-node tools/tune.ts [combates]`. Cuánto habría que multiplicar el ATQ y el MAG de los enemigos para que el jugador automático, sin parar nada, gane el 92 %. */
import { autoAction } from '../src/combat/autoplay';
import { Battle } from '../src/combat/battle';
import { seeded } from '../src/combat/rng';
import { LATER } from '../src/data/encounters';
import type { Encounter } from '../src/data/types';

const N = Number(process.argv[2]) || 150, ONLY = process.argv[3] ?? '';
export function play(e: Encounter, k: number, n = N): { win: number; turns: number; kos: number } {
  let win = 0, turns = 0, kos = 0;
  for (let i = 0; i < n; i++) {
    const b = new Battle(e, seeded(i + 1));
    for (const u of b.enemies) { u.stats.atq *= k; u.stats.mag *= k; }
    for (let g = 0; g < 600 && !b.result; g++) {
      const ev = b.advance();
      if (b.actor) { turns++; ev.push(...b.perform(b.actor.enemy ? b.enemyAction() : autoAction(b))); }
      kos += ev.filter((x) => x.type === 'ko' && !x.unit.includes('#')).length;
    }
    if (b.result === 'victory') win++;
  }
  return { win: (100 * win) / n, turns: turns / n, kos: kos / n };
}
for (const e of LATER) {
  if (!e.id.includes(ONLY)) continue;
  const now = play(e, 1);
  let lo = 0.4, hi = 2.5;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (play(e, m).win >= 92) lo = m; else hi = m; }
  console.log(`${e.id.padEnd(12)} nv ${e.level}  ahora ${now.win.toFixed(0).padStart(3)} %  turnos ${now.turns.toFixed(1).padStart(5)}  caídas ${now.kos.toFixed(2)}  factor para 92 %: ${lo.toFixed(2)}`);
}
