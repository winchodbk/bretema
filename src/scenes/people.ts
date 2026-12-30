/**
 * Todos los personajes, en mapa y combate: el mismo muñeco de 24 píxeles, al estilo de los 16 bits.
 * Cabezas y torsos son plantillas; brazos, piernas y armas se colocan según la postura.
 */
import type { Outfit } from '../data/gear';
import { Figure, type Piece, type Pt } from './figure';
import { H, INK, R, type Ramp } from './pixels';

/** Tamaño del lienzo y punto entre los pies. */
export const SIZE = { w: 60, h: 40, x: 32, y: 36 };
const LINE = '#16101c';

export type PoseId = 'idle0' | 'idle1' | 'windup' | 'strike' | 'cast' | 'guard' | 'hurt';
type View = 'left' | 'down' | 'up';
type Style = 'messy' | 'short' | 'long' | 'bald' | 'wave' | 'pony' | 'boar';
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
  braid?: boolean;
  spear?: boolean;
  /** Escudo alto en el otro brazo. */
  shield?: Ramp;
  /** Casco con penacho. */
  crest?: Ramp;
  child?: boolean;
  bare?: boolean;
  weapon?: Weapon;
  /** Metal del arma, si no es el corriente. */
  blade?: Ramp;
  /** Piel que no es de vivo. */
  skin?: Ramp;
  eyes?: string;
  cap?: Ramp;
}

const BLOND: Ramp = ['#58310f', '#9a6420', '#dfa945', '#ffe9a0'];
const LOOKS: Record<string, Look> = {
  breixo: { style: 'messy', hair: H.brown, top: H.cream, legs: H.slate, trim: H.crimson, cape: H.crimson, weapon: 'sword' },
  cernu: { style: 'long', hair: H.white, top: H.leaf, legs: H.leaf, trim: H.gold, robe: true, weapon: 'staff' },
  sabela: { style: 'wave', hair: H.copper, top: H.indigo, legs: H.cream, trim: H.crimson, robe: true, weapon: 'sickle' },
  xabarin: { style: 'boar', hair: H.boar, top: H.skin, legs: H.boar, trim: H.gold, bare: true, weapon: 'mace' },
  eira: { style: 'pony', hair: H.raven, top: H.leaf, legs: H.leather, trim: H.gold, weapon: 'daggers' },
  camala: { style: 'short', hair: H.white, top: H.indigo, legs: H.indigo, trim: H.cream, robe: true, bun: true },
  reburro: { style: 'messy', hair: BLOND, top: H.leaf, legs: H.leather, trim: H.gold, child: true },
  aunia: { style: 'short', hair: H.raven, top: H.crimson, legs: H.leather, trim: H.gold, braid: true, spear: true },
  medamo: { style: 'bald', hair: H.white, top: H.slate, legs: H.leather, trim: H.cream },
  teodoro: { style: 'short', hair: H.raven, top: H.cream, legs: H.cream, trim: H.crimson, robe: true, beard: true },
  vixia: { style: 'short', crest: H.crimson, hair: H.gold, top: H.indigo, legs: H.leather, trim: H.gold, spear: true, weapon: 'spear' },
  caturo: { style: 'bald', hair: H.raven, top: H.skin, legs: H.leather, trim: H.cream, bare: true, weapon: 'hook' },
  trasno: { style: 'messy', hair: H.boar, top: H.leaf, legs: H.bark, trim: H.crimson, child: true, cap: H.crimson, skin: [H.boar[0], H.boar[1], '#a8654f', '#e2a47e'], eyes: R.fire[0] },
  sombra: { style: 'long', hair: ['#0f1f27', INK, '#1a343e', '#2b525c'], top: ['#0b0f14', INK, '#1a343e', '#2b525c'], legs: ['#0b0f14', INK, '#1a343e', '#2b525c'], trim: R.seal, robe: true, skin: [INK, INK, INK, '#0f1f27'], eyes: R.seal[4] },
  lavandeira: { style: 'wave', hair: H.white, top: H.slate, legs: H.cream, trim: H.indigo, robe: true, skin: [R.flesh[1], R.flesh[2], R.flesh[3], R.flesh[4]] },
  moura: { style: 'wave', hair: H.gold, top: H.cream, legs: H.cream, trim: H.gold, robe: true },
  afogado: { style: 'messy', hair: R.moss.slice(0, 4), top: R.moss.slice(0, 4), legs: R.moss.slice(0, 4), trim: R.slate.slice(0, 4), skin: [R.flesh[0], R.flesh[1], R.flesh[2], R.flesh[3]] },
  artai: { style: 'short', hair: BLOND, top: H.indigo, legs: H.slate, trim: H.gold, cape: H.leaf, weapon: 'staff' },
  lupa: { style: 'wave', hair: H.raven, top: H.crimson, legs: H.crimson, trim: H.gold, robe: true, cape: H.raven, weapon: 'sickle', blade: H.gold },
  tardo: { style: 'messy', hair: [H.boar[0], H.boar[0], H.boar[1], H.boar[2]], top: [H.boar[0], H.boar[0], H.boar[1], H.boar[2]], legs: H.boar, trim: H.boar, child: true, skin: [H.boar[0], H.boar[1], H.boar[2], H.boar[3]], eyes: R.fire[3] },
  estadea: { style: 'long', hair: [R.slate[3], R.slate[4], R.slate[5], R.slate[6]], top: [R.slate[2], R.slate[4], R.slate[5], R.slate[6]], legs: [R.slate[2], R.slate[4], R.slate[5], R.slate[6]], trim: R.seal, robe: true, skin: [INK, INK, R.slate[1], R.slate[1]], eyes: R.seal[4] },
  lexionario: { style: 'short', crest: H.crimson, hair: H.steel, top: H.steel, legs: H.crimson, trim: H.crimson, spear: true, weapon: 'spear', shield: H.crimson },
  sagitario: { style: 'short', hair: H.steel, top: H.leather, legs: H.crimson, trim: H.crimson, weapon: 'bow' },
  decurion: { style: 'short', crest: H.white, hair: H.gold, top: H.steel, legs: H.crimson, trim: H.gold, cape: H.crimson, weapon: 'sword' },
  esquecido: { style: 'bald', hair: [R.seal[0], R.seal[0], R.seal[1], R.seal[2]], top: ['#0b0f14', INK, R.seal[0], R.seal[1]], legs: ['#0b0f14', INK, R.seal[0], R.seal[1]], trim: R.seal, robe: true, skin: [INK, R.seal[0], R.seal[1], R.seal[2]], eyes: R.seal[4] },
  atanasio: { style: 'short', hair: H.brown, top: H.leather, legs: H.leather, trim: H.cream, robe: true },
};

