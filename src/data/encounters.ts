import { NAMES, RIGHT } from './limia';
import type { Encounter } from './types';

export const O_QUE_SOSTEN: Encounter = {
  id: 'o-que-sosten',
  level: 13, gain: 1, power: 1.68, bulk: 2.71,
  // Los cuatro primeros salen al campo; el resto forma la reserva, en orden de relevo.
  party: ['breixo', 'xabarin', 'cernu', 'sabela', 'eira'],
  enemies: ['sosten'],
  // Sin Auga das nove ondas: la única se le roba al jefe. El relevo debe importar.
  items: { pan: 5, mel: 2 },
};

/** Banco de pruebas: el mismo jefe con el grupo completo. Pincheroto se une en el Acto II, así que no es parte de la historia. */
export const PROBA_PINCHEROTO: Encounter = {
  ...O_QUE_SOSTEN,
  id: 'proba-pincheroto', power: 1.2, bulk: 1.5,
  party: ['breixo', 'xabarin', 'pincheroto', 'sabela', 'cernu', 'eira'],
};

/** El Urco sale del mar. No se puede ganar: dos dentelladas para aprender a parar, y la marea. */
export const URCO: Encounter = { id: 'urco', teach: true, doomed: true, level: 1, party: ['breixo'], enemies: ['urco_mar'], items: { pan: 2 } };
/** El mismo perro, con Breixo ya de vuelta. */
export const VOLTA: Encounter = { id: 'volta', teach: true, level: 1, gain: 1, party: ['breixo'], enemies: ['urco'], items: { pan: 2 } };

// ───────────── O Salgadoiro ─────────────

export const AFOGADOS: Encounter = {
  id: 'afogados', level: 2, gain: 0.6, power: 0.95, bulk: 1.9, party: ['breixo', 'cernu'], enemies: ['afogado', 'afogado'], items: { pan: 2 },
};

/** Eira se une en plena pelea ajena. */
export const VIXIAS: Encounter = {
  id: 'vixias', level: 6, gain: 0.5, power: 2.1, bulk: 1.34, party: ['breixo', 'eira', 'cernu'], guests: ['eira'], enemies: ['vixia', 'vixia', 'vixia'], items: { pan: 3, mel: 1 },
};

/** Romper las dos estacas suelta a Sabela, que se suma al combate. */
export const CATURO: Encounter = {
  id: 'caturo', level: 8, gain: 0.9, power: 1.47, bulk: 2.05, party: ['breixo', 'eira', 'cernu'], enemies: ['caturo', 'estaca', 'estaca'], items: { pan: 3, mel: 2 },
  rescue: { unit: 'sabela', when: 'estaca' },
};

/** Opcionales: se ven en el mapa y solo dan experiencia. */
export const MANADA: Encounter = { id: 'manada', level: 3, gain: 0.6, power: 1.4, bulk: 1.86, party: ['breixo', 'cernu'], enemies: ['lobo', 'lobo', 'lobo'], items: { pan: 2 } };
export const PIOS: Encounter = { id: 'pios', level: 8, gain: 0.5, power: 3, bulk: 2.5, party: ['breixo', 'eira', 'cernu'], enemies: ['afogado', 'afogado', 'afogado'], items: { pan: 2, mel: 1 } };

// ───────────── Mazmorras: rondan por el mapa ─────────────

const mamoa = (id: string, level: number, power: number, bulk: number, ...enemies: string[]): Encounter => ({ id, level, gain: 0.45, power, bulk, party: ['breixo', 'cernu'], enemies, items: { pan: 2, mel: 1 } });
const furna = (id: string, level: number, power: number, bulk: number, ...enemies: string[]): Encounter => ({ id, level, gain: 0.35, power, bulk, party: ['breixo', 'eira', 'cernu'], enemies, items: { pan: 2, mel: 1 } });
export const TRASNOS = mamoa('trasnos', 3, 0.88, 1.15, 'trasno', 'trasno');
export const REVOLTA = mamoa('revolta', 4, 1, 1.3, 'sombra', 'trasno');
export const SOMBRAS = mamoa('sombras', 4, 1.01, 0.64, 'morcego', 'sombra', 'morcego');
export const LAVADOIRO = furna('lavadoiro', 7, 2.8, 1.22, 'sapo', 'lavandeira');
export const RESACA = furna('resaca', 6, 2.8, 2.36, 'morcego', 'afogado');
export const COLADA = furna('colada', 7, 2.01, 1.34, 'sombra', 'lavandeira', 'sombra');

// ───────────── Del monte al Alén ─────────────

/** Combates de los capítulos siguientes: nivel previsto, lo que hacen crecer, quiénes y contra qué. */
const at = (level: number, gain: number, party: string[], items = { pan: 5, mel: 3, ondas: 1, caldo: 1 }) => (id: string, enemies: string[], power = 1, bulk = power): Encounter => ({ id, level, gain, party, enemies, items, power, bulk });
const FOUR = ['breixo', 'eira', 'cernu', 'sabela'], FIVE = O_QUE_SOSTEN.party;
export const SIX = ['breixo', 'xabarin', 'cernu', 'sabela', 'eira', 'pincheroto'];
export const LAST = ['breixo', 'xabarin', 'artai', 'sabela', 'eira', 'pincheroto'];

