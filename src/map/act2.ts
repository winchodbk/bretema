/** Acto II: la fraga talada, el Pico Sacro y el castro de Lupa. */
import { CASTRO as K, FRAGA as F, PICO as I } from '../data/acts';
import { CASTRO_RONDA, FRAGA_MAP, FRAGA_RONDA, PICO_RONDA } from '../data/lands';
import { audio } from '../audio/audio';
import { director, type Chapter } from './common';
import type { Script } from './map';

export const startFraga: Chapter = (m, from, h) => {
  const d = director(m, h), { p } = d;
  m.song = 'camino';
  m.fog = 0.28;
  d.examine({ tenda1: F.tent, tenda2: F.tent, tenda3: F.tent, pendon: F.pennon, gaiola: F.pen });
  d.patrol(from === 'decurion' ? [] : FRAGA_RONDA);
  const met = () => 'pincheroto' in m.world!.xp;
  m.touch.set('carballo', function* () {
    if (met()) return void (yield m.say(F.oakAfter));
    m.goal = '';
    const by = yield* d.gather('up');
    const stump = m.add('pincheroto', 146, 142, 'down');
    m.fixed.add('pincheroto');
    yield m.say(F.oak.slice(0, 3));
    yield m.walk(stump, p.x + 24, p.y - 4, 18);
    stump.dir = 'left';
    by.cernu.dir = 'right';
    yield m.say(F.oak.slice(3));
    h.recruit('pincheroto');
    yield* d.fold();
    m.goal = 'Llega al campamento, al este';
  });

  const decio = m.add('decurion', 826, 250, 'left'), men = [m.add('lexionario', 812, 226, 'left', 'l1'), m.add('lexionario', 812, 276, 'left', 'l2')];
  const camp = function* (): Script {
    m.goal = '';
    m.look = { x: 780, y: 236 };
    yield m.walk(p, 756, 262, 50);
    yield* d.gather('right');
    yield m.say(F.boss);
    yield* d.battle('decurion');
    for (const a of men) a.hidden = true;
    yield m.say(F.after);
    yield m.give({ gear: 'falcata' });
    yield* d.fold();
    h.save('pico');
    // Al alba los presos se encuentran la puerta abierta.
    yield m.showCard('Antes del alba', 'Una puerta que nadie ha abierto', 3);
    decio.hidden = true;
    m.fog = 0.2;
    m.song = 'alba';
    m.look = { x: 860, y: 214 };
    d.place(790, 172, 'right', '');
    const teo = m.add('teodoro', 884, 176, 'down'), ata = m.add('atanasio', 872, 168, 'right');
    yield m.wait(1);
    yield m.say(F.escape);
    yield m.all(m.walk(teo, 900, 250, 60), m.walk(ata, 880, 250, 60));
    // En el puente.
    m.look = { x: 152, y: 400 };
    m.snap();
    const litter = (m.litter = { x: 152, y: 340 });
    Object.assign(teo, { x: 152, y: 352 });
    Object.assign(ata, { x: 152, y: 308 });
    const carry = (y: number) => m.all(m.walk(teo, 152, y + 22, 62), m.walk(ata, 152, y - 22, 62), () => { litter.y = (teo.y + ata.y) / 2 + 14; return Math.abs(ata.y - y + 22) < 1; });
    m.cut(152, 400);
    yield carry(570);
    teo.hidden = ata.hidden = true;
    m.litter = null;
    yield m.say(F.horn);
    const troop = Array.from({ length: 8 }, (_, i) => m.add('lexionario', 146 + (i % 2) * 14, 290 - i * 13, 'down', `t${i}`));
    yield m.all(...troop.map((a) => m.walk(a, a.x, a.y + 170, 70)));
    m.quake = 2.2;
    audio.sfx('crumble');
    yield m.wait(0.7);
    m.redraw(FRAGA_MAP.grid.map((row, y) => (y >= 27 ? '~'.repeat(row.length) : y >= 25 ? row.slice(0, 7) + ':::::' + row.slice(12) : row)));
    for (const a of troop) if (a.y > 396) a.hidden = true;
    yield m.wait(1.6);
    // Los que quedan de este lado se vuelven.
    yield m.all(...troop.filter((a) => !a.hidden).map((a) => m.walk(a, a.x, a.y - 130, 60)));
    for (const a of troop) a.hidden = true;
    d.place(204, 392, 'left', '');
    yield* d.gather('left');
    yield m.say(F.fall);
    yield m.say(F.close);
    yield m.showCard('Fin del capítulo', 'Los libros lo contarán como el primer milagro.', 60);
    yield* d.leave('pico');
  };
  m.doors.push({ x: 756, y: 256, r: 40, once: true, run: camp });

  if (from === 'decurion') return d.place(672, 246, 'right', 'La jaula está al fondo del campamento');
  /** Sin Pincheroto no se entra en el campamento. */
  m.doors.push({ x: 560, y: 256, r: 34, run: function* () {
    if (met()) {
      m.doors = m.doors.filter((x) => x.x !== 560);
      return;
    }
    yield m.say(F.oakFirst);
    yield m.walk(p, 516, 256, 60);
    m.goal = 'Busca el carballo, al oeste';
  } }, { x: 664, y: 248, r: 26, once: true, run: function* () {
    h.save('decurion');
    m.goal = 'La jaula está al fondo del campamento';
  } });
  h.save('fraga');
  m.play((function* (): Script {
    p.dir = 'up';
    yield m.showCard(F.title, F.sub, 3.6);
    yield* d.gather('up');
    yield m.say(F.opening);
    yield* d.fold();
    m.goal = 'Llega al campamento, al este';
  })());
};

