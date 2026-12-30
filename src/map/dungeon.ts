/** Guion de las dos mazmorras. `leave(true)` sale por el otro lado; `leave(false)`, por donde se entró. */
import { FURNAS, MAMOA, type Dungeon } from '../data/dungeons';
import { FURNAS_TEXT as F, MAMOA_TEXT as M, type Line } from '../data/script';
import { audio } from '../audio/audio';
import { battleOn, type Fight, type StartFight } from './common';
import type { MapScene, Script } from './map';

type Leave = (through: boolean) => void;

function setup(m: MapScene, d: Dungeon, fight: StartFight, leave: Leave): { chat: (l: Line[]) => () => Script; gone: (through: boolean) => () => Script } {
  const battle = battleOn(m, fight), chat = (lines: Line[]) => function* (): Script { yield m.say(lines); };
  const gone = (through: boolean) => function* (): Script {
    leave(through);
    yield () => false;
  };
  m.song = 'cova';
  m.fog = 0;
  m.prowlers = d.prowlers.map((o, i) => {
    const a = m.add(o.look, o.from.x, o.from.y, 'down', `ronda${i}`);
    return { a, path: [{ ...o.from }, { ...o.to }], run: function* () {
      yield* battle(o.fight as Fight);
      a.hidden = true;
    } };
  });
  // Bocas: se cruzan andando, sin pulsar nada.
  m.doors = [{ ...d.exit, run: gone(true) }];
  m.lights.push(...d.props.filter((p) => p.kind === 'light').map((p) => ({ x: p.x, y: p.y, r: 36 })));
  return { chat, gone };
}

export function startMamoa(m: MapScene, fight: StartFight, leave: Leave): void {
  const { chat, gone } = setup(m, MAMOA, fight, leave), p = m.player, flags = m.world!.flags;
  m.doors.push({ x: 6 * 16, y: 27 * 16 + 14, run: gone(false) });
  const light = (id: string) => {
    const l = MAMOA.props.find((o) => o.id === id)!;
    m.lights.push({ x: l.x, y: l.y, r: 44 });
    if (flags.includes('candea1') && flags.includes('candea2')) m.take('lousa');
    m.touch.set(id, chat(M.lit));
  };
  for (const id of ['candea1', 'candea2']) {
    if (flags.includes(id)) light(id);
    else m.touch.set(id, function* () {
      flags.push(id);
      light(id);
      const both = flags.includes('candea1') && flags.includes('candea2');
      audio.sfx(both ? 'crumble' : 'fuego');
      yield m.say(both ? M.lamp2 : M.lamp1);
      m.goal = both ? 'Cruza la losa del corredor' : 'Enciende la otra lámpara';
    });
  }
  m.touch.set('lousa', chat(M.slab));
  m.touch.set('gravado', chat(M.carving));
  const moura = m.add('moura', 41 * 16, 11 * 16, 'left');
  m.touch.set('moura', function* () {
    if (flags.includes('moura')) {
      yield m.say(M.mouraAfter);
      return;
    }
    flags.push('moura');
    yield m.say(M.moura);
    moura.dir = 'left';
    yield m.give({ gear: 'lino' });
  });
  m.goal = 'Encuentra la otra salida de la mámoa';
  m.play((function* (): Script {
    p.dir = 'up';
    if (flags.includes('mamoa')) return;
    flags.push('mamoa');
    yield m.showCard(M.title, M.sub, 3);
    yield m.say(M.enter);
  })());
}

export function startFurnas(m: MapScene, fight: StartFight, leave: Leave): void {
  const { chat, gone } = setup(m, FURNAS, fight, leave), flags = m.world!.flags;
  m.doors.push({ x: 2 * 16 + 6, y: 24 * 16, run: gone(false) });
  const out = m.doors[0].run;
  m.doors[0].run = function* () {
    yield m.say(F.exit);
    yield* out();
  };
  // m se inunda con marea alta; n, con la baja.
  m.flood = 'm';
  for (const id of ['comporta1', 'comporta2']) m.touch.set(id, function* () {
    const low = m.flood === 'm';
    audio.sfx('sluice');
    yield m.wait(0.5);
    m.flood = low ? 'n' : 'm';
    yield m.say(low ? F.low : F.high);
  });
  m.touch.set('barca', chat(F.boat));
  m.goal = 'Sube hasta las salazones';
  m.play((function* (): Script {
    m.player.dir = 'right';
    if (flags.includes('furnas')) return;
    flags.push('furnas');
    yield m.showCard(F.title, F.sub, 3);
    yield m.say(F.enter);
  })());
}
