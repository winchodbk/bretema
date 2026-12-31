/** Acto IV: Libredón, el Alén y la vuelta a casa. */
import { ALEN as T, BARS, ENTERRO } from '../data/acts';
import { SETIMO } from '../data/quests';
import type { Line } from '../data/script';
import { ALEN_MAP, ALEN_RONDA } from '../data/lands';
import { audio } from '../audio/audio';
import { director, type Chapter } from './common';
import type { Actor, Script } from './map';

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
  m.lights.push({ x: 346, y: 140, r: 58 }, { x: 170, y: 254, r: 26 });
  m.fixed.add('teodoro').add('atanasio').add('lupa');
  m.bars.push({ x: 280, y: 0, w: 170, h: 184, lines: BARS.libredon });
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
  d.intro('libredon', 'Busca por dónde bajar, al sur del claro', function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    m.look = { x: 330, y: 170 };
    yield m.wait(1.2);
    m.look = null;
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
  });
};

export const startAlen: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d;
  m.song = 'alen';
  m.bars.push({ x: 48, y: 496, w: 34, h: 26, lines: BARS.alen });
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
    const out = ['urco', 'camala', 'medamo', 'aunia', 'reburro', 'teodoro', 'vixia', 'cernu', 'navia'].map((id, i) => m.add(id, 448 + (i % 2 ? 26 : -26), 24 - i * 3, 'down', `nome${i}`));
    yield m.say(T.after.slice(0, 1));
    yield m.all(...out.map((a, i) => { const go = m.walk(a, a.x + (i % 2 ? 70 : -70), 150, 26), hold = m.wait(i * 0.7); let ready = false; return (dt: number) => (ready ||= hold(dt)) && go(dt); }), m.say(T.after.slice(1, 4)));
    for (const a of out) a.hidden = true;
    yield m.say(T.after.slice(4));
    yield m.wait(0.8);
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

