/**
 * Todos los personajes, en mapa y combate. Cada uno es una ficha (`LOOKS`) que se viste sobre un mismo esqueleto:
 * la pose coloca cadera, pecho, cabeza, manos y pies, y las piezas se modelan encima (`sculpt.ts`).
 */
import type { Outfit } from '../data/gear';
import type { Pt } from './figure';
import { H, INK, mix, R, type Ramp } from './pixels';
import { rich, Sculpt } from './sculpt';

export type View = 'left' | 'down' | 'up';
/** `messy` queda para las criaturas; la gente lleva cinta, trenza, pano, corte, moño o melena suelta. */
type Style = 'messy' | 'band' | 'plait' | 'scarf' | 'crop' | 'queen' | 'loose' | 'long' | 'bald' | 'boar' | 'helm';

/** Tamaño del lienzo, en medidas del escenario, y punto entre los pies. */
export const SIZE = { w: 76, h: 56, x: 40, y: 50 };
const LINE = '#16101c';

export type PoseId = 'idle0' | 'idle1' | 'windup' | 'strike' | 'cast' | 'guard' | 'hurt' | 'low' | 'rise' | 'slam' | 'thrust' | 'leap' | 'ram' | 'aim' | 'pray';
type Weapon = 'sword' | 'staff' | 'sickle' | 'mace' | 'daggers' | 'spear' | 'hook' | 'bow';

interface Look {
  style: Style;
  hair: Ramp;
  top: Ramp;
  legs: Ramp;
  trim: Ramp;
  robe?: boolean;
  cape?: Ramp;
  beard?: boolean;
  bun?: boolean;
  /** Trencita en la sien. */
  braid?: boolean;
  spear?: boolean;
  /** Escudo alto en el otro brazo. */
  shield?: Ramp;
  /** Casco con penacho. */
  crest?: Ramp;
  child?: boolean;
  bare?: boolean;
  /** Mandil sobre la saya. */
  apron?: Ramp;
  /** Coraza de láminas y hombreras. */
  plate?: Ramp;
  weapon?: Weapon;
  /** Metal del arma, si no es el corriente. */
  blade?: Ramp;
  /** Piel que no es de vivo. */
  skin?: Ramp;
  eyes?: string;
  /** Color del iris, si tiene ojos de persona. */
  iris?: string;
  cap?: Ramp;
  hat?: Hat;
  /** Color del pano de la cabeza. */
  cloth?: Ramp;
}
interface Hat { kind: 'helm' | 'horns' | 'wreath' | 'candles' | 'hood' | 'wide' | 'point'; ramp?: Ramp; trim?: Ramp; plume?: boolean }
/** Los que tapan el pelo de arriba. */
const COVERS: Hat['kind'][] = ['helm', 'hood', 'wide', 'point'];

const BLOND: Ramp = ['#58310f', '#9a6420', '#dfa945', '#ffe9a0'];
const LOOKS: Record<string, Look> = {
  breixo: { iris: H.leaf[2], style: 'band', hair: H.brown, top: H.cream, legs: H.slate, trim: H.crimson, cape: H.crimson, weapon: 'sword' },
  cernu: { iris: H.indigo[2], style: 'long', hair: H.white, top: H.leaf, legs: H.leaf, trim: H.gold, robe: true, weapon: 'staff' },
  sabela: { apron: H.white, iris: H.leaf[2], style: 'scarf', hair: H.copper, top: H.indigo, legs: H.indigo, trim: H.crimson, robe: true, weapon: 'sickle' },
  xabarin: { style: 'boar', hair: ['#1f1312', '#4a2f23', '#7d5139', '#bd8558'], top: H.skin, legs: H.boar, trim: H.gold, bare: true, weapon: 'mace' },
  eira: { iris: H.indigo[2], style: 'plait', hair: H.raven, top: H.leaf, legs: H.leather, trim: H.gold, weapon: 'daggers' },
  camala: { iris: H.slate[2], style: 'crop', hair: H.white, top: H.indigo, legs: H.indigo, trim: H.cream, robe: true, bun: true },
  reburro: { style: 'crop', hair: BLOND, top: H.leaf, legs: H.leather, trim: H.gold, child: true },
  aunia: { iris: H.leather[2], style: 'plait', hair: H.raven, top: H.crimson, legs: H.leather, trim: H.gold, spear: true },
  medamo: { style: 'bald', hair: H.white, top: H.slate, legs: H.leather, trim: H.cream },
  teodoro: { style: 'crop', hair: H.raven, top: H.cream, legs: H.cream, trim: H.crimson, robe: true, beard: true },
  vixia: { style: 'crop', crest: H.crimson, hair: H.gold, top: H.indigo, legs: H.leather, trim: H.gold, spear: true, weapon: 'spear' },
  caturo: { style: 'bald', hair: H.raven, top: H.skin, legs: H.leather, trim: H.cream, bare: true, weapon: 'hook' },
  trasno: { style: 'messy', hair: H.boar, top: H.leaf, legs: H.bark, trim: H.crimson, child: true, cap: H.crimson, skin: [H.boar[0], H.boar[1], '#a8654f', '#e2a47e'], eyes: R.fire[0] },
  sombra: { style: 'long', hair: ['#0f1f27', INK, '#1a343e', '#2b525c'], top: ['#0b0f14', INK, '#1a343e', '#2b525c'], legs: ['#0b0f14', INK, '#1a343e', '#2b525c'], trim: R.seal, robe: true, skin: [INK, INK, INK, '#0f1f27'], eyes: R.seal[4] },
  lavandeira: { style: 'loose', hair: H.white, top: H.slate, legs: H.cream, trim: H.indigo, robe: true, skin: [R.flesh[1], R.flesh[2], R.flesh[3], R.flesh[4]] },
  moura: { style: 'loose', hair: H.gold, top: H.cream, legs: H.cream, trim: H.gold, robe: true },
  afogado: { style: 'messy', hair: R.moss.slice(0, 4), top: R.moss.slice(0, 4), legs: R.moss.slice(0, 4), trim: R.slate.slice(0, 4), skin: [R.flesh[0], R.flesh[1], R.flesh[2], R.flesh[3]] },
  artai: { iris: H.indigo[2], style: 'crop', braid: true, hair: BLOND, top: H.indigo, legs: H.slate, trim: H.gold, cape: H.leaf, weapon: 'staff' },
  lupa: { iris: H.gold[1], style: 'queen', hair: H.raven, top: H.crimson, legs: H.crimson, trim: H.gold, robe: true, cape: H.raven, weapon: 'sickle', blade: H.gold },
  tardo: { style: 'messy', hair: [H.boar[0], H.boar[0], H.boar[1], H.boar[2]], top: [H.boar[0], H.boar[0], H.boar[1], H.boar[2]], legs: H.boar, trim: H.boar, child: true, skin: [H.boar[0], H.boar[1], H.boar[2], H.boar[3]], eyes: R.fire[3] },
  estadea: { style: 'long', hair: [R.slate[3], R.slate[4], R.slate[5], R.slate[6]], top: [R.slate[2], R.slate[4], R.slate[5], R.slate[6]], legs: [R.slate[2], R.slate[4], R.slate[5], R.slate[6]], trim: R.seal, robe: true, skin: [INK, INK, R.slate[1], R.slate[1]], eyes: R.seal[4] },
  respondeu: { plate: H.steel, style: 'helm', crest: H.white, hair: H.steel, top: H.steel, legs: H.slate, trim: H.slate, cape: H.slate, skin: [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]], spear: true, weapon: 'spear', shield: H.slate },
  lexionario: { plate: H.steel, style: 'helm', crest: H.crimson, hair: H.steel, top: H.steel, legs: H.crimson, trim: H.crimson, spear: true, weapon: 'spear', shield: H.crimson },
  sagitario: { style: 'helm', hair: H.steel, top: H.leather, legs: H.crimson, trim: H.crimson, weapon: 'bow' },
  decurion: { plate: H.steel, style: 'helm', crest: H.white, hair: H.gold, top: H.steel, legs: H.crimson, trim: H.gold, cape: H.crimson, weapon: 'sword' },
  esquecido: { style: 'bald', hair: [R.seal[0], R.seal[0], R.seal[1], R.seal[2]], top: ['#0b0f14', INK, R.seal[0], R.seal[1]], legs: ['#0b0f14', INK, R.seal[0], R.seal[1]], trim: R.seal, robe: true, skin: [INK, R.seal[0], R.seal[1], R.seal[2]], eyes: R.seal[4] },
  afiador: { iris: H.gold[1], style: 'crop', hair: H.brown, beard: true, top: H.gold, legs: H.crimson, trim: H.crimson, cape: H.crimson, hat: { kind: 'wide', ramp: H.crimson, trim: H.gold, plume: true } },
  fundeiro: { style: 'crop', hair: H.brown, top: H.leather, legs: H.leather, trim: H.crimson, weapon: 'hook', hat: { kind: 'hood', ramp: H.leather, trim: H.crimson } },
  chuchona: { style: 'loose', hair: ['#1a0d14', '#3b1a2b', '#6b2f49', '#a65a72'], top: ['#120b12', '#2a1622', '#4a2438', '#7d4258'], legs: ['#120b12', '#2a1622', '#4a2438', '#7d4258'], trim: H.crimson, robe: true, weapon: 'daggers', skin: [R.slate[3], R.slate[4], R.slate[5], R.cloth[3]], eyes: R.red[3], hat: { kind: 'hood', ramp: ['#120b12', '#2a1622', '#4a2438', '#7d4258'], trim: H.crimson } },
  nubeiro: { iris: H.indigo[3], style: 'crop', beard: true, hair: H.white, top: H.slate, legs: H.slate, trim: H.gold, robe: true, cape: H.slate, weapon: 'staff', hat: { kind: 'wide', ramp: H.slate, trim: H.gold } },
  sedento: { style: 'bald', hair: H.cream, top: ['#2a2018', '#584732', '#8b7450', '#c2aa7c'], legs: ['#2a2018', '#584732', '#8b7450', '#c2aa7c'], trim: R.seal, robe: true, skin: ['#4b3a2c', '#8a7258', '#b9a183', '#e0d0b4'], eyes: R.seal[4] },
  ambata: { style: 'loose', hair: H.white, top: H.indigo, legs: H.indigo, trim: R.seal, robe: true, skin: [R.flesh[1], R.flesh[2], R.flesh[3], R.flesh[4]] },
  cativo: { style: 'crop', hair: [R.slate[3], R.slate[4], R.slate[5], R.slate[6]], top: H.cream, legs: H.cream, trim: R.seal, child: true, skin: [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]], eyes: R.seal[2] },
  eburia: { iris: H.leather[2], style: 'plait', hair: H.copper, top: H.crimson, legs: H.leather, trim: H.gold, child: true },
  ferreiro: { style: 'bald', hair: H.raven, beard: true, top: H.skin, legs: H.leather, trim: H.gold, bare: true, apron: H.leather },
  panadeira: { iris: H.leather[2], style: 'scarf', hair: H.brown, top: H.leaf, legs: H.leaf, trim: H.gold, robe: true, apron: H.white },
  nai: { iris: H.leaf[2], style: 'crop', bun: true, hair: H.copper, top: H.indigo, legs: H.indigo, trim: H.crimson, robe: true, apron: H.cream },
  adega: { style: 'scarf', hair: R.moss.slice(0, 4), top: H.slate, legs: H.slate, trim: H.mossy, robe: true, skin: [R.flesh[0], R.flesh[1], R.flesh[2], R.flesh[3]] },
  amaro: { style: 'long', hair: R.moss.slice(0, 4), beard: true, top: H.slate, legs: H.slate, trim: H.gold, robe: true, cape: H.mossy, weapon: 'staff', skin: [R.flesh[0], R.flesh[1], R.flesh[2], R.flesh[3]], eyes: R.seal[4], hat: { kind: 'horns', ramp: H.cream, trim: H.gold } },
  minia: { iris: H.leather[2], style: 'scarf', hair: H.raven, top: H.leather, legs: H.leather, trim: H.cream, robe: true, cloth: H.leaf },
  roi: { iris: H.gold[1], style: 'messy', hair: H.boar, top: H.cream, legs: H.leather, trim: H.leather },
  carreteiro: { iris: H.leather[2], style: 'crop', beard: true, hair: H.copper, top: H.boar, legs: H.leather, trim: H.leaf, cape: H.leather, hat: { kind: 'wide', ramp: H.leather, trim: H.boar } },
  raqueiro: { iris: H.slate[2], style: 'crop', beard: true, hair: H.raven, top: H.slate, legs: H.boar, trim: H.crimson, cape: H.mossy, weapon: 'hook', hat: { kind: 'hood', ramp: H.slate, trim: H.gold } },
  navia: { style: 'loose', hair: H.white, top: H.cream, legs: H.cream, trim: H.leaf, robe: true, child: true, skin: [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]], eyes: H.indigo[2], hat: { kind: 'wreath', ramp: H.leaf, trim: H.white } },
  clouto: { style: 'long', hair: H.raven, top: H.leaf, legs: H.leather, trim: H.gold, skin: [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]], eyes: H.indigo[2] },
  tome: { iris: H.leaf[2], style: 'crop', hair: H.copper, top: H.indigo, legs: H.leather, trim: H.cream },
  erica: { iris: H.indigo[2], style: 'scarf', hair: H.raven, top: H.crimson, legs: H.crimson, trim: H.cream, robe: true, apron: H.slate, cloth: H.cream },
  paio: { iris: H.slate[2], style: 'bald', hair: H.white, top: H.boar, legs: H.boar, trim: H.cream, robe: true },
  emisario: { iris: H.slate[2], style: 'messy', hair: H.brown, beard: true, top: H.cream, legs: H.leather, trim: H.indigo, cape: H.slate },
  mouro: { style: 'long', hair: H.gold, top: H.crimson, legs: H.raven, trim: H.gold, spear: true, weapon: 'spear', plate: H.gold, skin: ['#5a4420', '#a8843a', '#e2c36a', '#fff0b4'], eyes: '#ffffff', hat: { kind: 'horns', ramp: H.gold, trim: H.crimson } },
  cintolo: { style: 'queen', hair: H.white, beard: true, top: H.gold, legs: H.crimson, trim: H.gold, robe: true, cape: H.crimson, weapon: 'staff', blade: H.gold, skin: ['#5a4420', '#a8843a', '#e2c36a', '#fff0b4'], eyes: '#ffffff' },
  xila: { iris: H.leaf[2], style: 'loose', hair: H.gold, top: H.white, legs: H.white, trim: H.leaf, robe: true, hat: { kind: 'wreath', ramp: H.leaf, trim: H.gold } },
  pastor: { iris: H.leather[2], style: 'crop', beard: true, hair: H.white, top: H.boar, legs: H.leather, trim: H.cream, cape: H.sap, hat: { kind: 'wide', ramp: H.sap, trim: H.leather } },
  anio: { iris: H.leaf[2], style: 'crop', hair: H.copper, top: H.boar, legs: H.leather, trim: H.copper, child: true, cap: H.leather },
  mineiro: { iris: H.slate[2], style: 'bald', hair: H.raven, beard: true, top: H.copper, legs: H.leather, trim: H.boar },
  mineira: { iris: H.leather[2], style: 'scarf', hair: H.raven, top: H.copper, legs: H.leather, trim: H.boar, robe: true, cloth: H.boar },
  tronante: { style: 'long', hair: H.white, beard: true, top: H.slate, legs: [R.slate[3], R.slate[4], R.slate[5], R.slate[6]], trim: H.gold, robe: true, cape: H.white, weapon: 'staff', blade: H.gold, skin: [R.slate[3], R.slate[4], R.slate[5], R.slate[6]], eyes: R.fire[3], hat: { kind: 'wide', ramp: H.raven, trim: H.gold, plume: true } },
  atanasio: { style: 'crop', hair: H.brown, top: H.leather, legs: H.leather, trim: H.cream, robe: true },
};

