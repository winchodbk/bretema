/** Mapas de un año después: la aldea y los cuatro sitios donde anda cada uno. Datos puros. */
import { at, carve, chest, glint, type Dungeon, type Prowler } from './dungeons';
import { TILE, VILLAGE, type MapDef, type Prop } from './village';

const ronda = (look: string, fight: string, from: { x: number; y: number }, to: { x: number; y: number }): Prowler => ({ look, fight, from, to });
const prop = (id: string, kind: Prop['kind'], tx: number, ty: number, solid?: [number, number]): Prop => ({ id, kind, ...at(tx, ty), solid });
const size = (grid: string[]) => ({ grid, w: grid[0].length * TILE, h: grid.length * TILE, waterline: 99 * TILE, npcs: [] });
/** Cierra un pasillo vertical de tres casillas, o uno horizontal. */
const wall = (id: string, kind: Prop['kind'], tx: number, ty: number, across: boolean): Prop => (across ? { id, kind, x: tx * TILE + 8, y: ty * TILE + 12, solid: [24, 10] } : { id, kind, x: tx * TILE + 8, y: (ty + 2) * TILE - 1, solid: [10, 47] });

export const ALDEA: MapDef = {
  ...VILLAGE, stall: { x: 300, y: 84, shop: 'ano' },
  npcs: [{ id: 'camala', x: 124, y: 130, dir: 'left' }, { id: 'reburro', x: 262, y: 150, dir: 'left' }, { id: 'aunia', x: 206, y: 66, dir: 'down' }, { id: 'medamo', x: 122, y: 304, dir: 'down' }],
  loot: [{ id: 'n-pan', kind: 'glint', x: 60, y: 210, item: ['empanada', 1] }, { id: 'n-mel1', kind: 'glint', x: 452, y: 296, item: ['augamel', 1] }],
};

/** Tres salas con su cuenta, una encantada y la sala del rey detrás de la reja. */
export const CINTOLO: Dungeon = {
  ...size(carve(52, 46, [
    [3, 38, 12, 6], [8, 32, 3, 6], [4, 24, 16, 8], [5, 21, 3, 3], [3, 13, 8, 8], [14, 18, 3, 6], [11, 7, 8, 11], [19, 11, 7, 3], [26, 8, 11, 9], [30, 17, 3, 5], [26, 22, 10, 10], [20, 27, 6, 3],
    [30, 32, 3, 3], [25, 35, 15, 8], [36, 26, 4, 3], [40, 13, 10, 21], [13, 9, 4, 4, 'w'],
  ])),
  dark: 64, hue: { rock: '#8a6a34', ground: '#8f7440' }, start: { x: 9 * TILE, y: 41 * TILE }, exit: { x: 9 * TILE, y: 43 * TILE + 6 },
  props: [
    { id: 'entrada', kind: 'light', x: 9 * TILE, y: 43 * TILE + 4 }, prop('regra', 'altar', 12, 40, [8, 7]),
    prop('conta0', 'altar', 6, 15, [8, 7]), prop('conta1', 'altar', 33, 24, [8, 7]), prop('conta2', 'altar', 34, 10, [8, 7]), wall('reixa', 'gate', 38, 27, false),
    prop('pila0', 'pile', 4, 18, [15, 9]), prop('pila1', 'pile', 9, 18, [15, 9]), prop('pila2', 'pile', 28, 30, [15, 9]), prop('pila3', 'pile', 28, 10, [15, 9]), prop('pila4', 'pile', 42, 16, [15, 9]), prop('pila5', 'pile', 47, 17, [15, 9]), prop('pila6', 'pile', 43, 31, [15, 9]), prop('pila7', 'pile', 47, 29, [15, 9]),
  ],
  loot: [
    chest('n-ourorei', 36, 41, { gear: 'ourorei' }), chest('n-coitelos', 17, 8, { gear: 'coitelos' }), chest('n-rei1', 5, 29, { item: ['empanada', 2] }), glint('n-rei2', 36, 15, { item: ['augamel', 1] }), chest('n-rei3', 48, 32, { item: ['ondas', 2] }), glint('n-rei4', 27, 37, { item: ['mel', 3] }),
  ],
  prowlers: [ronda('mouro', 'mouros', at(8, 26), at(17, 29)), ronda('sombra', 'reconto', at(28, 24), at(33, 28)), ronda('mouro', 'mouros', at(28, 14), at(35, 14)), ronda('sombra', 'reconto', at(29, 40), at(37, 38))],
};
export const MIRRORS: [number, number][] = [[9, 14], [27, 41], [35, 16]];