/** Lo que cambia cada pieza de equipo en el dibujo. */
export const OUTFITS: Record<string, Partial<Look>> = {
  bronce: { blade: H.gold },
  acivro: { blade: H.mossy },
  oso: { blade: H.cream },
  acibeche: { blade: H.raven },
  sago: { cape: H.indigo, trim: H.indigo },
  coroza: { cape: H.sap, top: H.sap, trim: H.root },
  capelo: { style: 'short', hair: H.gold, crest: H.crimson },
  lino: { top: H.white, legs: H.white, trim: H.gold },
  ferrada: { blade: H.steel },
  pelello: { cape: H.boar, top: H.boar },
  buxo: { blade: H.crimson },
  hedra: { cape: H.leaf },
  lua: { blade: H.white },
  cairo: { blade: H.sap },
  loriga: { top: H.steel, trim: H.crimson, legs: H.crimson },
  falcata: { blade: H.copper },
  teixo: { blade: H.leaf },
  manto: { cape: H.crimson, trim: H.gold },
};
let worn: Record<string, Outfit> = {};
/** Viste a los personajes. Las hojas que se dibujen después salen con esta ropa. */
export function dress(w: Record<string, Outfit>): void { worn = w; }
/** Distingue una hoja de otra según lo que lleva puesto. */
export const outfitKey = (id: string): string => `${id}|${worn[id]?.arma ?? ''}|${worn[id]?.roupa ?? ''}`;
const lookOf = (id: string): Look => Object.assign({}, LOOKS[id], OUTFITS[worn[id]?.arma ?? ''], OUTFITS[worn[id]?.roupa ?? '']);

