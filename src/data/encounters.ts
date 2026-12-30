import type { Encounter } from './types';

export const O_QUE_SOSTEN: Encounter = {
  id: 'o-que-sosten',
  level: 7,
  // Los cuatro primeros salen al campo; el resto forma la reserva, en orden de relevo.
  party: ['breixo', 'xabarin', 'cernu', 'sabela', 'eira'],
  enemies: ['sosten'],
  // Sin Auga das nove ondas: la única se le roba al jefe. El relevo debe importar.
  items: { pan: 5, mel: 2 },
};

/** Banco de pruebas: el mismo jefe con el grupo completo. Pincheroto se une en el Acto II, así que no es parte de la historia. */
export const PROBA_PINCHEROTO: Encounter = {
  ...O_QUE_SOSTEN,
  id: 'proba-pincheroto',
  party: ['breixo', 'xabarin', 'pincheroto', 'sabela', 'cernu', 'eira'],
};

/** El Urco sale del mar. No se puede ganar: dos dentelladas para aprender a parar, y la marea. */
export const URCO: Encounter = { id: 'urco', teach: true, doomed: true, level: 1, party: ['breixo'], enemies: ['urco_mar'], items: { pan: 2 } };
/** El mismo perro, con Breixo ya de vuelta. */
export const VOLTA: Encounter = { id: 'volta', teach: true, level: 1, party: ['breixo'], enemies: ['urco'], items: { pan: 2 } };

// ───────────── O Salgadoiro ─────────────

export const AFOGADOS: Encounter = {
  id: 'afogados', level: 2, party: ['breixo', 'cernu'], enemies: ['afogado', 'afogado'], items: { pan: 2 },
};

/** Eira se une en plena pelea ajena. */
export const VIXIAS: Encounter = {
  id: 'vixias', level: 3, party: ['breixo', 'eira', 'cernu'], guests: ['eira'], enemies: ['vixia', 'vixia', 'vixia'], items: { pan: 3, mel: 1 },
};

/** Romper las dos estacas suelta a Sabela, que se suma al combate. */
export const CATURO: Encounter = {
  id: 'caturo', level: 5, party: ['breixo', 'eira', 'cernu'], enemies: ['caturo', 'estaca', 'estaca'], items: { pan: 3, mel: 2 },
  rescue: { unit: 'sabela', when: 'estaca' },
};

/** Opcionales: se ven en el mapa y solo dan experiencia. */
export const MANADA: Encounter = { id: 'manada', level: 2, party: ['breixo', 'cernu'], enemies: ['lobo', 'lobo', 'lobo'], items: { pan: 2 } };
export const PIOS: Encounter = { id: 'pios', level: 5, party: ['breixo', 'eira', 'cernu'], enemies: ['afogado', 'afogado', 'afogado'], items: { pan: 2, mel: 1 } };

// ───────────── Mazmorras: rondan por el mapa ─────────────

const mamoa = (id: string, ...enemies: string[]): Encounter => ({ id, level: 3, party: ['breixo', 'cernu'], enemies, items: { pan: 2, mel: 1 } });
const furna = (id: string, ...enemies: string[]): Encounter => ({ id, level: 4, party: ['breixo', 'eira', 'cernu'], enemies, items: { pan: 2, mel: 1 } });
export const TRASNOS = mamoa('trasnos', 'trasno', 'trasno');
export const REVOLTA = mamoa('revolta', 'sombra', 'trasno');
export const SOMBRAS = mamoa('sombras', 'sombra', 'sombra');
export const LAVADOIRO = furna('lavadoiro', 'afogado', 'lavandeira');
export const RESACA = furna('resaca', 'sombra', 'afogado');
export const COLADA = furna('colada', 'sombra', 'lavandeira', 'sombra');

// ───────────── Del monte al Alén ─────────────

/** Combates de los capítulos siguientes: nivel previsto, quiénes, contra qué y cuánto crecen los de antes. */
const at = (level: number, party: string[], items = { pan: 5, mel: 3, ondas: 1 }) => (id: string, enemies: string[], power = 1): Encounter => ({ id, level, party, enemies, items, power });
const FOUR = ['breixo', 'eira', 'cernu', 'sabela'], FIVE = O_QUE_SOSTEN.party;
export const SIX = ['breixo', 'xabarin', 'cernu', 'sabela', 'eira', 'pincheroto'];
export const LAST = ['breixo', 'xabarin', 'artai', 'sabela', 'eira', 'pincheroto'];

const monte = at(6, FOUR), fraga = at(8, SIX), pico = at(10, SIX), castro = at(12, LAST), alen = at(14, LAST);
export const TARDOS = monte('tardos', ['tardo', 'tardo', 'tardo']);
export const BREZAL = monte('brezal', ['lobo', 'tardo', 'lobo'], 1.7);
export const XABARIN = monte('xabarin', ['xabarin']);
export const RIADA = at(7, FIVE)('riada', ['afogado', 'lavandeira', 'afogado'], 2.2);
export const PATRULLA = fraga('patrulla', ['lexionario', 'sagitario', 'lexionario']);
export const LEVA = fraga('leva', ['sagitario', 'lexionario', 'sagitario']);
export const DECURION = at(9, SIX)('decurion', ['decurion', 'lexionario', 'lexionario']);
export const COBRAS = pico('cobras', ['cobra', 'cobra', 'cobra']);
export const GALERIA = pico('galeria', ['cobra', 'trasno', 'cobra'], 1.25);
export const OLLAPARO = pico('ollaparo', ['ollaparo']);
export const SERPE = at(11, SIX)('serpe', ['serpe']);
export const GARDA = castro('garda', ['vixia', 'vixia', 'vixia'], 3.4);
export const RONDA = castro('ronda', ['vixia', 'sombra', 'vixia'], 3);
export const LUPA = at(13, LAST)('lupa', ['lupa', 'fio', 'fio']);
export const RAIGAMES = alen('raigames', ['raigame', 'raigame']);
export const ESQUECIDOS = alen('esquecidos', ['esquecido', 'raigame', 'esquecido']);
export const ENTE = at(15, LAST)('ente', ['ente']);
export const LATER = [TARDOS, BREZAL, XABARIN, RIADA, PATRULLA, LEVA, DECURION, COBRAS, GALERIA, OLLAPARO, SERPE, GARDA, RONDA, LUPA, RAIGAMES, ESQUECIDOS, ENTE];