/** Lo que cambia cada pieza de equipo en el dibujo. */
export const OUTFITS: Record<string, Partial<Look>> = {
  ourorei: { blade: H.gold, trim: H.gold },
  minador: { top: H.boar, legs: H.leather, cape: H.copper, trim: H.gold },
  lueiro: { blade: H.leaf },
  nubela: { top: H.white, legs: H.white, trim: H.slate, cape: H.slate, apron: H.white },
  coitelos: { blade: H.gold },
  xustillo: { top: H.copper, legs: H.leather, trim: H.gold, plate: H.copper },
  vara: { blade: H.indigo },
  nimbo: { top: H.white, legs: H.slate, trim: H.gold, cape: H.slate },
  mazo: { blade: H.crimson },
  ferrollo: { plate: H.copper, cape: H.boar },
  bronce: { blade: H.gold },
  falcata: { blade: H.copper },
  novena: { blade: R.water.slice(2, 6) },
  sago: { cape: H.indigo, trim: H.indigo },
  loriga: { plate: H.steel, top: H.crimson, legs: H.crimson },
  manto: { cape: H.slate, top: H.slate, legs: H.boar, trim: H.cream },
  capelo: { hat: { kind: 'helm', ramp: H.gold, trim: H.crimson } },
  cascoferro: { hat: { kind: 'horns', ramp: H.steel, trim: H.cream } },
  acivro: { blade: H.mossy },
  liquen: { top: H.mossy, legs: H.mossy, trim: H.cream },
  coroacarballo: { hat: { kind: 'wreath', ramp: H.mossy, trim: H.gold } },
  acibeche: { blade: H.raven },
  lua: { blade: H.white },
  alba: { blade: H.crimson },
  lino: { top: H.white, legs: H.white, trim: H.gold, apron: H.cream },
  purpura: { top: H.crimson, legs: H.crimson, trim: H.gold, cape: H.crimson },
  panotinto: { cloth: H.crimson },
  coroaflores: { hat: { kind: 'wreath', ramp: H.leaf, trim: H.crimson } },
  ferrada: { blade: H.steel },
  xugo: { blade: H.copper },
  menhir: { blade: H.slate },
  pelello: { cape: H.boar },
  coiraza: { plate: H.mossy, cape: H.leaf },
  cornos: { hat: { kind: 'horns', trim: H.cream } },
  onceveas: { hat: { kind: 'candles', ramp: H.cream, trim: H.gold } },
  oso: { blade: H.cream },
  cairo: { blade: H.sap },
  vento: { blade: R.water.slice(2, 6) },
  coroza: { cape: H.sap, top: H.sap, trim: H.root },
  noite: { top: H.raven, legs: H.raven, trim: H.crimson, cape: H.raven },
  carapucha: { hat: { kind: 'hood', ramp: H.leaf, trim: H.gold } },
  plumas: { hat: { kind: 'wide', ramp: H.crimson, trim: H.white, plume: true } },
  teixo: { blade: H.leaf },
  raiobaston: { blade: H.steel },
  aprendiz: { top: H.indigo, legs: H.indigo, trim: H.gold, robe: true },
  treboa: { top: H.slate, legs: H.slate, trim: H.steel, cape: H.raven },
  pico: { hat: { kind: 'point', ramp: H.indigo, trim: H.gold } },
};
let worn: Record<string, Outfit> = {};
/** Viste a los personajes. Las hojas que se dibujen después salen con esta ropa. */
export function dress(w: Record<string, Outfit>): void { worn = w; }
/** Distingue una hoja de otra según lo que lleva puesto. */
export const outfitKey = (id: string): string => `${id}|${worn[id]?.arma ?? ''}|${worn[id]?.roupa ?? ''}|${worn[id]?.sombreiro ?? ''}`;
const lookOf = (id: string): Look => Object.assign({}, LOOKS[id], OUTFITS[worn[id]?.arma ?? ''], OUTFITS[worn[id]?.roupa ?? ''], OUTFITS[worn[id]?.sombreiro ?? '']);

/** Poses en píxeles de figura, con el origen entre los pies. Mira a la izquierda: `front` es el lado que avanza. */
interface Rig {
  hip: Pt; chest: Pt; head: Pt;
  footF: Pt; footB: Pt;
  handF: Pt; handB: Pt;
  /** Ángulo del arma; sin él, cuelga del cinturón. */
  angle?: number;
  /** El arma pasa por detrás de la cabeza. */
  behind?: boolean;
  /** Vuelo de la capa y el pelo. */
  sway: number;
  /** De perfil, andando: hombros uno tras otro y no en tres cuartos. */
  profile?: boolean;
  /** Andando: los brazos van estirados. De frente, de -1 a 1, cuál va delante. */
  swing?: number;
  shut?: boolean;
}
const POSES: Record<PoseId, Rig> = {
  idle0: { hip: [1, -20], chest: [0, -32], head: [-2, -45], footF: [-9, 0], footB: [9, 0], handF: [-12, -21.5], handB: [9.5, -21.5], angle: 158, sway: 0 },
  idle1: { hip: [1, -19], chest: [0, -31], head: [-2, -44], footF: [-9, 0], footB: [9, 0], handF: [-12, -20.5], handB: [9.5, -20.5], angle: 156, sway: 1.5 },
  windup: { hip: [4, -19], chest: [5, -30], head: [3, -43], footF: [-7, 0], footB: [12, 0], handF: [7, -47], handB: [-6, -31], angle: -38, behind: true, sway: 1 },
  strike: { hip: [-5, -16], chest: [-9, -27], head: [-13, -39], footF: [-20, 0], footB: [13, 0], handF: [-25, -27], handB: [5, -21], angle: 172, sway: 8 },
  cast: { hip: [0, -20], chest: [0, -32], head: [-1, -46], footF: [-7, 0], footB: [7, 0], handF: [-13, -44], handB: [11, -43], angle: -98, sway: 5 },
  guard: { hip: [3, -17], chest: [3, -28], head: [0, -40], footF: [-10, 0], footB: [12, 0], handF: [-12, -29], handB: [-7, -21], angle: -78, sway: 0 },
  hurt: { hip: [4, -18], chest: [6, -29], head: [6, -41], footF: [-6, 0], footB: [13, 0], handF: [-8, -20], handB: [16, -25], angle: 118, sway: -2, shut: true },
  // Agachado y lanzado, con el arma a rastras.
  low: { hip: [1, -15], chest: [-5, -25], head: [-10, -36], footF: [-13, 0], footB: [14, 0], handF: [7, -18], handB: [-12, -19], angle: 22, sway: 7 },
  // Tajo de abajo arriba, ya arriba.
  rise: { hip: [-3, -20], chest: [-5, -32], head: [-7, -45], footF: [-14, 0], footB: [9, 0], handF: [-17, -46], handB: [7, -24], angle: -112, sway: 5 },
  // El golpe cae hasta el suelo.
  slam: { hip: [-1, -14], chest: [-7, -23], head: [-13, -33], footF: [-15, 0], footB: [13, 0], handF: [-21, -15], handB: [-15, -13], angle: 161, sway: 6 },
  thrust: { hip: [-7, -16], chest: [-11, -28], head: [-14, -40], footF: [-22, 0], footB: [15, 0], handF: [-26, -29], handB: [7, -30], angle: 180, sway: 9 },
  leap: { hip: [0, -21], chest: [-1, -32], head: [-4, -44], footF: [-9, -8], footB: [10, -5], handF: [4, -49], handB: [-13, -38], angle: -52, behind: true, sway: 9 },
  // De cabeza.
  ram: { hip: [5, -17], chest: [-6, -23], head: [-17, -30], footF: [-6, 0], footB: [17, 0], handF: [4, -15], handB: [9, -20], angle: 30, sway: 9 },
  aim: { hip: [1, -19], chest: [0, -31], head: [-3, -44], footF: [-11, 0], footB: [10, 0], handF: [-19, -33], handB: [6, -29], angle: 192, sway: 6 },
  pray: { hip: [1, -18], chest: [-1, -29], head: [-5, -40], footF: [-7, 0], footB: [8, 0], handF: [-12, -28], handB: [-10, -26], angle: -92, sway: 0, shut: true },
};
/** Fotogramas del paseo: el 0 es de pie y los demás dan dos pasos. */
export const STEPS_OF_WALK = 8;
const stride = (view: View, frame: number): Rig => {
  const still = frame === 0, ph = (frame - 1) / STEPS_OF_WALK;
  /** Un pie: medio ciclo apoyado, yéndose atrás, y medio en el aire, volviendo. */
  const foot = (q: number): Pt => { const p = ((q % 1) + 1) % 1; return p < 0.5 ? [-7 + p * 28, 0] : [7 - (p - 0.5) * 28, -3.6 * Math.sin((p - 0.5) * 2 * Math.PI)]; };
  if (view === 'left') {
    if (still) return { hip: [0, -20], chest: [0, -32], head: [-1, -45], footF: [-2, 0], footB: [3, 0], handF: [-1.4, -20.4], handB: [2.6, -20.8], sway: 0, profile: true, swing: 0 };
    const f = foot(ph), b = foot(ph + 0.5), y = Math.abs(f[0]) > 5 ? 1 : Math.abs(f[0]) < 2 ? -0.6 : 0;
    // El brazo entero es un péndulo que cuelga del hombro, al revés que el pie de su lado.
    const hand = (x: number): Pt => { const a = (x / 7) * 0.62; return [0.4 - Math.sin(a) * 13.4, -34.2 + y + Math.cos(a) * 13.4]; };
    return { hip: [0, -20 + y], chest: [-0.6, -32 + y], head: [-1.6, -45 + y], footF: f, footB: b, handF: hand(f[0]), handB: hand(b[0]), sway: 2 + y * 0.6, profile: true, swing: 0 };
  }
  if (still) return { hip: [0, -20], chest: [0, -32], head: [0, -45], footF: [-4, 0], footB: [4, 0], handF: [-9, -20.4], handB: [9, -20.4], sway: 0, swing: 0 };
  // De frente los pies apenas se separan: se nota en lo que se levantan y en el braceo.
  const s = Math.sin(ph * 2 * Math.PI), up = (v: number) => -3.4 * Math.max(0, v), y = Math.abs(s) > 0.8 ? -0.8 : 0;
  // El que viene hacia quien mira baja y se cierra; el que se aleja se encoge, con la mano a la altura del cinturón. Nunca se esconde.
  const arm = (k: number): Pt => { const near = s * k * (view === 'up' ? -1 : 1); return near > 0 ? [k * (9 - near * 2.4), -20.4 + y + near * 1.7] : [k * (9 - near * 0.7), -20.4 + y + near * 3.4]; };
  return { hip: [0, -20 + y], chest: [0, -32 + y], head: [0, -45 + y], footF: [-4, up(s)], footB: [4, up(-s)], handF: arm(-1), handB: arm(1), sway: s, swing: s };
};

