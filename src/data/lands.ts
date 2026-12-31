/** Mapas del monte al Alén. Datos puros. */
import { at, carve, chest, glint, type Prowler } from './dungeons';
import { TILE, type MapDef, type Prop } from './village';

const px = (tx: number, ty: number) => ({ x: tx * TILE, y: ty * TILE });
const land = (grid: string[], rest: Omit<MapDef, 'grid' | 'w' | 'h' | 'waterline' | 'npcs'> & Partial<MapDef>): MapDef => ({ grid, w: grid[0].length * TILE, h: grid.length * TILE, waterline: 99 * TILE, npcs: [], ...rest });
const prop = (id: string, kind: Prop['kind'], x: number, y: number, solid?: [number, number]): Prop => ({ id, kind, x, y, solid });
const tile = (tx: number, ty: number): [number, number] => [tx * TILE + 8, ty * TILE + 8];
const ronda = (look: string, fight: string, from: { x: number; y: number }, to: { x: number; y: number }): Prowler => ({ look, fight, from, to });

/** Monte de noche. El soto del centro lo rodea la Estadea. */
export const MONTE_MAP = land(carve(66, 36, [
  [2, 26, 10, 6, '.'], [11, 28, 8, 3, ','], [18, 22, 9, 10, '.'], [21, 16, 3, 7, '.'], [14, 9, 12, 8, '.'], [16, 11, 5, 3, 'w'], [26, 24, 7, 3, ','],
  [32, 11, 14, 18, '.'], [35, 14, 8, 12, 'T'], [45, 24, 6, 3, ','], [50, 21, 10, 12, '.'], [54, 19, 3, 2, ','], [50, 8, 9, 11, '.'],
  [3, 18, 9, 5, '.'], [6, 23, 3, 3, ','], [59, 25, 4, 6, '.'], [38, 5, 3, 6, ','], [33, 3, 12, 4, '.'],
], 'T'), {
  start: px(4, 29), way: { x: 40, y: 446 }, dark: 84, stall: { x: 112, y: 322, shop: 'monte' },
  props: [prop('lavadoiro', 'rock', 342, 230, [10, 7]), prop('pena', 'rock', 60, 440, [10, 7]), prop('lousa', 'altar', 420, 388, [8, 7]), prop('pena2', 'rock', 900, 160, [10, 7])],
  loot: [chest('o-pan', 15, 14, { item: ['pan', 3] }), glint('o-ondas', 25, 22, { item: ['ondas', 1] }), glint('o-mel', 3, 31, { item: ['mel', 1] }), chest('o-ferrada', 61, 27, { gear: 'ferrada' }), chest('o-lino', 43, 4, { item: ['caldo', 1] }), glint('o-triaga', 52, 31, { item: ['triaga', 2] })],
});
export const MONTE_RONDA = [ronda('tardo', 'tardos', at(21, 24), at(24, 29)), ronda('lobo', 'brezal', at(22, 12), at(16, 15)), ronda('fogo', 'fogos', at(52, 23), at(57, 30)), ronda('raposo', 'brezal', at(35, 5), at(41, 5))];
/** Vuelta de la procesión: el centro del corredor que rodea el soto. */
export const ESTADEA_LOOP = [{ x: 536, y: 200 }, { x: 712, y: 200 }, { x: 712, y: 440 }, { x: 536, y: 440 }];

/** Orilla del río: el puente cruza el agua hacia el sur. */
export const PONTE_MAP = land(carve(40, 28, [
  [3, 4, 12, 7, '.'], [14, 6, 7, 3, ','], [20, 4, 14, 9, '.'], [26, 4, 3, 9, ','], [6, 12, 28, 6, ':'], [0, 18, 40, 10, '~'], [26, 13, 3, 15, '='], [25, 15, 1, 13, '#'], [29, 15, 1, 13, '#'],
], 'T'), {
  waterline: 18 * TILE, start: px(7, 9), way: { x: 208, y: 128 }, dark: 100, stall: { x: 500, y: 100, shop: 'ponte' },
  props: [prop('lareira', 'hearth', 128, 120, [11, 8]), prop('arco', 'cave', 376, 250, [16, 8]), prop('pena', 'rock', 200, 250, [10, 7]), prop('barca', 'currach', 140, 262, [22, 12])],
  loot: [chest('p-pelello', 32, 9, { gear: 'pelello' }), glint('p-pan', 31, 16, { item: ['pan', 2] })],
});
export const PONTE_RONDA = [ronda('afogado', 'riada', at(14, 14), at(20, 15)), ronda('lavandeira', 'riada', at(28, 9), at(31, 11))];

