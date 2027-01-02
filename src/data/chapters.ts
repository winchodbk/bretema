/** Los capítulos que se pueden repetir una vez acabados, y qué hay que olvidar para que vuelvan a pasar. */
import { CINTOLO } from './afterlands';
import { past, region, type RegionId } from './regions';
import type { StageId } from './stages';
import type { Checkpoint, World } from '../save';

export interface Chapter {
  id: string;
  name: string;
  /** Lo que ocurre solo una vez dentro del capítulo. Cofres y encargos no se tocan: lo cogido, cogido está. */
  own: RegExp;
  /** Puntos de la historia que abarca. Los sitios opcionales no tienen: se entra por la región. */
  at?: Checkpoint[];
  region?: RegionId;
  /** Con esto se da por acabado; si no, basta con que la historia haya seguido. */
  flag?: string;
  /** Con quién se empezaba. Sin él, va el grupo entero. */
  stage?: StageId;
  only?: string[];
  /** A quién se va a buscar: no puede venir ya en el grupo. */
  find?: string;
  /** Además, estas marcas. */
  also?: string[];
}
const LIMIA = { at: ['xuntar', 'despois'] as Checkpoint[], own: /^(limia-.*|visto-post-limia|visto-post-despois)$/, flag: 'visto-post-despois' };

export const CHAPTERS: Chapter[] = [
  { id: 'salgadoiro', name: 'O Salgadoiro', at: ['salgadoiro', 'mamoa', 'eira', 'furna', 'caturo'], stage: 'salgadoiro', own: /^(candea\d|moura|mamoa|furnas)$/ },
  { id: 'monte', name: 'O monte', at: ['monte', 'xabarin'], stage: 'monte', own: /^visto-monte$/ },
  { id: 'ponte', name: 'A ponte', at: ['ponte', 'sello'], stage: 'ponte', own: /^visto-ponte$/ },
  { id: 'fraga', name: 'A fraga talada', at: ['fraga', 'decurion'], stage: 'fraga', own: /^visto-fraga$/ },
  { id: 'pico', name: 'O Pico Sacro', at: ['pico', 'serpe', 'enterro'], stage: 'pico', own: /^(visto-pico|abalar|ollaparo)$/ },
  { id: 'castro', name: 'Castro Lupario', at: ['alxibe', 'castro', 'lupa'], stage: 'castro', own: /^(visto-alxibe|visto-castro|fio\d)$/ },
  { id: 'vakner', name: 'O Vákner', at: ['vakner', 'besta'], stage: 'vakner', own: /^(visto-vakner|pista-.*|vakner-dorme)$/ },
  { id: 'teixido', name: 'Teixido', at: ['teixido', 'cume'], stage: 'vakner', own: /^(visto-teixido|levada\d)$/ },
  { id: 'solis', name: 'Ara Solis', at: ['solis', 'solpor'], stage: 'solis', own: /^(visto-solis|visto-urco|cunchas)$/ },
  { id: 'libredon', name: 'Libredón e o Alén', at: ['libredon', 'alen', 'ente', 'fin', 'casa', 'tumba', 'campo'], stage: 'libredon', own: /^(visto-libredon|luz\d)$/ },
  { id: 'aviso', name: 'Un ano despois', at: ['aviso'], stage: 'aviso', own: /^(post-aviso|visto-post-aviso)$/ },
  { id: 'limia', name: 'O Limia', ...LIMIA, stage: 'limia' },
  { id: 'limia2', name: 'O Limia, solo con Sabela', ...LIMIA, only: ['breixo', 'sabela'] },
  { id: 'carregal', name: 'A cidade asulagada', region: 'carregal', flag: 'feito-cidade', own: /^(visto-carregal|cuerno|encargo-cidade|feito-cidade)$/ },
  { id: 'xiabre', name: 'O sétimo fillo', region: 'xiabre', flag: 'feito-setimo', own: /^(visto-xiabre|prenda\d|roi|encargo-setimo|feito-setimo)$/ },
  // Al rey se le deben los cofres: para salir sin deudas hace falta encontrarlos cerrados.
  { id: 'cintolo', name: 'A cova do rei', region: 'cintolo', flag: 'post-eira', find: 'eira', own: /^(visto-post-cintolo|post-conta\d|post-reixa|post-sendebeda|post-eira)$/, also: CINTOLO.loot!.map((l) => l.id) },
  { id: 'brasas', name: 'O monte queimado', region: 'brasas', flag: 'post-pincheroto', find: 'pincheroto', own: /^(visto-post-brasas|post-caldeiro|post-lume\d|post-pincheroto)$/ },
  { id: 'pindo', name: 'O Pindo', region: 'pindo', flag: 'post-artai', find: 'artai', own: /^(visto-post-pindo|post-torrado|post-artai)$/ },
  { id: 'medulas', name: 'As Médulas', region: 'medulas', flag: 'post-xabarin', find: 'xabarin', own: /^(visto-post-medulas|post-comporta|post-xabarin)$/ },
];
export const chapter = (id: string): Chapter | undefined => CHAPTERS.find((c) => c.id === id);

/** ¿Está acabado? */
export const finished = ({ at, flags }: World, c: Chapter): boolean => (c.flag ? flags.includes(c.flag) : past(at, c.at!.at(-1)!) && !c.at!.includes(at));
/** El capítulo al que pertenece un punto de la historia. */
export const chapterAt = (at: Checkpoint): Chapter => CHAPTERS.find((c) => c.at?.includes(at))!;
/** Por dónde anda una partida, para enseñarlo. */
export function whereabouts(w: World): string {
  if (w.revisit) return chapter(w.revisit.chapter)?.name ?? '';
  if (w.where) return region(w.where).name;
  // Un año después se puede ir a cualquier parte: aún no es el Limia.
  return w.at === 'xuntar' ? 'Un ano despois' : chapterAt(w.at).name;
}