/** Bosque joven ardiendo. Cada foco cierra un paso, y el agua está donde está. */
export const BRASAS: Dungeon = {
  ...size(carve(57, 48, [
    [23, 40, 12, 6, '.'], [27, 34, 3, 6, ','], [18, 26, 22, 8, '.'], [11, 28, 7, 3, ','], [2, 22, 9, 14, '.'], [27, 18, 3, 8, ','], [18, 8, 22, 10, '.'], [40, 11, 7, 3, ','], [47, 6, 8, 14, '.'],
    [40, 30, 3, 3, ','], [43, 27, 12, 12, '.'], [10, 11, 8, 3, ','], [2, 6, 8, 13, '.'],
    [21, 11, 3, 2, 'T'], [30, 14, 2, 2, 'T'], [33, 27, 2, 2, 'T'], [48, 32, 3, 2, 'T'],
  ], 'T')),
  dusk: true, hue: { ground: '#7a5a48', tree: '#5a3a34' }, start: { x: 29 * TILE, y: 43 * TILE }, exit: { x: 29 * TILE, y: 45 * TILE + 8 },
  props: [
    prop('fonte0', 'vat', 22, 28, [18, 14]), prop('fonte1', 'vat', 36, 15, [18, 14]),
    wall('lume0', 'blaze', 28, 22, true), wall('lume1', 'blaze', 43, 12, false), wall('lume2', 'blaze', 13, 12, false), wall('lume3', 'blaze', 14, 29, false),
    prop('arbo0', 'sapling', 5, 33, [5, 5]), prop('arbo1', 'sapling', 52, 36, [5, 5]), prop('arbo2', 'sapling', 51, 9, [5, 5]), prop('arbo3', 'sapling', 37, 32, [5, 5]),
    prop('toco0', 'stump', 25, 43, [12, 8]), prop('toco1', 'stump', 20, 16, [12, 8]), prop('toco2', 'stump', 8, 25, [12, 8]), prop('carballo2', 'stump', 5, 9, [12, 8]),
  ],
  loot: [
    chest('n-gromo', 4, 24, { gear: 'gromo' }), chest('n-lueiro', 53, 7, { gear: 'lueiro' }), chest('n-casca2', 53, 28, { gear: 'casca2' }), glint('n-lum1', 39, 9, { item: ['augamel', 1] }), chest('n-lum2', 3, 17, { item: ['empanada', 2] }), glint('n-lum3', 33, 41, { item: ['triaga', 2] }),
  ],
  prowlers: [ronda('tizon', 'tizons', at(24, 31), at(34, 31)), ronda('tardo', 'fumeira', at(46, 30), at(52, 30)), ronda('tizon', 'tizons', at(22, 9), at(34, 10)), ronda('raposo', 'fumeira', at(49, 13), at(52, 17)), ronda('tizon', 'fumeira', at(4, 28), at(8, 31))],
};