const stumps: Prop[] = [[60, 250], [130, 268], [220, 252], [268, 300], [300, 246], [360, 224], [420, 260], [452, 216], [506, 250], [380, 316], [84, 340], [470, 330]].map(([x, y], i) => prop(`tocon${i}`, 'stump', x, y, [10, 8]));
/** Campo de tocones; al este, el campamento; al sur, el otro extremo del puente. */
export const FRAGA_MAP = land(carve(64, 34, [
  [2, 13, 32, 12, '.'], [4, 3, 17, 11, '.'], [33, 14, 8, 4, ','], [40, 5, 21, 17, '#'], [41, 6, 19, 15, '.'], [40, 14, 1, 4, ','], [41, 15, 12, 2, ','], [2, 24, 36, 3, ':'], [22, 3, 16, 9, '.'], [28, 12, 4, 2, ','],
  [0, 27, 64, 7, '~'], [8, 22, 3, 12, '='], [7, 25, 1, 9, '#'], [11, 25, 1, 9, '#'],
], 'T'), {
  waterline: 27 * TILE, start: { x: 152, y: 368 }, way: { x: 100, y: 380 }, stall: { x: 262, y: 372, shop: 'fraga' },
  props: [...stumps, prop('carballo', 'oak', 184, 124, [38, 26]), prop('tenda1', 'tent', 712, 150, [28, 12]), prop('tenda2', 'tent', 712, 312, [28, 12]), prop('tenda3', 'tent', 800, 316, [28, 12]),
    prop('gaiola', 'pen', 884, 160, [42, 30]), prop('pendon', 'pennon', 820, 214, [4, 5]), prop('fogo', 'hearth', 776, 246, [11, 8])],
  loot: [chest('g-buxo', 6, 5, { gear: 'buxo' }), chest('g-loriga', 43, 8, { gear: 'loriga' }), chest('g-trevo', 36, 4, { gear: 'cascoferro' }), glint('g-caldo', 24, 10, { item: ['caldo', 2] }), glint('g-ondas', 30, 23, { item: ['ondas', 1] }), glint('g-mel', 19, 6, { item: ['mel', 2] }), chest('g-pan', 32, 14, { item: ['pan', 3] })],
});
export const FRAGA_RONDA = [ronda('lexionario', 'patrulla', at(24, 16), at(30, 20)), ronda('fundeiro', 'leva', at(44, 18), at(47, 13)), ronda('lexionario', 'patrulla', at(25, 5), at(34, 9)), ronda('sagitario', 'leva', at(8, 15), at(14, 20))];