// h/H/i pelo de sombra a luz · s/S piel · e ojo · t adorno
const SHORT = {
  left: ['...HHHHH...', '..HiiHHHH..', '.HiiHHHHHH.', '.HiHHHHHHhh', '.HHHHHHHHhh', '.HSSHSHHHhh', '.SeSSeHSHh.', '.SeSSeSsHh.', '.SSSSSSsh..', '..SSSSs....'],
  down: ['...HHHHH...', '..HiHHHHH..', '.HiiHHHHHh.', '.HiHHHHHHh.', '.HHHHHHHHh.', '.HSHSSHSHh.', '.HSeSSSeSh.', '.SSeSSSeSs.', '.SSSSSSSSs.', '..sSSSSSs..'],
  up: ['...HHHHH...', '..HiiHHHH..', '.HiiHHHHHh.', '.HiHHHHHHh.', '.HHHHHHHHh.', '.HHHHHHHhh.', '.HHHHHHHhh.', '.hHHhHHhhh.', '..hHHhHhh..', '...hhhhh...'],
};
const HEAD: Record<Style, Record<View, string[]>> = {
  short: SHORT,
  messy: {
    left: ['....H..H...', '..HHiHHHH.H', '.HiiHHHHHHH', 'HHiHHHHHHHh', 'HiHHHHHHHhh', 'HHSHSHHHHhh', '.SeSSeHSHhh', '.SeSSeSsHh.', '.SSSSSSsh..', '..SSSSs....'],
    down: ['..H..H.H...', '.HHiHHHHHH.', 'HHiiHHHHHHh', 'HiiHHHHHHhh', 'HiHHHHHHHhh', 'HHSHHSHHShh', 'HSSeSSSeSsh', '.SSeSSSeSs.', '.SSSSSSSSs.', '..sSSSSSs..'],
    up: ['..H..H.H...', '.HHiiHHHHH.', 'HHiiHHHHHHh', 'HiiHHHHHHhh', 'HHHHHHHHHhh', 'HHHHHHHHhhh', '.HHHHHHHhh.', 'hHHhHHhHhhh', '.hHHhHHhh..', '..h.hhh.h..'],
  },
  long: {
    left: ['...HHHHH...', '..HiiHHHH..', '.HiiHHHHHH.', '.ttttttttth', '.HHSHHHHHHh', '.HHSHHSHHHh', '.SeSSeSHHHh', '.SeSSeSHHhh', '.iiHHHHHHhh', '.iiHHHhHHhh', '..iHHHhHHhh', '..iHHh..Hhh', '...Hh....h.'],
    down: ['...HHHHH...', '..HiHHHHH..', '.HiiHHHHHh.', '.ttttttttt.', '.HHHSSSHHh.', '.HHHSSSHHh.', 'HHSeSSSeShh', 'HHSeSSSeShh', 'HHiHHHHHHhh', 'Hh.iHHHh.hh', 'Hh.iHHHh.hh', 'h...HHh...h', '.....h.....'],
    up: ['...HHHHH...', '..HiiHHHH..', '.HiiHHHHHh.', '.ttttttttt.', '.HHHHHHHHh.', 'HHiHHHHHhhh', 'HHiHHHHHhhh', 'HHHHHHHHhhh', 'HHHHhHHHhhh', 'hHHhHHhHhhh', '.HHhHHhHhh.', '.hHhHHhHh..', '...h.hh....'],
  },
  bald: {
    left: ['...SSSSS...', '..SSSSSSS..', '.SSSSSSSSs.', '.SSSSSSSHHh', '.SSSSSSHHHh', '.hhShhSHHHh', '.SeSSeSSHh.', '.SeSSeSsHh.', '.iiHHHHhh..', '..iHHHh....', '..iHHh.....', '...Hh......'],
    down: ['...SSSSS...', '..SSSSSSS..', '.SSSSSSSSs.', '.SSSSSSSSs.', 'HSSSSSSSSsh', 'HShhSSShhsh', 'HSSeSSSeSsh', '.SSeSSSeSs.', '.siHHHHHhs.', '..iHHHHHh..', '...iHHHh...', '....HHh....'],
    up: ['...SSSSS...', '..SSSSSSS..', '.SSSSSSSSs.', '.SSSSSSSSs.', 'HHSSSSSSshh', 'HHHSSSSshhh', 'HHHHHHHHhhh', '.HHHHHHHhh.', '.hHHhHHhhh.', '...hhhhh...'],
  },
  wave: {
    left: ['...HHHHH...', '..HiiHHHtt.', '.HiiHHHHtt.', '.HiHHHHHHHh', 'HHHHHHHHHHh', 'HHSSHSHHHHh', 'HSeSSeHSHHh', '.SeSSeSsHHh', '.SSSSSSsHHh', '..SSSSsHHhh', '.......HHhh', '.......HHhh', '........Hh.', '........hh.'],
    down: [...SHORT.down.slice(0, 5), 'HHSHSSHSHhh', 'HHSeSSSeShh', 'HHSeSSSeShh', 'HHSSSSSSShh', 'HH.SSSSSshh', 'Hh.......hh', 'Hh.......hh', '.h.......h.'],
    up: [...SHORT.up.slice(0, 8), '.HHHhHHhhh.', '.HHHhHHhhh.', '.HHhhHHhhh.', '..HhhHhhh..', '...hhhhh...'],
  },
  pony: {
    left: ['...HHHHH.....', '..HiiHHHHtHH.', '.HiiHHHHHtHHh', '.HiHHHHHHhHHh', 'HHHHHHHHHhhHh', 'HHSHHSHHHh.Hh', '.SeSSeHSHh.Hh', '.SeSSeSsHh.hh', '.SSSSSSsh..h.', '..SSSSs......'],
    down: SHORT.down, up: SHORT.up,
  },
  boar: {
    left: ['......i..i.i..', '.....iHi.HiHi.', '....HHHHHHHhHi', '...HiiHHHHhhH.', '..HiiHHHHHhhhi', '..HyyHHHHHhhH.', '.HHyeHHHHHhhh.', 'SSSiHHHHHHhhi.', 'SeSiHtHHHhhh..', 'SSStHtHHhhh...', '..ttttHhh.....'],
    down: SHORT.down, up: SHORT.up,
  },
};
const BEARD: Record<View, string[]> = {
  left: ['.iHHHHHhh..', '..HHHHh....', '...HHh.....'], down: ['.HHHHHHHHh.', '..HHHHHHh..', '....HHh....'], up: [],
};
const CLOSED = (rows: string[]): string[] => rows.map((r, i) => (rows[i - 1]?.includes('e') && r.includes('e') ? r : r.replace(/ey|e/g, (m) => (m === 'ey' ? 'HH' : 'S'))));