export const startPico: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d;
  m.song = 'cova';
  m.lights = [{ x: 56, y: 672, r: 40 }, { x: 328, y: 128, r: 62 }];
  m.spots = [{ id: 'muda', x: 384, y: 416, half: 14 }];
  d.examine({ muda: I.skin });
  d.patrol(from === 'serpe' ? [] : PICO_RONDA);
  if (flags.includes('abalar')) m.take('abalar');

  const giant = m.add('ollaparo', 672, 366, 'down');
  m.fixed.add('ollaparo');
  const glow = { x: 672, y: 352, r: 44 };
  m.lights.push(glow);
  const giantDone = () => { Object.assign(giant, { x: 740, y: 440 }); Object.assign(glow, { x: 740, y: 426 }); m.touch.set('ollaparo', d.chat(I.giantSits)); };
  if (flags.includes('ollaparo')) giantDone();
  else m.doors.push({ x: 672, y: 378, r: 40, once: true, run: function* () {
    m.goal = '';
    yield* d.gather('up');
    yield m.say(I.giant);
    yield* d.battle('ollaparo');
    flags.push('ollaparo');
    yield m.say(I.giantAfter);
    yield* d.fold();
    yield m.walk(giant, 740, 440, 30);
    giantDone();
    m.goal = 'Sube: el aire viene de arriba';
  } });

  const artai = m.add('artai', 204, 640, 'down');
  const heart = function* (): Script {
    m.goal = '';
    m.look = { x: 600, y: 180 };
    yield m.walk(p, 650, 200, 50);
    yield* d.gather('left');
    m.quake = 1;
    yield m.say(I.boss);
    yield* d.battle('serpe');
    yield m.say(I.bossAfter);
    yield* d.fold();
    // La losa del nudo.
    m.look = { x: 330, y: 140 };
    yield m.walk(p, 440, 156, 90);
    yield m.walk(p, 384, 150, 60);
    const by = yield* d.gather('left');
    const boy = Object.assign(artai, { x: 470, y: 160, hidden: false });
    yield m.walk(boy, 402, 184, 60);
    boy.dir = 'left';
    yield m.say(I.knot);
    yield m.walk(by.cernu, 402, 168, 40);
    by.cernu.dir = 'down';
    boy.dir = 'up';
    yield m.say(I.hand);
    audio.play(null);
    m.song = 'alba';
    yield m.walk(by.cernu, 328, 152, 22);
    by.cernu.dir = 'up';
    yield m.tween(0, 0.85, 2.4, (v) => { m.vision = v; });
    yield m.say(I.death);
    yield m.tween(0.85, 0, 2, (v) => { m.vision = v; });
    yield m.wait(1);
    yield m.say(I.grief);
    h.dismiss('cernu');
    h.recruit('artai');
    m.world!.owned.push('teixo');
    (m.world!.worn.artai ??= {}).arma ??= 'teixo';
    by.cernu.hidden = true;
    h.save('castro');
    yield* d.fold();
    yield m.showCard('Amanece', 'Arriba, en la ladera', 3);
    m.lights = [{ x: 280, y: 130, r: 150 }];
    d.place(440, 156, 'left', '');
    m.look = { x: 300, y: 130 };
    const teo = m.add('teodoro', 306, 124, 'left'), ata = m.add('atanasio', 316, 180, 'left');
    yield m.say(I.dawn);
    void teo; void ata;
    yield m.showCard('Fin del capítulo', 'Los libros dirán que los toros se amansaron solos.', 60);
    yield* d.leave('castro');
  };
  m.doors.push({ x: 672, y: 214, r: 30, once: true, run: heart });

  if (from === 'serpe') {
    artai.hidden = true;
    return d.place(672, 300, 'up', 'Algo se mueve en la sala de arriba');
  }
  m.doors.push({ x: 672, y: 294, r: 18, once: true, run: function* () { h.save('serpe'); m.goal = 'Algo se mueve en la sala de arriba'; } });
  let met = flags.includes('abalar');
  const hello = function* (): Script {
    met = true;
    yield* d.gather('right');
    yield m.say(I.artai);
    yield* d.fold();
    m.goal = 'Dile la verdad a la piedra';
  };
  m.touch.set('artai', function* () { if (met) yield m.say(I.artaiAfter); else yield* hello(); });
  m.touch.set('abalar', function* () {
    if (!met) yield* hello();
    const good = [0, 1, 1], options = [['No', 'Sí'], ['Un dios', 'Nosotros', 'Nadie'], ['No', 'Sí']];
    for (let i = 0; i < 3; i++) {
      yield m.ask(I.riddles[i], ...options[i]);
      if (m.answer !== good[i]) return void (yield m.say(I.no));
      audio.sfx('sluice');
      m.quake = 0.5;
      yield m.say(I.yes[i]);
    }
    flags.push('abalar');
    audio.sfx('crumble');
    m.quake = 1;
    m.take('abalar');
    yield m.wait(0.6);
    m.goal = 'Entra en el monte';
  });
  h.save('pico');
  if (flags.includes('abalar')) { m.goal = 'Entra en el monte'; return; }
  m.play((function* (): Script {
    p.dir = 'right';
    yield m.showCard(I.title, I.sub, 3.6);
    yield* d.gather('right');
    yield m.say(I.opening);
    yield* d.fold();
    m.goal = 'Busca la entrada';
  })());
};

