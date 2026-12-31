/**
 * Coreografía del combate: cómo se mueve cada cual en cada ataque y qué se ve al golpear. Aquí no se decide nada del daño.
 * Los tiempos van en segundos desde que arranca.
 */
import { SKILLS } from '../data/skills';
import type { Element } from '../data/types';
import type { PoseId } from './people';

/** Desde `t`, la postura; `go` es la distancia recorrida hacia el blanco (0 en su sitio, 1 delante de él) y `up` la altura. Entre fotogramas se interpola. */
export interface Frame { t: number; pose: PoseId; go?: number; up?: number; flip?: boolean; /** 0 = invisible. */ seen?: number }
export interface Hit { t: number; fx: string }
export interface Move { frames: Frame[]; hits: Hit[]; end: number }

const f = (t: number, pose: PoseId, go = 0, up = 0, more: Partial<Frame> = {}): Frame => ({ t, pose, go, up, ...more });
/** Vuelta a su sitio de un brinco. */
const back = (t: number, go = 1): Frame[] => [f(t, 'guard', go), f(t + 0.1, 'leap', go * 0.5, 13), f(t + 0.2, 'guard', 0)];
const move = (hits: [number, string][], frames: Frame[]): Move => ({ hits: hits.map(([t, fx]) => ({ t, fx })), frames, end: frames[frames.length - 1].t + 0.08 });