// a/A/B tela de sombra a luz · g/G cinturón y hebilla · t orla
const TUNIC: Record<View, string[]> = {
  left: ['.BAAAa.', 'BBAAAaa', 'BAAAAaa', 'BAAAAa.', 'gGggggg', 'BAAAAaa', 'ttttttt'],
  down: ['.BAAAAa.', 'BBAAAAaa', 'BAAAAAaa', '.BAAAAa.', '.ggGGgg.', 'BBAAAAaa', 'tttttttt'],
  up: ['.BAAAAa.', 'BBAAAAaa', 'BAAAAAaa', '.BAAAAa.', '.gggggg.', 'BBAAAAaa', 'tttttttt'],
};
const ROBE: Record<View, string[]> = {
  left: ['..BAAAa..', '.BBAAAaa.', '.BAAAAaa.', '.BAAAAa..', '.gGggggg.', '.LMMMlMl.', '.LMMlMMl.', 'LLMMlMMll', 'LMMMlMMMl', 'LMMlMMMll', 'ttttttttt'],
  down: ['..BAAAAa..', '.BBAAAAaa.', '.BAAAAAaa.', '..BAAAAa..', '..ggGGgg..', '.LMMMMMMl.', '.LMlMMlMl.', 'LLMlMMlMll', 'LMMlMMlMMl', 'LMlMMMMlMl', 'tttttttttt'],
  up: ['..BAAAAa..', '.BBAAAAaa.', '.BAAAAAaa.', '..BAAAAa..', '..gggggg..', '.LMMMMMMl.', '.LMlMMlMl.', 'LLMlMMlMll', 'LMMlMMlMMl', 'LMlMMMMlMl', 'tttttttttt'],
};
const BRUTE = ['.BBAAAAaa.', 'BBBAAAAaaa', 'BBAAAAAaaa', '.BAAaAAaa.', '.BAAAAAaa.', '.gGGgggggg', 'LMMlMMlMMl', 'MlMMlMMlMl', '.M.l.M.l..'];

