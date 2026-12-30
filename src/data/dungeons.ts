/** Mazmorras: la mámoa que separa a Cernu de Eira y las furnas que separan a Eira de Sabela. */
import { TILE, type Loot, type MapDef, type Prop } from './village';

/** Roca maciza en la que se excavan salas: [x, y, ancho, alto, casilla] en casillas. */
type Cut = [number, number, number, number, string?];
export function carve(w: number, h: number, cuts: Cut[], fill = '%'): string[] {
  const g = Array.from({ length: h }, () => Array<string>(w).fill(fill));
  for (const [x, y, cw, ch, c = '_'] of cuts) for (let j = y; j < y + ch; j++) for (let i = x; i < x + cw; i++) g[j][i] = c;
  return g.map((r) => r.join(''));
}
export const at = (tx: number, ty: number) => ({ x: tx * TILE + 8, y: ty * TILE + 8 });
const lamp = (id: string, tx: number, ty: number): Prop => ({ id, kind: 'lamp', ...at(tx, ty), solid: [5, 5] });
export const chest = (id: string, tx: number, ty: number, gain: Pick<Loot, 'item' | 'gear'>): Loot => ({ id, kind: 'chest', ...at(tx, ty), ...gain });
export const glint = (id: string, tx: number, ty: number, gain: Pick<Loot, 'item' | 'gear'>): Loot => ({ id, kind: 'glint', ...at(tx, ty), ...gain });

/** Quien ronda el mapa: va y viene entre dos puntos y persigue si ve al grupo. */
export interface Prowler { look: string; fight: string; from: { x: number; y: number }; to: { x: number; y: number } }
export interface Dungeon extends MapDef { exit: { x: number; y: number }; prowlers: Prowler[] }

export const MAMOA: Dungeon = {
  grid: carve(46, 46, [
    [3, 23, 8, 5], [5, 15, 3, 8], [3, 9, 13, 6], [4, 6, 2, 3], [2, 2, 9, 4],
    [16, 11, 7, 3], [23, 8, 9, 9], [25, 3, 6, 3], [27, 6, 2, 2], [32, 11, 5, 3], [37, 5, 6, 10],
    [26, 17, 3, 5], [20, 22, 14, 6], [11, 25, 6, 2], [16, 23, 3, 4], [38, 15, 2, 7], [37, 21, 6, 4],
    // Cripta de abajo: la segunda lámpara queda en la punta este.
    [24, 28, 3, 4], [18, 32, 16, 6], [8, 33, 10, 3], [3, 31, 6, 9], [34, 33, 5, 3], [39, 29, 6, 12],
  ]),
  w: 46 * TILE, h: 46 * TILE, waterline: 99 * TILE, dark: 58,
  start: { x: 6 * TILE, y: 26 * TILE }, exit: { x: 40 * TILE + 8, y: 6 * TILE + 8 }, npcs: [],
  props: [
    { id: 'entrada', kind: 'light', x: 6 * TILE, y: 27 * TILE + 12 },
    lamp('candea1', 4, 3), lamp('candea2', 41, 38),
    { id: 'lousa', kind: 'slab', x: 33 * TILE + 8, y: 14 * TILE - 1, solid: [8, 48] },
    { id: 'saida', kind: 'light', x: 40 * TILE + 8, y: 5 * TILE + 12 },
    { id: 'gravado', kind: 'altar', x: 9 * TILE, y: 10 * TILE + 8, solid: [8, 7] },
  ],
  loot: [
    chest('m-dente', 9, 3, { gear: 'dente' }), chest('m-bronce', 26, 4, { gear: 'bronce' }), chest('m-acivro', 5, 37, { gear: 'acivro' }),
    chest('m-triaga', 43, 30, { item: ['triaga', 2] }), glint('m-pan2', 20, 36, { item: ['pan', 2] }),
    chest('m-pan', 17, 24, { item: ['pan', 2] }), glint('m-mel', 15, 13, { item: ['mel', 1] }), glint('m-ondas', 41, 23, { item: ['ondas', 1] }),
  ],
  prowlers: [
    { look: 'trasno', fight: 'trasnos', from: at(9, 11), to: at(14, 13) },
    { look: 'sombra', fight: 'revolta', from: at(27, 19), to: at(29, 25) },
    { look: 'morcego', fight: 'sombras', from: at(24, 25), to: at(27, 26) },
    { look: 'trasno', fight: 'trasnos', from: at(20, 34), to: at(31, 36) },
    { look: 'sombra', fight: 'revolta', from: at(5, 33), to: at(6, 38) },
    { look: 'morcego', fight: 'sombras', from: at(41, 31), to: at(41, 35) },
  ],
};

