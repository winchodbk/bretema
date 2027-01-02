/** Estado de la partida y guardado automático. */
import { fits, GEAR, type Outfit, type Slot } from './data/gear';
import { join, STORY_LEVEL, xpAt, type Progress } from './data/progress';
import { CHARACTERS } from './data/characters';
import type { Chapter } from './data/chapters';
import { past, type RegionId } from './data/regions';
import { dressed, STAGES, type StageId } from './data/stages';

export const CHECKPOINTS = ['salgadoiro', 'mamoa', 'eira', 'furna', 'caturo', 'monte', 'xabarin', 'ponte', 'sello', 'fraga', 'decurion', 'pico', 'serpe', 'castro', 'lupa', 'vakner', 'besta', 'teixido', 'cume', 'solis', 'solpor', 'libredon', 'alen', 'ente', 'fin', 'casa', 'enterro', 'alxibe', 'tumba', 'campo', 'aviso', 'xuntar', 'despois'] as const;
export type Checkpoint = (typeof CHECKPOINTS)[number];
export interface World {
  at: Checkpoint;
  /** Experiencia de cada miembro del grupo. */
  xp: Progress;
  items: Record<string, number>;
  /** Equipo encontrado, y quién lo lleva. */
  owned: string[];
  worn: Record<string, Outfit>;
  coins: number;
  /** Lo ya visto de cada mapa. */
  seen: Record<string, string>;
  /** Sitio al que se ha ido de paseo, fuera de la historia. */
  where?: RegionId;
  /** Capítulo suelto: no se guarda. */
  trial?: boolean;
  /** Segundos jugados. */
  time: number;
  /** Revisitando un capítulo ya acabado: cuál, y hasta dónde había llegado la partida. */
  revisit?: { chapter: string; from: Checkpoint };
  /** Orden de combate: los cuatro primeros salen al campo. */
  order: string[];
  /** Los que siguieron su camino al acabar la historia, con lo que sabían y lo que llevaban. */
  away?: Record<string, { xp: number; worn: Outfit }>;
  /** Cofres abiertos y cosas que solo pasan una vez. */
  flags: string[];
}
/** El automático y los tres huecos del menú. */
export const SLOTS = [1, 2, 3] as const;
const KEY = 'bretema.partida', key = (slot: number) => (slot ? `${KEY}.${slot}` : KEY);

export const newWorld = (xp: Progress = { breixo: 0 }): World => ({ at: 'salgadoiro', xp, items: { pan: 3, mel: 1 }, owned: [], worn: {}, coins: 20, seen: {}, order: Object.keys(xp), flags: [], time: 0 });

/** El grupo, en su orden. */
export const members = (w: World): string[] => [...w.order.filter((id) => id in w.xp), ...Object.keys(w.xp).filter((id) => !w.order.includes(id))];
/** Los de `party` que ya son del grupo, en su orden, y quien se suma en esa misma pelea. */
export function fielded(w: World, party: string[], guests: string[] = []): string[] {
  const row = members(w), at = (id: string) => (row.includes(id) ? row.indexOf(id) : row.length);
  return party.filter((id) => id in w.xp || guests.includes(id)).sort((a, b) => at(a) - at(b));
}
/** Quien llega tarde no entra por debajo del último del grupo. A quien ya estaba no se le toca el nivel. */
export function recruit(w: World, id: string): void {
  if (id in w.xp) return;
  const back = w.away?.[id];
  const least = Math.min(...Object.values(w.xp));
  join(w.xp, id);
  if (Number.isFinite(least)) w.xp[id] = Math.max(w.xp[id], least, back?.xp ?? 0);
  if (back) { w.worn[id] = { ...back.worn }; delete w.away![id]; }
  w.order = members(w);
}
/** Se va, y lo suyo con él; el accesorio, que es de todos, se queda. */
export function dismiss(w: World, id: string): void {
  delete w.xp[id];
  delete w.worn[id];
  w.owned = w.owned.filter((g) => GEAR[g].who !== id);
}

/** Cada uno a su casa: se llevan su nivel y su ropa. El accesorio, que es de todos, se queda. */
export function part(w: World, stay: string[]): void {
  w.away ??= {};
  for (const id of members(w)) {
    if (stay.includes(id)) continue;
    const { accesorio, ...worn } = w.worn[id] ?? {};
    void accesorio;
    w.away[id] = { xp: w.xp[id], worn };
    delete w.xp[id];
    delete w.worn[id];
  }
  w.order = members(w);
}
/** Los que esperan en la reserva aprenden algo menos que los que pelean. */
export const BENCH = 0.8;