const monte = at(10, 0.45, FOUR), fraga = at(14, 0.35, SIX), pico = at(17, 0.35, SIX), castro = at(20, 0.24, LAST), oeste = at(23, 0.13, LAST), cabo = at(25, 0.15, LAST), alen = at(27, 0.2, LAST);
/** De los que salen al paso en el monte: una luz que engaña y los que la siguen. */
export const FOGOS = monte('fogos', ['fogo', 'raposo', 'fogo'], 1.83, 1.15);
export const TARDOS = monte('tardos', ['tardo', 'raposo', 'tardo'], 1.45, 1.1);
export const BREZAL = monte('brezal', ['loba', 'fogo', 'raposo'], 1.29, 1.37);
export const XABARIN = at(11, 1, FOUR)('xabarin', ['xabarin'], 1.69, 2.36);
export const RIADA = at(12, 0.4, FIVE)('riada', ['afogado', 'sapo', 'lavandeira'], 4.4, 2.2);
export const PATRULLA = fraga('patrulla', ['lexionario', 'sagitario', 'lexionario'], 2.1, 2.14);
export const LEVA = fraga('leva', ['fundeiro', 'sagitario', 'fundeiro'], 2, 2.02);
export const DECURION = at(15, 1, SIX)('decurion', ['decurion', 'lexionario', 'lexionario'], 1.53, 1.89);
export const COBRAS = pico('cobras', ['cobra', 'morcego', 'cobra'], 2.6, 1.84);
export const GALERIA = pico('galeria', ['morcego', 'penedo', 'cobra'], 3, 2.47);
export const OLLAPARO = at(18, 0.7, SIX)('ollaparo', ['ollaparo'], 2.4, 2.68);
export const SERPE = at(19, 1, SIX)('serpe', ['serpe'], 2.09, 2.36);
export const GARDA = castro('garda', ['vixia', 'chuchona', 'vixia'], 7, 4.59);
export const RONDA = castro('ronda', ['vixia', 'sombra', 'chuchona'], 7, 4.28);
export const POZO = castro('pozo', ['sombra', 'chuchona', 'sombra'], 7, 2.59);
export const CISTERNA = castro('cisterna', ['sapo', 'lavandeira', 'sapo'], 7, 3.59);
export const LUPA = at(22, 1, LAST)('lupa', ['lupa', 'fio', 'fio'], 1.77, 2.53);
export const TOXAL = oeste('toxal', ['loba', 'corvo', 'nubeiro'], 5.6, 2.3);
export const BREIXEIRA = oeste('breixeira', ['corvo', 'raposo', 'corvo'], 3.4, 3.3);
export const VAKNER = at(24, 0.6, LAST)('vakner', ['vakner'], 2.1, 3);
export const SAPOVELLO = at(24, 0.6, LAST)('sapovello', ['sapovello'], 2.95, 3);
export const NAUFRAXIO = cabo('naufraxio', ['raqueiro', 'corvo', 'raqueiro'], 4.5, 1.7);
export const MARUSIA = cabo('marusia', ['centola', 'raqueiro', 'afogado'], 6.8, 2.4);
export const URCO_PORTA = at(25, 0.3, LAST)('urco-porta', ['urco_porta'], 2.95, 2.65);
export const SOLPOR = at(26, 0.8, LAST)('solpor', ['solpor'], 1.72, 2.5);
export const RAIGAMES = alen('raigames', ['raigame', 'sedento'], 7, 1.4);
export const ESQUECIDOS = alen('esquecidos', ['esquecido', 'sedento', 'esquecido'], 7, 2.15);
export const ENTE = at(28, 1, LAST)('ente', ['ente'], 2.4, 2.8);
/** Postgame: a él se le puede ganar por la fuerza, pero lo que espera es que alguien lo llame. */
export const RESPONDEU: Encounter = { ...at(29, 1, LAST)('respondeu', ['respondeu'], 3.5, 2.7), naming: {
  flag: 'limia-lista', names: NAMES, right: RIGHT,
  deaf: 'Levanta la cabeza. Cree que lo ha soñado, y vuelve a cubrirse.', wrong: 'Se lo prueba. No es el suyo, pero se lo queda.', done: 'Se le cae la lanza. «Presente», dice, y esta vez es verdad.',
} };
// ───────────── Encargos y mazmorras opcionales ─────────────

const carregal = at(16, 0.3, SIX), xiabre = at(21, 0.24, LAST);
export const ASOLAGADOS = carregal('asolagados', ['afogado', 'sapo', 'afogado'], 6, 3.72);
export const ALGAS = carregal('algas', ['sapo', 'lavandeira', 'sombra'], 6, 2.71);
export const AMARO = at(17, 1, SIX)('amaro', ['amaro'], 1.65, 2.94);
export const VELLA = at(18, 0.5, SIX)('vella', ['vella'], 2.9, 4.03);
export const TOUZA = xiabre('touza', ['raposo', 'tardo', 'fogo'], 5.5, 3.05);
export const UIVEOS = xiabre('uiveos', ['loba', 'nubeiro', 'loba'], 5.5, 3.19);
export const LOBISHOME = at(22, 1, LAST)('lobishome', ['lobishome'], 2.08, 3.55);
export const SIDE = [RESPONDEU, ASOLAGADOS, ALGAS, AMARO, VELLA, TOUZA, UIVEOS, LOBISHOME];
export const EARLY = [AFOGADOS, MANADA, TRASNOS, REVOLTA, SOMBRAS, VIXIAS, RESACA, LAVADOIRO, COLADA, PIOS, CATURO];
export const LATER = [TARDOS, FOGOS, BREZAL, XABARIN, RIADA, O_QUE_SOSTEN, PATRULLA, LEVA, DECURION, COBRAS, GALERIA, OLLAPARO, SERPE, GARDA, RONDA, POZO, CISTERNA, LUPA, TOXAL, BREIXEIRA, VAKNER, SAPOVELLO, NAUFRAXIO, MARUSIA, URCO_PORTA, SOLPOR, RAIGAMES, ESQUECIDOS, ENTE];