export const MOVES = {
  // Con arma, de cerca.
  tajo: move([[0.32, 'corte']], [f(0, 'low'), f(0.18, 'windup', 0.9), f(0.3, 'strike', 1), f(0.46, 'strike', 1), ...back(0.5)]),
  reves: move([[0.27, 'sube']], [f(0, 'low'), f(0.24, 'rise', 1), f(0.42, 'rise', 1, 3), ...back(0.46)]),
  estoque: move([[0.24, 'estoque']], [f(0, 'windup', -0.06), f(0.1, 'low'), f(0.22, 'thrust', 1), f(0.42, 'thrust', 1.06), ...back(0.46)]),
  salto: move([[0.46, 'caida']], [f(0, 'low'), f(0.1, 'leap', 0.05, 2), f(0.26, 'leap', 0.6, 34), f(0.42, 'leap', 0.96, 12), f(0.44, 'slam', 1), f(0.64, 'slam', 1), ...back(0.68)]),
  xiro: move([[0.3, 'xiro'], [0.46, 'xiro']], [f(0, 'low'), f(0.22, 'strike', 0.9), f(0.3, 'strike', 1, 3, { flip: true }), f(0.38, 'strike', 1, 4), f(0.46, 'strike', 1, 3, { flip: true }), f(0.54, 'strike', 1), f(0.66, 'strike', 1), ...back(0.7)]),
  fondo: move([[0.5, 'tallo']], [f(0, 'windup'), f(0.42, 'windup', -0.05), f(0.46, 'strike', 0.8), f(0.52, 'strike', 1.12), f(0.8, 'strike', 1.16), ...back(0.84, 1.16)]),
  ondas: move([[0.26, 'sube'], [0.42, 'corte'], [0.6, 'tallo']], [f(0, 'low'), f(0.22, 'rise', 0.95), f(0.34, 'windup', 0.95), f(0.4, 'strike', 1), f(0.5, 'windup', 0.96, 6), f(0.58, 'strike', 1.06), f(0.8, 'strike', 1.08), ...back(0.84)]),
  // Hoz, vara y cachaba.
  sega: move([[0.36, 'fouce']], [f(0, 'windup'), f(0.24, 'windup', 0.9), f(0.34, 'strike', 1), f(0.52, 'strike', 1), ...back(0.56)]),
  gancho: move([[0.28, 'fouceSube']], [f(0, 'low'), f(0.25, 'rise', 1), f(0.44, 'rise', 1, 2), ...back(0.48)]),
  vara: move([[0.34, 'golpe']], [f(0, 'windup'), f(0.24, 'windup', 0.9, 5), f(0.32, 'slam', 1), f(0.5, 'slam', 1), ...back(0.54)]),
  punta: move([[0.26, 'toque']], [f(0, 'aim'), f(0.18, 'aim', 0.7), f(0.24, 'thrust', 0.96), f(0.42, 'thrust', 0.96), ...back(0.46)]),
  // A lo bruto.
  maza: move([[0.44, 'golpazo']], [f(0, 'windup'), f(0.34, 'windup', 0.92), f(0.42, 'slam', 1), f(0.64, 'slam', 1), ...back(0.68)]),
  varrido: move([[0.34, 'golpe']], [f(0, 'low'), f(0.26, 'low', 0.92), f(0.32, 'strike', 1), f(0.52, 'strike', 1), ...back(0.56)]),
  carga: move([[0.44, 'golpazo']], [f(0, 'guard'), f(0.2, 'low', -0.12), f(0.3, 'ram', -0.12), f(0.43, 'ram', 1.08), f(0.56, 'ram', 0.92, 4), f(0.66, 'guard', 0.86), ...back(0.72, 0.86)]),
  pisada: move([[0.42, 'onda']], [f(0, 'low'), f(0.1, 'leap', 0.1), f(0.26, 'leap', 0.3, 24), f(0.4, 'slam', 0.42), f(0.72, 'slam', 0.42), ...back(0.76, 0.42)]),
  fozada: move([[0.34, 'onda']], [f(0, 'ram'), f(0.26, 'ram', 0.5), f(0.32, 'rise', 0.6, 3), f(0.56, 'rise', 0.6), ...back(0.6, 0.6)]),
  derrubo: move([[0.62, 'golpazo'], [0.66, 'onda']], [f(0, 'low'), f(0.14, 'leap', 0.05, 4), f(0.36, 'leap', 0.7, 52), f(0.5, 'leap', 0.94, 48), f(0.6, 'slam', 1), f(0.92, 'slam', 1), ...back(0.96)]),
  // Puñales.
  dous: move([[0.2, 'corte'], [0.31, 'sube']], [f(0, 'low'), f(0.17, 'strike', 1), f(0.28, 'rise', 1.04), f(0.44, 'rise', 1.04), ...back(0.48)]),
  cruz: move([[0.32, 'cruz']], [f(0, 'low'), f(0.14, 'leap', 0.6, 16), f(0.28, 'strike', 1.02), f(0.48, 'strike', 1.02), ...back(0.52)]),
  picada: move([[0.18, 'estoque']], [f(0, 'low'), f(0.15, 'thrust', 1), f(0.32, 'thrust', 1), ...back(0.36)]),
  moreas: move([[0.18, 'corte'], [0.27, 'sube'], [0.36, 'estoque'], [0.5, 'cruz']], [f(0, 'low'), f(0.15, 'strike', 1), f(0.24, 'rise', 1), f(0.33, 'thrust', 1.04), f(0.42, 'leap', 1, 14), f(0.49, 'strike', 1.06), f(0.68, 'strike', 1.06), ...back(0.72)]),
  sombra: move([[0.5, 'cruz']], [f(0, 'low', 0, 0, { seen: 1 }), f(0.18, 'low', 0.1, 0, { seen: 0 }), f(0.34, 'low', 2, 0, { flip: true, seen: 0 }), f(0.42, 'windup', 2, 0, { flip: true, seen: 1 }), f(0.48, 'strike', 1.8, 0, { flip: true, seen: 1 }), f(0.66, 'strike', 1.8, 0, { flip: true, seen: 1 }), f(0.8, 'low', 1.8, 0, { flip: true, seen: 0 }), f(0.88, 'guard', 0, 0, { seen: 0 }), f(1, 'guard', 0, 0, { seen: 1 })]),
  coitelos: move([[0.5, 'coitelos']], [f(0, 'low'), f(0.1, 'leap', 0.05, 4), f(0.28, 'leap', 0.16, 30), f(0.34, 'thrust', 0.16, 32), f(0.46, 'thrust', 0.12, 26), f(0.62, 'guard', 0), f(0.7, 'guard', 0)]),
  roubo: move([[0.24, 'toque']], [f(0, 'low'), f(0.2, 'thrust', 1), f(0.3, 'low', 1.1), f(0.34, 'low', 0.9, 0, { flip: true }), f(0.56, 'low', 0, 0, { flip: true }), f(0.62, 'guard', 0)]),
  // Pincheroto: con la nariz, con la cabeza y con todo.
  naris: move([[0.3, 'estoque']], [f(0, 'windup'), f(0.2, 'windup', 0.9), f(0.28, 'strike', 0.96), f(0.46, 'strike', 0.96), ...back(0.5)]),
  tombo: move([[0.42, 'golpe']], [f(0, 'guard'), f(0.12, 'leap', 0.1, 4), f(0.26, 'leap', 0.6, 26), f(0.4, 'strike', 0.98), f(0.58, 'strike', 0.98), ...back(0.62)]),
  // Sin moverse del sitio.
  apuntar: move([[0.3, '']], [f(0, 'cast'), f(0.26, 'aim'), f(0.6, 'aim')]),
  invocar: move([[0.34, '']], [f(0, 'pray'), f(0.2, 'cast', 0, 3), f(0.66, 'cast')]),
  descarga: move([[0.56, '']], [f(0, 'pray'), f(0.16, 'cast', 0, 4), f(0.48, 'cast', 0, 6), f(0.52, 'aim'), f(0.9, 'aim')]),
  pregar: move([[0.24, '']], [f(0, 'pray'), f(0.34, 'pray', 0, 2), f(0.4, 'cast'), f(0.7, 'cast')]),
  cravar: move([[0.24, '']], [f(0, 'windup'), f(0.2, 'slam'), f(0.56, 'slam')]),
  bramar: move([[0.22, 'bruar']], [f(0, 'guard'), f(0.18, 'ram'), f(0.62, 'ram')]),
} satisfies Record<string, Move>;
export type MoveId = keyof typeof MOVES;