const add = (a: Pt, x: number, y: number): Pt => [a[0] + x, a[1] + y];
/** Codo o rodilla: dobla hacia `side` lo que sobre de largo. */
function joint(a: Pt, b: Pt, len: number, side: number): Pt {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = Math.sqrt(Math.max(0, len * len - (d * d) / 4)) * side;
  return [(a[0] + b[0]) / 2 + (dy / d) * k, (a[1] + b[1]) / 2 - (dx / d) * k];
}

/** Algo cabezones: dos cabezas y media de alto. Peinado, cara y cuerpo se miden sueltos y se ajustan aquí. */
const HEAD = 0.98, FACE = 1.2, BODY = 0.88;
const on = (o: Pt, x: number, y: number): Pt => [o[0] + x * HEAD, o[1] + y * HEAD];

/**
 * Ojos altos y sin adornos: pestaña, pupila hacia donde mira, iris que se aclara hacia abajo y blanco detrás.
 * El del lado lejano es apenas una raya en el borde de la cara. Ni nariz ni boca: a este tamaño solo ensucian.
 */
const EYES = {
  near: ['.KKKKK', 'KKPPWK', '.PGPW.', '.PIIW.', '.IJJW.', '..JJ..'], far: ['K', 'P', 'P', 'I'],
  // De frente, entre ojo y ojo cabe otro ojo, y la pupila va centrada.
  one: ['KKKK', 'KPPW', 'WGPW', 'WIIW', 'WJJW', '.JJ.'], two: ['KKKK', 'WPPK', 'WGPW', 'WIIW', 'WJJW', '.JJ.'],
};
const LID = ['.....', '.....', '.....', 'KKKKK', '.....'];

function face(s: Sculpt, l: Look, view: View, o: Pt, shut = false): void {
  const skin = l.skin ?? H.skin, q = rich(skin), I = l.eyes ?? l.iris ?? H.leather[2];
  const c = l.eyes ? { K: q[1], P: I, D: I, G: I, I, W: I, J: I } : { K: '#120c14', P: mix(LINE, I, 0.25), D: mix(LINE, I, 0.55), G: '#a9a3b8', I, W: '#ffffff', J: mix(I, '#8fe0ff', 0.4) };
  const at = (pts: Pt[]) => pts.map(([x, y]) => add(o, x * FACE, y * FACE));
  if (view === 'left') {
    s.blob(at([[-6.4, -6], [-6.8, -1], [-6.6, 2.4], [-5.6, 4.6], [-3.8, 6.4], [-1.6, 6.6], [1.4, 5], [4, 2.4], [5.4, -1], [5, -6]]), skin, { bias: 0.42, round: 2 }).end(q[1]);
    s.stamp(shut ? LID : EYES.near, o[0] - 4, o[1] - 1, c);
    if (!shut) s.stamp(EYES.far, o[0] - 8, o[1], c);
    if (l.style === 'bald') s.dot(q[2], o[0] - 3, o[1] - 3, 4, 1).dot(q[2], o[0] - 6, o[1] - 3, 2, 1);
  } else {
    s.blob(at([[-6.4, -6], [-6.8, 0], [-6, 3], [-3.8, 5.6], [-1.2, 7], [1.2, 7], [3.8, 5.6], [6, 3], [6.8, 0], [6.4, -6]]), skin, { bias: 0.42, round: 2 }).end(q[1]);
    s.stamp(shut ? LID : EYES.one, o[0] - 6, o[1] - 1, c).stamp(shut ? LID : EYES.two, o[0] + 2, o[1] - 1, c);
    if (l.style === 'bald') s.dot(q[2], o[0] - 6, o[1] - 3, 3, 1).dot(q[2], o[0] + 3, o[1] - 3, 3, 1);
  }
  s.end(null);
}

type Lock = readonly [number, number, number, number, number, number, number];
/**
 * Un peinado son masas de pelo peinadas en una dirección, más unos pocos mechones sueltos (raíz, curva, punta y ancho).
 * Las medidas parten del centro de la cabeza.
 */
interface Hairdo { back?: Pt[][]; front?: Pt[][]; tips?: Lock[]; tail?: Lock[] }
/** Repite cada mechón al otro lado. */
const both = (locks: Lock[]): Lock[] => locks.flatMap((k): Lock[] => [k, [-k[0], k[1], -k[2], k[3], -k[4], k[5], k[6]]]);
const flip = (m: Pt[]): Pt[] => m.map(([x, y]): Pt => [-x, y]);
/** Casco de pelo visto por detrás, hasta la altura `n`. */
const nape = (n: number, w = 10.5): Pt[] => [[-w, 0], [-10.8, -6], [-7, -12], [0, -14.6], [7, -12], [10.8, -6], [w, 0], [w - 1, n * 0.6], [w - 4, n], [0, n + 1], [4 - w, n], [1 - w, n * 0.6]];
/** Raya al medio. */
const MIDDLE: Pt[] = [[-10, 3], [-10.8, -6], [-7, -12], [0, -14.4], [7, -12], [10.8, -6], [10, 3], [8, 3], [7.6, -2], [4.4, -6], [0, -9.4], [-4.4, -6], [-7.6, -2], [-8, 3]];
/** De lado: frente despejada, patilla y nuca. */
const SIDE: Pt[] = [[-9.4, -4], [-9.6, -8.4], [-5, -13], [2, -14.6], [8.4, -12], [11.4, -6], [11, 1], [8, 5], [5.4, 5], [5, 0], [4.4, -3.6], [0, -6], [-4.6, -5.4]];
const FALL_L: Pt[] = [[2, -8], [9, -9], [13, 0], [13.6, 10], [12, 20], [8, 24], [4, 20], [3, 8]], FALL_D: Pt[] = [[-5, -8], [-11, -3], [-12, 8], [-10.6, 18], [-7, 21], [-3, 18], [-3, 4]];
const CUT: Record<Exclude<Style, 'messy' | 'boar' | 'bald' | 'helm'>, Record<View, Hairdo>> = {
  band: {
    left: { back: [[[4, -6], [9, -8], [11.6, -3], [10.6, 1], [8, 4.4], [5.4, 4], [4, 0]]], front: [[[-9, -5], [-9.6, -9], [-6, -13], [1, -15.6], [8, -13], [11.4, -7], [10.6, -1], [7.6, 1.6], [5.6, 1], [5, -2], [4.4, -4], [0, -6.6], [-4.6, -6]]], tips: [[-2, -12, -7, -12, -10, -7, 4.4], [1, -9, -5, -8, -7.4, -2, 3.8], [3, -9, -1, -7, -2.4, -3, 3.8], [3, -14, 5, -16, 7.6, -17.4, 2.8], [7, -12, 10, -13.4, 13.6, -13.6, 2.8], [9.4, -9, 12.4, -9.8, 15.4, -9.4, 2.8], [9.6, -1, 12, -0.4, 14.6, 0.8, 2.6], [8, 2, 10, 3.6, 12.4, 5.4, 2.6]] },
    down: { back: [nape(2, 9)], front: [[[-9.4, -2], [-10.4, -7], [-7, -13], [0, -15.6], [7, -13], [10.4, -7], [9.4, -2], [8, -1], [7.4, -4], [5, -6.4], [-5, -6.4], [-7.4, -4], [-8, -1]]], tips: [[3, -9, -3, -8, -7, -2, 3.8], [3, -9, 0, -7, -1.6, -3.4, 3.6], [4, -9, 6.6, -7, 7.6, -2, 3.6], [2, -14, 3.4, -16, 5.4, -17.6, 2.8], [6.4, -12, 9, -13.4, 11.8, -14, 2.8], [8.6, -8, 11, -8.6, 13.4, -8.4, 2.6], [-7.6, -10.6, -9.8, -11.6, -12, -11.4, 2.6]] },
    up: { front: [nape(5)], tips: [[-6, 2, -7.4, 5, -6.6, 8, 3.4], [-2, 3, -2.4, 7, -4, 9, 3.4], [2, 3, 3, 7, 2, 9.6, 3.4], [6, 2, 7.6, 5, 7.4, 8, 3.4], [2, -14, 3.4, -16, 5.4, -17.6, 2.8], [6.4, -12, 9, -13.4, 11.8, -14, 2.8], [8.6, -8, 11, -8.6, 13.4, -8.4, 2.6], [-7.6, -10.6, -9.8, -11.6, -12, -11.4, 2.6]] },
  },
  plait: {
    left: { front: [[[-9.4, -3], [-9.8, -8.4], [-5, -13], [2, -14.2], [8.4, -11.6], [11, -6], [10.4, -1], [7, 1], [5, -1], [4, -5], [-1, -7.6], [-5, -5.6]]], tips: [[0, -11, -7, -9, -9.4, 1, 4.6], [2, -8, 4.6, -2, 4, 7.4, 3.6]] },
    down: { front: [MIDDLE], tips: [[0, -11, -7, -9, -8.8, 3, 4], [0, -11, 6, -9, 8.8, 7, 4]] },
    up: { front: [nape(4)] },
  },
  scarf: {
    left: { back: [[[4, -4], [11, -2], [14, 4], [13, 10], [15, 16], [11.6, 21], [7, 20], [4, 14], [3.4, 5]]], front: [[[-9.2, -3], [-9.4, -8], [-4, -11], [2, -9], [5.6, -4], [6, 3], [4.6, 9], [3, 5], [3.4, -1], [0, -5.4], [-5, -5]]], tips: [[12, 12, 16, 15, 17, 20, 4], [7, 14, 6, 19, 8, 23, 4]] },
    down: { back: [[[-5, -4], [-11, -2], [-13, 6], [-11.4, 12], [-12.6, 18], [-8, 20.4], [-3, 14]], [[5, -4], [11, -2], [13, 6], [11.4, 12], [12.6, 18], [8, 20.4], [3, 14]]], front: [MIDDLE], tips: [[-9, 1, -11.4, 7, -9, 14, 4], [9, 1, 11.4, 7, 9, 14, 4]] },
    up: { back: [], front: [[[-9, -2], [-13, 6], [-11.6, 14], [-10, 20], [-3, 22], [4, 21], [10, 20], [12, 13], [13, 6], [9, -2]]], tips: [[-7, 15, -9, 19, -6, 24, 4], [6, 15, 7, 20, 9, 23, 4]] },
  },
  crop: {
    left: { front: [[[-9.4, -5], [-9.6, -9], [-5, -13], [2, -14.4], [8.4, -11.6], [11, -6], [10.6, 0], [8, 3.6], [5.6, 2], [5, -2], [2, -5.4], [-3, -6.4]]], tips: [[0, -11, -7, -11, -9.6, -4, 4.4], [2, -11, -3, -9, -4.6, -3.6, 4.4], [5, -11, 1, -8, 0.6, -4, 4]] },
    down: { front: [[[-9.6, 0], [-10.6, -6], [-7, -12], [0, -14.4], [7, -12], [10.6, -6], [9.6, 0], [8, -2], [6, -6], [-6, -6], [-8, -2]]], tips: [[2, -12, -5, -10, -7.4, -3, 4.4], [2, -12, -1, -8, -2.6, -3.4, 4.4], [2, -12, 4, -9, 3, -3.6, 4.4], [3, -12, 8, -9, 8, -2.6, 4.4]] },
    up: { front: [nape(6)] },
  },
  queen: {
    left: { back: [[[3, -8], [10, -8], [13, 1], [13.6, 12], [13, 22], [9, 27], [5, 22], [3.4, 8]]], front: [SIDE], tips: [[3, -8, 5.6, 0, 4.4, 12, 4]] },
    down: { back: [FALL_D, flip(FALL_D)], front: [MIDDLE], tips: [[-9, 0, -10, 8, -8, 16, 4], [9, 0, 10, 8, 8, 16, 4]] },
    up: { front: [nape(24)] },
  },
  loose: {
    left: { back: [FALL_L], front: [SIDE], tips: [[2, -11, -6, -10, -9.6, 0, 4.6], [3, -8, 6, 0, 5, 13, 4], [10, 16, 13, 20, 15, 24, 4]] },
    down: { back: [FALL_D, flip(FALL_D)], front: [MIDDLE], tips: [[-9, 0, -10.6, 8, -8, 17, 4], [9, 0, 10.6, 8, 8, 17, 4]] },
    up: { front: [nape(22)] },
  },
  long: {
    left: { back: [FALL_L], front: [SIDE], tips: [[3, -8, 6, 0, 5, 14, 4.6]] },
    down: { back: [FALL_D, flip(FALL_D)], front: [MIDDLE], tips: [[-9, 0, -11, 8, -9, 18, 4.6], [9, 0, 11, 8, 9, 18, 4.6]] },
    up: { front: [nape(23)] },
  },
};
/** Pelo revuelto, a mechones: el de las criaturas. */
const WILD: Record<View, { back?: Lock[]; front: Lock[] }> = {
    left: {
      back: [[6, -7, 14, -8, 18, -2, 8], [8, -3, 14, 0, 16, 7, 8], [7, 2, 11, 6, 11, 13, 7], [3, 4, 6, 9, 5, 13, 6]],
      front: [[-1, -10, -5, -17, -12, -17, 7], [3, -11, 4, -19, 0, -22, 7], [5, -10, 11, -17, 16, -16, 7], [8, -7, 15, -12, 19, -8, 6], [4, -9, 6, -3, 5, 6, 6], [4, -11, 2, -5, 1, -2, 6], [1, -12, -4, -7, -4, -2, 7], [-1, -12, -9, -9, -10, 0, 7]],
    },
    down: {
      back: both([[-7, -3, -14, 1, -13, 8, 7], [-5, 3, -9, 8, -8, 13, 6]]),
      front: [...both([[-5, -9, -13, -13, -17, -8, 7], [-8, -5, -14, -4, -16, 2, 6], [-8, -5, -11, 1, -8, 8, 5]]), [-2, -11, -5, -19, -10, -18, 7], [3, -11, 4, -20, 1, -23, 7], [2, -11, 9, -8, 9, 1, 7], [-1, -11, -9, -8, -9, 1, 7], [1, -12, 4, -6, 3, -2, 6], [0, -12, -4, -6, -3, -2, 6]],
    },
    up: { front: [...both([[-5, -9, -13, -13, -17, -8, 7], [-8, -4, -14, -2, -16, 4, 7], [-6, 0, -11, 5, -11, 12, 7], [-3, 2, -5, 9, -5, 14, 7]]), [-2, -11, -5, -19, -10, -18, 7], [3, -11, 4, -20, 1, -23, 7], [0, 2, 1, 9, 0, 13, 7], [-1, -10, -4, -3, -4, 5, 6], [2, -10, 5, -3, 4, 5, 6]] },
  };
