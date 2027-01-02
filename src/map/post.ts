/** Un año después: el emisario, los cuatro sitios donde anda cada uno y la vuelta a casa. */
import { audio } from '../audio/audio';
import * as M from '../data/afterlands';
import { AVISO, DESPOIS, ESPELLO, LUME, MINA, RAIO, REGAR, REI, TOSE, TREBOADA } from '../data/post';
import type { Line } from '../data/script';
import { TILE, type MapDef } from '../data/village';
import { part } from '../save';
import { director, type Chapter, type Hooks } from './common';
import { finish } from './errands';
import type { MapScene, Script } from './map';

type Visit = (m: MapScene, h: Hooks) => void;
type Kit = ReturnType<typeof director>;

/** Lo que pide alguien en un sitio de estos: se ve en el plano hasta que se acepta. */
function favour(m: MapScene, d: Kit, id: 'post-espello' | 'post-regar' | 'post-raio' | 'post-tose', who: { x: number; y: number }) {
  const { flags } = d, call = { x: who.x, y: who.y }, open = () => flags.includes(`encargo-${id}`), done = () => flags.includes(`feito-${id}`);
  m.givers.push({ quest: id, who });
  if (!open() && !done()) m.calls.push(call);
  return { open, done, accept: () => { flags.push(`encargo-${id}`); m.calls = m.calls.filter((c) => c !== call); m.persist?.(); } };
}
/** Un brillo azul en el suelo, que se recoge una vez. */
function pick(m: MapScene, id: string, x: number, y: number, run: () => Script): void {
  const orb = { x, y: y - 4, r: 3, color: 'blue' as const };
  m.orbs.push(orb);
  m.spots.push({ id, x, y, half: 5 });
  m.touch.set(id, function* () {
    m.orbs = m.orbs.filter((o) => o !== orb);
    m.spots = m.spots.filter((s) => s.id !== id);
    m.touch.delete(id);
    audio.sfx('found');
    yield* run();
  });
}
/** Vuelve al grupo, con lo que llevaba puesto. */
function* back(m: MapScene, h: Hooks, id: string, line: string): Script {
  h.recruit(id);
  m.world!.flags.push(`post-${id}`);
  m.refresh();
  audio.sfx('sagrado');
  yield m.say([{ text: line }]);
}

// ───────────── A aldea ─────────────

function village(m: MapScene, d: Kit): void {
  m.song = 'aldea';
  m.fog = 0.1;
  d.examine({ reburro: AVISO.reburro, medamo: AVISO.medamo, aunia: AVISO.aunia, rede: AVISO.rede, lareira: [{ text: 'El fuego común. Alguien ha dejado una olla cerca, por si alguien vuelve tarde.' }] });
  m.touch.set('camala', function* () {
    if (d.flags.includes('n-camala')) return void (yield m.say(AVISO.camala2));
    yield m.say(AVISO.camala);
    d.flags.push('n-camala');
    yield m.give({ item: ['empanada', 3] });
    m.persist?.();
  });
}

export const startAviso: Chapter = (m, _from, h) => {
  const d = director(m, h), { p, flags } = d;
  if (!flags.includes('post-aviso')) { flags.push('post-aviso'); part(m.world!, ['breixo', 'sabela']); h.save('aviso'); }
  village(m, d);
  const leave = () => m.doors.push({ x: 240, y: 10, r: 16, run: () => d.leave('xuntar') });
  if (flags.includes('visto-post-aviso')) {
    m.touch.set((m.add('emisario', 226, 300, 'down'), 'emisario'), d.chat(AVISO.emisario));
    d.place(262, 312, 'left', AVISO.goal);
    return leave();
  }
  d.place(276, 318, 'right', '');
  m.play((function* (): Script {
    yield m.showCard(AVISO.title, AVISO.sub, 4);
    m.low = true;
    const s = m.callOut('sabela', 'left');
    Object.assign(s, { x: 318, y: 318, dir: 'left' });
    yield m.say(AVISO.nets);
    const e = m.add('emisario', 240, 30, 'down');
    m.look = e;
    for (const [x, y] of [[240, 96], [212, 120], [212, 156], [240, 196], [240, 290]]) yield m.walk(e, x, y, 92);
    m.look = null;
    p.dir = 'left';
    e.dir = 'right';
    yield m.say(AVISO.meet);
    yield m.say(AVISO.friends);
    yield* d.fold();
    yield m.walk(e, 226, 300, 40);
    e.dir = 'down';
    m.touch.set('emisario', d.chat(AVISO.emisario));
    m.goal = AVISO.goal;
    flags.push('visto-post-aviso');
    leave();
    m.persist?.();
  })());
};

