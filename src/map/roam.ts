/** Volver a un sitio cuando su parte de la historia ya pasó, y las dos mazmorras opcionales. */
import { audio } from '../audio/audio';
import { ENTERRO, FRAGA as F, MONTE, PICO as I, PONTE as P } from '../data/acts';
import * as L from '../data/lands';
import { FURNAS, MAMOA } from '../data/dungeons';
import { CIDADE, SETIMO } from '../data/quests';
import type { RegionId } from '../data/regions';
import { SALT } from '../data/script';
import { SOLIS, TEIXIDO, VAKNER } from '../data/solpor';
import { SALGADOIRO, type MapDef } from '../data/village';
import { CARREGAL, CLOTHES, WOLF_LOOP, XIABRE } from '../data/wilds';
import { procession } from './act1';
import { director, type Hooks } from './common';
import { startFurnas, startMamoa } from './dungeon';
import { lizards, openDoor } from './act4';
import { finish } from './errands';
import { startLimia } from './limia';
import { POST_ROAM } from './post';
import type { MapScene, Script } from './map';

type Visit = (m: MapScene, h: Hooks) => void;
/** El río se llevó el puente; de este lado quedan los arranques. */
const broken = (grid: readonly string[], from: number, x: number) => grid.map((row, y) => (y >= from ? row.slice(0, x) + '~~~~~' + row.slice(x + 5) : row));
const still = (goal = '') => (m: MapScene) => { m.goal = goal; };
const out = (h: Hooks) => () => { h.atlas!(); };

const carregal: Visit = (m, h) => {
  const d = director(m, h), { p, flags } = d, done = () => flags.includes('feito-cidade'), T = CIDADE;
  m.song = 'cova';
  m.lights.push({ x: 144, y: 746, r: 40 }, { x: 504, y: 250, r: 84 }, { x: 488, y: 70, r: 70 });
  d.patrol(done() ? [] : CARREGAL.prowlers);
  m.doors = [{ ...CARREGAL.exit, run: () => d.exit(out(h)) }];
  const open = () => flags.includes('cuerno');
  m.flood = open() || done() ? '' : 'mn';
  m.touch.set('baixo', function* () {
    audio.sfx('call');
    m.quake = 0.6;
    yield m.wait(0.8);
    if (open()) return void (yield m.say(T.horns.alto));
    const low = m.flood.includes('m');
    m.flood = low ? m.flood.replace('m', '') : `m${m.flood}`;
    yield m.say(low ? T.horns.baixo : T.horns.baixo2);
  });
  m.touch.set('medio', function* () {
    audio.sfx('call');
    m.quake = 0.6;
    yield m.wait(0.8);
    if (open()) return void (yield m.say(T.horns.alto));
    const up = m.flood.includes('n');
    m.flood = up ? 'm' : 'n';
    yield m.say(up ? T.horns.medio : T.horns.medio2);
  });
  m.touch.set('alto', function* () {
    audio.sfx('call');
    m.quake = 1.2;
    yield m.wait(1);
    m.flood = '';
    if (!open()) flags.push('cuerno');
    yield m.say(T.horns.alto);
    m.goal = 'Sube a la sala del cuerno, al norte';
    m.persist?.();
  });
  d.examine({ raia: T.sign });
  if (done()) {
    m.touch.set('mesa', d.chat(T.back));
    m.goal = 'La laguna está en calma';
    return;
  }
  // La cena que no se acaba.
  ([['adega', 440, 226, 'down'], ['afogado', 470, 226, 'down'], ['afogado', 506, 226, 'down'], ['afogado', 540, 226, 'down'], ['afogado', 456, 266, 'up'], ['afogado', 524, 266, 'up']] as const).forEach(([look, x, y, dir], i) => { m.add(look, x, y, dir, `cea${i}`); m.fixed.add(`cea${i}`); });
  let seen = false;
  const dinner = function* (): Script {
    yield m.say(seen ? T.tableAfter : T.table);
    if (!seen) yield m.say(T.tell);
    seen = true;
  };
  for (const id of ['mesa', 'cea0', 'cea1', 'cea2', 'cea3', 'cea4', 'cea5']) m.touch.set(id, dinner);
  const man = m.add('amaro', 488, 52, 'up');
  m.fixed.add('amaro');
  m.givers.push({ quest: 'cidade', who: man });
  m.doors.push({ x: 488, y: 100, r: 22, once: true, run: function* () {
    m.goal = '';
    m.look = { x: 488, y: 70 };
    yield* d.gather('up');
    yield m.say(T.boss.slice(0, 2));
    man.dir = 'down';
    yield m.say(T.boss.slice(2));
    yield* d.battle('amaro');
    yield m.say(T.after);
    yield m.tween(0, 1, 1.6, () => undefined);
    man.hidden = true;
    for (let i = 0; i < 6; i++) m.actor(`cea${i}`).hidden = true;
    m.prowlers.forEach((o) => { o.a.hidden = true; });
    m.prowlers = [];
    yield m.say(T.close);
    yield* finish(m, 'cidade');
    yield* d.fold();
    m.look = null;
    m.touch.set('mesa', d.chat(T.back));
    m.goal = 'La laguna está en calma';
  } });
  d.intro('carregal', 'Baja la calle: hay un cuerno en la plaza', function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
    if (!flags.includes('encargo-cidade')) flags.push('encargo-cidade');
  });
  if (open()) m.goal = 'Sube a la sala del cuerno, al norte';
};