const CAP: Record<View, Pt[]> = { left: SIDE, down: MIDDLE, up: nape(7) };
/** Hebras finas que bajan desde la raya, con un cerco de brillo en la curva del cráneo. */
const strands = (o: Pt, view: View) => (x: number, y: number): number => {
  const px = o[0] + (view === 'left' ? -1 : view === 'up' ? 0 : 1.5), py = o[1] - 11, dx = x - px, dy = Math.max(0.5, y - py), d = Math.hypot(dx, dy);
  // Arriba se abren en abanico; por debajo de las orejas caen a plomo.
  // El pelo se aclara donde da la luz y se apaga hacia la nuca.
  const side = view === 'left' ? 0.08 - dx * 0.034 : -Math.abs(dx) * 0.012;
  const u = dy < 13 ? Math.atan2(dx, dy) * 9 : (dx / 13) * 9 + dx * 0.25, v = Math.sin(u * 2.3) + Math.sin(u * 5.1 + 1.7) * 0.7;
  return side + (v > 0.95 ? 0.3 : v < -0.7 ? -0.34 : 0) + (d > 3 && d < 6.4 + Math.sin(u * 3) * 1.4 ? 0.24 : 0) + (dy > 18 ? -0.1 : 0);
};
const locks = (s: Sculpt, l: Look, o: Pt, list: readonly Lock[], sway: number, cast = 0, bias = 0, soft = false): void => {
  for (const [ax, ay, bx, by, cx, cy, w] of list) {
    const drop = Math.max(0, cy - 4) / 20, far = Math.max(0, cx - 12) / 12;
    s.lock(on(o, ax, ay), on(o, bx + sway * drop * 0.6, by - Math.abs(sway) * drop * 0.2), on(o, cx + sway * (drop + far), cy - Math.abs(sway) * (drop * 0.6)), w * 0.88, l.hair, bias).end(soft ? rich(l.hair)[1] : l.hair, cast);
  }
};
/** Masas de pelo; lo que cuelga se mece. */
const masses = (s: Sculpt, l: Look, view: View, o: Pt, list: readonly Pt[][], sway: number, cast: number, bias: number): void => {
  for (const m of list) s.blob(m.map(([x, y]) => { const k = Math.max(0, y - 2) / 18; return on(o, x + sway * k, y - Math.abs(sway) * k * 0.35); }), l.hair, { relief: strands(o, view), round: 5, bias }).end(l.hair, cast);
};
/** Trenza de tres cabos, de más ancha a más fina, con su anilla. */
function plait(s: Sculpt, l: Look, from: Pt, n: number, w: number, lean: number): void {
  for (let i = 0; i < n; i++) {
    const x = from[0] + lean * i * i * 0.12, y = from[1] + i * 3.1, r = w * (1 - (i / n) * 0.35), k = i % 2 ? 1 : -1;
    s.limb([[x - k * r * 0.45, y - 1], [x + k * r * 0.35, y + 1.6]], [r * 0.72, r * 0.6], l.hair, k > 0 ? 0.12 : -0.08).end(rich(l.hair)[0]);
  }
  const x = from[0] + lean * n * n * 0.12, y = from[1] + n * 3.1;
  s.lock([x, y], [x + lean, y + 2.4], [x + lean * 1.6, y + 5], w * 0.9, l.hair).end(l.hair).limb([[x - w * 0.4, y - 0.6], [x + w * 0.4, y - 0.6]], [1.1, 1.1], l.trim, 0.2).end(l.trim);
}

function helmet(s: Sculpt, M: Ramp, rim: Ramp, view: View, o: Pt): void {
  const at = (pts: Pt[]) => pts.map(([x, y]) => on(o, x, y)), side = view === 'left';
  s.blob(at(view === 'up' ? [[-10.5, 4], [-11, -6], [-7, -12], [0, -14.5], [7, -12], [11, -6], [10.5, 4], [0, 6]] : side ? [[-10.5, -3], [-9.5, -9], [-4, -13.5], [3, -14], [9.5, -10.5], [12, -3], [12, 5], [6, 4], [5, -3]] : [[-11, -3], [-10, -9], [-5, -13.5], [0, -14.5], [5, -13.5], [10, -9], [11, -3], [0, -4]]), M, { relief: (_, y) => (Math.abs(y - o[1] + 5) < 1 ? -0.4 : 0) }).end(M, 2);
  // Visera, carrilleras y cubrenuca.
  if (view !== 'up') s.limb([on(o, side ? -11 : -11, -4), on(o, side ? 4 : 11, side ? -4.5 : -4)], [1.7, 1.7], rim, 0.2).end(M, 1);
  if (side) s.blob(at([[3, -3], [6, -3], [6, 5], [1, 9], [0, 6], [3, 2]]), M, { round: 2 }).end(M, 1).limb([on(o, 6, 6), on(o, 14, 7)], [2, 1.4], M).end(M);
  else if (view === 'down') for (const k of [-1, 1]) s.blob(at([[k * 7, -3], [k * 10, -3], [k * 9.5, 5], [k * 5, 9], [k * 6, 3]]), M, { round: 2 }).end(M);
  else s.limb([on(o, -11, 6), on(o, 11, 6)], [2, 2], M).end(M);
}
function crest(s: Sculpt, C: Ramp, view: View, o: Pt, sway: number): void {
  if (view === 'left') {
    for (let i = 0; i < 9; i++) { const a = -2.5 + i * 0.29, x = Math.cos(a), y = Math.sin(a); s.limb([on(o, 1 + x * 11, -2 + y * 12), on(o, 2 + x * 16 + sway * 0.2, -3 + y * 17.5)], [2, 1.7], C, i % 2 ? 0.1 : -0.08); }
    s.end(C);
  } else s.limb([on(o, 0, -19), on(o, 0, view === 'up' ? 3 : -11)], [2.6, 2.2], C).end(C);
}
/** Lo que se lleva en la cabeza, por encima del pelo. */
function hat(s: Sculpt, l: Look, view: View, o: Pt, sway: number): void {
  const w = l.hat!, C = w.ramp ?? H.leather, T = w.trim ?? H.gold, side = view === 'left', at = (pts: Pt[]) => pts.map(([x, y]) => on(o, x, y));
  if (w.kind === 'helm') { helmet(s, C, C, view, o); crest(s, T, view, o, sway); }
  if (w.kind === 'horns') {
    if (w.ramp) helmet(s, C, C, view, o);
    for (const k of side ? [1, 0.35] : [-1, 1]) {
      const x = side ? (k === 1 ? 5 : -4) : k * 8;
      s.lock(on(o, x, -10), on(o, x + (side ? 5 * k : k * 9), -13), on(o, x + (side ? 2 : k * 7), -23), 6, T, 0.1).end(T);
    }
  }
  if (w.kind === 'wreath') {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), x = -10.4 + k * 20.8, y = (side ? -6 + k * 1.6 : -5.4) - Math.sin(k * Math.PI) * 2.6;
      s.lock(on(o, x, y + 1), on(o, x + 1, y - 2), on(o, x + (i % 2 ? 3 : -2), y - 4.6), 4.4, C, i % 2 ? 0.16 : -0.04).end(C);
      if (i % 2) s.limb([on(o, x, y)], [1.5], T, 0.25).end(T);
    }
  }
  if (w.kind === 'candles') for (let i = 0; i < 5; i++) {
    const x = -8 + i * 4, y = -11 - Math.sin((i / 4) * Math.PI) * 3;
    s.limb([on(o, x, y), on(o, x, y - 5)], [1.4, 1.3], C, 0.2).end(C).limb([on(o, x, y - 7.5)], [1.3], R.fire.slice(1, 5), 0.5).end(R.fire[1]);
  }
  if (w.kind === 'hood') {
    s.blob(at(view === 'up' ? [[-11.6, 5], [-12, -6], [-7, -13.6], [1, -17], [8, -13.6], [12, -6], [11.6, 5], [0, 8]] : side ? [[-9.8, -5], [-8, -12], [-1, -16], [8, -15.6], [15, -9], [13, 0], [11.6, 8], [6, 9], [5.6, 1], [4, -5], [-2, -8]] : [[-11, 7], [-12, -4], [-8, -13], [0, -17], [8, -13], [12, -4], [11, 7], [8.6, 5], [8.4, -3], [4, -8], [-4, -8], [-8.4, -3], [-8.6, 5]]), C, { relief: (x, y) => (Math.sin((x - o[0]) * 0.5 + (y - o[1]) * 0.7) > 0.8 ? -0.2 : 0), hem: { ramp: T, n: 1 } }).end(C, 2);
  }
  if (w.kind === 'wide') {
    s.blob(at([[-9, -6], [-8, -13], [-3, -16.6], [4, -16.6], [9, -13], [10, -6], [0, -4]]), C, { bias: 0.02 }).end(C, 1);
    s.limb([on(o, -8.6, -8), on(o, 0, -6.6), on(o, 9.4, -8)], [1.6, 1.7, 1.6], T, 0.1).end(T);
    s.blob(at([[-17, -5], [-9, -8], [0, -6.4], [10, -8], [18, -6], [12, -3], [0, -2.6], [-11, -2.6]]), C, { round: 2, bias: 0.06 }).end(C, 2);
    if (w.plume) s.lock(on(o, 7, -9), on(o, 12, -24), on(o, 21 + sway * 0.4, -19), 6, T, 0.15).end(T);
  }
  if (w.kind === 'point') {
    s.blob(at([[-9, -7], [-6, -14], [1, -22], [9, -28], [17, -27], [12, -23], [11, -14], [10, -7], [0, -5]]), C, { relief: (x, y) => (Math.sin((y - o[1]) * 0.9 + (x - o[0]) * 0.3) > 0.8 ? -0.25 : 0) }).end(C, 1);
    s.limb([on(o, -8.6, -9), on(o, 0, -7.4), on(o, 9.6, -9)], [1.7, 1.8, 1.7], T, 0.1).end(T);
    s.blob(at([[-18, -4.6], [-9, -8.4], [0, -6.6], [10, -8.4], [18, -5.4], [12, -2.6], [0, -2], [-11, -2]]), C, { round: 2, bias: 0.06 }).end(C, 2);
  }
}

