/** Cada combate de la historia: contra quién, dónde y qué se lee al perder. */
import * as E from '../data/encounters';
import type { Encounter } from '../data/types';
import type { Ground } from '../scenes/field';

export interface FightDef { encounter: Encounter; ground: Ground | 'ponte'; title: string; sub: string; boss?: true; ready?: string }
const f = (encounter: Encounter, ground: FightDef['ground'], title: string, sub: string, boss?: true, ready?: string): FightDef => ({ encounter, ground, title, sub, boss, ready });

export const FIGHTS = {
  urco: f(E.URCO, 'praia', 'Ahogado', '', true),
  volta: f(E.VOLTA, 'praia', 'Dos veces', 'A la novena ola no se vuelve otra vez.', true),
  manada: f(E.MANADA, 'camino', 'La manada pasa', 'Se podía haber dado un rodeo.'),
  pios: f(E.PIOS, 'sal', 'Salmuera', 'La tina vuelve a quedarse quieto.'),
  afogados: f(E.AFOGADOS, 'camino', 'El agua se cierra', 'Dos más que salen de la orilla.'),
  vixias: f(E.VIXIAS, 'camino', 'Los tres', 'En el camino solo queda una bolsa vacía.'),
  caturo: f(E.CATURO, 'sal', 'Sal', 'Mañana bajará el carro, y habrá ganchos esperando.', true),
  trasnos: f(E.TRASNOS, 'cova', 'Risas', 'Seguiste las risas.'),
  revolta: f(E.REVOLTA, 'cova', 'A oscuras', 'La tea se apaga sola.'),
  sombras: f(E.SOMBRAS, 'cova', 'Sin nombre', 'Dos sombras más se sientan a esperar.'),
  lavadoiro: f(E.LAVADOIRO, 'furna', 'La colada', 'Otra camisa tendida en la gruta.'),
  resaca: f(E.RESACA, 'furna', 'Resaca', 'La marea se lleva lo que encuentra.'),
  colada: f(E.COLADA, 'furna', 'La colada', 'Otra camisa tendida en la gruta.'),
  tardos: f(E.TARDOS, 'monte', 'Mal sueño', 'Algo se os sienta en el pecho y no se levanta.'),
  brezal: f(E.BREZAL, 'monte', 'Mal sueño', 'La poza se queda con el reflejo.'),
  fogos: f(E.FOGOS, 'monte', 'La luz', 'No llevaba a ningún sitio.'),
  xabarin: f(E.XABARIN, 'monte', 'Jabalí', 'Once surcos en el claro. Y ahora, cuatro más.', true),
  riada: f(E.RIADA, 'camino', 'La riada', 'El río no hace ruido al llevaros.'),
  sosten: f(E.O_QUE_SOSTEN, 'ponte', 'El río os lleva', 'El pilar sigue en su sitio. Al amanecer cruzará el carro.', true, 'Al agua'),
  patrulla: f(E.PATRULLA, 'fraga', 'Alto', 'Otra jaula, al lado de la de los forasteros.'),
  leva: f(E.LEVA, 'fraga', 'Alto', 'Otra jaula, al lado de la de los forasteros.'),
  decurion: f(E.DECURION, 'fraga', 'Escudos', 'Mañana saldrá el sol y la jaula seguirá cerrada.', true, 'A por él'),
  cobras: f(E.COBRAS, 'cova', 'Veneno', 'El monte se cierra sobre vosotros.'),
  galeria: f(E.GALERIA, 'cova', 'Veneno', 'Alguien se ríe en la oscuridad.'),
  ollaparo: f(E.OLLAPARO, 'cova', 'Nadie pasó', 'El olláparo vuelve a sentarse.', true, 'Adelante'),
  serpe: f(E.SERPE, 'cova', 'Piedra', 'Unas piedras más en el fondo del Pico.', true, 'A los lados'),
  garda: f(E.GARDA, 'castro', 'De pie', 'Os llevan sin despertarse.'),
  ronda: f(E.RONDA, 'castro', 'De pie', 'Os llevan sin despertarse.'),
  pozo: f(E.POZO, 'furna', 'El aljibe', 'El agua del castro ya no refleja a nadie.'),
  cisterna: f(E.CISTERNA, 'furna', 'El aljibe', 'El agua del castro ya no refleja a nadie.'),
  lupa: f(E.LUPA, 'castro', 'Los hilos', 'Mañana, al ver los toros, la reina no dirá nada.', true, 'Adentro'),
  raigames: f(E.RAIGAMES, 'alen', 'Abajo', 'Hay sitio de sobra.'),
  esquecidos: f(E.ESQUECIDOS, 'alen', 'Abajo', 'Se os olvida a qué habíais venido.'),
  asolagados: f(E.ASOLAGADOS, 'furna', 'Hay sitio en la mesa', 'Os ponen un plato. El pan es de barro.'),
  algas: f(E.ALGAS, 'furna', 'Hay sitio en la mesa', 'Os ponen un plato. El pan es de barro.'),
  amaro: f(E.AMARO, 'furna', 'El cuerno', 'La laguna vuelve a cerrarse. Arriba ni se nota.', true, 'Adelante'),
  vella: f(E.VELLA, 'cova', 'Con ganas', 'La cóbrega suspira. Tendrá que pedírselo a otros.', true, 'Con ganas'),
  touza: f(E.TOUZA, 'monte', 'Mal sueño', 'En el Xiabre no duerme nadie. Vosotros sí.'),
  uiveos: f(E.UIVEOS, 'monte', 'Mal sueño', 'En el Xiabre no duerme nadie. Vosotros sí.'),
  lobishome: f(E.LOBISHOME, 'monte', 'Monte abajo', 'Os despertáis junto a la casa. Alguien os ha tapado.', true, 'Tranquilo'),
  ente: f(E.ENTE, 'alen', 'La sed', 'Arriba, dos hombres siguen cavando.', true, 'Abrid'),
} satisfies Record<string, FightDef>;