const xiabre: Visit = (m, h) => {
  const d = director(m, h), { p, flags } = d, T = SETIMO, done = () => flags.includes('feito-setimo'), saved = () => flags.includes('roi');
  m.song = 'cova';
  m.lights.push({ x: 432, y: 640, r: 60 }, { x: 488, y: 450, r: 40 });
  d.patrol(done() ? [] : XIABRE.prowlers);
  m.doors = [{ ...XIABRE.exit, run: () => d.exit(out(h)) }];
  if (done()) {
    if (saved()) m.touch.set((m.add('minia', 470, 650, 'down'), 'minia'), d.chat(T.back.burn));
    m.touch.set('lareira', d.chat(saved() ? [{ text: 'Siete piedras alrededor de una hoguera. Las siete están limpias.' }] : T.back.kill));
    m.goal = 'El monte está en calma';
    return;
  }
  const minia = m.add('minia', 470, 650, 'down');
  m.touch.set('minia', d.chat(T.wait));
  m.givers.push({ quest: 'setimo', who: minia });
  const got = () => CLOTHES.map((_, i) => i).filter((i) => flags.includes(`prenda${i}`)).length;
  const note = () => { m.goal = got() < 3 ? `Junta su ropa: ${got()} de 3` : 'Lleva la ropa a la hoguera'; };
  CLOTHES.forEach(([tx, ty], i) => {
    if (flags.includes(`prenda${i}`)) return;
    const x = tx * 16 + 8, y = ty * 16 + 8, id = `prenda${i}`, orb = { x, y: y - 4, r: 3, color: 'blue' as const };
    m.orbs.push(orb);
    m.spots.push({ id, x, y, half: 4 });
    m.touch.set(id, function* () {
      flags.push(id);
      m.orbs = m.orbs.filter((o) => o !== orb);
      m.spots = m.spots.filter((s) => s.id !== id);
      m.touch.delete(id);
      audio.sfx('found');
      yield m.say(T.clothes[i]);
      note();
      m.persist?.();
    });
  });
  // El lobo no pelea: si alcanza al grupo, lo devuelve abajo.
  const wolf = m.add('lobishome', WOLF_LOOP[5].x, WOLF_LOOP[5].y, 'left'), home = { ...WOLF_LOOP[5] };
  let times = 0;
  m.prowlers.push({ a: wolf, path: [...WOLF_LOOP.slice(6), ...WOLF_LOOP.slice(0, 6)].map((q) => ({ ...q })), sight: 92, speed: 57, keep: true, run: function* (): Script {
    audio.sfx('encontro');
    yield m.say(T.caught[times++ % T.caught.length]);
    Object.assign(p, { x: XIABRE.start.x, y: XIABRE.start.y - 24, dir: 'up' });
    Object.assign(wolf, home);
    const o = m.prowlers.find((x) => x.a === wolf)!;
    o.path = [...WOLF_LOOP.slice(6), ...WOLF_LOOP.slice(0, 6)].map((q) => ({ ...q }));
    m.snap();
  } });
  m.touch.set('lareira', function* () {
    if (got() < 3) return void (yield m.say(T.fire));
    m.goal = '';
    m.prowlers = [];
    yield* d.gather('up');
    m.look = { x: 488, y: 440 };
    Object.assign(wolf, { x: 488, y: 396, dir: 'left' });
    yield m.say(T.lay);
    yield* d.battle('lobishome');
    m.orbs = [];
    Object.assign(wolf, { x: 520, y: 452 });
    yield m.ask(T.q, ...T.a);
    const burn = !m.answer;
    Object.assign(minia, { x: 560, y: 486, dir: 'left', hidden: false });
    wolf.hidden = true;
    if (burn) {
      audio.sfx('fuego');
      flags.push('roi');
      m.add('roi', 520, 452, 'down');
    } else audio.sfx('ko');
    yield m.say(burn ? T.burn : T.kill);
    yield* d.fold();
    yield* finish(m, 'setimo', burn ? 'cinto' : 'cairolobo');
    m.look = null;
    m.goal = 'El monte está en calma';
  });
  d.intro('xiabre', '', function* () {
    p.dir = 'up';
    yield m.showCard(T.title, T.sub, 3.6);
    yield* d.gather('up');
    yield m.say(T.opening);
    yield* d.fold();
    if (!flags.includes('encargo-setimo')) flags.push('encargo-setimo');
    note();
  }, note);
};

