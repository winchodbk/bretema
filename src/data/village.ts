/** Mapas: aldea de Breixo y O Salgadoiro. Datos puros: el dibujo está en src/map/. */
export const TILE = 16;

/** % roca · _ suelo de piedra · w poza · m, n pasos que se inundan
 *  T árbol · # muralla · , camino · : arena · ~ agua · . hierba */
export const GRID = [
  'TTTTTTTTTTTTTT,,TTTTTTTTTTTTTT',
  'TTTTTT..TTT...,,...TT..TTTTTTT',
  'TTT...........,,..........TTTT',
  'TT############,,############TT',
  'T.#...........,,...........#.T',
  'T.#...........,,...........#.T',
  'T.#.........,,,,,..........#.T',
  'T.#......,,,,,,,,,,,.......#.T',
  'T.#......,,,,,,,,,,,.......#.T',
  'T.#.........,,,,,..........#.T',
  'T.#...........,,...........#.T',
  'T.#...........,,...........#.T',
  'T.############,,############.T',
  'T.............,,.............T',
  'TT...........,,,............TT',
  'TT..........,,,...:::......TTT',
  'T:::......::,,,:::::::::...::T',
  '::::::::::::::::::::::::::::::',
  '::::::::::::::::::::::::::::::',
  '::::::::::::::::::::::::::::::',
  '::::::::::::::::::::::::::::::',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
] as const;

export const MAP_W = GRID[0].length * TILE;
export const MAP_H = GRID.length * TILE;
export const WATERLINE = 21 * TILE;

export type PropKind = 'hut' | 'hearth' | 'altar' | 'rack' | 'currach' | 'net' | 'rock' | 'woodpile' | 'stoneboat' | 'vat' | 'salt' | 'stake' | 'grave' | 'lamp' | 'slab' | 'light' | 'sluice' | 'dolmen' | 'gate' | 'cave' | 'chest' | 'stump' | 'oak' | 'tent' | 'pen' | 'pennon' | 'rocker' | 'bull' | 'cart' | 'crack' | 'tomb' | 'web' | 'thread' | 'seal' | 'stall' | 'table' | 'cairn' | 'chestnut' | 'milladoiro' | 'horn' | 'boots' | 'menhir' | 'arch' | 'disc' | 'discb' | 'lantern' | 'yoke' | 'blaze' | 'sapling' | 'pile' | 'strut';
export interface Prop {
  id: string;
  kind: PropKind;
  /** Centro de la base. */
  x: number;
  y: number;
  /** Semiancho y fondo del obstáculo; sin él se puede pasar por encima. */
  solid?: [number, number];
}

export const PROPS: Prop[] = [
  { id: 'casa', kind: 'hut', x: 100, y: 116, solid: [27, 24] },
  { id: 'casa2', kind: 'hut', x: 378, y: 112, solid: [27, 24] },
  { id: 'casa3', kind: 'hut', x: 164, y: 188, solid: [27, 24] },
  { id: 'casa4', kind: 'hut', x: 316, y: 188, solid: [27, 24] },
  { id: 'lareira', kind: 'hearth', x: 240, y: 134, solid: [11, 8] },
  { id: 'lena', kind: 'woodpile', x: 66, y: 168, solid: [13, 8] },
  { id: 'lena2', kind: 'woodpile', x: 400, y: 168, solid: [13, 8] },
  { id: 'ara', kind: 'altar', x: 318, y: 238, solid: [8, 7] },
  { id: 'secadeiro', kind: 'rack', x: 366, y: 292, solid: [22, 5] },
  { id: 'barca1', kind: 'currach', x: 84, y: 302, solid: [22, 12] },
  { id: 'barca2', kind: 'currach', x: 420, y: 318, solid: [22, 12] },
  { id: 'rede', kind: 'net', x: 296, y: 322 },
  { id: 'pena1', kind: 'rock', x: 34, y: 326, solid: [10, 7] },
  { id: 'pena2', kind: 'rock', x: 148, y: 284, solid: [10, 7] },
];

export interface NpcDef { id: string; x: number; y: number; dir: Dir }
export type Dir = 'down' | 'up' | 'left' | 'right';