interface Stance { dx: number; dip: number; front: number; back: number; hand: Pt; off: Pt; angle?: number; shut?: boolean }
const STANCES: Record<PoseId, Stance> = {
  idle0: { dx: 0, dip: 0, front: -3, back: 3, hand: [-3, 5], off: [3, 5] },
  idle1: { dx: 0, dip: 1, front: -3, back: 3, hand: [-3, 5], off: [3, 5] },
  windup: { dx: 1, dip: 0, front: -3, back: 4, hand: [5, -5], off: [-4, 3], angle: -50 },
  strike: { dx: -2, dip: 1, front: -7, back: 4, hand: [-7, 1], off: [4, 3], angle: 172 },
  cast: { dx: 0, dip: 0, front: -2, back: 3, hand: [-5, -5], off: [5, -5] },
  guard: { dx: 1, dip: 2, front: -4, back: 4, hand: [-6, -1], off: [-3, 3], angle: -80 },
  hurt: { dx: 2, dip: 2, front: -2, back: 5, hand: [-3, 5], off: [5, 3], shut: true },
};

const tones = (l: Look): Record<string, string> => ({
  h: l.hair[1], H: l.hair[2], i: l.hair[3], s: (l.skin ?? H.skin)[2], S: (l.skin ?? H.skin)[3], e: l.eyes ?? LINE, y: H.gold[3],
  a: l.top[1], A: l.top[2], B: l.top[3], l: l.legs[1], M: l.legs[2], L: l.legs[3], g: H.leather[1], G: H.gold[2], t: l.trim[2],
});

function thick(p: Piece, light: string, dark: string, a: Pt, b: Pt, w = 2): void {
  const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n), y = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
    p.rect(light, x, y, w - 1, w).rect(dark, x + w - 1, y, 1, w);
  }
}

function leg(f: Figure, l: Look, hip: Pt, foot: Pt, side: boolean): void {
  f.add(null, (p) => {
    const skin = l.bare ? H.skin : l.legs;
    thick(p, skin[2], skin[1], hip, [foot[0], foot[1] - 3], 3);
    p.rect(H.leather[2], foot[0], foot[1] - 2, 3, 2).rect(H.leather[1], foot[0] + 2, foot[1] - 2, 1, 2);
    if (side) p.rect(H.leather[2], foot[0] - 1, foot[1] - 1, 1, 1);
  });
}

function arm(f: Figure, l: Look, from: Pt, to: Pt, near: boolean): void {
  const w = l.bare ? 3 : 2;
  f.add(near ? l.top[l.bare ? 1 : 0] : null, (p) => thick(p, l.top[near ? 3 : 2], l.top[near ? 2 : 1], from, to, w));
  f.add(null, (p) => p.rect((l.skin ?? H.skin)[3], to[0], to[1], w, 2).rect((l.skin ?? H.skin)[2], to[0] + w - 1, to[1] + 1, 1, 1));
}

/** El arma solo se ve al usarla, como en los clásicos. */
function weapon(f: Figure, kind: Weapon, hand: Pt, deg: number, blade?: Ramp): void {
  const M = blade ?? H.steel, D = blade ?? H.gold;
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  const at = (d: number, n = 0): Pt => [hand[0] + 1 + c * d - s * n, hand[1] + 1 + s * d + c * n];
  f.add(LINE, (p) => {
    if (kind === 'sword') { thick(p, M[3], M[2], at(2), at(13)); p.line(H.gold[2], ...at(2, -2), ...at(2, 3)); }
    if (kind === 'staff') { thick(p, H.leather[3], H.leather[2], at(-5), at(12)); p.rect(D[2], ...at(13, 1), 3, 3).rect(D[3], ...at(13, 1), 1, 1); if (blade) for (const d of [3, 7, 10]) p.rect(D[2], ...at(d, -1), 1, 1); }
    if (kind === 'mace') { thick(p, H.leather[3], H.leather[2], at(0), at(7)); thick(p, (blade ?? H.leather)[2], (blade ?? H.leather)[1], at(8), at(13), 5); p.line(H.steel[2], ...at(9, -1), ...at(9, 4)).line(H.steel[3], ...at(12, -1), ...at(12, 4)); }
    if (kind === 'sickle') {
      p.line(H.leather[2], ...at(0), ...at(5));
      for (let i = 0; i <= 14; i++) { const a = -0.3 + (i / 14) * 3.4, q = at(8 - Math.cos(a) * 4, 4 - Math.sin(a) * 5); p.rect(D[i % 5 === 1 ? 3 : blade ? 1 : 2], q[0], q[1], i > 10 ? 1 : 2, 1); }
    }
    if (kind === 'daggers') { thick(p, M[3], M[2], at(2), at(7)); p.line(H.gold[2], ...at(2, -1), ...at(2, 2)); }
    if (kind === 'spear') { thick(p, H.leather[3], H.leather[2], at(-7), at(11)); p.line(H.steel[3], ...at(12), ...at(15)).line(H.steel[2], ...at(12, 1), ...at(14, 1)); }
    if (kind === 'bow') { for (let i = 0; i <= 16; i++) { const a = -1.4 + (i / 16) * 2.8, q = at(Math.cos(a) * 5, Math.sin(a) * 8); p.rect(H.leather[i % 5 ? 2 : 3], q[0], q[1], 2, 1); } p.line(H.cream[2], ...at(1, -8), ...at(1, 8)); }
    if (kind === 'hook') { thick(p, H.leather[3], H.leather[2], at(-2), at(9)); for (let i = 0; i <= 12; i++) { const a = -0.2 + (i / 12) * 3.6, q = at(11 + Math.sin(a) * 4, 4 - Math.cos(a) * 4); p.rect(H.steel[i % 4 ? 2 : 3], q[0], q[1], 2, 1); } }
  });
}