/** Por dentro del Pico: la piedra que se mueve, la guarida y la losa del nudo. */
export const PICO_MAP = land(carve(58, 64, [
  [3, 38, 11, 7], [14, 41, 4, 2], [17, 37, 13, 8], [30, 38, 4, 2], [33, 35, 11, 7], [17, 22, 13, 9], [10, 24, 8, 3], [4, 20, 7, 9], [30, 25, 6, 3], [35, 20, 13, 11], [41, 15, 3, 6],
  [34, 5, 17, 11], [28, 8, 7, 3], [12, 3, 17, 13], [5, 21, 3, 2, 'w'],
  // Las galerías hondas: de la entrada se baja, y se vuelve a subir por el este.
  [40, 42, 3, 6], [30, 48, 20, 10], [50, 51, 3, 3], [52, 30, 3, 24], [48, 27, 7, 3], [26, 52, 4, 3], [12, 49, 14, 9], [36, 51, 5, 3, 'w'], [16, 52, 4, 3, 'w'],
]), {
  start: px(6, 42), way: { x: 92, y: 628 }, dark: 62, stall: { x: 440, y: 632, shop: 'pico' },
  props: [prop('entrada', 'light', 3 * TILE + 8, 42 * TILE), prop('abalar', 'rocker', 15 * TILE + 8, 43 * TILE - 1, [18, 34]), prop('muda', 'net', 24 * TILE, 26 * TILE), prop('losa', 'seal', 20 * TILE + 8, 9 * TILE, [22, 14]),
    prop('touro1', 'bull', 17 * TILE - 8, 7 * TILE + 8, [20, 8]), prop('touro2', 'bull', 16 * TILE, 11 * TILE, [20, 8]), prop('saida', 'light', 20 * TILE, 3 * TILE + 8)],
  loot: [chest('c-cairo', 41, 37, { gear: 'cairo' }), chest('c-hedra', 5, 26, { gear: 'hedra' }), glint('c-ondas', 35, 40, { item: ['ondas', 1] }), glint('c-mel', 18, 29, { item: ['mel', 2] }), chest('c-coiraza', 14, 55, { gear: 'coiraza' }), chest('c-caldo', 47, 55, { item: ['caldo', 2] }), glint('c-augardente', 53, 40, { item: ['augardente', 1] }), chest('c-pan', 46, 21, { item: ['pan', 3] })],
});
export const PICO_RONDA = [ronda('cobra', 'cobras', at(26, 39), at(27, 43)), ronda('penedo', 'galeria', at(19, 24), at(28, 28)), ronda('morcego', 'cobras', at(33, 49), at(46, 50)), ronda('cobra', 'galeria', at(14, 50), at(23, 56)), ronda('cobra', 'cobras', at(53, 33), at(53, 47))];

const huts: Prop[] = [[130, 200], [250, 170], [120, 320], [700, 170], [660, 300], [560, 480], [690, 520], [330, 470], [200, 520]].map(([x, y], i) => prop(`casa${i}`, 'hut', x, y, [27, 24]));
/** El castro de Lupa, de noche. La casa grande está cosida con dos hilos. */
export const CASTRO_MAP = land(carve(54, 40, [
  [3, 3, 48, 34, '#'], [4, 4, 46, 32, '.'], [4, 24, 46, 1, '#'], [25, 24, 4, 1, ','], [25, 14, 4, 21, ','], [6, 29, 42, 2, ','], [8, 15, 36, 2, ','],
  [18, 4, 18, 8, '#'], [19, 5, 16, 6, '_'], [26, 11, 2, 1, '_'], [36, 17, 1, 7, '#'], [15, 17, 1, 4, '#'],
], 'T'), {
  start: px(6, 34), way: { x: 124, y: 560 }, dark: 74, stall: { x: 420, y: 540, shop: 'castro' },
  props: [...huts, prop('porta', 'web', 27 * TILE, 12 * TILE - 1, [16, 16]), prop('fio1', 'thread', 96, 150, [6, 6]), prop('fio2', 'thread', 760, 440, [6, 6]), prop('aljibe', 'vat', 72, 560, [18, 14]), prop('fogo', 'hearth', 432, 300, [11, 8]), prop('ara', 'altar', 520, 230, [8, 7])],
  loot: [chest('l-lua', 47, 6, { gear: 'lua' }), chest('l-pan', 6, 20, { item: ['pan', 3] }), glint('l-ondas', 46, 34, { item: ['ondas', 1] }), glint('l-mel', 13, 32, { item: ['mel', 2] })],
});
export const CASTRO_RONDA = [ronda('vixia', 'garda', at(16, 30), at(24, 30)), ronda('vixia', 'ronda', at(20, 15), at(10, 16)), ronda('sombra', 'ronda', at(38, 29), at(45, 30)), ronda('chuchona', 'garda', at(40, 19), at(47, 22)), ronda('vixia', 'garda', at(43, 6), at(46, 11))];

