/** Acto III: Libredón, el Alén y la vuelta a casa. */
import { ALEN as T } from '../data/acts';
import type { Line } from '../data/script';
import { ALEN_MAP, ALEN_RONDA } from '../data/lands';
import { audio } from '../audio/audio';
import { director, type Chapter } from './common';
import type { Script } from './map';

export const startLibredon: Chapter = (m, from, h) => {
  const d = director(m, h), { p } = d;
  const teo = m.add('teodoro', 318, 124, 'right'), ata = m.add('atanasio', 392, 150, 'left'), queen = m.add('lupa', 340, 160, 'up');
  if (from === 'fin') {
    // Al amanecer, otra vez arriba.
    m.take('greta');
    m.song = 'alba';
    m.lights = [{ x: 300, y: 170, r: 230 }];
    m.look = { x: 290, y: 190 };
    d.place(196, 250, 'right', '');
    h.save('fin');
    m.play((function* (): Script {
      yield m.showCard('Amanece', 'Libredón', 3);
      yield* d.gather('right');
      ata.dir = teo.dir = 'right';
      yield m.say(T.dawn.slice(0, 3));
      queen.dir = 'left';
      yield m.say(T.dawn.slice(3));
      yield m.wait(0.8);
      yield m.say(T.farewell);
      yield* d.leave('casa');
    })());
    return;
  }
  m.song = 'cova';
  m.lights = [{ x: 346, y: 140, r: 58 }, { x: 170, y: 254, r: 26 }];
  m.fixed.add('teodoro').add('atanasio').add('lupa');
  for (const id of ['teodoro', 'atanasio', 'lupa', 'tumba']) m.touch.set(id, d.chat(T.diggers));
  m.spots = [{ id: 'greta', x: 170, y: 262, half: 22 }];
  m.touch.set('greta', function* () {
    yield m.say(T.crack);
    yield m.ask(T.ask, 'Bajar', 'Aún no');
    if (m.answer) return;
    yield m.say(T.down);
    m.quake = 0.8;
    audio.sfx('oscuro');
    yield m.tween(0, 1, 1.4, (v) => { m.vision = v; });
    yield* d.leave('alen');
  });
  h.save('libredon');
  m.play((function* (): Script {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    m.look = { x: 330, y: 170 };
    yield m.wait(1.2);
    m.look = null;
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
    m.goal = 'Busca por dónde bajar, al sur del claro';
  })());
};