/** Mientras se decide a quién buscar, y ya para siempre después. */
export const home: Visit = (m, h) => {
  const d = director(m, h), { flags } = d;
  village(m, d);
  m.doors.push({ x: 240, y: 10, r: 16, run: () => d.exit(() => h.atlas!()) });
  const over = flags.includes('limia-feito');
  m.add('emisario', 226, 300, 'down');
  m.touch.set('emisario', d.chat(!over ? AVISO.emisario : flags.includes('limia-nome') ? DESPOIS.vero : DESPOIS.breixo2));
  d.place(240, 46, 'down', '');
};

export const startDespois: Chapter = (m, _from, h) => {
  const { flags } = m.world!;
  if (flags.includes('visto-post-despois')) return home(m, h);
  const d = director(m, h);
  village(m, d);
  h.save('despois');
  d.place(258, 262, 'down', '');
  m.play((function* (): Script {
    yield m.showCard(DESPOIS.title, DESPOIS.sub, 4);
    const e = m.add('emisario', 240, 300, 'up'), named = flags.includes('limia-nome');
    m.song = 'alba';
    yield* d.gather('down');
    yield m.say(DESPOIS.back);
    if (named) audio.sfx('sagrado');
    yield m.say(named ? DESPOIS.named : DESPOIS.nameless);
    const cook = m.actor('camala');
    Object.assign(cook, { x: 200, y: 214, dir: 'right' });
    yield m.walk(cook, 226, 240, 60);
    yield m.say(DESPOIS.table);
    if (['eira', 'pincheroto', 'artai', 'xabarin'].some((id) => !(id in m.world!.xp))) yield m.say(DESPOIS.few);
    m.nightfall(1, { x: 240, y: 134, r: 120 }, { x: 240, y: 250, r: 90 });
    m.orbs = Array.from({ length: 16 }, (_, i) => ({ x: 120 + ((i * 71) % 250), y: 120 + ((i * 43) % 170), r: 2, color: 'fire' as const }));
    yield m.wait(1.2);
    yield m.say(DESPOIS.end);
    flags.push('visto-post-despois');
    yield m.showCard(DESPOIS.close, DESPOIS.closeSub, 12);
    e.hidden = true;
    m.persist?.();
    yield* d.exit(() => h.go('despois'));
  })());
};

// ───────────── A cova do rei Cintolo: tres cuentas y una reja ─────────────