/** Granito al aire libre: dos terrazas donde caen los rayos y la cumbre. */
export const PINDO: Dungeon = {
  ...size(carve(48, 58, [
    [18, 50, 12, 6, '.'], [22, 44, 4, 6, ','], [8, 34, 30, 10, '.'], [2, 36, 6, 5, '.'], [10, 28, 4, 6, ','], [6, 18, 34, 10, '.'], [40, 20, 6, 6, '.'], [33, 12, 4, 6, ','], [12, 3, 28, 9, '.'],
    [28, 37, 3, 2, '%'], [16, 38, 2, 2, '%'], [20, 22, 3, 2, '%'], [27, 24, 2, 2, '%'], [17, 5, 2, 2, '%'],
  ])),
  hue: { rock: '#b98a86' }, start: { x: 24 * TILE, y: 53 * TILE }, exit: { x: 24 * TILE, y: 55 * TILE + 8 },
  props: [
    prop('refuxio0', 'dolmen', 27, 42, [16, 10]), prop('refuxio1', 'dolmen', 11, 36, [16, 10]), prop('refuxio2', 'dolmen', 16, 26, [16, 10]), prop('refuxio3', 'dolmen', 36, 20, [16, 10]),
    prop('corte', 'hut', 27, 52, [27, 24]), prop('marca', 'altar', 20, 6, [8, 7]), prop('pena', 'rock', 34, 41, [10, 7]), prop('pena2', 'rock', 9, 20, [10, 7]),
  ],
  loot: [
    chest('n-nubela', 3, 38, { gear: 'nubela' }), chest('n-nimbo', 44, 22, { gear: 'nimbo' }), chest('n-pin1', 36, 36, { item: ['empanada', 3] }), chest('n-pin2', 13, 5, { item: ['augamel', 2] }), glint('n-pin3', 8, 25, { item: ['ondas', 2] }),
  ],
  prowlers: [ronda('treboeiro', 'treboeiros', at(20, 36), at(33, 40)), ronda('corvo', 'cumio', at(12, 40), at(24, 41)), ronda('nubeiro', 'treboeiros', at(8, 22), at(18, 21)), ronda('treboeiro', 'cumio', at(24, 20), at(34, 25))],
};
/** Hasta dónde llegan los rayos: por encima está la cumbre y por debajo la majada. */
export const STORM = { top: 12 * TILE, bottom: 44 * TILE };

/** Galerías de agua: m se llena cada poco. n lleva agua hasta que se cierra la compuerta de arriba. */
export const MEDULAS: Dungeon = {
  ...size(carve(60, 46, [
    [2, 35, 10, 9], [12, 38, 16, 3, 'm'], [28, 34, 10, 10], [31, 22, 3, 12, 'm'], [24, 14, 16, 8], [8, 16, 16, 3, 'm'], [2, 10, 6, 14], [40, 16, 5, 3, 'n'], [45, 8, 13, 16],
    [15, 41, 4, 3], [21, 35, 4, 3], [34, 26, 4, 4], [13, 12, 4, 4], [38, 38, 3, 3], [41, 35, 13, 8], [49, 24, 3, 3], [45, 27, 12, 6],
  ])),
  dark: 66, hue: { rock: '#b0563a', ground: '#a85a40' }, start: { x: 6 * TILE, y: 41 * TILE }, exit: { x: 6 * TILE, y: 43 * TILE + 6 },
  props: [
    { id: 'entrada', kind: 'light', x: 6 * TILE, y: 43 * TILE + 4 }, prop('comporta', 'sluice', 4, 13, [8, 6]), prop('placa', 'altar', 36, 36, [8, 7]),
    prop('escora0', 'strut', 30, 17, [20, 5]), prop('escora1', 'strut', 51, 12, [20, 5]), prop('cestos', 'woodpile', 4, 37, [13, 8]), prop('cestos2', 'woodpile', 50, 37, [13, 8]),
  ],
  loot: [
    chest('n-minador', 46, 41, { gear: 'minador' }), chest('n-xustillo', 6, 22, { gear: 'xustillo' }), chest('n-mazo', 55, 31, { gear: 'mazo' }), chest('n-ferrollo', 52, 41, { gear: 'ferrollo' }), chest('n-med1', 38, 20, { item: ['empanada', 3] }), glint('n-med2', 24, 36, { item: ['augamel', 2] }), glint('n-med3', 47, 29, { item: ['augardente', 2] }),
  ],
  prowlers: [ronda('lexionario', 'capataces', at(30, 37), at(35, 41)), ronda('terron', 'derrube', at(26, 20), at(37, 18)), ronda('lexionario', 'capataces', at(43, 38), at(51, 39)), ronda('terron', 'derrube', at(4, 16), at(5, 21))],
};
export const MINERS: [number, number, string][] = [[16, 42, 'mineiro'], [22, 36, 'mineira'], [36, 27, 'mineiro'], [14, 13, 'mineira']];