export const startAlen: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d;
  m.song = 'alen';
  m.vision = 1;
  d.patrol(from === 'ente' ? [] : ALEN_RONDA);
  const dead: [string, string, number, number, Line[]][] = [['afogado', 'bamio', 250, 596, T.bamio], ['medamo', 'avo', 500, 470, T.avo], ['lexionario', 'soldado', 470, 240, T.soldier], ['breixo', 'pai', 90, 330, T.father]];
  for (const [look, id, x, y, lines] of dead) {
    m.add(look, x, y, 'down', id);
    m.fixed.add(id);
    m.touch.set(id, d.chat(lines));
  }
  m.spots = [{ id: 'velas', x: 720, y: 560, half: 20 }];
  m.touch.set('velas', d.chat(T.eleven));

  const open = () => [0, 1, 2].every((i) => flags.includes(`luz${i + 1}`));
  const light = (id: string) => { const l = ALEN_MAP.props.find((o) => o.id === id)!; m.lights.push({ x: l.x, y: l.y, r: 40 }); m.touch.set(id, d.chat([{ text: 'La luz sigue encendida.' }])); };
  if (open()) m.take('paso');
  m.touch.set('paso', d.chat(T.web));
  T.lamps.forEach((l, i) => {
    const id = `luz${i + 1}`;
    if (flags.includes(id)) return light(id);
    m.touch.set(id, function* () {
      yield m.ask(l.q, ...l.a);
      if (m.answer !== l.ok) return void (yield m.say(T.lampNo));
      flags.push(id);
      light(id);
      audio.sfx('fuego');
      yield m.say(T.lampYes[i]);
      if (!open()) return;
      m.take('paso');
      audio.sfx('dissolve');
      yield m.say(T.lampDone);
      m.goal = 'El paso está abierto, al norte';
    });
  });

  const cernu = m.add('cernu', 448, 42, 'up');
  m.fixed.add('cernu');
  let told = false;
  const last = function* (): Script {
    if (!told) {
      told = true;
      m.goal = '';
      yield* d.gather('up');
      cernu.dir = 'down';
      yield m.say(T.cernu);
      cernu.dir = 'up';
      yield* d.fold();
      m.goal = 'Habla con Cernu cuando estéis listos';
    }
    yield m.ask(T.ready, 'Empezar', 'Aún no');
    if (m.answer) return;
    m.quake = 1.4;
    audio.sfx('crumble');
    yield m.wait(0.8);
    yield* d.battle('ente');
    cernu.hidden = true;
    m.goal = '';
    yield* d.gather('up');
    // Los que se bebió salen y pasan de largo, uno a uno.
    const out = ['urco', 'camala', 'medamo', 'aunia', 'reburro', 'teodoro', 'vixia', 'cernu'].map((id, i) => m.add(id, 448 + (i % 2 ? 26 : -26), 24 - i * 3, 'down', `nome${i}`));
    yield m.say(T.after.slice(0, 1));
    yield m.all(...out.map((a, i) => { const go = m.walk(a, a.x + (i % 2 ? 70 : -70), 150, 26), hold = m.wait(i * 0.7); let ready = false; return (dt: number) => (ready ||= hold(dt)) && go(dt); }), m.say(T.after.slice(1, 4)));
    for (const a of out) a.hidden = true;
    yield m.say(T.after.slice(4));
    yield m.tween(1, 0, 2.6, (v) => { m.vision = v; });
    yield* d.leave('fin');
  };
  m.touch.set('cernu', last);
  m.doors.push({ x: 448, y: 84, r: 24, once: true, run: last });

  if (from === 'ente') return d.place(448, 122, 'up', 'Habla con Cernu cuando estéis listos');
  m.doors.push({ x: 448, y: 136, r: 18, once: true, run: function* () { h.save('ente'); } });
  h.save('alen');
  m.play((function* (): Script {
    p.dir = 'up';
    yield m.showCard(T.deep, T.deepSub, 3.6);
    yield* d.gather('right');
    yield m.say(T.arrive);
    yield* d.fold();
    m.goal = 'Enciende las tres luces';
  })());
};

/** La aldea, unos días después. Se puede pasear; al hablar con Camala se acaba. */
export const startCasa: Chapter = (m, _from, h) => {
  m.alone = true;
  const d = director(m, h), { p } = d;
  m.song = 'alba';
  m.fog = 0.05;
  d.place(236, 48, 'down', '');
  const sabela = m.add('sabela', 252, 48, 'down');
  d.examine({ reburro: T.reburro, medamo: T.medamo, aunia: T.aunia, ara: T.altar, lareira: [{ text: 'El fuego común. Arde alto.' }] });
  m.touch.set('sabela', d.chat([{ who: 'Sabela', text: 'Tú delante. Que a mí no me conocen.' }]));
  m.touch.set('camala', function* () {
    m.goal = '';
    yield m.walk(sabela, p.x + 20, p.y + 6, 70);
    sabela.dir = 'left';
    yield m.say(T.home);
    yield m.wait(0.8);
    yield m.showCard('Fin', 'Ningún libro trae sus nombres.', 60);
    yield m.showCard('Breixo y Sabela', 'Cernu, Eira, Xabarín, Artai, Pincheroto', 60);
    yield* d.leave();
  });
  h.save('casa');
  m.play((function* (): Script {
    yield m.showCard('A aldea', 'Unos días después', 3.4);
    m.goal = 'Vuelve a casa';
  })());
};