const isCut = (st: Style): st is keyof typeof CUT => st in CUT;
function hairBack(s: Sculpt, l: Look, view: View, o: Pt, sway: number): void {
  if (l.style === 'messy') locks(s, l, o, WILD[view].back ?? [], sway, 1, -0.2);
  if (!isCut(l.style)) return;
  masses(s, l, view, o, CUT[l.style][view].back ?? [], sway, 1, -0.16);
  // Cabos de la cinta, al viento.
  if (l.style === 'band' && view === 'left') for (const [x, y] of [[17, 1], [15, 5]]) s.lock(on(o, 10, -4), on(o, 14, -4), on(o, x + sway * 0.7, y - Math.abs(sway) * 0.4), 3, l.trim).end(l.trim);
  if (l.style === 'plait' && view === 'left') plait(s, l, on(o, 10, 1), 6, 3.4, 0.5 + sway * 0.5);
}
function hairFront(s: Sculpt, l: Look, view: View, o: Pt, sway: number): void {
  const at = (pts: Pt[]) => pts.map(([x, y]) => on(o, x, y)), side = view === 'left', skin = l.skin ?? H.skin, hidden = !!l.hat && COVERS.includes(l.hat.kind);
  if (l.style === 'bald') {
    s.blob(at(view === 'up' ? CAP.up : [[-9, -3], [-9, -8], [-4, -12.5], [3, -13], [8, -10], [10, -4], [9, 1], [4, -2], [-3, -4]]), skin, { bias: 0.34 }).end(null);
    locks(s, l, o, side ? [[9, -4, 13, 1, 9, 9, 6], [6, 0, 10, 5, 6, 10, 6], [4, -3, 7, 1, 5, 6, 5]] : both([[-9, -4, -12, 1, -8, 8, 5], ...(view === 'up' ? [[-5, 1, -8, 6, -5, 11, 7], [-2, 2, -2, 7, -1, 12, 7]] as Lock[] : [])]), 0, 1);
  } else if (l.style === 'helm') {
    helmet(s, l.hair, l.crest ? H.gold : l.hair, view, o);
  } else if (l.style === 'messy') {
    s.blob(at(CAP[view]), l.hair, { relief: strands(o, view), round: 6 }).end(l.hair, 2);
    locks(s, l, o, WILD[view].front, sway * 0.4, view === 'up' ? 0 : 1, 0.08);
  } else if (isCut(l.style)) {
    const cut = CUT[l.style][view];
    masses(s, l, view, o, cut.front ?? [], view === 'up' ? sway : 0, 2, 0.04);
    if (l.style === 'band' && !hidden) {
      // Cinta de cuero teñido ceñida a la frente.
      const y = view === 'up' ? -3 : -6;
      s.limb(side ? [on(o, -9.6, -5.6), on(o, 1, -7.4), on(o, 11, -4.4)] : [on(o, -10.6, y + 1), on(o, 0, y - 1), on(o, 10.6, y + 1)], [1.5, 1.6, 1.5], l.trim, 0.05).end(l.trim, 1);
      if (view === 'up') s.limb([on(o, 0, -4)], [2.2], l.trim, 0.2).end(l.trim).lock(on(o, -1, -3), on(o, -4, 2), on(o, -4 + sway, 8), 3, l.trim).end(l.trim).lock(on(o, 1, -3), on(o, 3, 1), on(o, 4 + sway, 5), 3, l.trim).end(l.trim);
    }
    if (l.style === 'queen') {
      // Trenza en corona y diadema.
      const n = 7;
      for (let i = 0; i < n; i++) { const k = i / (n - 1), x = side ? -6 + k * 15 : -9 + k * 18, y = -12 - Math.sin(k * Math.PI) * 3.4; s.limb([on(o, x - 0.8, y + 1), on(o, x + 1, y - 1)], [2.3, 2.1], l.hair, i % 2 ? 0.16 : -0.04).end(l.hair); }
      if (view !== 'up') s.limb(side ? [on(o, -9.4, -7), on(o, 0, -9.4), on(o, 10, -8)] : [on(o, -10, -7.4), on(o, 0, -9.6), on(o, 10, -7.4)], [1.1, 1.2, 1.1], l.trim, 0.2).end(l.trim, 1).limb([on(o, side ? -5 : 0, side ? -8.8 : -9.8)], [1.9], H.crimson, 0.3).end(l.trim);
    }
    if (!hidden) locks(s, l, o, cut.tips ?? [], sway * 0.5, view === 'up' ? 0 : 1, 0.08, true);
    if (l.style === 'plait') {
      if (view === 'up') plait(s, l, on(o, 0, 3), 7, 3.8, sway * 0.12);
      if (view === 'down') plait(s, l, on(o, 9, 4), 6, 3, -0.2 + sway * 0.1);
      if (side) s.limb([on(o, 9.6, -2), on(o, 11, 1)], [2, 1.7], l.trim, 0.1).end(l.trim);
    }
    if (l.style === 'scarf' && !l.hat) {
      // Pano de liño atado en la nuca.
      const C = l.cloth ?? H.cream, fold = (x: number, y: number) => (Math.sin((x - o[0]) * 0.8 + (y - o[1]) * 0.55) > 0.72 ? -0.26 : 0.04);
      const cloth: Pt[] = side ? [[-7.4, -9.4], [-4.6, -13.6], [2, -15.2], [9, -12.8], [12.6, -6], [12.4, 0], [9, 2.4], [6, -1.4], [2, -6.6], [-3, -9.2]] : view === 'up' ? [[-11, 0], [-11.2, -6], [-7, -12.6], [0, -15.2], [7, -12.6], [11.2, -6], [11, 0], [5, 4], [0, 7], [-5, 4]] : [[-10.8, -1], [-11.2, -6.4], [-7, -12.8], [0, -15.2], [7, -12.8], [11.2, -6.4], [10.8, -1], [8, -5.4], [4, -9], [0, -10.4], [-4, -9], [-8, -5.4]];
      if (side) for (const [x, y] of [[16, 6], [12, 9]]) s.lock(on(o, 10, 0), on(o, 14, 1), on(o, x + sway * 0.4, y), 4.4, C).end(C);
      s.blob(at(cloth), C, { relief: fold, round: 5, bias: 0.06, hem: { ramp: l.trim, n: 1 } }).end(C, 1);
      if (view !== 'down') s.limb([on(o, side ? 11 : 0, side ? 0.6 : 5)], [2.2], C, 0.2).end(C);
    }
    if (l.style === 'long') {
      s.limb(side ? [on(o, -10, -6), on(o, 1, -7), on(o, 11, -5)] : [on(o, -10.5, -5.5), on(o, 0, -7), on(o, 10.5, -5.5)], [1.2, 1.2, 1.2], l.trim).end(l.trim);
      if (view !== 'up') s.dot(H.leaf[3], o[0] - (side ? 4 : 1), o[1] - 7, 2, 2).end(l.trim);
    }
  }
  if (l.beard || l.style === 'long' || l.style === 'bald') {
    const long = l.style === 'long' ? 9 : l.beard ? 2 : 5;
    if (view === 'left') locks(s, l, o, [[2, 4, 3, 9, -1, 11 + long * 0.5, 6], [-7, 6, -9, 9, -7, 11 + long * 0.6, 5], [-4, 7, -4, 10, -4, 12 + long, 7], [-3, 5, -7, 5, -9, 8, 3], [-3, 5, 1, 5, 2, 8, 3]], 0, 1);
    if (view === 'down') locks(s, l, o, [...both([[-6, 4, -8, 9, -4, 11 + long * 0.5, 6]]), [0, 7, 0, 10, 0, 12 + long, 8], ...both([[0, 5, -3, 5, -5, 8, 3]])], 0, 1);
  }
  if (l.crest) crest(s, l.crest, view, o, sway);
  if (l.cap) {
    const C = l.cap;
    s.blob(at(side ? [[-12, -4], [-9, -10], [-2, -16], [7, -20], [14, -17], [16, -11], [11, -13], [12, -4], [0, -6]] : [[-12, -4], [-8, -12], [0, -18], [9, -20], [13, -13], [8, -13], [12, -4], [0, -6]]), C, { relief: (x, y) => (Math.sin((x + y) * 0.7) > 0.7 ? -0.25 : 0) }).end(C, 2);
    s.limb([on(o, -12, -4), on(o, 0, -6), on(o, 12, -4)], [2, 2, 2], C, -0.25).end(C, 1);
  }
  if (l.bun) s.limb([on(o, side ? 13 : 0, side ? -7 : -16)], [4.6], l.hair, 0.05).end(l.hair).limb([on(o, side ? 10 : -2, side ? -6 : -13), on(o, side ? 11 : 2, side ? -5 : -13)], [2, 2], l.trim).end(l.trim);
  if (l.hat) hat(s, l, view, o, sway);
  if (l.braid && view !== 'up') plait(s, l, on(o, side ? 5 : 8.6, 1), 4, 2, 0);
}