const cintolo: Visit = (m, h) => {
  const d = director(m, h), { p, flags } = d, T = REI, done = () => flags.includes('post-eira'), read = () => [0, 1, 2].filter((i) => flags.includes(`post-conta${i}`)).length;
  m.song = 'cova';
  m.lights.push({ x: 144, y: 676, r: 44 }, { x: 200, y: 190, r: 50 }, { x: 720, y: 300, r: 92 }, { x: 96, y: 280, r: 46 }, { x: 456, y: 180, r: 46 }, { x: 460, y: 490, r: 40 });
  d.patrol(done() ? [] : M.CINTOLO.prowlers);
  m.doors.push({ ...M.CINTOLO.exit, run: () => d.exit(() => h.atlas!()) });
  d.examine({ regra: T.rule });
  const goal = () => { m.goal = done() ? T.done : flags.includes('post-reixa') ? T.goal3 : read() < 3 ? `${T.goal}: ${read()} de 3` : T.goal2; };
  T.tablets.forEach((lines, i) => m.touch.set(`conta${i}`, function* () {
    yield m.say(lines);
    if (flags.includes(`post-conta${i}`)) return;
    flags.push(`post-conta${i}`);
    audio.sfx('found');
    goal();
  }));
  const guard = m.add('mouro', 650, 452, 'left');
  m.fixed.add('mouro');
  if (flags.includes('post-reixa')) { m.take('reixa'); Object.assign(guard, { x: 660, y: 420 }); }
  m.touch.set('mouro', d.chat([{ who: 'Mouro', text: 'Ochenta y dos. No se me va de la cabeza.' }]));
  m.touch.set('reixa', function* () {
    yield m.say(T.gate);
    yield m.ask(T.gateQ, ...T.gateA);
    if (m.answer !== 1) { audio.sfx('stagger'); return void (yield m.say(T.gateNo)); }
    yield m.say(T.gateYes);
    audio.sfx('sluice');
    m.quake = 0.5;
    yield m.wait(0.6);
    m.take('reixa');
    flags.push('post-reixa');
    yield m.walk(guard, 660, 420, 40);
    guard.dir = 'left';
    goal();
    m.persist?.();
  });

  // La encantada y su espejo.
  const xila = m.add('xila', 210, 218, 'up'), q = favour(m, d, 'post-espello', xila), got = () => [0, 1, 2].filter((i) => flags.includes(`post-anaco${i}`)).length;
  m.fixed.add('xila');
  const note = () => { m.errand = !q.open() || q.done() ? '' : got() < 3 ? `Trozos de espejo: ${got()} de 3` : 'Devuélvele el espejo a Xila'; };
  const scatter = () => M.MIRRORS.forEach(([tx, ty], i) => {
    if (flags.includes(`post-anaco${i}`)) return;
    pick(m, `anaco${i}`, tx * TILE + 8, ty * TILE + 8, function* () { flags.push(`post-anaco${i}`); yield m.say(ESPELLO.found[got() - 1]); note(); m.persist?.(); });
  });
  if (q.open() && !q.done()) scatter();
  note();
  m.touch.set('xila', function* () {
    if (q.done()) return void (yield m.say(ESPELLO.after));
    if (!q.open()) { yield m.say(ESPELLO.ask); q.accept(); scatter(); return note(); }
    if (got() < 3) return void (yield m.say(ESPELLO.wait));
    yield m.say(ESPELLO.end);
    yield* finish(m, 'post-espello');
  });

  const king = m.add('cintolo', 720, 262, 'down');
  m.fixed.add('cintolo');
  if (done()) { m.touch.set('cintolo', d.chat(T.back)); return goal(); }
  const eira = m.add('eira', 700, 330, 'right');
  m.fixed.add('eira');
  m.doors.push({ x: 696, y: 420, r: 46, once: true, run: function* () {
    m.goal = '';
    m.look = { x: 712, y: 320 };
    yield m.walk(p, 704, 384, 60);
    yield* d.gather('up', ['eira']);
    yield m.say(T.throne);
    eira.dir = 'up';
    const taken = M.CINTOLO.loot!.filter((l) => l.kind === 'chest' && flags.includes(l.id)).length;
    if (taken) {
      const bill = Math.min(m.world!.coins, taken * 60);
      m.world!.coins -= bill;
      yield m.say([...T.debt, { text: `Os cobra ${bill} monedas por ${taken} ${taken > 1 ? 'cofres' : 'cofre'}. Lo apunta.` }]);
    }
    else flags.push('post-sendebeda');
    yield* d.battle('cintolo');
    king.dir = 'down';
    yield m.say(T.after);
    yield* back(m, h, 'eira', T.joined);
    m.prowlers.forEach((o) => { o.a.hidden = true; });
    m.prowlers = [];
    yield* d.fold();
    m.look = null;
    m.touch.set('cintolo', d.chat(T.back));
    goal();
    m.persist?.();
  } });
  d.intro('post-cintolo', '', function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
    goal();
  }, goal);
};