/** Ataque corriente: cada cual tiene los suyos y los va turnando. */
export const BASIC: Record<string, MoveId[]> = {
  breixo: ['tajo', 'reves', 'estoque'], cernu: ['vara', 'punta', 'varrido'], sabela: ['sega', 'gancho'], xabarin: ['maza', 'varrido', 'carga'],
  eira: ['dous', 'cruz', 'picada'], pincheroto: ['naris', 'tombo'], artai: ['vara', 'punta', 'varrido'],
};
const BY_SKILL: Record<string, MoveId> = {
  contra: 'estoque', fio: 'salto', ferro: 'tajo', salitre: 'reves', mare: 'xiro', novena: 'xiro', fondo: 'fondo', decima: 'ondas', marfonda: 'xiro',
  embestida: 'carga', fozar: 'fozada', tremor: 'pisada', testarada: 'carga', penaviva: 'derrubo',
  man: 'roubo', gume: 'picada', dousfios: 'moreas', paso: 'sombra', chuvia: 'coitelos', dobrefondo: 'sombra', troco: 'coitelos',
  bruar: 'bramar', coiro: 'cravar', aterra: 'cravar', casca: 'cravar', raices: 'cravar', area: 'apuntar', lina: 'apuntar', desatado: 'descarga',
  raio: 'descarga', lumieira: 'descarga', trono: 'descarga', estrelas: 'descarga', borralla: 'descarga', cenanos: 'cravar', espinas: 'cravar',
};
/** Movimiento de quien usa una técnica (o un objeto, sin técnica). `turn` cuenta sus ataques corrientes. */
export function moveOf(unit: string, skill: string | undefined, turn = 0): MoveId {
  const s = skill ? SKILLS[skill] : undefined;
  if (!s) return 'pregar';
  if (s.id === 'attack') { const own = BASIC[unit] ?? ['tajo']; return own[turn % own.length]; }
  if (BY_SKILL[s.id]) return s.id === 'contra' && unit !== 'breixo' ? (BASIC[unit]?.[0] ?? 'estoque') : BY_SKILL[s.id];
  return s.kind === 'physical' ? 'tajo' : s.kind === 'heal' || s.kind === 'cleanse' ? 'pregar' : s.target === 'enemies' || s.summon ? 'invocar' : 'apuntar';
}