/** Cabeza de xabarín: hocico, colmillos y crin de cerdas. */
function boarHead(s: Sculpt, l: Look, view: View, o: Pt, shut = false): void {
  const F = l.hair, S: Ramp = [H.skin[0], H.skin[0], H.skin[1], H.skin[2]], T = H.cream, at = (pts: Pt[]) => pts.map(([x, y]) => add(o, x, y));
  const fur = (x: number, y: number) => (Math.sin(x * 2.1 + Math.sin(y * 0.9) * 2) > 0.55 ? 0.22 : Math.sin(x * 1.3 - y * 0.8) > 0.6 ? -0.24 : 0);
  if (view === 'left') {
    locks(s, l, o, [[9, 2, 17, 6, 18, 14, 9], [6, 4, 11, 11, 10, 18, 9], [10, -3, 19, -3, 22, 4, 9], [9, -7, 18, -11, 23, -6, 8], [6, -9, 13, -18, 19, -16, 8], [2, -10, 6, -20, 12, -21, 7], [-2, -9, -1, -17, 4, -21, 6]], 0);
    s.blob(at([[-10, -4], [-6, -10], [2, -13], [10, -9], [13, 0], [10, 9], [2, 11], [-6, 9], [-12, 5]]), F, { relief: fur, round: 6 }).end(F, 1);
    s.blob(at([[-9, -1], [-16, 1], [-18.5, 4], [-17, 9], [-9, 9.5], [-5, 5]]), S, { bias: 0.2, relief: (x) => ((Math.round(x) - Math.round(o[0])) % 3 === 0 && x > o[0] - 14 ? -0.25 : 0) }).end(S, 1);
    s.dot(LINE, o[0] - 18, o[1] + 4, 1, 2).dot(LINE, o[0] - 15, o[1] + 4, 2, 2).dot(S[0], o[0] - 15, o[1] + 8, 9, 1).end(null);
    s.lock(add(o, -8, 9), add(o, -13, 8), add(o, -13, 1), 4, T, 0.2).end(H.bark).lock(add(o, -14, 9), add(o, -17, 8), add(o, -17, 4), 2.6, T, 0.2).end(H.bark);
    s.blob(at([[1, -8], [5, -17], [9, -14], [8, -6]]), F, { bias: 0.1 }).end(F, 1).blob(at([[4, -9], [6, -14], [7, -8]]), S, { sharp: true }).end(null);
    s.dot(LINE, o[0] - 8, o[1] - 3, 5, 1).dot(shut ? F[1] : H.gold[3], o[0] - 7, o[1] - 2, 3, 2).dot(LINE, o[0] - 7, o[1] - 2, 1, shut ? 0 : 2).end(null);
    return;
  }
  locks(s, l, o, [...both([[-7, -2, -16, -2, -17, 6, 9], [-6, -7, -15, -13, -19, -8, 8], [-3, -9, -8, -20, -13, -19, 8], [-6, 3, -12, 9, -11, 16, 9]]), [0, -10, 1, -20, -1, -24, 8]], 0);
  s.blob(at([[-11, -2], [-8, -10], [0, -13], [8, -10], [11, -2], [9, 8], [0, 12], [-9, 8]]), F, { relief: fur, round: 6 }).end(F, 1);
  for (const k of [-1, 1]) s.blob(at([[k * 5, -9], [k * 10, -17], [k * 12, -8]]), F, { bias: 0.1 }).end(F, 1);
  if (view === 'up') return locks(s, l, o, [[0, -10, 1, 0, 0, 12, 9], ...both([[-5, -8, -7, 2, -5, 14, 8]])], 0);
  s.blob(at([[-5, 1], [5, 1], [6.5, 6], [4, 10], [-4, 10], [-6.5, 6]]), S, { bias: 0.2 }).end(S, 1);
  s.dot(LINE, o[0] - 3, o[1] + 5, 2, 2).dot(LINE, o[0] + 2, o[1] + 5, 2, 2).end(null);
  for (const k of [-1, 1]) { s.lock(add(o, k * 6, 10), add(o, k * 9, 8), add(o, k * 8, 2), 4, T, 0.2).end(H.bark); s.dot(LINE, o[0] + (k < 0 ? -8 : 4), o[1] - 3, 5, 1).dot(H.gold[3], o[0] + (k < 0 ? -7 : 4), o[1] - 2, 3, 2).dot(LINE, o[0] + (k < 0 ? -5 : 4), o[1] - 2, 1, 2).end(null); }
}

/** Un brazo es un solo trazo del hombro a la muñeca: la manga, el brazal y la piel cambian de color, no de pieza. */
function arms(s: Sculpt, l: Look, from: Pt, to: Pt, bend: number, dim: number, straight = false): void {
  const bone = (l.child ? 5.6 : l.bare ? 7.9 : 7.5) * BODY, reach = Math.hypot(to[0] - from[0], to[1] - from[1]);
  // Andando el brazo se ve en escorzo: más corto, pero nunca en jarras.
  const e = joint(from, to, straight ? Math.min(bone, reach * 0.507) : bone, straight ? bend * 0.6 : bend), skin = l.skin ?? H.skin, big = l.bare ? 1.32 : 1, d = Math.hypot(to[0] - e[0], to[1] - e[1]) || 1, ux = (to[0] - e[0]) / d, uy = (to[1] - e[1]) / d;
  const hand = () => s.mass([{ p: [add(to, ux * 0.4, uy * 0.4), add(to, ux * 2, uy * 2)], r: [1.9 * big, 1.7 * big] }, { p: [add(to, ux * 0.6 - uy * bend * 1.1, uy * 0.6 + ux * bend * 1.1)], r: [1.1 * big] }], skin, { bias: 0.22 - dim, blend: 2 }).end(skin);
  // La manga del hábito se abre en la muñeca y tapa media mano.
  if (l.robe) {
    hand();
    s.coil([from, e, add(to, -ux * 0.6, -uy * 0.6)], [2.9, 2.5, 3.1], (t) => (t > 0.88 ? l.trim : l.top), { bias: 0.02 - dim, relief: (t, v) => (t > 0.84 && t < 0.88 ? -0.3 : Math.sin(t * 9 + v * 2.4) > 0.86 ? -0.16 : 0) }).end(l.top, 1);
    return;
  }
  const guard = l.plate ?? H.leather, armed = l.weapon || l.bare, sleeve = l.bare ? -1 : armed ? 0.62 : 0.8;
  s.coil([from, e, to], [2.95 * big, (l.bare ? 2.5 : 2.3) * big, 1.6 * big], (t) => (t < sleeve ? l.top : armed && t > 0.66 && t < 0.93 ? guard : skin), {
    bias: 0.06 - dim, relief: (t, v) => (Math.abs(t - sleeve) < 0.035 ? -0.42 : armed && (Math.abs(t - 0.67) < 0.02 || Math.abs(t - 0.92) < 0.02) ? 0.3 : t < sleeve && t > 0.34 && Math.sin(t * 22 + v * 1.6) > 0.7 ? -0.16 : 0),
  }).end(l.bare ? skin : l.top, 1);
  hand();
  if (l.plate) s.mass([{ p: [add(from, bend > 0 ? 0.4 : -0.4, -0.8), add(from, bend > 0 ? -0.6 : 0.6, 1.8)], r: [3.9, 3.3] }], l.plate, { bias: 0.05 - dim, relief: (_, y) => (Math.round(y - from[1]) === 2 ? -0.35 : 0) }).end(l.plate, 1);
}

/** Pierna y bota, también de un trazo; el pie va aparte porque dobla. */
function legs(s: Sculpt, l: Look, hip: Pt, foot: Pt, side: boolean, dim: number): void {
  const k = joint(hip, add(foot, 0, -2), (l.child ? 7 : 10.2) * BODY, side ? -0.8 : 0), P = l.bare ? H.skin : l.legs, B = H.leather, cuff = l.bare ? H.boar : B;
  s.mass(side ? [{ p: [add(foot, 0.4, -2.8), add(foot, -4, -1.8)], r: [2.7, 1.9] }] : [{ p: [add(foot, -0.8, -2.6), add(foot, 0.8, -2.6)], r: [2.7, 2.7] }], B, { bias: 0.12 - dim }).end(B).dot(rich(B)[0], foot[0] - (side ? 6 : 3), foot[1] - 1, side ? 9 : 7, 1).end(null);
  s.coil([hip, k, add(foot, side ? 0.4 : 0, -3)], [4, 3.2, 2.6], (t) => (t < 0.6 ? P : t < 0.72 ? cuff : B), { bias: 0.06 - dim, relief: (t) => (t >= 0.6 && t < 0.72 ? 0.2 : Math.abs(t - 0.74) < 0.03 ? -0.4 : 0) }).end(P);
}

function torso(s: Sculpt, l: Look, view: View, c: Pt, h: Pt, sway: number, foot: number, slim: boolean): void {
  const side = view === 'left', w = l.bare ? (slim ? 8 : 9.6) : slim ? 5.4 : side ? 6.3 : 7, at = (pts: Pt[], o: Pt) => pts.map(([x, y]) => add(o, x, y)), up = view === 'up', skin = l.skin ?? H.skin;
  s.limb([add(c, side ? -1 : 0, -4), add(c, side ? -2 : 0, -8)], [2.8, 2.6], skin, -0.1).end(skin);
  const ribs = l.plate ? (_: number, y: number) => ((Math.round(y - c[1]) + 40) % 4 === 0 ? -0.5 : 0.08) : l.bare ? () => 0 : (x: number, y: number) => (Math.sin((x - c[0]) * 0.9 + (y - c[1]) * 0.55) > 0.82 && y > c[1] ? -0.3 : 0);
  s.blob([...at([[-w + 1, -5], [side ? -1 : 0, -6.5], [w - 1, -5], [w, -1]], c), ...at([[5.8, -3], [-5.8, -3]], h), add(c, -w, -1)], l.plate ?? l.top, { relief: ribs, bias: l.bare ? 0.16 : 0.02 }).end(l.top);
  if (l.bare && !up) {
    // Pecho, vientre y la pintura de guerra.
    const q = rich(l.top), x = c[0] - (side ? 3 : 0);
    s.line(q[2], [x, c[1] - 3], [x, h[1] - 6]).line(q[2], [x - 6, c[1] + 1], [x - 1, c[1] + 2]).line(q[2], [x + 1, c[1] + 2], [x + 7, c[1]]).line(q[2], [x - 3, c[1] + 5], [x + 3, c[1] + 5]);
    for (const k of [0, 3]) s.line(H.indigo[2], [x + 3 + k, c[1] - 4], [x + 6 + k, c[1] + 1]).line(H.indigo[2], [x - 7 + k, c[1] - 3], [x - 5 + k, c[1]]);
    s.end(null);
  }
  if (!l.bare && !up) {
    const x = c[0] - (side ? 2 : 0), q = rich(l.trim);
    s.blob(at([[-3, -7], [3, -7], [0, -1.5]], [x, c[1]]), skin, { sharp: true, bias: 0.1, round: 2 }).end(null).line(q[4], [x - 3, c[1] - 6], [x, c[1] - 1]).line(q[3], [x + 3, c[1] - 6], [x, c[1] - 1]);
    if (l.robe) s.line(q[4], [x, c[1] - 1], [h[0] - (side ? 2 : 0), h[1] - 5]).line(q[2], [x + 1, c[1] - 1], [h[0] - (side ? 1 : -1), h[1] - 5]);
    s.end(null);
    // Correa cruzada con hebilla.
    if (l.weapon && !l.robe) s.line(rich(H.leather)[3], [c[0] - w + 2, c[1] - 4], [h[0] + 5, h[1] - 6], 2).dot(H.gold[2], c[0] - 1, c[1] + 1, 2, 2).dot(H.gold[3], c[0] - 1, c[1] + 1).end(null);
  }
  // Faldón: corto en la túnica, hasta los pies en el hábito.
  const fold = (x: number, y: number) => Math.sin((x - h[0]) * (l.robe ? 0.95 : 1.05) - ((y - h[1]) * (x - h[0])) * 0.022) * 0.34 - 0.04;
  if (l.robe) {
    const b = -h[1] + foot - 3.5, f = side ? 10.5 : 11;
    s.blob(at([[-5.6, -5], [5.6, -5], [8, b * 0.4], [f + sway * 0.8, b - 1], [f * 0.4 + sway * 0.6, b + 1.6], [-f * 0.4 + sway * 0.4, b + 1.2], [-f + sway * 0.3, b - 0.5], [-7.6, b * 0.4]], h), l.legs, { relief: fold, hem: { ramp: l.trim, n: 2 } }).end(l.legs, 1);
    if (!up && l.apron) s.blob(at([[-4.5, -4], [3.5, -4], [5, b * 0.68], [-6, b * 0.7]], add(h, side ? -2 : 0, 0)), l.apron, { relief: fold, bias: 0.1, hem: { ramp: l.top, n: 1 } }).end(l.apron, 1);
  } else if (l.bare) {
    for (const [i, x] of [-7, 6, -4, 4, 0].entries()) s.lock(add(h, x, -5), add(h, x * 1.25, 1), add(h, x * 1.35 + sway * 0.3, 7 - (i % 2)), 7, H.boar).end(H.boar);
  } else {
    s.blob(at([[-5.8, -5], [5.8, -5], [8.6 + sway * 0.5, 4], [3 + sway * 0.3, 6], [-3, 5.4], [-8.4, 4.4]], h), l.plate ? l.legs : l.top, { relief: fold, hem: { ramp: l.trim, n: 2 } }).end(l.top, 2);
    if (l.plate) for (const x of [-6, -2, 2, 6]) s.limb([add(h, x, -2), add(h, x * 1.15, 3)], [1.6, 1.6], H.leather).end(H.leather);
  }
  s.limb([add(h, -5.8, -4.6), add(h, side ? -1 : 0, -3.6), add(h, 5.8, -4.6)], [1.7, 1.7, 1.7], H.leather, 0.1).end(H.leather, 1);
  if (!up) s.dot(H.gold[2], h[0] - (side ? 4 : 2), h[1] - 6, 4, 4).dot(H.gold[3], h[0] - (side ? 4 : 2), h[1] - 6, 3, 1).dot(H.leather[1], h[0] - (side ? 3 : 1), h[1] - 5, 2, 2).end(H.leather);
}