// ───────────── O monte queimado: un caldero que gotea ─────────────

/** Lo que tarda en vaciarse el caldero. */
export const LEAK = 11.5;
const brasas: Visit = (m, h) => {
  const d = director(m, h), { p, flags } = d, T = LUME, done = () => flags.includes('post-pincheroto');
  m.song = 'camino';
  d.patrol(done() ? [] : M.BRASAS.prowlers);
  m.doors.push({ ...M.BRASAS.exit, run: () => d.exit(() => h.atlas!()) });
  let water = 0, pour = 0;
  const drop = { x: 0, y: 0, r: 3, color: 'blue' as const }, toad = m.add('sapo', 330, 470, 'left'), q = favour(m, d, 'post-regar', toad);
  m.fixed.add('sapo');
  const wet = () => [0, 1, 2, 3].filter((i) => flags.includes(`post-arbo${i}`)).length;
  const note = () => { m.errand = water > 0 ? `${T.water}: ${Math.ceil((water / LEAK) * 10) * 10} %` : q.open() && !q.done() ? (wet() < 4 ? `Arbolitos regados: ${wet()} de 4` : 'Cuéntaselo al sapo') : ''; };
  const spill = () => { water = 0; m.orbs = m.orbs.filter((o) => o !== drop); note(); };
  m.ticks.push((dt) => {
    if (!water) return;
    water = Math.max(0, water - dt);
    Object.assign(drop, { x: p.x + 7, y: p.y - 12, r: water > LEAK / 2 ? 4 : 3 });
    if ((pour -= dt) < 0) { pour = 0.8; audio.sfx('charco'); }
    note();
    if (water) return;
    spill();
    m.play((function* (): Script { yield m.say(T.empty); })());
  });
  for (const id of ['fonte0', 'fonte1']) m.touch.set(id, function* () {
    audio.sfx('charco');
    if (!flags.includes('post-caldeiro')) { flags.push('post-caldeiro'); yield m.say(T.spring); }
    if (!water) m.orbs.push(drop);
    Object.assign(drop, { x: p.x + 7, y: p.y - 12 });
    water = LEAK;
    note();
  });
  for (let i = 0; i < 4; i++) {
    const id = `lume${i}`;
    if (flags.includes(`post-${id}`) || done()) { m.take(id); continue; }
    m.touch.set(id, function* () {
      if (!water) return void (yield m.say(T.fire));
      spill();
      audio.sfx('dissolve');
      yield m.wait(0.3);
      m.take(id);
      yield m.say(T.quench[[0, 1, 2, 3].filter((k) => flags.includes(`post-lume${k}`)).length]);
      flags.push(`post-${id}`);
      m.persist?.();
    });
  }
  for (let i = 0; i < 4; i++) m.touch.set(`arbo${i}`, function* () {
    if (flags.includes(`post-arbo${i}`)) return void (yield m.say(REGAR.wet));
    if (!water) return void (yield m.say(REGAR.dry));
    spill();
    audio.sfx('found');
    flags.push(`post-arbo${i}`);
    yield m.say(REGAR.drink);
    note();
    m.persist?.();
  });
  m.touch.set('sapo', function* () {
    if (q.done()) return void (yield m.say(REGAR.after));
    if (!q.open()) { yield m.say(REGAR.ask); q.accept(); note(); if (wet() < 4) return; }
    if (wet() < 4) return void (yield m.say(REGAR.wait));
    yield m.say(REGAR.end);
    yield* finish(m, 'post-regar');
  });
  note();
  if (done()) { m.goal = T.done; m.touch.set('carballo2', d.chat(T.back)); return; }
  const him = m.add('pincheroto', 88, 146, 'right');
  m.fixed.add('pincheroto');
  m.doors.push({ x: 180, y: 200, r: 30, once: true, run: function* () {
    m.goal = '';
    spill();
    m.look = { x: 104, y: 170 };
    yield m.walk(p, 136, 192, 70);
    yield* d.gather('left', ['pincheroto']);
    yield m.say(T.meet.slice(0, 7));
    m.quake = 0.6;
    audio.sfx('fuego');
    yield m.say(T.meet.slice(7));
    yield* d.battle('queima');
    Object.assign(him, { x: 100, y: 176, dir: 'right' });
    yield m.say(T.after);
    for (let i = 0; i < 4; i++) m.take(`lume${i}`);
    yield* back(m, h, 'pincheroto', T.joined);
    m.prowlers.forEach((o) => { o.a.hidden = true; });
    m.prowlers = [];
    yield* d.fold();
    m.look = null;
    m.touch.set('carballo2', d.chat(T.back));
    m.goal = T.done;
    m.persist?.();
  } });
  d.intro('post-brasas', T.goal, function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
  });
};

