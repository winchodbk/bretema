/** Acto III, el camino del oeste: O Vákner, Teixido y Ara Solis. */
import { audio } from '../audio/audio';
import * as L from '../data/lands';
import { SOLIS as S, TEIXIDO as T, VAKNER as V } from '../data/solpor';
import { director, type Chapter, type Hooks } from './common';
import type { Actor, MapScene, Script } from './map';

type Kit = ReturnType<typeof director>;

// ───────────── O Vákner ─────────────

/** Ventaja con que empieza la noche, a qué distancia alcanza y cuánto pierde quien da un paso atrás. */
const LEAD = 190, REACH = 44, BACK = 1.7, GAIN = 0.4;
const FIRE = { x: 896, y: 288 }, CENTER = { x: 104, y: 252 };

export const startVakner: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d;
  const found = () => L.VAKNER_CLUES.filter((c) => flags.includes(`pista-${c}`)).length;
  const goal = () => { m.goal = found() < 3 ? `Busca qué hace el Vákner: ${found()} de 3` : 'Vuelve al fuego y espera a la noche'; };
  m.add('carreteiro', 948, 304, 'left');
  if (from === 'besta') return night(m, d, h);
  m.song = 'camino';
  m.fog = 0.32;
  d.patrol(L.VAKNER_RONDA);
  h.save('vakner');
  L.VAKNER_CLUES.forEach((id, i) => m.touch.set(id, function* () {
    yield m.say(V.clues[i]);
    if (flags.includes(`pista-${id}`)) return;
    flags.push(`pista-${id}`);
    audio.sfx('found');
    if (found() === 3) yield m.say(V.solved);
    goal();
    m.persist?.();
  }));
  m.touch.set('fogueira', function* () {
    if (found() < 3) return void (yield m.say(V.wait));
    yield m.ask(V.fire, 'Esperar', 'Aún no');
    if (m.answer) return;
    h.save('besta');
    yield* d.leave('besta');
  });
  d.intro('vakner', '', function* () {
    p.dir = 'left';
    yield m.showCard(V.title, V.sub, 3.6);
    yield* d.gather('left');
    yield m.say(V.opening);
    yield* d.fold();
    goal();
  }, goal);
};