/** Bajo el castro: el aljibe que da a las casas de arriba. */
export const ALXIBE_MAP = land(carve(48, 40, [
  [2, 30, 9, 7], [11, 32, 5, 3], [16, 28, 12, 10], [20, 31, 4, 4, 'w'], [28, 34, 6, 3], [34, 29, 11, 8], [38, 22, 3, 7], [30, 16, 15, 6], [33, 18, 4, 2, 'm'], [21, 21, 3, 7], [14, 14, 11, 7], [25, 17, 5, 3], [4, 16, 10, 3], [3, 6, 8, 10], [17, 9, 3, 5], [15, 3, 12, 6],
]), {
  start: px(5, 34), way: { x: 120, y: 494 }, dark: 60, wet: true,
  props: [prop('entrada', 'light', 2 * TILE + 8, 33 * TILE), prop('saida', 'light', 21 * TILE, 4 * TILE), prop('xoguetes', 'net', 7 * TILE, 10 * TILE), prop('comporta', 'sluice', 37 * TILE, 33 * TILE, [8, 6])],
  loot: [chest('x-aprendiz', 4, 7, { gear: 'aprendiz' }), chest('x-torques', 43, 17, { gear: 'torques' }), glint('x-caldo', 18, 36, { item: ['caldo', 2] }), chest('x-ondas', 36, 35, { item: ['ondas', 1] })],
});
export const ALXIBE_RONDA = [ronda('sombra', 'pozo', at(18, 30), at(25, 36)), ronda('sapo', 'cisterna', at(36, 31), at(43, 35)), ronda('chuchona', 'pozo', at(39, 17), at(43, 20)), ronda('lavandeira', 'cisterna', at(16, 16), at(23, 19)), ronda('sombra', 'pozo', at(5, 9), at(8, 14))];

// ───────────── El camino del oeste ─────────────

const ring: Prop[] = [[70, 226], [104, 216], [140, 228], [152, 262], [62, 268]].map(([x, y], i) => prop(`corro${i}`, 'menhir', x, y, [7, 6]));
/** El monte del Vákner. De día se explora; de noche hay que cruzarlo sin dar un paso atrás. */
export const VAKNER_MAP = land(carve(66, 34, [
  [54, 13, 10, 9, '.'], [46, 16, 9, 3, ','], [38, 11, 9, 12, '.'], [40, 6, 3, 6, '.'], [24, 3, 19, 6, '.'], [14, 4, 10, 3, ','], [4, 2, 10, 8, '.'],
  [30, 15, 8, 3, ','], [21, 12, 9, 8, '.'], [13, 14, 8, 3, ','], [24, 20, 3, 6, ','], [41, 23, 3, 4, ','], [18, 26, 28, 6, '.'], [12, 25, 6, 7, '.'], [5, 27, 7, 3, ','], [5, 22, 3, 5, ','], [2, 13, 9, 9, '.'],
  [34, 29, 4, 2, 'w'],
], 'T'), {
  start: px(61, 17), way: { x: 996, y: 312 }, stall: { x: 926, y: 244, shop: 'castro' },
  props: [...ring, prop('fogueira', 'hearth', 920, 300, [11, 8]), prop('botas', 'boots', 404, 250, [9, 5]), prop('xugada', 'yoke', 150, 104, [20, 8]),
    prop('marco0', 'menhir', 532, 470, [7, 6]), prop('marco1', 'menhir', 480, 90, [7, 6]), prop('marco2', 'menhir', 712, 216, [7, 6]), prop('marco3', 'menhir', 240, 486, [7, 6]),
    ...[[698, 220], [726, 222], [712, 230]].map(([x, y], i) => prop(`fillo${i}`, 'rock', x, y))],
  loot: [chest('k-onceveas', 5, 4, { gear: 'onceveas' }), chest('k-caldo', 14, 15, { item: ['caldo', 3] }), glint('k-ondas', 28, 13, { item: ['ondas', 1] }), glint('k-mel', 43, 30, { item: ['mel', 3] }), chest('k-pan', 25, 4, { item: ['pan', 4] })],
});
export const VAKNER_RONDA = [ronda('corvo', 'breixeira', at(39, 12), at(45, 21)), ronda('lobo', 'toxal', at(27, 7), at(38, 7)), ronda('corvo', 'breixeira', at(21, 28), at(31, 27))];
/** Las tres pistas de que solo ataca a quien se vuelve. */
export const VAKNER_CLUES = ['botas', 'xugada', 'corro1'];
/** En qué orden se saludan las piedras: por el número de su nombre. */
export const MARCO_ORDER = [0, 1, 2, 3];