// ───────────── O Pindo: mirar dónde se pone claro el suelo ─────────────

const pindo: Visit = (m, h) => {
  const d = director(m, h), { p, flags } = d, T = TREBOADA, done = () => flags.includes('post-artai');
  m.song = 'camino';
  m.fog = done() ? 0.2 : 0.35;
  d.patrol(done() ? [] : M.PINDO.prowlers);
  m.doors.push({ ...M.PINDO.exit, run: () => d.exit(() => h.atlas!()) });
  const shelters = M.PINDO.props.filter((o) => o.id.startsWith('refuxio')), man = m.add('pastor', 340, 836, 'down'), q = favour(m, d, 'post-raio', man);
  const stones = () => [0, 1, 2].filter((i) => flags.includes(`post-pedra${i}`)).length, note = () => { m.errand = !q.open() || q.done() ? '' : stones() < 3 ? `Piedras del rayo: ${stones()} de 3` : 'Lleva las piedras al pastor'; };
  note();
  for (const s of shelters) m.touch.set(s.id, d.chat(T.shelter));
  let safe = { ...M.PINDO.start }, next = 2, fell = 0, hits = 0, lying = 0;
  /** Una piedra caliente donde acaba de caer: solo si alguien la quiere. */
  const leave = (x: number, y: number) => {
    if (!q.open() || q.done() || stones() + lying >= 3 || ++fell % 2 || !m.free(x, y)) return;
    const n = [0, 1, 2].find((i) => !flags.includes(`post-pedra${i}`) && !m.touch.has(`pedra${i}`));
    if (n === undefined) return;
    lying++;
    pick(m, `pedra${n}`, x, y, function* () { lying--; flags.push(`post-pedra${n}`); yield m.say([RAIO.found[stones() - 1]]); note(); m.persist?.(); });
  };
  if (!done() || (q.open() && !q.done())) m.ticks.push((dt) => {
    const near = shelters.find((s) => Math.hypot(s.x - p.x, (s.y - p.y) * 1.2) < 44);
    if (near) safe = { x: near.x, y: near.y + 12 };
    if (p.y > M.STORM.bottom) safe = { ...M.PINDO.start };
    for (const b of m.bolts) if (b.t <= 0 && b.t + dt > 0) {
      m.quake = 0.35;
      audio.sfx('trueno');
      leave(b.x, b.y);
      if (Math.hypot(b.x - p.x, (b.y - p.y) * 1.7) > 17) continue;
      m.bolts = [];
      next = 2.5;
      if (hits === 2) { flags.push('post-torrado'); m.persist?.(); }
      m.play((function* (): Script {
        yield m.wait(0.25);
        Object.assign(p, { ...safe, dir: 'down' });
        m.snap();
        yield m.say(T.struck[hits++ % T.struck.length]);
      })());
      return;
    }
    if (p.y < M.STORM.top || p.y > M.STORM.bottom || near) return;
    if ((next -= dt) > 0) return;
    next = 1.15;
    // Apunta a donde se va a estar, no a donde se está. Los demás son para que se vea el monte.
    const [ux, uy] = p.walk ? ({ left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] } as const)[p.dir] : [0, 0], lead = 46 + (hits ? 0 : 14);
    m.bolts.push({ x: p.x + ux * lead + (Math.random() - 0.5) * 24, y: p.y + uy * lead + (Math.random() - 0.5) * 16, t: 1.05 }, { x: p.x + (Math.random() - 0.5) * 250, y: p.y + (Math.random() - 0.5) * 130, t: 1.3 });
  });
  m.touch.set('pastor', function* () {
    if (q.done()) return void (yield m.say(RAIO.after));
    if (!q.open()) { yield m.say(RAIO.ask); q.accept(); return note(); }
    if (stones() < 3) return void (yield m.say(RAIO.wait));
    yield m.say(RAIO.end);
    yield* finish(m, 'post-raio');
  });
  if (done()) { m.goal = T.done; m.touch.set('marca', d.chat(T.back)); return; }
  const lad = m.add('artai', 400, 96, 'up');
  m.fixed.add('artai');
  m.doors.push({ x: 560, y: 208, r: 36, once: true, run: function* () {
    m.goal = '';
    m.bolts = [];
    m.look = { x: 424, y: 112 };
    yield m.walk(p, 460, 126, 90);
    yield* d.gather('left', ['artai']);
    yield m.say(T.meet.slice(0, 3));
    lad.dir = 'right';
    yield m.say(T.meet.slice(3, 6));
    m.bolts.push({ x: 372, y: 116, t: 0.9 });
    yield m.wait(1);
    m.quake = 0.6;
    audio.sfx('trueno');
    const cloud = m.add('tronante', 372, 116, 'right');
    yield m.say(T.meet.slice(6));
    yield* d.battle('tronante');
    yield m.say(T.after);
    cloud.hidden = true;
    audio.sfx('dissolve');
    yield* back(m, h, 'artai', T.joined);
    m.prowlers.forEach((o) => { o.a.hidden = true; });
    m.prowlers = [];
    m.ticks = [];
    yield m.give({ gear: 'vara' });
    yield* d.fold();
    m.look = null;
    m.touch.set('marca', d.chat(T.back));
    m.goal = T.done;
    m.persist?.();
  } });
  d.intro('post-pindo', T.goal, function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
  });
};

