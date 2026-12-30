/** Las dos mazmorras opcionales. Datos puros. */
import { at, carve, chest, glint, type Dungeon, type Prowler } from './dungeons';
import { TILE, type Prop } from './village';

const ronda = (look: string, fight: string, from: { x: number; y: number }, to: { x: number; y: number }): Prowler => ({ look, fight, from, to });
const prop = (id: string, kind: Prop['kind'], tx: number, ty: number, solid?: [number, number]): Prop => ({ id, kind, ...at(tx, ty), solid });

/** La aldea del fondo. m: la calle de abajo. n: la calle de arriba. Al llegar están las dos llenas. */
export const CARREGAL: Dungeon = {
  grid: carve(58, 50, [
    // La escalera y la plaza de fuera.
    [4, 40, 12, 7], [8, 36, 3, 4], [3, 27, 14, 9], [16, 42, 7, 3], [23, 39, 9, 8],
    // Calle de abajo, hacia el este.
    [17, 30, 6, 3, 'm'], [23, 26, 15, 9], [38, 29, 4, 3], [42, 25, 12, 10], [46, 35, 3, 4], [40, 39, 14, 7],
    // Calle de arriba, hacia el norte.
    [29, 20, 3, 6, 'n'], [22, 11, 18, 9], [11, 13, 11, 3], [3, 9, 9, 11], [40, 14, 5, 3], [45, 10, 10, 10], [29, 8, 3, 3], [20, 2, 21, 6],
    [33, 42, 7, 3, 'n'],
    [26, 28, 3, 2, 'w'], [5, 41, 2, 2, 'w'], [48, 12, 3, 2, 'w'], [5, 11, 2, 2, 'w'],
  ]),
  w: 58 * TILE, h: 50 * TILE, waterline: 99 * TILE, dark: 66, wet: true,
  start: { x: 9 * TILE, y: 45 * TILE }, exit: { x: 9 * TILE, y: 46 * TILE + 12 }, npcs: [],
  props: [
    { id: 'entrada', kind: 'light', x: 9 * TILE, y: 46 * TILE + 8 },
    prop('casa1', 'hut', 5, 29, [27, 24]), prop('casa2', 'hut', 14, 29, [27, 24]), prop('casa3', 'hut', 35, 28, [27, 24]), prop('casa4', 'hut', 51, 28, [27, 24]), prop('casa5', 'hut', 25, 13, [27, 24]), prop('casa6', 'hut', 52, 18, [27, 24]),
    prop('baixo', 'horn', 10, 31, [6, 5]), prop('medio', 'horn', 47, 43, [6, 5]), prop('alto', 'horn', 6, 16, [6, 5]),
    prop('mesa', 'table', 31, 15, [70, 10]), prop('raia', 'altar', 28, 41, [8, 7]),
  ],
  loot: [
    chest('w-monte', 30, 45, { item: ['caldo', 3] }), chest('w-abella', 52, 33, { gear: 'abella' }), chest('w-ondas', 41, 45, { item: ['ondas', 2] }), glint('w-augardente', 25, 34, { item: ['augardente', 1] }),
    chest('w-plumas', 54, 11, { gear: 'plumas' }), glint('w-mel', 11, 10, { item: ['mel', 3] }), glint('w-pan', 4, 35, { item: ['pan', 3] }), chest('w-coroaflores', 21, 3, { gear: 'coroaflores' }),
  ],
  prowlers: [
    ronda('afogado', 'asolagados', at(25, 43), at(30, 43)), ronda('sapo', 'asolagados', at(30, 32), at(36, 33)), ronda('lavandeira', 'algas', at(44, 32), at(50, 33)), ronda('sapo', 'algas', at(42, 42), at(51, 42)),
    ronda('lavandeira', 'asolagados', at(24, 18), at(37, 18)), ronda('sombra', 'algas', at(47, 16), at(48, 11)), ronda('sombra', 'algas', at(8, 13), at(9, 18)),
  ],
};

/** El Xiabre de noche: tres prendas repartidas y el lobo suelto. */
export const XIABRE: Dungeon = {
  grid: carve(62, 48, [
    [24, 38, 14, 8, '.'], [29, 32, 4, 6, ','], [22, 22, 18, 11, '.'], [27, 25, 7, 5, ','],
    [12, 26, 10, 3, ','], [3, 20, 11, 14, '.'], [6, 14, 3, 6, ','], [3, 5, 14, 9, '.'],
    [40, 26, 9, 3, ','], [48, 20, 11, 14, '.'], [53, 14, 3, 6, ','], [45, 5, 14, 9, '.'],
    [17, 8, 9, 3, ','], [36, 8, 9, 3, ','], [25, 3, 12, 11, '.'], [29, 14, 3, 8, ','],
    [7, 25, 3, 4, 'T'], [52, 25, 3, 4, 'T'], [8, 8, 4, 2, 'T'], [50, 8, 4, 2, 'T'], [29, 7, 3, 2, 'T'], [12, 40, 12, 3, ','], [4, 37, 9, 8, '.'],
  ], 'T'),
  w: 62 * TILE, h: 48 * TILE, waterline: 99 * TILE, dark: 80,
  start: { x: 31 * TILE, y: 44 * TILE }, exit: { x: 31 * TILE, y: 45 * TILE + 12 }, npcs: [],
  props: [
    prop('casa', 'hut', 27, 41, [27, 24]), prop('lena', 'woodpile', 35, 40, [13, 8]), prop('lareira', 'hearth', 30, 28, [11, 8]), prop('penaA', 'rock', 5, 31, [10, 7]), prop('penaB', 'rock', 57, 22, [10, 7]), prop('penaC', 'rock', 35, 11, [10, 7]),
  ],
  loot: [
    chest('y-noite', 5, 43, { gear: 'noite' }), chest('y-caldo', 57, 32, { item: ['caldo', 3] }), glint('y-augardente', 15, 6, { item: ['augardente', 2] }), chest('y-namorar', 46, 6, { gear: 'namorar' }), glint('y-ondas', 12, 32, { item: ['ondas', 1] }), glint('y-triaga', 36, 4, { item: ['triaga', 2] }),
  ],
  prowlers: [
    ronda('raposo', 'touza', at(6, 22), at(12, 23)), ronda('nubeiro', 'uiveos', at(50, 31), at(56, 31)), ronda('fogo', 'touza', at(6, 11), at(14, 12)), ronda('nubeiro', 'uiveos', at(48, 12), at(56, 12)), ronda('tardo', 'touza', at(27, 11), at(33, 12)),
  ],
};
/** Dónde está cada prenda. */
export const CLOTHES: [number, number][] = [[4, 6], [57, 6], [30, 5]];
/** Por dónde da vueltas el lobo. */
export const WOLF_LOOP = [at(24, 27), at(13, 27), at(7, 18), at(14, 9), at(24, 9), at(30, 12), at(38, 9), at(46, 9), at(54, 18), at(47, 27), at(37, 27)];