/** El acantilado: se sube desde la playa. Por cada cuesta cruzan los que no vinieron de vivos. */
export const TEIXIDO_MAP = land(carve(40, 62, [
  [5, 49, 30, 7, ':'], [17, 38, 7, 11, '.'], [9, 32, 23, 6, '.'], [3, 33, 6, 3, '.'], [10, 24, 6, 8, '.'], [25, 24, 6, 8, '.'], [9, 18, 23, 6, '.'], [32, 19, 5, 3, '.'], [17, 11, 7, 7, '.'], [6, 3, 28, 8, '.'],
  [0, 56, 40, 6, '~'],
]), {
  waterline: 56 * TILE, start: px(20, 53), way: { x: 130, y: 816 }, stall: { x: 486, y: 820, shop: 'castro' },
  props: [prop('descanso1', 'hearth', 20 * TILE, 34 * TILE, [11, 8]), prop('descanso2', 'hearth', 20 * TILE, 20 * TILE, [11, 8]), prop('barca', 'currach', 240, 868, [22, 12]), prop('pena', 'rock', 200, 520, [10, 7]), prop('pena2', 'rock', 460, 60, [10, 7])],
  loot: [chest('t-treboa', 27, 25, { gear: 'treboa' }), chest('t-caldo', 10, 36, { item: ['caldo', 3] }), glint('t-ondas', 14, 22, { item: ['ondas', 1] }), glint('t-pan', 30, 54, { item: ['pan', 4] }), chest('t-mel', 8, 9, { item: ['mel', 4] })],
});
/** Los que cruzan: fila, de dónde a dónde (en casillas) y a qué paso. */
export const LIZARDS: [row: number, x0: number, x1: number, speed: number][] = [
  [46, 15, 25, 34], [43, 25, 15, 40], [40, 15, 25, 46], [30, 8, 17, 36], [27, 17, 8, 46], [29, 23, 32, 40], [26, 32, 23, 48], [16, 15, 25, 44], [13, 25, 15, 54],
];
/** Dónde esperan los tres que hay que subir. */
export const SOULS: { look: string; x: number; y: number }[] = [{ look: 'sapino', x: 380, y: 830 }, { look: 'lagarto', x: 470, y: 550 }, { look: 'lagarto', x: 566, y: 328 }];
export const PLANTS: { x: number; y: number }[] = [at(4, 34), at(30, 33), at(10, 19), at(11, 54), at(25, 50), at(13, 26)];

/** El cabo: la playa de los raqueiros, tres discos de bronce y, arriba, el altar y el arco. */
export const SOLIS_MAP = land(carve(60, 46, [
  [6, 31, 50, 7, ':'], [27, 13, 7, 18, '.'], [9, 14, 18, 8, '.'], [8, 2, 14, 12, '.'], [38, 18, 16, 10, '.'], [34, 22, 4, 3, ','], [46, 28, 3, 3, ','], [40, 5, 14, 9, '.'], [46, 14, 3, 4, ','],
  [0, 38, 60, 8, '~'], [0, 0, 6, 46, '~'],
]), {
  waterline: 38 * TILE, dusk: true, start: px(54, 34), way: { x: 876, y: 520 }, stall: { x: 780, y: 534, shop: 'solis' },
  props: [prop('disco0', 'discb', ...tile(30, 34), [9, 6]), prop('disco1', 'discb', ...tile(30, 18), [9, 6]), prop('disco2', 'discb', ...tile(14, 18), [9, 6]), prop('ara', 'altar', ...tile(14, 8), [8, 7]), prop('arco', 'arch', ...tile(14, 4), [24, 8]),
    prop('fanal0', 'lantern', ...tile(9, 36), [6, 5]), prop('fanal1', 'lantern', ...tile(28, 15), [6, 5]), prop('fanal2', 'lantern', ...tile(51, 7), [6, 5]),
    prop('casa1', 'hut', 660, 352, [27, 24]), prop('casa2', 'hut', 830, 356, [27, 24]), prop('barca1', 'currach', 610, 580, [22, 12]), prop('lena', 'woodpile', 740, 330, [13, 8])],
  loot: [chest('v-manto', 52, 12, { gear: 'manto' }), chest('v-caldo', 39, 26, { item: ['caldo', 3] }), glint('v-ondas', 25, 20, { item: ['ondas', 2] }), glint('v-augardente', 41, 6, { item: ['augardente', 2] }), chest('v-pan', 10, 20, { item: ['pan', 4] })],
});
export const SOLIS_RONDA = [ronda('raqueiro', 'naufraxio', at(34, 33), at(40, 36)), ronda('centola', 'marusia', at(17, 32), at(24, 36)), ronda('raqueiro', 'marusia', at(42, 23), at(50, 25)), ronda('corvo', 'naufraxio', at(28, 27), at(32, 22)), ronda('corvo', 'naufraxio', at(42, 8), at(49, 11)), ronda('raqueiro', 'marusia', at(19, 15), at(24, 20))];