export const START = { x: 100, y: 128 };
export const NPCS: NpcDef[] = [
  { id: 'camala', x: 124, y: 130, dir: 'left' },
  { id: 'reburro', x: 262, y: 142, dir: 'left' },
  { id: 'aunia', x: 256, y: 66, dir: 'down' },
  { id: 'medamo', x: 122, y: 304, dir: 'down' },
];

/** Dónde vara la barca de piedra. */
export const LANDING = { x: 226, y: 340 };

/** Cofres, y brillos que apenas se ven: sin bocadillo que los delate. */
export interface Loot { id: string; kind: 'chest' | 'glint'; x: number; y: number; item?: [string, number]; gear?: string }

/** Lo que un mapa necesita para dibujarse y recorrerse. */
export interface MapDef {
  grid: readonly string[];
  w: number;
  h: number;
  /** A partir de aquí todo es agua. */
  waterline: number;
  props: Prop[];
  npcs: NpcDef[];
  start: { x: number; y: number };
  loot?: Loot[];
  /** El puesto del Afiador. */
  stall?: { x: number; y: number; shop: string };
  /** Montón de piedras desde el que se abre el mapa de Iria. */
  way?: { x: number; y: number };
  /** Bajo tierra: radio que alumbra la tea, en píxeles. */
  dark?: number;
  /** Puesta de sol: tiñe el mapa entero y no llueve. */
  dusk?: boolean;
  /** El Alén: sin cielo, sin lluvia y sin mar. */
  deep?: boolean;
  /** Color de la roca, del suelo y de los árboles, sobre el corriente. */
  hue?: { rock?: string; ground?: string; tree?: string };
  /** Roca con agua, para el fondo y los charcos. */
  wet?: boolean;
}

export const VILLAGE: MapDef = { grid: GRID, w: MAP_W, h: MAP_H, waterline: WATERLINE, props: PROPS, npcs: NPCS, start: START,
  loot: [
    { id: 'a-pan', kind: 'glint', x: 60, y: 210, item: ['pan', 1] },
    { id: 'a-mel', kind: 'glint', x: 452, y: 296, item: ['mel', 1] },
  ],
};

const SALT_GRID = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#############################TT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#............................TT',
  'TTTTTTTTTTTT......TTT.........TTT#............................TT',
  'TTTTTTTTTTTT......TTT.........TTT#............................TT',
  'TTTTTTTTTTTT......TTT.........TTT#............................TT',
  '...T........T.....T%%.........T..#................::::::::....TT',
  '...................%%..,,........#................::::::::....TT',
  ',,,,,,,,,,,,,,,,,,,%%,,,,,,,,,,,,,,,,,,,,,,,,,,,,.::::::::....TT',
  ',,,,,,,,,,,,,,,,,,,%%,,,,,,,,,,,,,,,,,,,,,,,,,,,,.::::::::....TT',
  '...................%%............#................::::::::....TT',
  '......T............%%......T...T.#..:::::::::::::.............TT',
  'TTTTTTTT.........TTTTTTTTTTT...TT#..:::::::::::::.............TT',
  'TTTTTTTT.........TTTTTTTTTTT...TT#..:::::::::::::.............TT',
  'TTTTTTTT.........TTTTTTTTTTT...TT#..:::::::::::::.............TT',
  'TTTTTTTT.........TTTTTTTTTTT...TT#..:::::::::::::.............TT',
  ':::::::::::::::::::::::%%::::::::#:::::::::::::::::::::::::::::T',
  ':::::::::::::::::::::::%%::::::::#:::::::::::::::::::::::::::::T',
  ':::::::::::::::::::::::%%::::::::#:::::::::::::::::::::::::::::T',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
];