function head(f: Figure, l: Look, view: View, x: number, y: number, shut = false): void {
  const rows = HEAD[l.style][view], c = tones(l);
  if (l.style === 'boar') { c.t = H.cream[3]; c.s = H.skin[1]; c.S = H.skin[2]; }
  f.add(LINE, (p) => p.stamp(shut ? CLOSED(rows) : rows, x, y, c));
  if (l.beard) f.add(null, (p) => p.stamp(BEARD[view], x, y + 8, c));
  if (l.cap) f.add(LINE, (p) => p.stamp(['......Cc', '...CCCc.', '..CCCCCc', '.CCCCCCc', 'CCCCCCCc'], x + 1, y - 3, { C: l.cap![2], c: l.cap![1] }));
  if (l.crest) {
    const side = view === 'left';
    f.add(null, (p) => p.rect(l.crest![2], x + (side ? 3 : 4), y - 2, side ? 7 : 3, 2).rect(l.crest![3], x + (side ? 3 : 4), y - 2, side ? 4 : 2, 1));
  }
  if (l.bun) f.add(LINE, (p) => p.stamp(['iHh', 'HHh'], view === 'left' ? x + 10 : x + 4, view === 'left' ? y + 2 : y - 1, c));
  if (l.braid) f.add(LINE, (p) => p.stamp(['Hh', 'iH', 'Hh', 'iH', 'Hh', 'tt'], view === 'left' ? x + 8 : view === 'up' ? x + 5 : x + 9, y + 8, c));
}