/** Disco `/` (0) o `\` (1). Así están al llegar, y así tienen que quedar. */
export const DISCS = [1, 1, 1], ALIGNED = [0, 1, 1];
/** Al girar uno, la cadena gira también el siguiente. */
export const turn = (discs: number[], i: number): number[] => discs.map((v, k) => (k === i || k === i + 1 ? 1 - v : v));
/** Por dónde va la luz del sol: entra por el oeste y rebota en cada disco hasta el altar o hasta una pared. */
export function sunbeam(discs: number[]): { path: { x: number; y: number }[]; lit: boolean } {
  const where = [[30, 34], [30, 18], [14, 18]], path = [{ x: 0, y: 34 * TILE + 8 }];
  let x = 6, y = 34, dx = 1, dy = 0;
  for (let n = 0; n < 200; n++) {
    const i = where.findIndex(([a, b]) => a === x && b === y);
    if (i >= 0) {
      path.push(at(x, y));
      [dx, dy] = discs[i] ? [dy, dx] : [-dy, -dx];
    }
    x += dx;
    y += dy;
    const c = SOLIS_MAP.grid[y]?.[x] ?? '%', lit = x === 14 && y === 8;
    if (lit || c === '%' || c === '~') { path.push(lit ? at(x, y) : { x: x * TILE + 8 - dx * 8, y: y * TILE + 8 - dy * 8 }); return { path, lit }; }
  }
  return { path, lit: false };
}

/** Bosque de Libredón: arriba la tumba, abajo la grieta. */
export const LIBREDON_MAP = land(carve(34, 24, [[6, 5, 20, 7, '.'], [8, 11, 14, 8, '.'], [13, 8, 3, 9, ',']], 'T'), {
  start: px(19, 17), way: { x: 340, y: 286 }, dark: 96, stall: { x: 146, y: 138, shop: 'castro' },
  props: [prop('tumba', 'tomb', 360, 130, [24, 12]), prop('greta', 'crack', 170, 262)],
  loot: [glint('b-ondas', 21, 18, { item: ['ondas', 1] })],
});