/** El arma, en la mano. */
function weapon(s: Sculpt, kind: Weapon, hand: Pt, deg: number, blade?: Ramp): void {
  const M = blade ?? H.steel, D = blade ?? H.gold, W = H.leather, c = Math.cos((deg * Math.PI) / 180), n = Math.sin((deg * Math.PI) / 180);
  const at = (d: number, o = 0): Pt => [hand[0] + c * d - n * o, hand[1] + n * d + c * o], q = rich(M);
  /** Hoja: un filo a la luz y el otro en sombra, con acanaladura. */
  const edge = (a: number, b: number, w: number) => {
    for (let i = 0; i <= (b - a) * 2; i++) { const d = a + i / 2, half = d > b - w * 1.6 ? ((b - d) / (w * 1.6)) * w : w; for (let o = -half; o <= half; o += 0.4) { const lit = o * (c - n * 0.2) < 0; s.dot(Math.abs(o) < 0.45 && d < b * 0.7 ? q[2] : lit ? q[5] : q[4 - (o * o > half * half * 0.4 ? 1 : 0)], ...at(d, o)); } }
    s.end(M);
  };
  const shaft = (a: number, b: number, r = 1.5) => { s.limb([at(a), at(b)], [r, r], W, 0.1).end(W); for (let d = a + 3; d < b; d += 7) s.dot(rich(W)[1], ...at(d), 1, 1); s.end(null); };
  if (kind === 'sword') { edge(4, 31, 2.6); s.limb([at(-4), at(3)], [1.4, 1.4], W).end(W).limb([at(3.5, -5), at(3.5, 5)], [1.5, 1.5], H.gold, 0.2).end(H.gold).limb([at(-5)], [2], H.gold, 0.2).end(H.gold); }
  if (kind === 'daggers') { edge(3, 18, 2); s.limb([at(-3), at(2)], [1.3, 1.3], W).end(W).limb([at(2.6, -3), at(2.6, 3)], [1.2, 1.2], H.gold, 0.2).end(H.gold); }
  if (kind === 'staff') {
    shaft(-21, 22);
    const ring: Pt[] = Array.from({ length: 12 }, (_, i) => { const a = (i / 11) * 5.2; return at(28 - Math.cos(a) * 6, Math.sin(a) * 6); });
    s.limb(ring, ring.map((_, i) => 1.9 - i * 0.06), D, 0.1).end(D).limb([at(28)], [2.4], R.seal, 0.4).end(R.seal);
    if (blade) for (const d of [4, 10, 16]) s.lock(at(d), at(d + 3, 3), at(d + 5, 5), 3, D).end(D);
    s.limb([at(19, -2), at(19, 2)], [1.4, 1.4], H.gold).end(H.gold);
  }
  if (kind === 'mace') { shaft(-6, 14, 1.8); s.limb([at(15), at(27)], [3.6, 6.4], blade ?? H.bark, 0.05).end(blade ?? H.bark); for (const [d, o] of [[18, -5], [24, -7], [19, 5], [25, 7], [30, 0]]) s.lock(at(d, o * 0.6), at(d + 1, o), at(d + 2, o * 1.5), 3.6, H.steel, 0.2).end(H.steel); s.limb([at(15, -3.6), at(15, 3.6)], [1.2, 1.2], H.steel).end(H.steel); }
  if (kind === 'sickle') { shaft(-4, 8); const arc: Pt[] = Array.from({ length: 14 }, (_, i) => { const a = -0.2 + (i / 13) * 3.5; return at(18 - Math.cos(a) * 9, 9 - Math.sin(a) * 11); }); s.limb(arc, arc.map((_, i) => 2.5 - (i / 13) * 1.9), D, 0.15).end(D); s.limb([at(8, -2), at(8, 2)], [1.4, 1.4], H.gold).end(H.gold); }
  if (kind === 'spear') { shaft(-24, 28, 1.3); edge(28, 41, 2.8); s.limb([at(27, -2), at(27, 2)], [1.3, 1.3], H.gold).end(H.gold); }
  if (kind === 'bow') { const b: Pt[] = Array.from({ length: 13 }, (_, i) => { const a = -1.35 + (i / 12) * 2.7; return at(Math.cos(a) * 10 - 9, Math.sin(a) * 21); }); s.line(H.cream[2], b[0], b[12]).end(null).limb(b, b.map((_, i) => 1.9 - Math.abs(i - 6) * 0.12), W, 0.15).end(W); }
  if (kind === 'hook') { shaft(-6, 20, 1.6); const arc: Pt[] = Array.from({ length: 12 }, (_, i) => { const a = -0.2 + (i / 11) * 3.9; return at(24 + Math.sin(a) * 8, 8 - Math.cos(a) * 8); }); s.limb(arc, arc.map((_, i) => 2 - i * 0.1), H.steel, 0.15).end(H.steel); }
}
/** Cómo se sostiene cada arma en guardia baja. */
const HOLD: Partial<Record<Weapon, number>> = { staff: -94, spear: -92, mace: -112, sickle: -118, hook: -104, bow: 180, daggers: 200 };

function cloak(s: Sculpt, C: Ramp, view: View, c: Pt, h: Pt, sway: number, foot: number): void {
  const side = view === 'left', y = foot - h[1];
  const pts: Pt[] = side
    ? [add(c, -3, -5), add(c, 7, -4), [h[0] + 10 + sway, h[1]], [h[0] + 15 + sway * 2, h[1] + y * 0.72 - Math.abs(sway)], [h[0] + 10 + sway * 1.6, h[1] + y * 0.8 - Math.abs(sway) * 0.7], [h[0] + 5 + sway, h[1] + y * 0.78], [h[0], h[1] + 2]]
    : [add(c, -7.5, -5), add(c, 7.5, -5), [h[0] + 10.5, h[1] + 2], [h[0] + 12 + sway, h[1] + y * 0.84], [h[0] + 4 + sway, h[1] + y * 0.9], [h[0] - 4 + sway, h[1] + y * 0.87], [h[0] - 12 + sway, h[1] + y * 0.84], [h[0] - 10.5, h[1] + 2]];
  s.blob(pts, C, { relief: (x, z) => Math.sin((x - c[0]) * 0.85 - (z - c[1]) * (side ? 0.26 : 0)) * 0.4 - (view === 'up' ? 0 : 0.22), hem: { ramp: [C[0], C[1], C[3], C[3]], n: 1 } }).end(C);
}
/** Vuelta de la capa sobre los hombros, con su fíbula. */
function mantle(s: Sculpt, l: Look, view: View, c: Pt): void {
  const C = l.cape!, side = view === 'left';
  s.blob([[-8, -5], [side ? -1 : 0, -8], [8, -5], [7.5, -1], [side ? -1 : 0, 1.5], [-7.5, -1]].map(([x, y]) => add(c, x, y)), C, { relief: (x) => Math.sin((x - c[0]) * 1.1) * 0.25, bias: 0.08 }).end(C, 2);
  if (view !== 'up') s.limb([add(c, side ? -4 : 0, 0)], [2], H.gold, 0.3).end(H.gold);
}

function person(l: Look, rig: Rig, view: View): HTMLCanvasElement {
  const s = new Sculpt(SIZE.w * 2, SIZE.h * 2), X = SIZE.x * 2, Y = SIZE.y * 2, side = view === 'left', up = view === 'up', low = l.child ? 6 : 0;
  const at = ([x, y]: Pt, d = 0): Pt => [X + x, Y + y + d], grow = l.child ? 0.9 : 0.95, tall = ([x, y]: Pt): Pt => [x * 0.95, y * grow], h = at(tall(rig.hip), low), c = at(tall(rig.chest), low * 1.3), o: Pt = [c[0] + (rig.head[0] - rig.chest[0]) * 0.95, c[1] + (rig.head[1] - rig.chest[1]) * 1.12], handF = at(tall(rig.handF), low), handB = at(tall(rig.handB), low);
  const slim = !!rig.profile, w = l.bare ? 8 : side ? 4.8 : 6, straight = rig.swing !== undefined, ahead = rig.swing ?? 0, armed = rig.angle !== undefined && l.weapon, base = armed && rig.angle! > 150 && rig.angle! < 160 ? (HOLD[l.weapon!] ?? rig.angle!) : rig.angle ?? 0;
  const hip = h, sF = slim ? add(c, 0.4, -2.2) : add(c, -w * 0.94, -2), sB = slim ? add(c, 1.2, -2.6) : add(c, w * 0.94, side ? -2.6 : -2);
  // Lo que queda detrás.
  if (l.cape && !up) cloak(s, l.cape, view, c, h, rig.sway, Y);
  if (l.weapon === 'sword' && !armed && !up) s.limb([add(h, 5, -4), add(h, 13, 8)], [1.8, 1.4], H.leather).end(H.leather).limb([add(h, 4, -6), add(h, 2, -9)], [1.4, 1.6], H.gold).end(H.gold);
  const outer = side && !slim ? -1 : 1, high = rig.handF[1] < -28;
  if (side) arms(s, l, sB, handB, outer, 0.22, straight);
  if (l.weapon === 'daggers' && armed) { weapon(s, 'daggers', handB, base === 172 ? 196 : base + 10, l.blade); arms(s, l, sB, handB, outer, 0.22); }
  legs(s, l, add(hip, 3, 0), at(rig.footB), side, side ? 0.24 : 0);
  legs(s, l, add(hip, -3, 0), at(rig.footF), side, 0);
  torso(s, l, view, c, h, rig.sway, Y, slim);
  if (l.weapon === 'daggers' && !armed && !up) s.limb([add(h, 5, -5), add(h, 7, 3)], [1.6, 1.1], H.leather).end(H.leather).limb([add(h, 5, -8), add(h, 5, -6)], [1.2, 1.2], l.blade ?? H.steel).end(H.steel);
  if ((l.weapon === 'staff' || l.weapon === 'sickle') && !up) s.blob([[3, -4], [8, -4], [8, 2], [3, 2]].map(([x, y]) => add(h, x, y)), H.leather, { round: 2, bias: 0.1 }).end(H.leather).dot(H.gold[2], h[0] + 5, h[1] - 1, 2, 2).end(null);
  if (l.shield) {
    const S = l.shield, p = add(c, 6, 4);
    s.blob([[-7, -11], [6, -11], [8, 0], [6, 13], [-7, 13], [-8, 0]].map(([x, y]) => add(p, x, y)), S, { round: 4, hem: { ramp: H.gold, n: 1 } }).end(S, 1).line(H.gold[2], add(p, -1, -9), add(p, -1, 11)).line(H.gold[2], add(p, -6, 1), add(p, 6, 1)).line(H.gold[1], add(p, -7, -10), add(p, 6, -10)).end(null).limb([add(p, -1, 1)], [3.4], H.gold, 0.2).end(H.gold);
  }
  if (l.cape && up) cloak(s, l.cape, view, c, h, rig.sway, Y);
  if (l.cape) mantle(s, l, view, c);
  const frontArm = () => {
    if (l.spear && !armed) weapon(s, 'spear', add(handF, side ? 0 : -1, 0), -90);
    if (armed) weapon(s, l.weapon!, handF, base, l.blade);
    // De frente se ven siempre los dos, y el que va atrás queda algo en sombra; de espaldas, la capa los tapa.
    if (side) arms(s, l, sF, handF, 1, 0, straight);
    else if (!up || !l.cape) {
      const far = up ? -ahead : ahead;
      arms(s, l, add(sB, 0, far * 0.7), handB, 1, 0.04 + Math.max(0, -far) * 0.12, straight);
      arms(s, l, add(sF, 0, -far * 0.7), handF, -1, Math.max(0, far) * 0.12, straight);
    }
  };
  if (!rig.behind && !high) frontArm();
  if (armed && rig.behind) { weapon(s, l.weapon!, handF, base, l.blade); arms(s, l, add(sF, 2, 0), handF, 1, 0); }
  if (l.style === 'boar') { boarHead(s, l, view, add(o, side ? -1 : 0, 1), rig.shut); if (l.hat) hat(s, l, view, o, rig.sway); }
  else {
    hairBack(s, l, view, o, rig.sway);
    if (up) s.blob(CAP.up.map(([x, y]) => on(o, x * 0.9, y * 0.95)), l.skin ?? H.skin).end(l.hair);
    else face(s, l, view, o, rig.shut);
    hairFront(s, l, view, o, rig.sway);
  }
  if (high && !rig.behind) frontArm();
  return s.render();
}