/** La aldea, unos días después, con todos. Se puede pasear; al hablar con Camala se cena. */
export const startCasa: Chapter = (m, _from, h) => {
  const d = director(m, h), { p } = d;
  m.song = 'alba';
  m.fog = 0.05;
  d.place(236, 60, 'down', '');
  m.bars.push({ x: 200, y: 0, w: 80, h: 40, lines: T.notyet });
  d.examine({ reburro: T.reburro, medamo: T.medamo, aunia: T.aunia, ara: T.altar, lareira: [{ text: 'El fuego común. Arde alto.' }] });
  const feast = function* (): Script {
    m.goal = '';
    yield* d.gather(p.dir);
    yield m.say(T.home);
    yield* d.fold();
    yield m.showCard('Esa noche', 'La mesa más larga que ha habido en la aldea', 3.4);
    m.song = 'festa';
    m.bars = [];
    m.alone = true;
    m.prop({ id: 'mesa', kind: 'table', x: 240, y: 100, solid: [70, 10] });
    // Cada cual en su sitio: los de detrás de la mesa miran abajo; los de delante, arriba.
    const back: [string, number][] = [['camala', 178], ['medamo', 200], ['caturo', 222], ['xabarin', 266], ['reburro', 288], ['afiador', 308]], front: [string, number][] = [['eira', 186], ['pincheroto', 208], ['artai', 272], ['aunia', 296]];
    const at = new Map<string, Actor>();
    for (const [list, y, dir] of [[back, 84, 'down'], [front, 113, 'up']] as const) for (const [id, x] of list) {
      const a = m.actors.get(id) ?? m.add(id, x, y, dir);
      at.set(id, Object.assign(a, { x, y, dir, hidden: false }));
    }
    at.set('sabela', m.add('sabela', 250, 113, 'up'));
    d.place(230, 113, 'up', '');
    m.nightfall(1, { x: 240, y: 104, r: 150 }, { x: 240, y: 150, r: 96 }, { x: 352, y: 112, r: 50 });
    m.look = { x: 240, y: 122 };
    m.cut(240, 122);
    for (const [i, lines] of T.feast.entries()) {
      if (i === 2) {
        const big = m.add('ollaparo', 396, 150, 'left');
        m.look = { x: 270, y: 122 };
        yield m.walk(big, 352, 112, 34);
        m.quake = 0.5;
        audio.sfx('crumble');
      }
      yield m.say(lines);
      yield m.wait(0.4);
    }
    if (d.flags.includes('roi')) {
      const lad = m.add('roi', 128, 150, 'right');
      yield m.walk(lad, 158, 112, 40);
      lad.dir = 'right';
      yield m.say(SETIMO.feast);
    }
    const hop = (ids: string[], s: number) => { let t = 0; const from = ids.map((id) => ({ ...at.get(id)! })); return (dt: number) => {
      t += dt;
      ids.forEach((id, i) => { const a = at.get(id)!, k = t * 5 + i * 1.3; a.x = from[i].x + Math.sin(k * 0.5) * 7; a.y = from[i].y - Math.abs(Math.sin(k)) * 4; a.walk = t * 60 + i * 9; a.dir = Math.sin(k * 0.5) > 0 ? 'right' : 'left'; });
      if (t < s) return false;
      ids.forEach((id, i) => Object.assign(at.get(id)!, from[i], { walk: 0 }));
      return true;
    }; };
    m.look = { x: 240, y: 136 };
    yield m.all(hop(['reburro', 'aunia', 'eira', 'pincheroto'], 3.2), m.wait(3.2));
    yield m.ask(T.dance, 'Bailar', 'Se me da fatal');
    const answer = m.answer, girl = at.get('sabela')!;
    // Al corro, delante de la lumbre.
    yield m.all(m.walk(p, 228, 160, 50), m.walk(girl, 252, 160, 50));
    at.set('breixo', p);
    p.dir = 'right';
    girl.dir = 'left';
    yield m.say(T.danced[answer]);
    yield hop(['breixo', 'sabela', 'reburro', 'aunia', 'eira', 'pincheroto', 'artai', 'xabarin'], 6);
    yield m.say(T.night);
    h.save('tumba');
    yield* d.leave('tumba');
  };
  m.touch.set('camala', feast);
  h.save('casa');
  m.play((function* (): Script {
    yield m.showCard('A aldea', 'Unos días después', 3.4);
    m.goal = 'Vuelve a casa, con Camala';
  })());
};

/** Todos ante el castaño, y cada uno por su camino. */
export const startTumba: Chapter = (m, _from, h) => {
  const d = director(m, h), { p } = d, L = T.tomb;
  m.song = 'alba';
  m.fog = 0.05;
  d.place(240, 252, 'up', '');
  d.examine({ tumba: ENTERRO.grave });
  h.save('tumba');
  m.play((function* (): Script {
    yield m.showCard(L.title, L.sub, 3.6);
    // Primero la copa; luego se baja a la tumba.
    m.look = { x: 240, y: 110 };
    m.cut(240, 110);
    yield m.wait(1.4);
    m.look = { x: 240, y: 238 };
    yield* d.gather('up');
    yield m.say(L.lines);
    yield m.wait(1.2);
    const who = (id: string) => m.actors.get(id)!, off = function* (ids: string[], x: number, y: number): Script {
      yield m.all(...ids.map((id, i) => m.walk(who(id), x + i * 16, y + i * 6, 40)));
      for (const id of ids) who(id).hidden = true;
    };
    m.alone = true;
    m.look = { x: 240, y: 238 };
    yield m.say(T.part.eira);
    yield* off(['eira'], 420, 220);
    yield m.say(T.part.bosque);
    yield* off(['xabarin', 'pincheroto'], 64, 230);
    yield m.say(T.part.artai);
    yield* off(['artai'], 340, 150);
    const girl = who('sabela');
    p.dir = 'right';
    yield m.walk(girl, p.x + 20, p.y, 40);
    girl.dir = 'left';
    yield m.say(T.part.dos);
    yield m.all(m.walk(p, 232, 370, 34), m.walk(girl, 252, 372, 34));
    h.save('campo');
    yield* d.leave('campo');
  })());
};