/** La noche: la bestia va por las huellas del grupo y solo gana terreno cuando alguien se vuelve. */
function night(m: MapScene, d: Kit, h: Hooks): void {
  const { p } = d, beast = m.add('vakner', -200, -200, 'left', 'besta'), eyes = { x: -200, y: -200, r: 3, color: 'fire' as const };
  beast.hidden = true;
  m.song = 'cova';
  m.nightfall(78, { x: 920, y: 292, r: 90 }, { x: 104, y: 240, r: 70 });
  let gap = LEAD, times = 0, over = false, on = false, trail: { x: number; y: number; s: number }[] = [], last = { x: p.x, y: p.y };
  const reset = () => { gap = LEAD; last = { x: p.x, y: p.y }; trail = [{ x: p.x + LEAD, y: p.y, s: 0 }, { x: p.x, y: p.y, s: LEAD }]; };
  const setOut = () => { Object.assign(p, { ...FIRE, dir: 'left' }); m.snap(); reset(); };
  m.goal = 'Al oeste, hasta las piedras. Ni un paso atrás';
  m.orbs.push(eyes);
  const caught = function* (): Script {
    on = false;
    audio.sfx('encontro');
    m.quake = 0.5;
    yield m.say(V.caught[times++ % V.caught.length]);
    beast.hidden = true;
    eyes.x = -200;
    setOut();
    on = true;
  };
  m.ticks.push((dt) => {
    if (!on || over) return;
    const dx = p.x - last.x, dy = p.y - last.y, n = Math.hypot(dx, dy);
    if (n > 0.01) {
      last = { x: p.x, y: p.y };
      trail.push({ x: p.x, y: p.y, s: trail[trail.length - 1].s + n });
      gap = dx > 0 ? gap - dx * BACK : Math.min(LEAD, gap - dx * GAIN);
    }
    const s = trail[trail.length - 1].s - gap;
    while (trail.length > 2 && trail[1].s < s) trail.shift();
    const a = trail[0], b = trail[1], k = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))), x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
    // Se la ve venir por detrás, y mejor los ojos que el cuerpo.
    const moved = Math.hypot(x - beast.x, y - beast.y);
    beast.dir = x > beast.x + 0.2 ? 'right' : 'left';
    beast.walk = moved > 0.05 ? beast.walk + moved : 0;
    Object.assign(beast, { x, y, hidden: s < 0 });
    Object.assign(eyes, { x: x + (beast.dir === 'left' ? -14 : 14), y: y - 20 });
    m.errand = gap > 140 ? 'El Vákner os sigue de lejos' : gap > 86 ? 'El Vákner está cerca' : '¡Os pisa los talones!';
    if (dt && gap < REACH) m.play(caught());
  });
  m.doors.push({ ...CENTER, r: 24, once: true, run: function* () {
    over = true;
    m.errand = m.goal = '';
    m.orbs = [];
    yield* d.gather('right');
    m.look = { x: 150, y: 250 };
    Object.assign(beast, { x: 88, y: 330, hidden: false });
    yield m.walk(beast, 88, 300, 50);
    yield m.walk(beast, 150, 262, 50);
    beast.dir = 'left';
    yield m.say(V.boss);
    yield* d.battle('vakner');
    yield m.say(V.after);
    yield* d.fold();
    d.flags.push('vakner-dorme');
    yield* d.leave('teixido');
  } });
  h.save('besta');
  m.play((function* (): Script {
    setOut();
    yield m.showCard('De noite', 'El Vákner sigue las huellas', 2.6);
    yield m.say(V.night);
    on = true;
  })());
}

// ───────────── Teixido ─────────────

/** Los que cruzan la cuesta. Pisar a uno devuelve al último descanso. */
export function lizards(m: MapScene): void {
  let times = 0;
  L.LIZARDS.forEach(([row, x0, x1, speed], i) => {
    const y = row * 16 + 8, a = m.add(i % 4 === 3 ? 'sapino' : 'lagarto', x0 * 16 + 8 + ((x1 - x0) * 16 * ((i * 37) % 60)) / 100, y, 'left', `alma${i}`);
    m.prowlers.push({ a, path: [{ x: x0 * 16 + 8, y }, { x: x1 * 16 + 8, y }], calm: speed, keep: true, run: function* (): Script {
      const p = m.player, to = p.y > 38 * 16 ? { x: 320, y: 812 } : p.y > 24 * 16 ? { x: 320, y: 590 } : { x: 320, y: 366 };
      audio.sfx('early');
      yield m.say(T.stepped[times++ % T.stepped.length]);
      Object.assign(p, { ...to, dir: 'up' });
      m.snap();
    } });
  });
}