const at = (def: MapDef, run: Visit) => ({ def, run });
/** Qué hay en cada sitio cuando la historia ya no está allí. */
export const ROAM: Partial<Record<RegionId, { def: MapDef; run: Visit }>> = {
  mamoa: at(MAMOA, (m, h) => startMamoa(m, h.fight, out(h))),
  furna: at(FURNAS, (m, h) => startFurnas(m, h.fight, out(h))),
  salgadoiro: at({ ...SALGADOIRO, way: { x: 116, y: 196 } }, (m, h) => {
    const d = director(m, h), boss = m.add('caturo', 404, 124, 'right');
    m.song = 'camino';
    m.fog = 0.2;
    m.take('estaca1');
    m.take('estaca2');
    d.examine({ ara: SALT.altar, casa1: SALT.hut, casa2: SALT.hut, sal1: [{ text: 'Un montón de sal, blanco. Lo pruebas. Sala.' }], sal2: [{ text: 'Sal nueva, de esta semana.' }], porton: [{ text: 'El portón está abierto. Hacía años que no se abría hacia fuera.' }] });
    m.take('porton');
    // Han despejado el derrumbe: ya no hace falta pasar por debajo.
    m.redraw(SALGADOIRO.grid.map((r, y) => (y > 7 && y < 14 ? r.slice(0, 19) + (y === 10 || y === 11 ? ',,' : '..') + r.slice(21) : r)));
    m.fixed.add('caturo');
    m.touch.set('caturo', d.chat([{ who: 'Caturo', text: 'Llevo la mitad de los nombres. Los otros los pregunto casa por casa. Me los dicen por la rendija.' }]));
    boss.walk = 0;
    d.place(150, 196, 'right', '');
  }),
  monte: at(L.MONTE_MAP, (m, h) => { const d = director(m, h); m.song = 'cova'; d.examine({ lavadoiro: MONTE.pond }); procession(m); d.patrol(L.MONTE_RONDA); still()(m); }),
  ponte: at(L.PONTE_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'camino';
    m.take('lareira');
    d.patrol(L.PONTE_RONDA);
    d.examine({ barca: P.water, pena: P.water, arco: [{ text: 'El pilar está rajado de arriba abajo. Debajo ya no respira nadie.' }] });
    if (d.flags.includes('visto-pico')) m.redraw(broken(L.PONTE_MAP.grid, 20, 25));
  }),
  fraga: at(L.FRAGA_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'camino';
    m.fog = 0.28;
    d.examine({ tenda1: F.tent, tenda2: F.tent, tenda3: F.tent, pendon: F.pennon, gaiola: [{ text: 'La jaula sigue abierta. Los que quedan han puesto un cartel: «No abrir».' }], carballo: F.oakAfter });
    d.patrol(L.FRAGA_RONDA);
    m.redraw(broken(L.FRAGA_MAP.grid, 27, 7));
  }),
  pico: at(L.PICO_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'cova';
    m.lights.push({ x: 56, y: 672, r: 40 }, { x: 328, y: 128, r: 62 }, { x: 740, y: 426, r: 44 });
    for (const id of ['abalar', 'touro1', 'touro2']) m.take(id);
    m.add('ollaparo', 740, 440, 'down');
    m.fixed.add('ollaparo');
    m.spots = [{ id: 'muda', x: 384, y: 416, half: 14 }];
    d.examine({ muda: I.skin, ollaparo: I.giantSits, losa: [{ text: 'El nudo está quieto. Apoyas la mano. Del otro lado, alguien aprieta un poco.' }] });
    d.patrol(L.PICO_RONDA);
  }),
  souto: at(L.SOUTO_MAP, (m, h) => { const d = director(m, h); m.song = 'alba'; m.fog = 0.1; d.examine({ tumba: ENTERRO.grave }); d.place(240, 262, 'up', ''); }),
  alxibe: at(L.ALXIBE_MAP, (m, h) => { const d = director(m, h); m.song = 'cova'; m.lights.push({ x: 40, y: 528, r: 36 }, { x: 336, y: 64, r: 40 }); d.patrol(L.ALXIBE_RONDA); }),
  castro: at(L.CASTRO_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'cova';
    m.lights.push({ x: 432, y: 292, r: 56 }, { x: 432, y: 130, r: 60 });
    for (const id of ['porta', 'fio1', 'fio2']) m.take(id);
    for (let i = 0; i < 9; i++) m.touch.set(`casa${i}`, d.chat([{ text: 'Al otro lado de la puerta alguien ronca. Tumbado, por fin.' }]));
    m.add('lupa', 432, 118, 'down');
    m.touch.set('lupa', d.chat([{ who: 'Lupa', text: 'No os he visto. …¿Así está bien?' }]));
  }),
  vakner: at(L.VAKNER_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'camino';
    m.fog = 0.3;
    m.add('carreteiro', 948, 304, 'left');
    m.add('vakner', 106, 262, 'left');
    m.fixed.add('vakner');
    d.examine({ vakner: VAKNER.back, botas: [{ text: 'Las botas ya no están en fila. Alguien se ha llevado un par.' }] });
    d.patrol(L.VAKNER_RONDA);
  }),
  teixido: at(L.TEIXIDO_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'camino';
    m.fog = 0.15;
    lizards(m);
    m.add('sapovello', 328, 74, 'left');
    m.fixed.add('sapovello');
    m.spots.push({ id: 'herba', x: 220, y: 84, half: 40 });
    d.examine({ sapovello: TEIXIDO.toadAfter, herba: TEIXIDO.back, descanso1: TEIXIDO.rest, descanso2: TEIXIDO.rest });
  }),
  solis: at(L.SOLIS_MAP, (m, h) => {
    const d = director(m, h);
    m.song = 'alba';
    openDoor(m);
    m.add('navia', 210, 120, 'down');
    m.add('urco', 262, 124, 'left');
    m.fixed.add('urco');
    d.examine({ arco: SOLIS.back, navia: SOLIS.naviaBack, ara: SOLIS.altar, urco: [{ text: 'El Urco levanta una oreja, y nada más. Hoy ya ha trabajado.' }] });
    d.patrol(L.SOLIS_RONDA);
  }),
  ...POST_ROAM,
  limia: at(L.LIMIA_MAP, startLimia),
  carregal: at(CARREGAL, carregal),
  xiabre: at(XIABRE, xiabre),
};
