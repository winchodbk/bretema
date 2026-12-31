/** El mapa de Iria: sitios, caminos entre ellos y cuándo se puede ir a cada uno. */
import type { Line } from './script';
import type { Checkpoint } from '../save';

/** Los puntos de la historia, en el orden en que ocurren. */
export const STORY: Checkpoint[] = ['salgadoiro', 'mamoa', 'eira', 'furna', 'caturo', 'monte', 'xabarin', 'ponte', 'sello', 'fraga', 'decurion', 'pico', 'serpe', 'enterro', 'alxibe', 'castro', 'lupa', 'vakner', 'besta', 'teixido', 'cume', 'solis', 'solpor', 'libredon', 'alen', 'ente', 'fin', 'casa', 'tumba', 'campo', 'aviso', 'xuntar', 'despois'];
export const past = (at: Checkpoint, point: Checkpoint): boolean => STORY.indexOf(at) >= STORY.indexOf(point);

export type RegionId = 'carregal' | 'aldea' | 'mamoa' | 'salgadoiro' | 'furna' | 'monte' | 'ponte' | 'fraga' | 'pico' | 'souto' | 'castro' | 'alxibe' | 'libredon' | 'xiabre' | 'vakner' | 'teixido' | 'solis' | 'cintolo' | 'brasas' | 'pindo' | 'medulas' | 'limia';
export type Sign = 'lake' | 'huts' | 'dolmen' | 'salt' | 'cave' | 'wood' | 'bridge' | 'camp' | 'peak' | 'tree' | 'fort' | 'well' | 'star' | 'wolf' | 'beast' | 'cliff' | 'sun' | 'crown' | 'fire' | 'bolt' | 'mine' | 'ford';
export interface Region {
  id: RegionId;
  name: string;
  /** Una línea sobre el sitio, para el mapa. */
  about: string;
  sign: Sign;
  x: number; y: number;
  /** Puntos de la historia que ocurren aquí. */
  story: Checkpoint[];
  /** Se conoce a partir de este punto. */
  from: Checkpoint;
  /** Opcional: lo cuentan al abrirse. */
  rumour?: Line[];
  /** Se ve, pero no se entra hasta que acaba la historia. */
  shut?: Line[];
}

export const REGIONS: Region[] = [
  { id: 'aldea', name: 'A aldea', about: 'La casa de Breixo. Huele a sardina desde aquí.', sign: 'huts', x: 58, y: 100, story: ['aviso', 'despois'], from: 'monte', shut: [{ who: 'Breixo', text: 'A casa se vuelve al final. Con la red.' }] },
  { id: 'mamoa', name: 'A mámoa', about: 'La casa de los que vivieron antes.', sign: 'dolmen', x: 80, y: 78, story: ['mamoa'], from: 'monte' },
  { id: 'salgadoiro', name: 'O Salgadoiro', about: 'Las salazones de Caturo. La sal vuelve a salar.', sign: 'salt', x: 100, y: 95, story: ['salgadoiro', 'eira', 'caturo'], from: 'monte' },
  { id: 'furna', name: 'As Furnas', about: 'Grutas con marea, debajo de la sal.', sign: 'cave', x: 122, y: 112, story: ['furna'], from: 'monte' },
  { id: 'monte', name: 'O monte', about: 'La Estadea sigue dando la vuelta al soto.', sign: 'wood', x: 128, y: 72, story: ['monte', 'xabarin'], from: 'monte' },
  { id: 'ponte', name: 'A ponte', about: 'El puente del sello, sobre el río grande.', sign: 'bridge', x: 104, y: 42, story: ['ponte', 'sello'], from: 'ponte' },
  { id: 'fraga', name: 'A fraga talada', about: 'Tocones hasta donde se ve, y un campamento.', sign: 'camp', x: 146, y: 27, story: ['fraga', 'decurion'], from: 'fraga' },
  { id: 'pico', name: 'O Pico Sacro', about: 'Un monte hueco con una piedra que pregunta.', sign: 'peak', x: 282, y: 72, story: ['pico', 'serpe'], from: 'pico' },
  { id: 'souto', name: 'O castiñeiro', about: 'Doce piedras de río bajo un castaño.', sign: 'tree', x: 262, y: 94, story: ['enterro', 'tumba'], from: 'alxibe' },
  { id: 'alxibe', name: 'O alxibe', about: 'El pozo que da a todas las casas de Lupa.', sign: 'well', x: 196, y: 96, story: ['alxibe'], from: 'alxibe' },
  { id: 'castro', name: 'Castro Lupario', about: 'El castro donde se duerme de pie.', sign: 'fort', x: 178, y: 74, story: ['castro', 'lupa'], from: 'castro' },
  { id: 'vakner', name: 'O Vákner', about: 'Un monte por el que se va, pero no se vuelve.', sign: 'beast', x: 66, y: 25, story: ['vakner', 'besta'], from: 'vakner' },
  { id: 'teixido', name: 'Teixido', about: 'Un acantilado. Cuidado con los lagartos.', sign: 'cliff', x: 34, y: 11, story: ['teixido', 'cume'], from: 'teixido' },
  { id: 'solis', name: 'Ara Solis', about: 'El cabo donde se pone el sol. Aquí estaba la puerta.', sign: 'sun', x: 24, y: 47, story: ['solis', 'solpor'], from: 'solis' },
  { id: 'libredon', name: 'Libredón', about: 'Un bosque cualquiera. Por ahora.', sign: 'star', x: 218, y: 46, story: ['libredon', 'alen', 'ente', 'fin'], from: 'libredon' },
  {
    id: 'carregal', name: 'A cidade asulagada', about: 'Opcional. Una laguna donde suena un cuerno.', sign: 'lake', x: 24, y: 72, story: [], from: 'fraga',
    rumour: [
      { text: 'De noche, muy lejos, suena un cuerno. No viene de ningún monte. Viene de abajo.' },
      { who: 'Sabela', text: 'Es en la laguna. Al oeste.' },
      { who: 'Eira', text: '¿Quién toca un cuerno debajo del agua?' },
      { who: 'Sabela', text: 'Los míos, creo. No hace falta que vayamos.' },
      { who: 'Breixo', text: 'Entonces vamos.' },
    ],
  },
  {
    id: 'xiabre', name: 'O sétimo fillo', about: 'Opcional. Nadie duerme al pie de este monte.', sign: 'wolf', x: 164, y: 119, story: [], from: 'alxibe',
    rumour: [
      { who: 'Eira', text: 'Al sur, en el Xiabre, dicen que baja un lobo que cierra la puerta al salir.' },
      { who: 'Xabarín', text: 'Eso no es un lobo.' },
      { who: 'Pincheroto', text: '¿Es un perro muy educado?' },
      { who: 'Xabarín', text: 'Es alguien. Me gustaría ir a verlo.' },
    ],
  },
  // Un año después. Cada sitio, sin decir cuál conviene antes.
  { id: 'cintolo', name: 'A cova do rei', about: 'Una cueva que cobra la entrada. Dentro, alguien cuenta en voz alta.', sign: 'crown', x: 284, y: 20, story: [], from: 'xuntar' },
  { id: 'brasas', name: 'O monte queimado', about: 'Un bosque de un año que ya arde. Se ve el humo desde el río.', sign: 'fire', x: 184, y: 20, story: [], from: 'xuntar' },
  { id: 'pindo', name: 'O Pindo', about: 'Granito rosa frente al mar, y una nube que no se mueve.', sign: 'bolt', x: 50, y: 61, story: [], from: 'xuntar' },
  { id: 'medulas', name: 'As Médulas', about: 'Un monte rojo que están vaciando por dentro.', sign: 'mine', x: 307, y: 50, story: [], from: 'xuntar' },
  { id: 'limia', name: 'O Limia', about: 'El río del olvido. No se mueve de sitio.', sign: 'ford', x: 244, y: 122, story: ['xuntar'], from: 'xuntar' },
];
export const region = (id: RegionId): Region => REGIONS.find((r) => r.id === id)!;
export const known = (at: Checkpoint): Region[] => REGIONS.filter((r) => past(at, r.from));
/** Dónde sigue la historia. */
export const ahead = (at: Checkpoint): Region | undefined => REGIONS.find((r) => r.story.includes(at));