export const startTeixido: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d, got = () => L.SOULS.map((_, i) => i).filter((i) => flags.includes(`levada${i}`));
  m.song = 'camino';
  m.fog = 0.2;
  lizards(m);
  d.examine({ descanso1: T.rest, descanso2: T.rest });
  const goal = () => { m.goal = got().length < 3 ? `Sube a los que no pudieron venir: ${got().length} de 3` : 'Llévalos arriba, a la cola'; };
  // Van en el hombro: una lucecita por cada uno.
  const lights = L.SOULS.map((_, i) => ({ x: 0, y: 0, r: 2, color: (['fire', 'seal', 'blue'] as const)[i] }));
  const carry = (i: number) => m.orbs.push(lights[i]);
  m.ticks.push(() => got().forEach((i, n) => Object.assign(lights[i], { x: p.x - 10 + n * 10, y: p.y - 34 })));
  L.SOULS.forEach((s, i) => {
    if (flags.includes(`levada${i}`)) return carry(i);
    const a = m.add(s.look, s.x, s.y, 'left', `espera${i}`), call = { x: s.x, y: s.y };
    m.fixed.add(`espera${i}`);
    m.calls.push(call);
    m.touch.set(`espera${i}`, function* () {
      yield m.say(T.souls[i]);
      flags.push(`levada${i}`);
      m.calls = m.calls.filter((c) => c !== call);
      a.hidden = true;
      audio.sfx('sagrado');
      carry(i);
      goal();
      m.persist?.();
    });
  });
  const toad = m.add('sapovello', 328, 74, 'left');
  m.fixed.add('sapovello');
  const queue = [150, 178, 206, 234, 262, 290].map((x, i) => m.add(i % 3 === 1 ? 'sapino' : 'lagarto', x, 78 + (i % 2) * 5, 'right', `cola${i}`));
  const top = function* (): Script {
    if (got().length < 3) {
      yield m.say(T.miss);
      yield m.walk(p, 328, 204, 60);
      return;
    }
    h.save('cume');
    m.goal = '';
    m.doors = [];
    m.look = { x: 320, y: 96 };
    yield m.walk(p, 328, 128, 50);
    yield* d.gather('up');
    yield m.say(T.boss);
    yield* d.battle('sapovello');
    for (const [i, a] of queue.entries()) { a.dir = 'left'; m.orbs.push({ x: a.x, y: a.y - 12, r: 3, color: (['fire', 'seal', 'blue'] as const)[i % 3] }); }
    yield m.say(T.after);
    const eira = m.actors.get('eira'), lad: Actor = m.add('clouto', p.x + 34, p.y - 22, 'down');
    if (eira) eira.dir = 'right';
    yield m.say(T.clouto);
    yield m.walk(lad, 190, 96, 34);
    toad.dir = 'left';
    yield* d.fold();
    yield* d.leave('solis');
  };
  m.doors.push({ x: 328, y: 168, r: 18, run: top });
  if (from === 'cume') return d.place(328, 216, 'up', 'Llévalos arriba, a la cola');
  h.save('teixido');
  d.intro('teixido', '', function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
    goal();
  }, goal);
};

// ───────────── Ara Solis ─────────────

/** Los discos y el rayo. `done`, al llegar la luz al altar. */
function mirrors(m: MapScene, start: number[], done?: () => Script): void {
  let discs = start;
  const show = () => {
    const { path, lit } = L.sunbeam(discs);
    m.ray = lit ? [...path, { x: path[path.length - 1].x, y: 80 }] : path;
    discs.forEach((v, i) => { const id = `disco${i}`, o = L.SOLIS_MAP.props.find((q) => q.id === id)!; m.take(id); m.prop({ ...o, kind: v ? 'discb' : 'disc' }); });
    return lit;
  };
  show();
  if (!done) return;
  let read = false;
  discs.forEach((_, i) => m.touch.set(`disco${i}`, function* () {
    if (!read) { read = true; yield m.say(S.discs); }
    yield m.ask(i < 2 ? 'Al girarlo, la cadena gira también el siguiente.' : 'Este es el último de la cadena.', 'Girar', 'Dejarlo');
    if (m.answer) return;
    audio.sfx('sluice');
    yield m.wait(0.4);
    discs = L.turn(discs, i);
    if (!show()) return;
    for (let k = 0; k < 3; k++) m.touch.delete(`disco${k}`);
    yield* done();
  }));
}

