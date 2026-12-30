/** Del monte al puente: el final del Acto I. */
import { BARS, MONTE as T, PONTE as P } from '../data/acts';
import { ESTADEA_LOOP, MONTE_RONDA, PONTE_RONDA } from '../data/lands';
import { INTRO, VICTORY } from '../data/script';
import { director, type Chapter } from './common';
import type { MapScene, Script } from './map';

/** La Estadea: uno delante y cinco detrás, cada uno con su luz, dando la vuelta al soto. No se pelea con ella. */
export function procession(m: MapScene): void {
  const p = m.player;
  const loop = ESTADEA_LOOP, sides = loop.map((a, i) => { const b = loop[(i + 1) % 4]; return { a, b, n: Math.hypot(b.x - a.x, b.y - a.y) }; });
  let times = 0;
  for (let i = 0; i < 6; i++) {
    let s = 330 - i * 21, k = 0;
    while (s > sides[k].n) s -= sides[k++].n;
    const { a, b, n } = sides[k], u = s / n, who = m.add('estadea', a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 'down', `luz${i}`);
    m.lights.push(Object.assign(who, { r: 24 }));
    m.prowlers.push({ a: who, calm: 36, path: [0, 1, 2, 3].map((j) => ({ ...loop[(k + j) % 4] })), run: function* (): Script {
      yield m.say(T.caught[times++ % T.caught.length]);
      Object.assign(p, { x: 456, y: 406, dir: 'right' });
      m.snap();
    } });
  }
}

export const startMonte: Chapter = (m, from, h) => {
  const d = director(m, h), { p } = d;
  m.song = 'cova';
  d.examine({ lavadoiro: T.pond });

  procession(m);
  d.patrol(MONTE_RONDA);

  const boss = m.add('xabarin', 880, 214, 'left');
  m.fixed.add('xabarin');
  const fight = function* (): Script {
    m.goal = '';
    m.look = { x: 850, y: 220 };
    yield m.walk(p, 838, 216, 50);
    yield* d.gather('right');
    yield m.say(T.boss);
    yield* d.battle('xabarin');
    yield m.say(T.after);
    yield m.walk(boss, 866, 214, 20);
    yield m.say(T.joins);
    h.recruit('xabarin');
    h.save('ponte');
    yield m.showCard('Fin del capítulo', 'Once velas siguen a un hombre, monte abajo.', 60);
    yield* d.leave('ponte');
  };
  // Se entra por el sur del claro.
  m.doors.push({ x: 880, y: 292, r: 30, once: true, run: fight });

  if (from === 'xabarin') return d.place(888, 350, 'up', 'Alguien resopla en el claro');
  m.doors.push({ x: 468, y: 406, r: 26, once: true, run: function* () {
    m.look = m.actor('luz2');
    yield* d.gather('right');
    yield m.say(T.estadea);
    yield* d.fold();
    m.look = null;
    m.goal = 'Cruza hacia el este sin tocar las luces';
  } }, { x: 888, y: 330, r: 26, once: true, run: function* () {
    h.save('xabarin');
    m.goal = 'Alguien resopla en el claro';
  } });
  h.save('monte');
  d.intro('monte', 'Cruza el monte hacia el este', function* () {
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('right');
    yield m.say(T.opening);
    yield* d.fold();
  });
};

export const startPonte: Chapter = (m, from, h) => {
  const d = director(m, h), { p } = d;
  m.song = 'camino';
  m.lights.push({ x: 128, y: 112, r: 60 });
  m.bars.push({ x: 410, y: 206, w: 60, h: 90, lines: BARS.ponte });
  d.examine({ barca: P.water, pena: P.water });
  const crowd = [['cernu', 96, 106, 'right'], ['sabela', 160, 104, 'left'], ['eira', 172, 132, 'left'], ['xabarin', 92, 138, 'right']] as const;

  const under = function* (): Script {
    m.goal = '';
    yield* d.gather('right');
    yield m.say(INTRO);
    yield* d.battle('sosten');
    yield m.say(VICTORY);
    yield* d.fold();
    // Al amanecer el carro cruza por encima, sin saber nada.
    yield m.showCard('Amanece', 'Arriba se oyen ruedas', 3);
    m.lights = [{ x: 440, y: 260, r: 200 }];
    m.song = 'alba';
    m.look = { x: 440, y: 240 };
    d.place(340, 262, 'right', '');
    yield* d.gather('right');
    const teo = m.add('teodoro', 440, 80, 'down'), ata = m.add('atanasio', 440, 36, 'down'), litter = (m.litter = { x: 440, y: 72 });
    const carry = (y: number) => m.all(m.walk(teo, 440, y + 22, 34), m.walk(ata, 440, y - 22, 34), () => { litter.y = (teo.y + ata.y) / 2 + 14; return Math.abs(ata.y - y + 22) < 1; });
    yield carry(230);
    yield m.say(P.dawn);
    yield carry(420);
    teo.hidden = ata.hidden = true;
    m.litter = null;
    yield m.say(P.close);
    h.save('fraga');
    yield m.showCard('Fin del Acto Primero', 'Aguantará un carro. No aguantará una tropa.', 60);
    yield* d.leave('fraga');
  };
  m.touch.set('arco', under);
  if (from === 'sello') return d.place(376, 268, 'up', 'Baja bajo el arco del puente');

  const camp = crowd.map(([id, x, y, dir]) => m.add(id, x, y, dir));
  for (const [id] of crowd) m.touch.set(id, d.chat(P[id]));
  m.touch.set('lareira', function* () {
    yield m.ask(P.fire, 'Apagarlo y bajar al río', 'Aún no');
    if (m.answer) return;
    yield m.say(P.leave);
    m.lights = m.lights.filter((l) => l.x !== 128);
    yield* m.rejoin(camp);
    m.take('lareira');
    d.patrol(PONTE_RONDA);
    m.goal = 'Baja a la orilla, junto al puente';
    m.doors.push({ x: 376, y: 262, r: 40, once: true, run: function* () { h.save('sello'); } });
  });
  h.save('ponte');
  d.intro('ponte', 'Habla con los tuyos, o apaga el fuego', function* () {
    p.dir = 'down';
    yield m.showCard(P.title, P.sub, 3.6);
    yield m.say(P.opening);
  });
};