export const startCastro: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d;
  m.song = 'cova';
  m.lights = [{ x: 432, y: 292, r: 56 }, { x: 432, y: 130, r: 60 }];
  d.patrol(from === 'lupa' ? [] : CASTRO_RONDA);
  const queen = m.add('lupa', 432, 118, 'down');
  m.fixed.add('lupa');
  for (let i = 0; i < 9; i++) m.touch.set(`casa${i}`, d.chat(K.house));
  const isOpen = () => flags.includes('fio1') && flags.includes('fio2');
  if (isOpen()) m.take('porta');
  m.touch.set('porta', d.chat(K.door));
  for (const [id, text] of [['fio1', K.thread1], ['fio2', K.thread2]] as const) {
    if (flags.includes(id)) { m.take(id); continue; }
    m.touch.set(id, function* () {
      yield m.say(text);
      flags.push(id);
      audio.sfx('dissolve');
      m.take(id);
      if (!isOpen()) return void (m.goal = 'Suelta el otro hilo');
      m.take('porta');
      yield m.say(K.opened);
      m.goal = 'Entra en la casa grande';
    });
  }
  const hall = function* (): Script {
    h.save('lupa');
    m.goal = '';
    m.look = { x: 432, y: 130 };
    yield m.walk(p, 432, 156, 40);
    yield* d.gather('up');
    yield m.say(K.boss);
    yield* d.battle('lupa');
    yield m.say(K.after);
    yield m.say(K.pact);
    yield m.give({ gear: 'manto' });
    h.save('libredon');
    yield* d.fold();
    yield m.showCard('Amanece', 'Dos toros, un carro y dos hombres', 3);
    m.song = 'alba';
    m.lights = [{ x: 432, y: 260, r: 190 }];
    m.look = { x: 432, y: 250 };
    d.place(300, 216, 'right', '');
    Object.assign(queen, { x: 432, y: 222, dir: 'down' });
    m.prop({ id: 'touro', kind: 'bull', x: 404, y: 292, solid: [20, 8] });
    m.prop({ id: 'carro', kind: 'cart', x: 462, y: 300, solid: [24, 8] });
    m.take('fogo');
    m.add('teodoro', 420, 252, 'up');
    m.add('atanasio', 446, 252, 'up');
    yield* d.gather('right');
    yield m.say(K.dawn);
    yield m.showCard('Fin del Acto Segundo', 'Los libros dirán que se convirtió al ver los toros.', 60);
    yield* d.leave('libredon');
  };
  m.doors.push({ x: 432, y: 168, r: 14, once: true, run: hall });

  if (from === 'lupa') return d.place(432, 214, 'up', 'Entra en la casa grande');
  h.save('castro');
  m.play((function* (): Script {
    p.dir = 'up';
    yield m.showCard(K.title, K.sub, 3.6);
    yield* d.gather('up');
    yield m.say(K.opening);
    yield* d.fold();
    m.goal = 'Busca los dos hilos y suéltalos';
  })());
};