/** m: se inunda con marea alta. n: se inunda con marea baja, al desaguar los píos. */
export const FURNAS: Dungeon = {
  grid: carve(50, 48, [
    [2, 21, 9, 6], [11, 23, 5, 3], [16, 19, 9, 9], [19, 11, 3, 8], [19, 14, 3, 2, 'm'],
    [25, 22, 7, 3], [28, 22, 2, 3, 'n'], [32, 18, 9, 9], [34, 15, 2, 3], [32, 12, 6, 3],
    [14, 3, 13, 8], [27, 6, 8, 3], [30, 6, 2, 3, 'n'], [35, 3, 11, 8], [6, 16, 2, 5], [3, 12, 7, 4],
    [20, 5, 2, 2, 'w'], [35, 21, 3, 2, 'w'], [41, 4, 2, 2, 'w'],
    // Bajo las salazones: la galería vieja, hasta la salida.
    [44, 11, 3, 8], [42, 19, 7, 9], [44, 28, 3, 5], [26, 33, 21, 8], [20, 35, 6, 3], [8, 32, 12, 10], [32, 36, 4, 3, 'w'], [12, 36, 3, 2, 'w'],
  ]),
  w: 50 * TILE, h: 48 * TILE, waterline: 99 * TILE, dark: 62, wet: true,
  start: { x: 4 * TILE, y: 24 * TILE }, exit: { x: 10 * TILE, y: 34 * TILE }, npcs: [],
  props: [
    { id: 'entrada', kind: 'light', x: 2 * TILE + 8, y: 24 * TILE },
    { id: 'comporta1', kind: 'sluice', ...at(23, 21), solid: [8, 6] },
    { id: 'comporta2', kind: 'sluice', ...at(16, 5), solid: [8, 6] },
    { id: 'saida', kind: 'light', x: 10 * TILE, y: 33 * TILE + 4 },
    { id: 'barca', kind: 'currach', x: 7 * TILE, y: 14 * TILE + 4, solid: [22, 12] },
  ],
  loot: [
    chest('f-oso', 38, 19, { gear: 'oso' }), chest('f-acibeche', 25, 4, { gear: 'acibeche' }), chest('f-coroza', 45, 21, { gear: 'coroza' }), chest('f-vieira', 28, 39, { gear: 'allo' }), glint('f-ondas2', 17, 40, { item: ['ondas', 1] }), chest('f-mel', 34, 13, { item: ['mel', 2] }),
    glint('f-ondas', 4, 13, { item: ['ondas', 1] }), glint('f-pan', 24, 26, { item: ['pan', 2] }), chest('f-pan2', 44, 4, { item: ['pan', 2] }),
  ],
  prowlers: [
    { look: 'afogado', fight: 'resaca', from: at(18, 25), to: at(23, 25) },
    { look: 'lavandeira', fight: 'lavadoiro', from: at(34, 25), to: at(39, 25) },
    { look: 'lavandeira', fight: 'colada', from: at(37, 9), to: at(42, 8) },
    { look: 'morcego', fight: 'resaca', from: at(43, 22), to: at(47, 25) },
    { look: 'sapo', fight: 'lavadoiro', from: at(28, 34), to: at(40, 34) },
    { look: 'sombra', fight: 'colada', from: at(16, 34), to: at(17, 39) },
  ],
};