/** Postura de combate, mirando a la izquierda. */
export function battler(id: string, pose: PoseId): HTMLCanvasElement {
  return id === 'pincheroto' ? stump(POSES[pose], pose) : person(lookOf(id), POSES[pose], 'left');
}
/** Fotograma de paseo: 0 y 2 quieto, 1 y 3 paso. */
export function walker(id: string, view: View, frame: number): HTMLCanvasElement {
  return id === 'pincheroto' ? stump(stride(view, frame), 'idle0', view, frame > 0) : person(lookOf(id), stride(view, frame), view);
}

// ───────────── Pincheroto ─────────────

/**
 * Tocón vivo. Tiene que leerse como un tronco: cilindro de corteza agrietada, el corte de arriba con sus anillos,
 * dos raíces por piernas y dos ramas por brazos. La cara va tallada donde falta la corteza.
 */
function stump(rig: Rig, pose: PoseId, view: View = 'left', walking = false): HTMLCanvasElement {
  const gear = worn.pincheroto ?? {}, nose: Ramp = ({ buxo: H.crimson, narizferro: H.steel, landra: H.gold, gromo: H.leaf } as Record<string, Ramp>)[gear.arma ?? ''] ?? H.sap, s = new Sculpt(SIZE.w * 2, SIZE.h * 2), X = SIZE.x * 2, Y = SIZE.y * 2, side = view === 'left', up = view === 'up';
  const c: Pt = [X + rig.hip[0] * 0.8, Y - 29 + (rig.hip[1] + 20) * 0.8], T = H.root, B = H.bark, lit = ['cast', 'strike', 'aim', 'thrust', 'pray'].includes(pose), at = (pts: Pt[]) => pts.map(([x, y]) => add(c, x, y));
  const grain = (t: number, v: number) => (Math.sin(v * 5 + Math.sin(t * 7) * 0.8) > 0.72 ? -0.3 : 0);
  /** Rama con codo, y tres ramitas por dedos. */
  const branch = (a: Pt, b: Pt, bend: number, dim: number) => {
    const e = joint(a, b, 9.4, bend), d = Math.atan2(b[1] - e[1], b[0] - e[0]);
    for (const k of [-0.75, 0, 0.75]) s.coil([b, [b[0] + Math.cos(d + k * 0.7) * 3, b[1] + Math.sin(d + k * 0.7) * 3], [b[0] + Math.cos(d + k) * 6, b[1] + Math.sin(d + k) * 6]], [1.7, 1.3, 0.7], T, { bias: -dim });
    s.end(T).coil([a, e, b], [3.2, 2.7, 1.9], T, { bias: 0.04 - dim, relief: grain }).end(T, 1);
    s.lock(e, add(e, bend * 2, 2), add(e, bend * 4, 1), 2.4, T, -dim).end(T);
  };
  const leg = (x: number, f: Pt, dim: number) => {
    const t: Pt = [X + f[0] * (side ? 1.1 : 1.5), Y + f[1] - 1];
    for (const k of side ? [-7, -3, 4] : [-4.6, 0, 4.6]) s.coil([add(t, 0, -4), add(t, k * 0.6, -1.6), add(t, k, 0)], [2.4, 1.8, 0.9], T, { bias: -dim });
    s.end(T).coil([add(c, x, 12), joint(add(c, x, 12), t, 7.4, side ? -0.6 : 0), add(t, 0, -3)], [4.8, 3.6, 2.9], T, { bias: 0.02 - dim, relief: grain }).end(T);
  };
  const swing = walking ? (rig.swing || rig.footF[0] / 7) * 4 : 0;
  if (side) {
    const far = lit ? [15, -24] as Pt : pose === 'hurt' ? [22, 0] as Pt : [19, 9 + swing] as Pt, near = pose === 'leap' || pose === 'rise' ? [-22, -16] as Pt : pose === 'aim' ? [-30, -2] as Pt : pose === 'pray' ? [-17, -6] as Pt : pose === 'slam' ? [-20, 17] as Pt : pose === 'low' || pose === 'ram' ? [-14, 15] as Pt : pose === 'strike' || pose === 'thrust' ? [-28, 10] as Pt : pose === 'cast' ? [-25, -12] as Pt : pose === 'windup' ? [-22, -4] as Pt : pose === 'guard' ? [-22, 0] as Pt : [-20, 13 - swing] as Pt;
    branch(add(c, 11, -2), add(c, ...far), -1, 0.2);
    leg(5, rig.footB, 0.22);
    leg(-5, rig.footF, 0);
    branch(add(c, -10, 5), add(c, ...near), 1, 0.04);
  } else {
    leg(6, rig.footB, 0.04); leg(-6, rig.footF, 0.04);
    for (const k of [-1, 1]) branch(add(c, k * 11, -1), add(c, k * 18, 12 + swing * k), -k, 0.04);
  }
  // Corteza: grietas hondas de arriba abajo, más juntas hacia los lados para que se vea redondo.
  const bark = (x: number, y: number) => {
    const u = Math.asin(Math.max(-0.99, Math.min(0.99, (x - c[0]) / 14.5))) * 5.4, w = u + Math.sin((y - c[1]) * 0.23 + Math.floor(u) * 1.7) * 0.42, v = w - Math.floor(w);
    return (v < 0.2 ? -0.5 : v < 0.36 ? 0.2 : 0) + (Math.sin((y - c[1]) * 0.8 + Math.floor(w) * 2.6) > 0.86 ? -0.3 : 0);
  };
  s.blob(at([[-12.6, -17], [-13, -8], [-12, 2], [-12.6, 9], [-15, 15], [-7, 15.4], [0, 17], [7, 15.4], [15, 14.6], [12.6, 8], [12, 1], [13, -8], [12.8, -17]]), B, { relief: bark, round: 9 }).end(B, 1);
  // Nudo de una rama que se cayó.
  const knot = (x: number, y: number) => s.limb([add(c, x, y)], [3.2], B, 0.3).end(B).limb([add(c, x, y)], [1.7], B, -0.4).end(null);
  if (side) knot(8, 4); else if (up) { knot(-5, 2); knot(5, 9); }
  // El corte: un cerco de corteza y los anillos.
  const ring = (rx: number, ry: number): Pt[] => Array.from({ length: 16 }, (_, i) => add(c, Math.cos((i / 16) * 6.283) * rx, -17.4 + Math.sin((i / 16) * 6.283) * ry));
  s.blob(ring(13.4, 5.6), B, { round: 2, bias: 0.2, relief: (x) => (x % 4 === 0 ? -0.3 : 0) }).end(B, 1);
  s.blob(ring(11.2, 4.1), H.sap, { round: 1, bias: 0.3, relief: (x, y) => { const d = Math.hypot((x + 0.5 - c[0] - 1) / 2.7, y + 0.5 - c[1] + 17.4); return d % 1.4 < 0.55 ? -0.5 : 0; } }).end(null);
  if (!up) {
    // Cara: donde se cayó la corteza queda la madera clara.
    const f = (x: number, y: number): Pt => add(c, side ? x - 4 : x, y), wood = (x: number, y: number) => (Math.sin((x - c[0]) * 1.1 + Math.sin((y - c[1]) * 0.4)) > 0.86 ? -0.18 : 0);
    s.blob([[-8.6, -7], [-4, -10], [0, -9], [4.6, -10], [8.6, -6], [8, 2], [5, 8], [0, 10], [-5, 8], [-8, 2]].map(([x, y]) => f(x, y)), H.sap, { bias: 0.16, round: 3, relief: wood }).end(rich(B)[0]);
    for (const [x, w] of side ? [[-7.4, 4], [1.6, 5]] : [[-6.4, 4], [2.4, 4]]) {
      const [ex, ey] = f(x, -5);
      if (rig.shut) { s.dot(LINE, ex, ey + 4, w, 1); continue; }
      s.dot(LINE, ex, ey, w, 7).dot(LINE, ex + 1, ey - 1, w - 2, 9).dot(lit ? R.seal[4] : '#ffffff', ex + 1, ey, 2, 3).dot(lit ? R.seal[3] : H.leather[2], ex + 1, ey + 5, w - 2, 1);
    }
    const [mx, my] = f(0, 6);
    s.dot(rich(H.bark)[1], mx - 3, my, 6, 1).dot(rich(H.bark)[1], mx - 4, my - 1).dot(rich(H.bark)[1], mx + 3, my - 1).end(null);
    // Nariz: una rama cortada, con su anillo en la punta. De frente se ve la punta.
    const n = pose === 'strike' || pose === 'thrust' ? 23 : 13;
    if (side) s.coil([f(-1, 1), f(-1 - n * 0.55, 1.8), f(-1 - n, 0.6)], [2.7, 2.2, 1.7], nose, { bias: 0.1, relief: (t) => ((t * 9) % 2 < 0.5 ? -0.16 : 0) }).end(nose, 2).dot(rich(nose)[5], ...f(-2 - n, 0), 1, 2).end(null);
    else s.limb([f(0, 1), f(0, 3)], [2.5, 2.8], nose, 0.1).end(nose, 2).limb([f(0, 3.2)], [1.6], nose, 0.4).dot(rich(nose)[1], ...f(-0.5, 2.8)).end(null);
  }
  // Musgo solo en el hombro que mira al norte, para no tapar la forma.
  const M: [number, number, number][] = side ? [[13, -16, 7], [10, -14, 9], [7, -13, 6]] : up ? [[-12, -14, 8], [-8, -13, 6], [11, -14, 9]] : [[12, -15, 8], [9, -14, 6]];
  s.mass(M.map(([x, y, n]) => ({ p: [add(c, x, y), add(c, x + 0.6, y + n * 0.6)] as Pt[], r: [2.7, 1.4] })), H.mossy, { blend: 3, relief: (x, y) => ((x * 3 + y * 5) % 7 < 2 ? 0.26 : 0) }).end(H.mossy, 1);
  if (gear.sombreiro === 'cogomelo') {
    s.limb([add(c, 1, -16), add(c, 1, -22)], [4, 3.4], H.cream).end(H.cream).blob(at([[-15, -20], [-9, -30], [2, -34], [13, -30], [18, -20], [2, -17]]), H.crimson, { round: 7 }).end(H.crimson, 1);
    for (const [x, y] of [[-7, -25], [3, -29], [10, -23], [0, -21]]) s.limb([add(c, x, y)], [1.9], H.white, 0.2);
    s.end(null);
  } else if (gear.sombreiro === 'nino') {
    s.blob(at([[-12, -22], [0, -19], [13, -22], [10, -15], [0, -13], [-10, -15]]), H.root, { round: 3, relief: (x, y) => (Math.sin(x * 1.9 + y * 2.7) > 0.5 ? -0.4 : 0.1) }).end(H.root, 1);
    for (const x of [-4, 3]) s.limb([add(c, x, -23), add(c, x, -25)], [3, 2.4], H.steel, 0.3).end(H.steel);
  } else {
    // Un solo brote, que sale del corte.
    s.coil([add(c, 4, -17), add(c, 5, -22), add(c, 4, -28)], [1.3, 1.1, 0.8], T).end(T);
    for (const [x, y, u, v] of [[4, -27, -5, -32], [4, -28, 11, -33]]) s.lock(add(c, x, y), add(c, (x + u) / 2, v), add(c, u, v), 5.4, H.mossy, 0.18).end(H.mossy);
  }
  // Setas de repisa en el costado.
  if (!up) for (const [x, y, w] of [[13, 6, 4.4], [13.4, 10.6, 3]]) s.limb([add(c, x, y), add(c, x + w, y)], [2, 1.5], H.crimson, 0.15).end(H.crimson).dot(H.cream[3], c[0] + x, c[1] + y + 1, w, 1).end(null);
  if (gear.roupa) for (let i = 0; i < 14; i++) { const G = gear.roupa === 'cortiza' ? H.leather : H.leaf, x = side ? 5 + ((i * 7) % 8) : -11 + ((i * 7) % 23), y = side ? -12 + i * 1.7 : up ? -10 + i * 1.6 : 8 + (i % 3) * 2.4; s.lock(add(c, x, y), add(c, x + 2, y), add(c, x + 2, y + 6), 5, G, i % 3 ? 0 : 0.2).end(G); }
  return s.render();
}