/** Lo que sobra de nivel a cada uno al empezar por un capítulo sin partida: nadie llega igual que otro. */
const SPREAD = [1, 1, 0, 0, -1, -1];
/** Mundo para entrar por el medio sin partida, con el grupo y el equipo que se suelen llevar. Nunca se guarda; sirve para las pruebas. */
export function visit(at: Checkpoint, stage: StageId): World {
  const { level, ids, gear } = STAGES[stage];
  const w = newWorld(Object.fromEntries(ids.map((id, i) => [id, Math.max(xpAt(level + (ids.length > 1 ? SPREAD[i] : 0)), xpAt(CHARACTERS[id].joins))])));
  // Lo de quien ya no está se fue con él.
  const owned = gear.filter((g) => !GEAR[g].who || ids.includes(GEAR[g].who!));
  return Object.assign(w, { at, items: { pan: 6, mel: 4, ondas: 2, ...(level > 8 ? { caldo: 2 } : {}) }, owned, worn: dressed(STAGES[stage]), coins: level * 25, trial: true });
}

/** Hasta dónde llega de verdad la historia, aunque se esté revisitando algo de antes. */
export const reached = (w: World): Checkpoint => w.revisit?.from ?? w.at;

/** Revisitar un capítulo: una copia de la partida, vuelta a su principio. Se va con el nivel, el equipo y el zurrón de ahora, y la partida guardada no cambia. */
export function replay(own: World, c: Chapter): World {
  const w: World = { ...structuredClone(own), at: c.at?.[0] ?? own.at, where: c.region, trial: true, revisit: { chapter: c.id, from: own.at } };
  w.flags = w.flags.filter((f) => !c.own.test(f) && !c.also?.includes(f));
  const team = c.only ?? (c.stage ? STAGES[c.stage].ids : members(w).filter((id) => id !== c.find));
  if (team.some((id) => !(id in w.xp))) {
    // Quien ya no viaja con el grupo vuelve con lo que llevaba en aquellos días.
    const then = c.stage ? dressed(STAGES[c.stage]) : {};
    const gone = team.filter((id) => !(id in w.xp) && !(id in (w.away ?? {})));
    for (const id of team) recruit(w, id);
    for (const id of gone) {
      const mine = Object.entries(then[id] ?? {}).filter(([, g]) => GEAR[g].who === id);
      w.worn[id] = Object.fromEntries(mine);
      w.owned.push(...mine.map(([, g]) => g).filter((g) => !w.owned.includes(g)));
    }
  }
  part(w, team);
  return w;
}

/** Piezas que `id` puede ponerse en ese hueco: las suyas y las que nadie lleva. */
export function choices(w: World, id: string, slot: Slot): string[] {
  const taken = Object.entries(w.worn).filter(([who]) => who !== id).flatMap(([, o]) => Object.values(o));
  return w.owned.filter((g) => GEAR[g].slot === slot && fits(GEAR[g], id) && !taken.includes(g));
}
export function wear(w: World, id: string, slot: Slot, gear?: string): void {
  const o = (w.worn[id] ??= {});
  if (gear) o[slot] = gear;
  else delete o[slot];
}

/** Las partidas de la primera versión solo guardaban punto y experiencia, y los puntos iban un tramo por delante. */
const OLD: Partial<Record<Checkpoint, Checkpoint>> = { eira: 'mamoa', caturo: 'furna' };

/** Partidas de antes: fuera lo que ya no existe o ahora es de otra persona. */
function tidy(w: World): World {
  // Quien ya iba por Libredón antes de que existiera el camino del oeste lo encuentra ahora delante.
  if (['libredon', 'alen', 'ente'].includes(w.at) && !w.flags.includes('cunchas')) { w.at = 'vakner'; delete w.where; }
  // El tope de la historia: lo ganado de más no se guarda para luego.
  if (!past(reached(w), 'aviso')) for (const id of Object.keys(w.xp)) w.xp[id] = Math.min(w.xp[id], xpAt(STORY_LEVEL));
  w.owned = w.owned.filter((g) => GEAR[g]);
  for (const [id, o] of Object.entries(w.worn)) for (const [slot, g] of Object.entries(o) as [Slot, string][]) {
    if (!GEAR[g] || GEAR[g].slot !== slot || !fits(GEAR[g], id)) delete o[slot];
  }
  return w;
}

export function parse(text: string | null): World | null {
  try {
    const v = JSON.parse(text ?? 'null') as Partial<World> | null;
    if (!v || !CHECKPOINTS.includes(v.at!) || !v.xp || !Object.values(v.xp).every((n) => Number.isFinite(n))) return null;
    if (!Number.isFinite(v.time)) v.time = 0;
    if (!v.flags) return tidy({ ...newWorld(v.xp), at: OLD[v.at!] ?? v.at! });
    return tidy({ ...newWorld(v.xp), ...v } as World);
  } catch { return null; }
}
export function load(slot = 0): World | null {
  try { return parse(localStorage.getItem(key(slot))); } catch { return null; }
}
/** Devuelve si ha podido: sin almacenamiento se juega igual, sin guardar. */
export function save(w: World, slot = 0): boolean {
  try { localStorage.setItem(key(slot), JSON.stringify(w)); return true; } catch { return false; }
}