// ───────────── As Médulas: pasar entre un golpe de agua y el siguiente ─────────────

/** Segundos en seco, de aviso y con agua. */
export const TIDE = { dry: 6.5, warn: 1.8, wet: 3 };
const medulas: Visit = (m, h) => {
  const d = director(m, h), { p, flags } = d, T = MINA, done = () => flags.includes('post-xabarin'), shut = () => flags.includes('post-comporta');
  m.song = 'cova';
  m.lights.push({ x: 96, y: 668, r: 44 }, { x: 520, y: 600, r: 44 }, { x: 512, y: 280, r: 60 }, { x: 72, y: 220, r: 46 }, { x: 824, y: 210, r: 96 }, { x: 760, y: 610, r: 40 });
  d.patrol(done() ? [] : M.MEDULAS.prowlers);
  m.doors.push({ ...M.MEDULAS.exit, run: () => d.exit(() => h.atlas!()) });
  d.examine({ placa: T.plate });
  m.flood = shut() ? '' : 'n';
  const cell = () => M.MEDULAS.grid[Math.floor(p.y / TILE)]?.[Math.floor(p.x / TILE)];
  let t = 0, safe = { ...M.MEDULAS.start }, falls = 0, warned = false;
  m.ticks.push((dt) => {
    if (shut()) return;
    if (cell() === '_') safe = { x: p.x, y: p.y };
    t += dt;
    const wet = t > TIDE.dry + TIDE.warn;
    if (t > TIDE.dry && !warned) { warned = true; m.quake = TIDE.warn; audio.sfx('call'); }
    if (wet && m.flood === 'n') { m.flood = 'mn'; audio.sfx('sluice'); }
    if (wet && cell() === 'm') m.play((function* (): Script {
      audio.sfx('charco');
      yield m.wait(0.3);
      Object.assign(p, safe);
      m.snap();
      yield m.say(T.washed[Math.min(falls++, 1)]);
    })());
    if (t > TIDE.dry + TIDE.warn + TIDE.wet) { t = 0; warned = false; m.flood = 'n'; }
    m.errand = warned && !wet ? T.warn : note();
  });
  m.touch.set('comporta', function* () {
    if (shut()) return void (yield m.say(T.gated));
    yield m.say(T.gate);
    audio.sfx('sluice');
    m.quake = 1;
    flags.push('post-comporta');
    m.flood = '';
    m.errand = note();
    yield m.wait(0.8);
    m.goal = T.goal2;
    m.persist?.();
  });

  // Los que tosen.
  const boy = m.add('anio', 150, 590, 'down'), q = favour(m, d, 'post-tose', boy), out = () => M.MINERS.filter((_, i) => flags.includes(`post-mineiro${i}`)).length;
  const note = (): string => (!q.open() || q.done() ? '' : out() < 4 ? `Los que tosen: ${out()} de 4` : 'Díselo a Anio, en la entrada');
  m.errand = note();
  M.MINERS.forEach(([tx, ty, look], i) => {
    if (flags.includes(`post-mineiro${i}`)) return;
    const id = `tose${i}`, who = m.add(look, tx * TILE + 8, ty * TILE + 8, 'down', id);
    m.touch.set(id, function* () {
      if (!q.open()) return void (yield m.say(TOSE.early));
      yield m.say(TOSE.each[i]);
      flags.push(`post-mineiro${i}`);
      who.hidden = true;
      audio.sfx('found');
      m.errand = note();
      m.persist?.();
    });
  });
  m.touch.set('anio', function* () {
    if (q.done()) return void (yield m.say(TOSE.after));
    if (!q.open()) { yield m.say(TOSE.ask); q.accept(); m.errand = note(); return; }
    if (out() < 4) return void (yield m.say(TOSE.wait));
    yield m.say(TOSE.end);
    yield* finish(m, 'post-tose');
  });

  if (done()) {
    const hill = m.add('baleiro', 824, 170, 'down');
    void hill;
    m.fixed.add('baleiro');
    m.touch.set('baleiro', d.chat(T.back));
    m.goal = T.done;
    return;
  }
  m.add('xabarin', 824, 200, 'left');
  m.fixed.add('xabarin');
  m.doors.push({ x: 712, y: 280, r: 30, once: true, run: function* () {
    m.goal = '';
    m.look = { x: 800, y: 210 };
    yield m.walk(p, 748, 280, 70);
    yield m.walk(p, 776, 214, 70);
    yield* d.gather('right', ['xabarin']);
    const lines = flags.includes('feito-post-tose') || out() === 4 ? T.meet.map((l) => (l.text.startsWith('Ya han salido siete') ? { ...l, text: 'Ya han salido todos. Los he ido oyendo. Once.' } : l)) as Line[] : T.meet;
    yield m.say(lines.slice(0, 7));
    m.quake = 1.4;
    audio.sfx('crumble');
    const hill = m.add('baleiro', 872, 190, 'left');
    yield m.say(lines.slice(7));
    yield* d.battle('baleiro');
    yield m.say(T.after);
    yield* back(m, h, 'xabarin', T.joined);
    m.prowlers.forEach((o) => { o.a.hidden = true; });
    m.prowlers = [];
    yield* d.fold();
    m.look = null;
    m.fixed.add('baleiro');
    hill.dir = 'left';
    m.touch.set('baleiro', d.chat(T.back));
    m.goal = T.done;
    m.persist?.();
  } });
  d.intro('post-medulas', shut() ? T.goal2 : T.goal, function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
  });
};

export const POST_ROAM: Record<'aldea' | 'cintolo' | 'brasas' | 'pindo' | 'medulas', { def: MapDef; run: Visit }> = {
  aldea: { def: M.ALDEA, run: home }, cintolo: { def: M.CINTOLO, run: cintolo }, brasas: { def: M.BRASAS, run: brasas }, pindo: { def: M.PINDO, run: pindo }, medulas: { def: M.MEDULAS, run: medulas },
};