/** El camino que bordea la ría y, tras el muro, las salazones. */
export const SALGADOIRO: MapDef = {
  grid: SALT_GRID, w: SALT_GRID[0].length * TILE, h: SALT_GRID.length * TILE, waterline: 21 * TILE,
  start: { x: 26, y: 182 },
  npcs: [],
  stall: { x: 484, y: 148, shop: 'salgadoiro' },
  props: [
    { id: 'pegadas', kind: 'net', x: 94, y: 186 },
    { id: 'pena1', kind: 'rock', x: 232, y: 262, solid: [10, 7] },
    { id: 'pena2', kind: 'rock', x: 118, y: 148, solid: [10, 7] },
    { id: 'mamoa', kind: 'dolmen', x: 240, y: 104, solid: [24, 14] },
    { id: 'mamoa2', kind: 'dolmen', x: 364, y: 104, solid: [24, 14] },
    { id: 'furna', kind: 'cave', x: 504, y: 292, solid: [16, 8] },
    { id: 'furna2', kind: 'cave', x: 564, y: 292, solid: [16, 8] },
    { id: 'porton', kind: 'gate', x: 536, y: 207, solid: [8, 64] },
    { id: 'ara', kind: 'altar', x: 424, y: 116, solid: [8, 7] },
    { id: 'casa1', kind: 'hut', x: 592, y: 142, solid: [27, 24] },
    { id: 'casa2', kind: 'hut', x: 936, y: 136, solid: [27, 24] },
    { id: 'pio1', kind: 'vat', x: 612, y: 244, solid: [18, 14] },
    { id: 'pio2', kind: 'vat', x: 664, y: 244, solid: [18, 14] },
    { id: 'pio3', kind: 'vat', x: 612, y: 284, solid: [18, 14] },
    { id: 'pio4', kind: 'vat', x: 664, y: 284, solid: [18, 14] },
    { id: 'sal1', kind: 'salt', x: 716, y: 246, solid: [14, 8] },
    { id: 'sal2', kind: 'salt', x: 744, y: 270, solid: [14, 8] },
    { id: 'secadeiro1', kind: 'rack', x: 860, y: 276, solid: [22, 5] },
    { id: 'secadeiro2', kind: 'rack', x: 930, y: 262, solid: [22, 5] },
    { id: 'foxa1', kind: 'grave', x: 676, y: 104, solid: [11, 6] },
    { id: 'foxa2', kind: 'grave', x: 710, y: 104, solid: [11, 6] },
    { id: 'foxa3', kind: 'grave', x: 744, y: 104, solid: [11, 6] },
    { id: 'foxa4', kind: 'grave', x: 693, y: 128, solid: [11, 6] },
    { id: 'foxa5', kind: 'grave', x: 727, y: 128, solid: [11, 6] },
    { id: 'estaca1', kind: 'stake', x: 836, y: 154, solid: [4, 5] },
    { id: 'estaca2', kind: 'stake', x: 884, y: 154, solid: [4, 5] },
  ],
  loot: [
    { id: 's-sago', kind: 'chest', x: 350, y: 298, gear: 'sago' },
    { id: 's-pan', kind: 'glint', x: 140, y: 262, item: ['pan', 1] },
    { id: 's-ondas', kind: 'glint', x: 16, y: 318, item: ['ondas', 1] },
    { id: 's-mel', kind: 'chest', x: 648, y: 92, item: ['mel', 2] },
    { id: 's-pan2', kind: 'glint', x: 570, y: 84, item: ['pan', 2] },
  ],
};

const HALF = 5;
const DEPTH = 5;

/** ¿Pisa algo sólido alguien con los pies en (x, y)? */
export function blocked(x: number, y: number, extra: { x: number; y: number; solid?: [number, number] }[] = [], def: MapDef = VILLAGE, flood = ''): boolean {
  if (y > def.waterline - 3) return true;
  for (const [px, py] of [[x - HALF, y], [x + HALF, y], [x - HALF, y - DEPTH], [x + HALF, y - DEPTH]]) {
    const c = def.grid[Math.floor(py / TILE)]?.[Math.floor(px / TILE)];
    if (!c || c === 'T' || c === '#' || c === '~' || c === '%' || c === 'w' || (flood && flood.includes(c))) return true;
  }
  return [...def.props, ...extra].some((p) => p.solid && Math.abs(x - p.x) < p.solid[0] + HALF && y > p.y - p.solid[1] && y - DEPTH < p.y);
}
