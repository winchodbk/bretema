/** Con qué nivel y equipo se llega a cada capítulo sin rebuscar. Sirve para empezar por el medio y para equilibrar los combates. */
import { GEAR, type Outfit } from './gear';

export interface Stage { level: number; ids: string[]; gear: string[] }
const FOUR = ['breixo', 'eira', 'cernu', 'sabela'], FIVE = ['breixo', 'xabarin', 'cernu', 'sabela', 'eira'], SIX = [...FIVE, 'pincheroto'], LAST = SIX.map((id) => (id === 'cernu' ? 'artai' : id));

const A = ['bronce', 'sago', 'acivro', 'acibeche', 'lino', 'oso', 'coroza', 'capelo', 'dente'], B = [...A, 'ferrada', 'coroacarballo', 'liquen', 'allo'], C = [...B, 'pelello', 'cornos', 'panotinto'];
const D = [...C, 'falcata', 'loriga', 'buxo', 'cascoferro', 'carapucha', 'trevo'], E = [...D, 'teixo', 'cairo', 'coiraza', 'hedra', 'cogomelo', 'pedrario'], F = [...E, 'lua', 'aprendiz', 'torques', 'purpura', 'pico', 'xugo', 'narizferro', 'coroaflores', 'plumas'], G = [...F, 'onceveas', 'cortiza', 'treboa', 'manto', 'cencerro'];
const P2 = [...G, 'novena', 'alba'], P3 = [...P2, 'vento', 'ourorei', 'coitelos', 'espello'], P4 = [...P3, 'landra', 'noite', 'lueiro', 'gromo', 'casca2', 'sorte'], P5 = [...P4, 'raiobaston', 'nubela', 'vara', 'nimbo', 'cinto'], P6 = [...P5, 'menhir', 'mazo', 'ferrollo', 'minador', 'xustillo'];
export const STAGES = {
  salgadoiro: { level: 2, ids: ['breixo'], gear: [] },
  furna: { level: 6, ids: ['breixo', 'cernu', 'eira'], gear: ['bronce', 'sago', 'acivro', 'capelo', 'dente'] },
  monte: { level: 9, ids: FOUR, gear: A },
  ponte: { level: 12, ids: FIVE, gear: B },
  fraga: { level: 14, ids: FIVE, gear: C },
  pico: { level: 16, ids: SIX, gear: D },
  castro: { level: 20, ids: LAST, gear: E },
  vakner: { level: 23, ids: LAST, gear: F },
  solis: { level: 25, ids: LAST, gear: F },
  libredon: { level: 27, ids: LAST, gear: G },
  aviso: { level: 29, ids: LAST, gear: G },
  cintolo: { level: 30, ids: LAST.filter((x) => ['breixo', 'sabela'].includes(x)), gear: P2 },
  brasas: { level: 34, ids: LAST.filter((x) => ['breixo', 'sabela', 'eira'].includes(x)), gear: P3 },
  pindo: { level: 38, ids: LAST.filter((x) => !['artai', 'xabarin'].includes(x)), gear: P4 },
  medulas: { level: 42, ids: LAST.filter((x) => x !== 'xabarin'), gear: P5 },
  limia: { level: 46, ids: LAST, gear: P6 },
} satisfies Record<string, Stage>;
export type StageId = keyof typeof STAGES;

/** Cada pieza a su dueño, la mejor de cada hueco; los accesorios, por orden. */
export function dressed({ ids, gear }: Stage): Record<string, Outfit> {
  const worn: Record<string, Outfit> = {};
  for (const g of gear) {
    const { slot, who } = GEAR[g], id = who ?? ids.find((x) => !worn[x]?.[slot]);
    if (id && ids.includes(id)) (worn[id] ??= {})[slot] = g;
  }
  return worn;
}