/** Postura de combate, mirando a la izquierda. */
export function battler(id: string, pose: PoseId): HTMLCanvasElement {
  if (id === 'pincheroto') return stump(pose);
  const f = new Figure(SIZE.w, SIZE.h), l = lookOf(id), q = STANCES[pose], X = SIZE.x, Y = SIZE.y, c = tones(l);
  const x = X + q.dx, top = Y - 13 + q.dip - (l.bare ? 1 : 0) + (l.child ? 2 : 0), flying = pose === 'strike' || pose === 'cast' ? 4 : pose === 'idle1' ? 1 : 0;
  if (l.cape) f.add(null, (p) => p.poly(l.cape![1], [[x, top], [x + 5, top + 1], [x + 7 + flying, Y - 5 - flying], [x + 2, Y - 4 - flying * 0.5]]).line(l.cape![2], x + 4, top + 2, x + 5 + flying, Y - 6 - flying));
  const so: Pt = [x + (l.bare ? 4 : 2), top + 1], sh: Pt = [x - (l.bare ? 5 : 4), top + (l.bare ? 2 : 1)];
  const hand: Pt = [sh[0] + q.hand[0] + 1, sh[1] + q.hand[1]], off: Pt = [so[0] + q.off[0], so[1] + q.off[1]];
  arm(f, l, so, off, false);
  if (l.weapon === 'daggers' && q.angle !== undefined) weapon(f, 'daggers', off, pose === 'strike' ? 200 : q.angle - 40, l.blade);
  leg(f, l, [x, Y - 6 + q.dip], [X + q.back - 1, Y], true);
  leg(f, l, [x - 3, Y - 6 + q.dip], [X + q.front - 2, Y], true);
  if (l.bare) f.add(null, (p) => p.stamp(BRUTE, x - 5, top, c).line(H.indigo[2], x - 4, top + 3, x - 2, top + 1));
  else f.add(null, (p) => p.stamp((l.robe ? ROBE : TUNIC).left.filter((_, i) => !l.child || (i !== 1 && i !== 2)), x - (l.robe ? 5 : 4), top, c));
  if (l.cape) f.add(null, (p) => p.rect(l.cape![2], x - 4, top, 8, 2).rect(l.cape![3], x - 4, top, 3, 1));
  if (l.shield) f.add(LINE, (p) => p.rect(l.shield![2], x + 1, top + 1, 6, 11).rect(l.shield![3], x + 1, top + 1, 1, 10).rect(l.shield![1], x + 6, top + 2, 1, 10).rect(H.gold[3], x + 3, top + 6, 2, 2));
  const behind = pose === 'windup';
  if (q.angle !== undefined && l.weapon && behind) weapon(f, l.weapon, hand, q.angle, l.blade);
  head(f, l, 'left', x - (l.style === 'boar' ? 8 : 6), top - (l.style === 'boar' ? 11 : 9), q.shut);
  if (q.angle !== undefined && l.weapon && !behind) weapon(f, l.weapon, hand, q.angle, l.blade);
  arm(f, l, behind ? [sh[0] + 4, sh[1]] : sh, hand, true);
  return f.outline(LINE).render();
}

/** Fotograma de paseo: 0 y 2 quieto, 1 y 3 paso. */
export function walker(id: string, view: View, frame: number): HTMLCanvasElement {
  if (id === 'pincheroto') return stump(frame % 2 ? 'idle1' : 'idle0');
  const f = new Figure(SIZE.w, SIZE.h), l = lookOf(id), X = SIZE.x, Y = SIZE.y, c = tones(l), side = view === 'left';
  const step = [0, 1, 0, -1][frame], bob = step ? 1 : 0, small = l.child ? 2 : 0, top = Y - 13 - bob + small, w = side ? 3 : 4;
  const cape = () => f.add(null, (p) => {
    if (side) p.poly(l.cape![1], [[X, top], [X + 5, top + 1], [X + 6 + bob * 2, Y - 5], [X + 2, Y - 4]]);
    else p.poly(l.cape![view === 'up' ? 2 : 1], [[X - 5, top], [X + 5, top], [X + 6 + step, Y - 3], [X - 6 + step, Y - 3]]).line(l.cape![1], X + 2, top + 3, X + 2 + step, Y - 5).line(l.cape![view === 'up' ? 3 : 1], X - 3, top + 2, X - 4 + step, Y - 5);
  });
  if (l.cape && view !== 'up') cape();
  const hands = (k: number): [Pt, Pt] => side
    ? [[X - 1, top + 2], [X - 1 - k * step * 3, top + 6 - bob]]
    : [[k < 0 ? X - 6 : X + 4, top + 2], [k < 0 ? X - 6 : X + 4, top + 6 - (k * step > 0 ? 1 : 0)]];
  if (side) arm(f, l, ...hands(-1), false);
  for (const k of [1, -1]) {
    const foot: Pt = side ? [X - 1 + k * (step ? step * 3 : 1), Y] : [k < 0 ? X - 4 : X + 1, Y - (k * step > 0 ? 1 : 0)];
    leg(f, l, [side ? X - 1 : foot[0], Y - 6 - bob], foot, side);
  }
  const body = (l.robe ? ROBE : TUNIC)[view];
  f.add(null, (p) => p.stamp(small ? body.filter((_, i) => i !== 1 && i !== 2) : body, X - w - (l.robe ? 1 : 0), top + (small ? 1 : 0), c));
  if (l.cape && view === 'up') cape();
  if (l.cape && view !== 'up') f.add(null, (p) => p.rect(l.cape![2], X - w, top, w * 2, 2).rect(l.cape![3], X - w, top, 3, 1));
  if (!side) arm(f, l, ...hands(-1), false);
  arm(f, l, ...hands(1), side);
  if (l.spear) f.add(LINE, (p) => p.rect(H.leather[2], X - 7, top - 8, 1, Y - top + 8).stamp(['.w.', 'wWw', '.w.'], X - 8, top - 11, { w: H.steel[2], W: H.steel[3] }));
  head(f, l, view, X - (side ? 6 : 5), top - 9);
  return f.outline(LINE).render();
}

