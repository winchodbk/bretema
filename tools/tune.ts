/**
 * Ayuda para equilibrar: `npx vite-node tools/tune.ts [combates] [ids con comas] [ver]`: con `ver` solo enseña cómo está. Con el nivel y el equipo con que se suele llegar,
 * busca qué vida (bulk) da los turnos previstos y qué fuerza (power) deja al jugador automático, sin parar nada, en el porcentaje previsto.
 */
import { autoAction } from '../src/combat/autoplay';
import { Battle } from '../src/combat/battle';
import { seeded } from '../src/combat/rng';
import { AFTER, EARLY, LATER, SIDE } from '../src/data/encounters';
import { STAGES, dressed, type StageId } from '../src/data/stages';
import type { Encounter } from '../src/data/types';

const N = Number(process.argv[2]) || 80, ONLY = process.argv[3] ?? '';
/** Dónde ocurre, cuántos turnos debe durar y qué porcentaje debe ganar solo. */
const PLAN: Record<string, [StageId, number, number]> = {
  afogados: ['salgadoiro', 12, 97], manada: ['salgadoiro', 14, 94], trasnos: ['salgadoiro', 13, 97], revolta: ['salgadoiro', 13, 97], sombras: ['salgadoiro', 13, 97],
  vixias: ['furna', 14, 97], resaca: ['furna', 12, 98], lavadoiro: ['furna', 13, 98], colada: ['furna', 16, 98], pios: ['furna', 16, 94], caturo: ['furna', 32, 88],
  tardos: ['monte', 18, 99], fogos: ['monte', 18, 98], brezal: ['monte', 18, 99], xabarin: ['monte', 31, 93], riada: ['ponte', 19, 99], 'o-que-sosten': ['ponte', 62, 90],
  patrulla: ['fraga', 18, 98], leva: ['fraga', 18, 98], decurion: ['fraga', 42, 90], cobras: ['pico', 18, 98], galeria: ['pico', 18, 98], ollaparo: ['pico', 32, 95], serpe: ['pico', 58, 91],
  garda: ['castro', 17, 98], ronda: ['castro', 17, 98], pozo: ['castro', 17, 98], cisterna: ['castro', 18, 98], lupa: ['castro', 50, 91],
  toxal: ['vakner', 17, 98], breixeira: ['vakner', 17, 98], vakner: ['vakner', 46, 92], sapovello: ['vakner', 46, 92], naufraxio: ['solis', 18, 98], marusia: ['solis', 18, 98], 'urco-porta': ['solis', 32, 95], solpor: ['solis', 60, 91],
  raigames: ['libredon', 18, 98], esquecidos: ['libredon', 18, 98], ente: ['libredon', 68, 90],
  mouros: ['cintolo', 16, 97], reconto: ['cintolo', 16, 97], cintolo: ['cintolo', 38, 88], tizons: ['brasas', 19, 97], fumeira: ['brasas', 17, 97], queima: ['brasas', 46, 88],
  treboeiros: ['pindo', 20, 97], cumio: ['pindo', 20, 97], tronante: ['pindo', 56, 89], capataces: ['medulas', 20, 97], derrube: ['medulas', 20, 97], baleiro: ['medulas', 60, 89], respondeu: ['limia', 70, 90], asolagados: ['fraga', 18, 98], algas: ['fraga', 18, 98], amaro: ['pico', 46, 91], vella: ['pico', 40, 94], touza: ['castro', 18, 98], uiveos: ['castro', 18, 98], lobishome: ['castro', 48, 91],
};
export function play(e: Encounter, power: number, bulk: number, n = N): { win: number; turns: number; kos: number } {
  let win = 0, turns = 0, kos = 0;
  const worn = dressed(STAGES[PLAN[e.id][0]]);
  for (let i = 0; i < n; i++) {
    const b = new Battle({ ...e, power, bulk }, seeded(i + 1), e.party, { worn });
    for (let g = 0; g < 600 && !b.result; g++) {
      const ev = b.advance();
      if (b.actor) { turns++; ev.push(...b.perform(b.actor.enemy ? b.enemyAction() : autoAction(b))); }
      kos += ev.filter((x) => x.type === 'ko' && !x.unit.includes('#')).length;
    }
    if (b.result === 'victory') win++;
  }
  return { win: (100 * win) / n, turns: turns / n, kos: kos / n };
}
for (const e of [...EARLY, ...LATER, ...SIDE, ...AFTER]) {
  if (ONLY && !ONLY.split(',').includes(e.id)) continue;
  const [, turns, win] = PLAN[e.id], now = play(e, e.power ?? 1, e.bulk ?? e.power ?? 1);
  if (process.argv[4]) { console.log(`${e.id.padEnd(13)} ${now.win.toFixed(0)} % ${now.turns.toFixed(0)} t ${now.kos.toFixed(1)} c`); continue; }
  let power = e.power ?? 1, bulk = e.bulk ?? power;
  for (let round = 0; round < 3; round++) {
    let lo = 0.4, hi = 8;
    for (let i = 0; i < 8; i++) { const m = Math.sqrt(lo * hi); if (play(e, power, m, 24).turns < turns) lo = m; else hi = m; }
    bulk = Math.sqrt(lo * hi);
    [lo, hi] = [0.4, 8];
    for (let i = 0; i < 9; i++) { const m = Math.sqrt(lo * hi); if (play(e, m, bulk).win >= win) lo = m; else hi = m; }
    power = lo;
  }
  const then = play(e, power, bulk);
  console.log(`${e.id.padEnd(13)} nv ${String(e.level).padStart(2)}  ahora ${now.win.toFixed(0).padStart(3)} % ${now.turns.toFixed(0).padStart(3)} t ${now.kos.toFixed(1)} c  →  power ${power.toFixed(2)} bulk ${bulk.toFixed(2)}: ${then.win.toFixed(0)} % ${then.turns.toFixed(0)} t ${then.kos.toFixed(1)} c`);
}
