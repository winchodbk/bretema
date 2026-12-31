/** Postgame, primer tramo: el vado del Limia y el soldado al que nadie llamó. */
import { audio } from '../audio/audio';
import * as L from '../data/lands';
import { VAO as T } from '../data/limia';
import { director, type Hooks } from './common';
import type { MapScene, Script } from './map';

export const startLimia = (m: MapScene, h: Hooks): void => {
  const d = director(m, h), { p, flags } = d, F = L.FORD;
  const found = () => L.LIMIA_CLUES.filter((c) => flags.includes(`limia-${c}`)).length;
  const goal = () => { m.goal = found() < 3 ? `Averigua quién es el soldado: ${found()} de 3` : 'Habla con el soldado, al sur'; };
  m.song = 'alen';
  m.fog = 0.45;
  if (flags.includes('limia-feito')) {
    m.song = 'alba';
    m.fog = 0.12;
    m.goal = '';
    m.doors.push({ x: F.x, y: F.top - 2, r: 13, once: true, run: d.chat(T.back) });
    return d.examine({ lista: T.list, losa: T.grave, botas: T.boots, estandarte: [{ text: 'El estandarte se ha caído solo. Ya no espera a nadie.' }] });
  }
  const man = m.add('respondeu', F.post.x, F.post.y, 'up');
  m.fixed.add('respondeu');

  const cross = function* (): Script {
    yield m.ask(T.go, ...T.ask);
    if (m.answer) return void (yield m.walk(p, F.x, F.top - 30, 50));
    m.goal = '';
    yield m.walk(p, F.x, F.top - 14, 50);
    const mates = yield* d.gather('down');
    m.low = false;
    m.look = { x: F.x, y: F.mid + 6 };
    for (const [i, c] of T.crossings.entries()) {
      const a = mates[c.id];
      if (!a) continue;
      // Rodea a Breixo, entra y se queda parado a medio camino.
      yield m.walk(a, F.x + 18, F.top - 6, 60);
      yield m.walk(a, F.x, F.mid - 16, 40);
      audio.sfx('dissolve');
      yield m.say(c.stop);
      a.dir = 'up';
      for (;;) {
        yield m.ask(c.q, ...c.a);
        if (m.answer === c.ok) break;
        yield m.say([c.no]);
      }
      audio.sfx('found');
      yield m.say(c.yes);
      yield m.walk(a, F.x - 44 + i * 22, F.bottom + 10, 60);
      a.dir = 'up';
    }
    p.dir = 'down';
    yield m.walk(p, F.x, F.mid - 16, 34);
    audio.sfx('dissolve');
    yield m.tween(0.45, 0.8, 1.2, (v) => { m.fog = v; });
    yield m.say(T.last);
    for (;;) {
      yield m.ask(T.lastQ, ...T.lastA);
      if (m.answer === T.lastOk) break;
      yield m.say(T.lastNo);
    }
    audio.sfx('sagrado');
    yield m.say(T.lastYes);
    yield m.tween(0.8, 0.25, 0.8, (v) => { m.fog = v; });
    yield m.walk(p, F.x, F.bottom + 30, 50);
    m.look = null;
    yield m.say(T.over);
    yield* d.fold();
    flags.push('limia-cruzado');
    goal();
  };
  m.doors.push({ x: F.x, y: F.top - 2, r: 13, run: function* () { if (!flags.includes('limia-cruzado')) yield* cross(); } });

  const clue = { lista: T.list, losa: T.grave, botas: T.boots };
  for (const [id, lines] of Object.entries(clue)) m.touch.set(id, function* () {
    yield m.say(lines);
    if (flags.includes(`limia-${id}`)) return;
    flags.push(`limia-${id}`);
    audio.sfx('found');
    if (found() === 3) yield m.say(T.solved);
    goal();
  });
  d.examine({ lume: [{ text: 'El fuego quema y no gasta la leña.' }], estandarte: [{ text: 'El estandarte que cogió Bruto para cruzar el primero. Alguien lo ha remendado muchas veces.' }] });

  m.touch.set('respondeu', function* () {
    yield m.ask(T.ready, ...T.readyA);
    if (m.answer) return;
    m.goal = '';
    yield m.walk(p, F.post.x, F.post.y - 34, 50);
    yield* d.gather('down');
    yield m.say(T.stand);
    yield* d.battle('respondeu');
    if (!flags.includes('limia-nome')) {
      man.hidden = true;
      yield m.say(T.nameless);
      m.world!.coins += 900;
      yield m.say([{ text: 'En la tienda del pagador hay tres pagas sin cobrar: 900 monedas.' }]);
    } else {
      yield m.say(T.named);
      m.low = false;
      m.look = { x: F.x, y: F.mid + 6 };
      yield m.walk(man, F.x + 26, F.post.y - 60, 60);
      Object.assign(man, { x: F.x, y: F.bottom });
      yield m.all(m.walk(man, F.x, F.top - 10, 34), m.say(T.gone));
      man.hidden = true;
      yield m.say(T.shield);
      yield m.give({ gear: 'presente' });
    }
    flags.push('limia-feito');
    yield m.wait(0.8);
    yield m.showCard(flags.includes('limia-nome') ? T.end : T.endNameless, T.endSub, 5);
    yield* d.leave('despois');
  });

  d.intro('post-limia', '', function* () {
    p.dir = 'down';
    yield m.showCard(T.title, T.sub, 3.8);
    yield* d.gather('down');
    yield m.say(T.opening);
    yield* d.fold();
    m.goal = 'Baja al vado';
  }, () => { if (flags.includes('limia-cruzado')) goal(); else m.goal = 'Baja al vado'; });
};