/** Lo que se ve de una magia que no es solo su elemento, y cuánto tarda en caer. */
export const SPELLS: Record<string, { fx: string; land: number; /** Una vez para todos, no una por blanco. */ once?: boolean }> = {
  treboada: { fx: 'treboada', land: 0.3, once: true }, trono: { fx: 'treboada', land: 0.3, once: true }, raio: { fx: 'raio', land: 0.12 },
  lume: { fx: 'lapa', land: 0.3 }, labarada: { fx: 'labarada', land: 0.4, once: true }, borralla: { fx: 'borralla', land: 0.6, once: true },
  sarabia: { fx: 'sarabia', land: 0.4, once: true }, estrelas: { fx: 'estrelas', land: 0.65, once: true }, faro: { fx: 'faro', land: 0.4, once: true }, lumieira: { fx: 'lumieira', land: 0.5 },
  espinas: { fx: 'toxos', land: 0.2 }, cenanos: { fx: 'toxos', land: 0.2 }, area: { fx: 'area', land: 0.2 },
};

/** Golpes de un ataque especial: postura y efecto de cada pulsación, por turno. */
export const BEATS: Record<string, [PoseId, string][]> = {
  nove: [['strike', 'corte'], ['rise', 'sube'], ['thrust', 'estoque'], ['strike', 'corte'], ['slam', 'tallo']],
  bravo: [['slam', 'golpe'], ['strike', 'golpe'], ['ram', 'golpazo']],
  cen: [['strike', 'corte'], ['rise', 'sube'], ['thrust', 'estoque'], ['strike', 'cruz']],
  fendido: [['cast', 'raio'], ['aim', 'raio'], ['cast', 'raio']],
  compartido: [['pray', 'heal'], ['cast', 'heal']],
  fraga: [['cast', 'tierra'], ['aim', 'chorro'], ['cast', 'oscuro']],
  choiva: [['aim', 'faisca'], ['cast', 'faisca']],
};

/** Cómo llega un enemigo: a la carrera, de un salto o sin moverse, con algo que cruza el campo. */
export type Way = 'corre' | 'salta' | 'lanza' | 'dardo';
const FOE: [Way, string, string][] = [
  ['corre', 'dentada', 'a_aperta b_dente e_morde w_dentada u_dentada l_dentada j_chuchar y_tenaza i_lingua'],
  ['corre', 'garra', 'y_gadoupa a_arrastre t_trapela z_raiz'],
  ['corre', 'golpe', 'q_pancada o_peso v_viga e_cola x_cabezada t_couce'],
  ['salta', 'golpazo', 'q_derrube x_embiste l_salto g_maza p_croio'],
  ['corre', 'estoque', 'v_lanza v_dobre x_lanza v_farpa'],
  ['salta', 'garra', 'y_peteiro m_picado'],
  ['corre', 'fouceSube', 'c_gancho y_garfio'],
  ['corre', 'cadea', 'c_cadea u_cadea v_conta n_corrente'],
  ['corre', 'corte', 'r_gladio r_spatha k_coitelo'],
  ['dardo', 'estoque', 'r_pilum r_frecha'],
  ['lanza', 'area', 'c_sal'],
];
const COMES = new Map(FOE.flatMap(([way, fx, ids]) => ids.split(' ').map((id): [string, { way: Way; fx: string }] => [id, { way, fx }])));
const BURST: Record<Element, string> = { agua: 'chorro', fuego: 'fuego', tierra: 'tierra', trueno: 'trueno', sagrado: 'sagrado', oscuro: 'oscuro' };
export function foeWay(skill: string): { way: Way; fx: string } {
  const s = SKILLS[skill];
  return COMES.get(skill) ?? (s.kind === 'magic' ? { way: 'lanza', fx: s.element ? BURST[s.element] : 'golpe' } : { way: 'corre', fx: s.element ? BURST[s.element] : 'golpe' });
}

/** Dónde está quien se mueve en el instante `t`. Pasado el final, null. */
export function at(m: Move, t: number): Required<Omit<Frame, 't'>> | null {
  if (t >= m.end) return null;
  let i = m.frames.length - 1;
  while (i > 0 && m.frames[i].t > t) i--;
  const a = m.frames[i], b = m.frames[i + 1] ?? a, k = b === a ? 0 : (t - a.t) / (b.t - a.t), mix = (p = 0, q = 0) => p + (q - p) * k;
  return { pose: a.pose, go: mix(a.go, b.go), up: mix(a.up, b.up), flip: !!a.flip, seen: mix(a.seen ?? 1, b.seen ?? 1) };
}
export const lastHit = (m: Move): number => m.hits[m.hits.length - 1].t;
