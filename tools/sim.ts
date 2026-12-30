/** Simulador de equilibrio: `npm run sim [combates] [filtro]`. */
import { autoAction } from '../src/combat/autoplay';
import { Battle, type Action, type Reaction } from '../src/combat/battle';
import { seeded } from '../src/combat/rng';
import { dressed, STAGES } from '../src/data/stages';
import { SKILLS } from '../src/data/skills';
import { AFOGADOS, CATURO, COLADA, LAVADOIRO, RESACA, REVOLTA, SOMBRAS, TRASNOS, MANADA, O_QUE_SOSTEN, PIOS, PROBA_PINCHEROTO, VIXIAS, VOLTA } from '../src/data/encounters';

const N = Number(process.argv[2]) || 3000;
/** Segundo argumento: solo los que contengan ese texto. */
const ONLY = process.argv[3] ?? '';

function run(name: string, order: string[], policy: (b: Battle) => Action, encounter = O_QUE_SOSTEN, parry = 0): void {
  if (!name.includes(ONLY)) return;
  let wins = 0, turns = 0, kos = 0, reliefs = 0;
  // Con el equipo que se suele llevar a ese nivel.
  const worn = dressed(Object.values(STAGES).filter((s) => s.level <= encounter.level).pop() ?? STAGES.salgadoiro);
  for (let i = 0; i < N; i++) {
    const b = new Battle(encounter, seeded(i + 1), order, { worn }), luck = seeded(i + 90001);
    // Un jugador que acierta cada golpe con probabilidad `parry`.
    const foe = () => {
      const a = b.enemyAction() as Extract<Action, { type: 'skill' }>;
      return b.perform(a, (SKILLS[a.skill].hits ?? []).map((): Reaction => (luck() < parry ? 'parry' : null)));
    };
    for (let guard = 0; !b.result && guard < 1000; guard++) {
      const events = b.advance();
      if (b.actor) {
        turns++;
        events.push(...(b.actor.enemy ? foe() : b.perform(policy(b))));
      }
      for (const e of events) {
        if (e.type === 'ko' && !e.unit.includes('#')) kos++;
        if (e.type === 'relief') reliefs++;
      }
    }
    if (b.result === 'victory') wins++;
  }
  const avg = (x: number) => (x / N).toFixed(2).padStart(6);
  console.log(`${name.padEnd(34)} victoria ${((100 * wins) / N).toFixed(0).padStart(3)}%  turnos ${avg(turns)}  caídas ${avg(kos)}  relevos ${avg(reliefs)}`);
}

const P = O_QUE_SOSTEN.party;
const onlyAttack = (b: Battle): Action => ({ type: 'skill', skill: 'attack', target: b.targets('enemy')[0].id });

run('Reserva: Eira', P, autoAction);
run('Reserva: Cernu', ['breixo', 'xabarin', 'eira', 'sabela', 'cernu'], autoAction);
run('Reserva: Xabarín', ['breixo', 'eira', 'cernu', 'sabela', 'xabarin'], autoAction);
run('Reserva: Sabela', ['breixo', 'xabarin', 'cernu', 'eira', 'sabela'], autoAction);
run('Sin reserva (falta Eira)', P.slice(0, 4), autoAction);
run('Solo Atacar', P, onlyAttack);
run('Con Pincheroto (4+2)', PROBA_PINCHEROTO.party, autoAction, PROBA_PINCHEROTO);
run('Pincheroto por Cernu (4+1)', ['breixo', 'xabarin', 'pincheroto', 'sabela', 'eira'], autoAction);
run('Urco, de vuelta', VOLTA.party, autoAction, VOLTA);
run('Urco: solo Atacar', VOLTA.party, onlyAttack, VOLTA);
run('Urco, parando el 50 %', VOLTA.party, autoAction, VOLTA, 0.5);
for (const p of [0.25, 0.5, 0.75, 1]) run(`Puente parando el ${p * 100} %`, P, autoAction, O_QUE_SOSTEN, p);
for (const p of [0.5, 1]) run(`Solo Atacar, parando el ${p * 100} %`, P, onlyAttack, O_QUE_SOSTEN, p);
run('Urco: Atacar, parando el 50 %', VOLTA.party, onlyAttack, VOLTA, 0.5);
const ignoreStakes = (b: Battle): Action => {
  const a = autoAction(b), boss = b.enemies[0].id;
  return a.type === 'skill' && a.target?.startsWith('estaca') ? { ...a, target: boss } : a;
};
for (const e of [AFOGADOS, MANADA, TRASNOS, REVOLTA, SOMBRAS, VIXIAS, LAVADOIRO, RESACA, COLADA, PIOS, CATURO]) for (const p of [0, 0.4]) run(`${e.id}, parando el ${p * 100} %`, e.party, autoAction, e, p);
run('caturo sin tocar las estacas', CATURO.party, ignoreStakes, CATURO);
run('caturo, solo Atacar', CATURO.party, onlyAttack, CATURO);