/** Ochocientos años después: el ermitaño, las luces y el nombre que le pondrán al sitio. */
export const startCampo: Chapter = (m, _from, h) => {
  const d = director(m, h), { p } = d;
  m.alone = true;
  m.song = 'alen';
  m.fog = 0;
  p.hidden = true;
  d.place(300, 176, 'up', '');
  h.save('campo');
  m.play((function* (): Script {
    const man = m.add('paio', 200, 262, 'up'), lamp = { x: 200, y: 250, r: 40 };
    m.lights = [lamp];
    m.look = { x: 290, y: 190 };
    m.cut(290, 190);
    const stroll = (x: number, y: number, s: number) => { const go = m.walk(man, x, y, s); return (dt: number) => { const end = go(dt); lamp.x = man.x; lamp.y = man.y - 10; return end; }; };
    yield m.showCard(T.field.title, T.field.sub, 4.4);
    yield m.all(stroll(236, 222, 20), m.say(T.field.night));
    /** Una luz que baja de los árboles hasta su sitio. */
    const drop = (x: number, y: number, color: 'fire' | 'seal' | 'blue', r: number, fromX: number) => {
      const o = { x: fromX, y: y - 130, r, color }, l = { x: o.x, y: o.y, r: r * 4 };
      m.orbs.push(o);
      m.lights.push(l);
      return m.tween(0, 1, 2.6, (k) => { const e = 1 - (1 - k) ** 2; o.x = l.x = fromX + (x - fromX) * e; o.y = l.y = y - 130 * (1 - e); });
    };
    yield drop(360, 96, 'fire', 8, 420);
    yield m.say(T.field.first);
    m.song = 'alba';
    const seven: [number, number, 'fire' | 'seal' | 'blue'][] = [[336, 100, 'blue'], [384, 100, 'seal'], [318, 116, 'fire'], [402, 116, 'seal'], [312, 138, 'blue'], [408, 138, 'fire']];
    yield m.all(...seven.map(([x, y, c], i) => { const wait = m.wait(i * 0.55); let run: ReturnType<typeof drop> | null = null, ok = false; return (dt: number) => { ok ||= wait(dt); if (!ok) return false; run ??= drop(x, y, c, 6, x + (i % 2 ? 60 : -60)); return run(dt); }; }), m.say(T.field.more.slice(0, 1)));
    yield m.all(...Array.from({ length: 11 }, (_, i) => drop(262 + i * 19, 168 + Math.abs(5 - i) * -3, 'fire', i === 10 ? 3 : 4, 480 + i * 14)), m.say(T.field.more.slice(1, 2)));
    yield m.say(T.field.more.slice(2));
    yield stroll(350, 156, 30);
    man.dir = 'up';
    yield m.say(T.field.slab);
    // Se abre la noche entera.
    m.look = { x: 330, y: 130 };
    const sky = Array.from({ length: 34 }, (_, i) => ({ x: 176 + ((i * 97) % 330), y: 40 + ((i * 61) % 210), r: 2 + (i % 3), color: (['fire', 'seal', 'blue'] as const)[i % 3] }));
    let n = 0;
    yield m.all(m.tween(0, sky.length, 5, (v) => { while (n < Math.floor(v)) m.orbs.push(sky[n++]); }), m.say(T.field.end));
    yield m.wait(1.5);
    yield m.showCard('Fin', 'Ningún libro trae sus nombres.', 60);
    yield m.showCard('Brétema', 'Breixo, Sabela, Cernu, Eira, Xabarín, Artai y Pincheroto', 60);
    h.save('aviso');
    yield m.showCard('Un ano despois', 'La historia sigue: elige Continuar', 12);
    yield* d.leave();
  })());
};