// ───────────── Pincheroto ─────────────

const STUMP = [
  '.........vV...', '......vV.v....', '..mMmTTTTvmM..', '.mTTrrrTTTTTm.', '.TTTTrTTTTTTB.', '.FFFFFFFFFTBb.', '.FFEFFFEFFBbb.', '.FEEFFEEFfBBb.', '.FEEFFEEFfBbb.',
  '.FFFFFFFFfBBb.', '.BFFFFFFfBBbb.', '.BFFFFFfBBbBb.', '.BBFFFfBBBbBb.', '.BBBFfBBbBBb..', '..BbBBBbBBBb..', '...BbBbBBb....',
];
const REACH: Record<PoseId, [Pt, Pt]> = {
  idle0: [[-3, 6], [3, 6]], idle1: [[-3, 6], [3, 6]], windup: [[-4, 3], [5, 0]], strike: [[-4, 4], [5, 3]], cast: [[-4, -7], [4, -7]], guard: [[-4, 0], [-3, 4]], hurt: [[-4, 3], [5, 4]],
};
function stump(pose: PoseId): HTMLCanvasElement {
  const gear = worn.pincheroto ?? {}, nose = gear.arma ? H.crimson : H.sap;
  const f = new Figure(SIZE.w, SIZE.h), q = STANCES[pose], X = SIZE.x, Y = SIZE.y, x = X - 7 + q.dx, y = Y - 20 + q.dip, lit = pose === 'cast' || pose === 'strike';
  const limb = (a: Pt, b: Pt, near: boolean) => f.add(near ? LINE : null, (p) => {
    thick(p, H.root[near ? 3 : 2], H.root[near ? 2 : 1], a, b);
    const d = b[1] < a[1] ? -1 : 1;
    p.dot(H.root[2], b[0] - 1, b[1] + d * 2).dot(H.root[2], b[0] + 1, b[1] + d * 2).dot(H.root[2], b[0] + 2, b[1] + d);
  });
  const [l, r] = REACH[pose];
  limb([x + 1, y + 11], [x - 1 + l[0], y + 11 + l[1]], false);
  for (const [hx, fx] of [[x + 8, X + q.back], [x + 3, X + q.front - 1]]) f.add(null, (p) => {
    thick(p, H.root[2], H.root[1], [hx, Y - 6 + q.dip], [fx, Y - 2], 3);
    p.rect(H.root[2], fx - 2, Y - 1, 6, 1).dot(H.root[3], fx, Y - 2);
  });
  f.add(LINE, (p) => p.stamp(pose === 'hurt' ? STUMP.map((s, i) => (i === 8 ? s : s.replace(/E/g, 'F'))) : STUMP, x, y, {
    v: H.mossy[2], V: H.mossy[3], m: H.mossy[1], M: H.mossy[2], T: H.sap[2], r: H.root[2], F: H.sap[2], f: H.sap[1], E: LINE, B: H.bark[2], b: H.bark[1],
  }));
  if (lit) f.add(null, (p) => p.rect(R.seal[3], x + 2, y + 8, 1, 1).rect(R.seal[3], x + 6, y + 8, 1, 1));
  // Hiedra que le baja por la espalda.
  if (gear.roupa) f.add(LINE, (p) => { for (let i = 0; i < 26; i++) p.rect(H.leaf[i % 4 === 0 ? 3 : i % 3 ? 2 : 1], x + 7 + ((i * 5) % 7), y + 2 + Math.floor(i / 2), 2, 2); });
  const n = pose === 'strike' ? 9 : 5;
  f.add(H.bark[1], (p) => p.rect(nose[3], x + 4 - n, y + 10, n, 1).rect(nose[2], x + 4 - n, y + 11, n, 1).rect(H.root[3], x + 4 - n, y + 10, 1, 2));
  limb([x + 10, y + 10], [x + 11 + r[0], y + 10 + r[1]], true);
  return f.outline(LINE).render();
}