export const PATHS: [RegionId, RegionId][] = [
  ['carregal', 'mamoa'], ['aldea', 'mamoa'], ['mamoa', 'salgadoiro'], ['salgadoiro', 'furna'], ['salgadoiro', 'monte'], ['monte', 'ponte'], ['ponte', 'fraga'], ['monte', 'castro'],
  ['fraga', 'libredon'], ['castro', 'libredon'], ['castro', 'alxibe'], ['libredon', 'pico'], ['pico', 'souto'], ['souto', 'alxibe'], ['alxibe', 'xiabre'], ['furna', 'xiabre'],
  ['ponte', 'vakner'], ['vakner', 'teixido'], ['teixido', 'solis'], ['vakner', 'solis'], ['solis', 'carregal'],
  // Pasa por Libredón, cuando Libredón es todavía un bosque cualquiera.
  ['fraga', 'pico'],
  ['fraga', 'brasas'], ['brasas', 'libredon'], ['brasas', 'cintolo'], ['libredon', 'cintolo'], ['cintolo', 'medulas'], ['medulas', 'pico'], ['vakner', 'pindo'], ['pindo', 'carregal'], ['pindo', 'aldea'], ['souto', 'limia'], ['xiabre', 'limia'],
];
/** Camino más corto entre dos sitios, con los extremos. */
export function route(a: RegionId, b: RegionId, open: RegionId[]): RegionId[] {
  const from = new Map<RegionId, RegionId | null>([[a, null]]);
  for (const at of from.keys()) for (const [p, q] of PATHS) for (const [s, e] of [[p, q], [q, p]]) if (s === at && open.includes(e) && !from.has(e)) from.set(e, s);
  if (!from.has(b)) return [a, b];
  const out: RegionId[] = [];
  for (let at: RegionId | null | undefined = b; at; at = from.get(at)) out.unshift(at);
  return out;
}

/** La primera vez que se abre el mapa. */
export const FIRST: Line[] = [
  { who: 'Cernu', text: 'El carro va a paso de buey, y los del carro, a paso de santo. Hay tiempo para dar un rodeo.' },
  { who: 'Eira', text: 'Cuando veáis piedras amontonadas junto al camino, es un milladoiro. Desde ahí se puede ir a cualquier sitio.' },
];