export const startSolis: Chapter = (m, from, h) => {
  const d = director(m, h), { p, flags } = d, dog = m.add('urco', 262, 112, 'left');
  m.song = 'alen';
  m.fixed.add('urco');
  d.examine({ arco: S.arch, ara: S.altar, urco: S.dog });
  if (from !== 'solpor') d.patrol(L.SOLIS_RONDA);
  const climb = () => {
    m.goal = 'Sube al arco: el Urco se ha levantado';
    dog.dir = 'right';
    m.touch.set('urco', summit);
    m.doors.push({ x: 232, y: 178, r: 22, once: true, run: summit });
  };
  const summit = function* (): Script {
    m.goal = '';
    m.doors = [];
    m.look = { x: 222, y: 112 };
    yield m.walk(p, 204, 178, 50);
    yield m.walk(p, 204, 142, 50);
    yield* d.gather('right');
    m.low = false;
    dog.dir = 'left';
    yield m.say(S.hound);
    yield* d.battle('urcoporta');
    yield m.walk(dog, 262, 142, 60);
    dog.dir = 'left';
    yield m.say(S.houndAfter.slice(0, 2));
    m.quake = 1.2;
    const sun = { x: 232, y: 20, r: 10, color: 'fire' as const };
    m.orbs.push(sun);
    audio.sfx('fuego');
    yield m.tween(20, 96, 1.6, (y) => { sun.y = y; sun.r = Math.round(10 + (y - 20) / 9); });
    yield m.say(S.houndAfter.slice(2));
    yield* d.battle('solpor');
    sun.r = 9;
    sun.y = 40;
    m.song = 'alba';
    yield m.say(S.sunAfter);
    const girl = m.add('navia', 232, 84, 'down');
    p.dir = 'up';
    yield m.walk(girl, 210, 112, 22);
    yield m.say(S.navia);
    yield m.wait(0.5);
    yield m.say(S.shell);
    m.quake = 0.6;
    audio.sfx('sagrado');
    yield m.say(S.open.slice(0, 1));
    yield m.all(m.tween(40, 74, 1.8, (y) => { sun.y = y; sun.r = Math.max(1, Math.round(9 - (y - 40) / 4)); }), m.say(S.open.slice(1, 2)));
    m.orbs = m.orbs.filter((o) => o !== sun);
    girl.dir = 'right';
    // La cola entera, de luz en luz.
    const row = Array.from({ length: 16 }, (_, i) => ({ x: 60 - i * 14, y: 150 + (i % 3) * 7, r: 3, color: (['fire', 'seal', 'blue'] as const)[i % 3] }));
    m.orbs.push(...row);
    yield m.all(...row.map((o, i) => { let t = -i * 0.32; const x = o.x, y = o.y; return (dt: number) => { t += dt; const k = Math.max(0, Math.min(1, t / 3.4)), e = k * k * (3 - 2 * k); o.x = x + (232 - x) * e; o.y = y + (70 - y) * k ** 3; o.r = k > 0.94 ? 1 : 3; return t >= 3.4; }; }), m.say(S.open.slice(2)));
    m.orbs = [];
    girl.dir = 'down';
    yield m.say(S.stay);
    if (!flags.includes('cunchas')) flags.push('cunchas');
    yield* d.fold();
    h.save('libredon');
    yield m.showCard('Fin del Acto Tercero', 'Los libros dirán que el mundo se acababa ahí. Solo era la puerta.', 60);
    yield* d.leave('libredon');
  };
  if (from === 'solpor') {
    mirrors(m, L.ALIGNED);
    d.place(232, 246, 'up', '');
    return climb();
  }
  h.save('solis');
  mirrors(m, L.DISCS, function* () {
    m.look = { x: 232, y: 110 };
    yield m.wait(1.2);
    yield m.say(S.lit);
    m.look = null;
    h.save('solpor');
    climb();
  });
  m.doors.push({ x: 232, y: 190, r: 22, once: true, run: function* () {
    if (flags.includes('visto-urco')) return;
    flags.push('visto-urco');
    yield* d.gather('up');
    yield m.say(S.dogFirst);
    yield* d.fold();
  } });
  d.intro('solis', 'Lleva la luz del sol hasta el altar', function* () {
    p.dir = 'left';
    yield m.showCard(S.title, S.sub, 3.6);
    yield* d.gather('left');
    yield m.say(S.opening);
    yield* d.fold();
  });
};

/** De paseo, cuando la puerta ya está abierta. */
export const openDoor = (m: MapScene): void => mirrors(m, L.ALIGNED);