/** El Alén: tres luces apagadas y, arriba, el paso cosido. */
export const ALEN_MAP = land(carve(56, 60, [
  [3, 31, 11, 8], [13, 34, 9, 3], [21, 27, 14, 12], [34, 31, 8, 3], [41, 27, 11, 11], [26, 21, 4, 7], [20, 13, 16, 9], [12, 15, 9, 3], [3, 11, 10, 11], [35, 15, 8, 3], [42, 11, 11, 11], [27, 8, 2, 6], [20, 1, 16, 8],
  [26, 39, 4, 5], [14, 44, 30, 10], [5, 46, 9, 3], [2, 43, 5, 12], [36, 54, 3, 2], [30, 47, 5, 3, 'w'], [22, 49, 2, 3, '%'],
  [23, 36, 4, 2, 'w'], [46, 14, 3, 2, 'w'],
]), {
  start: px(5, 36), deep: true, stall: { x: 410, y: 506, shop: 'alen' },
  props: [prop('luz1', 'lamp', 7 * TILE, 14 * TILE, [5, 5]), prop('luz2', 'lamp', 4 * TILE, 51 * TILE, [5, 5]), prop('luz3', 'lamp', 50 * TILE, 13 * TILE, [5, 5]), prop('paso', 'web', 28 * TILE, 11 * TILE, [16, 14]), prop('velas', 'light', 45 * TILE, 35 * TILE), prop('saida', 'light', 4 * TILE, 32 * TILE)],
  loot: [chest('z-pan', 33, 36, { item: ['pan', 3] }), glint('z-ondas', 9, 20, { item: ['ondas', 1] }), chest('z-mel', 22, 14, { item: ['mel', 3] }), chest('z-novena', 42, 52, { gear: 'novena' }), chest('z-caldo', 50, 29, { item: ['caldo', 3] }), glint('z-ondas2', 37, 54, { item: ['ondas', 1] })],
});
export const ALEN_RONDA = [ronda('esquecido', 'esquecidos', at(24, 29), at(32, 32)), ronda('raigame', 'raigames', at(23, 17), at(33, 20)), ronda('esquecido', 'esquecidos', at(16, 45), at(20, 52)), ronda('sedento', 'raigames', at(38, 45), at(41, 50)), ronda('sedento', 'esquecidos', at(5, 13), at(10, 19)), ronda('raigame', 'raigames', at(44, 19), at(50, 20))];

/** Ladera del Pico: el castaño donde queda Cernu. */
export const SOUTO_MAP = land(carve(30, 24, [[4, 8, 22, 11, '.'], [13, 18, 4, 6, ','], [12, 13, 6, 6, ',']], 'T'), {
  start: px(15, 20), way: { x: 330, y: 290 },
  props: [prop('castineiro', 'chestnut', 240, 186, [12, 10]), prop('tumba', 'cairn', 240, 218, [16, 8])],
});
/** Libredón ochocientos años después: el mismo claro, comido por el bosque. */
export const CAMPO_MAP = land(carve(34, 24, [[6, 7, 20, 11, '.'], [8, 12, 14, 7, '.']], 'T'), {
  start: px(12, 16), dark: 70,
  props: [prop('tumba', 'tomb', 360, 130, [24, 12])],
});

// ───────────── Postgame: o Limia ─────────────

/** El río va de lado a lado y solo se pasa por el vado. Al sur, el campamento de Bruto, como lo dejó. */
export const LIMIA_MAP = land(carve(44, 50, [
  [0, 14, 44, 13, 'w'], [8, 3, 28, 11, '.'], [20, 8, 4, 6, ','], [20, 14, 4, 13, ':'], [6, 27, 32, 18, '.'], [20, 27, 4, 14, ','], [10, 34, 24, 3, ','], [14, 40, 16, 7, '.'],
], 'T'), {
  start: px(22, 8), way: { x: 300, y: 74 }, stall: { x: 420, y: 92, shop: 'limia' },
  props: [prop('lista', 'stake', ...tile(12, 32), [5, 5]), prop('losa', 'slab', ...tile(35, 41), [10, 6]), prop('botas', 'boots', ...tile(31, 30), [9, 5]), prop('lume', 'hearth', ...tile(17, 34), [11, 8]), prop('estandarte', 'pennon', ...tile(26, 43), [4, 5]),
    ...[[9, 37], [15, 38], [29, 38], [34, 35]].map(([x, y], i) => prop(`tenda${i}`, 'tent', ...tile(x, y), [28, 12])), prop('pena', 'rock', ...tile(11, 9), [10, 7]), prop('barca', 'currach', ...tile(31, 11), [22, 12])],
  loot: [chest('n-caldo', 8, 42, { item: ['caldo', 3] }), glint('n-ondas', 36, 29, { item: ['ondas', 2] }), glint('n-mel', 32, 5, { item: ['mel', 3] })],
});
export const LIMIA_CLUES = ['lista', 'losa', 'botas'];
/** Centro del vado, la otra orilla y el puesto del soldado. */
export const FORD = { x: 352, top: 14 * TILE, mid: 20 * TILE, bottom: 28 * TILE, post: { x: 352, y: 43 * TILE } };
