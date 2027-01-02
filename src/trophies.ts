/** Trofeos: son de quien juega, no de la partida. Se guardan aparte y sobreviven a empezar de nuevo. */
import { GEAR } from './data/gear';
import { levelOf } from './data/progress';
import { QUESTS } from './data/quests';
import { past } from './data/regions';
import type { World } from './save';

/** Cómo ha ido un combate ganado. */
export interface Report {
  id: string; boss: boolean; named: boolean;
  /** Cuántos salieron a pelear, contando la reserva. */
  crew: number;
  /** Golpes parados enteros, ataques recibidos y los que entraron. */
  parries: number; threats: number; hurt: number;
  falls: number; staggers: number; perfect: number;
  /** El que peor ha acabado, en tanto por uno. */
  worst: number;
}
interface Counts { parries: number; staggers: number; wins: number }
export interface Trophy {
  id: string; name: string; desc: string;
  /** No cuenta de qué va hasta tenerlo. */
  secret?: boolean;
  /** El de tenerlos todos: no mira la partida, sino los demás. */
  platinum?: boolean;
  world?: (w: World) => boolean;
  fight?: (r: Report, n: Counts) => boolean;
}
const at = (point: World['at']) => (w: World) => w.at !== point && past(w.at, point), has = (...flags: string[]) => (w: World) => flags.every((f) => w.flags.includes(f));
const done = (w: World) => QUESTS.filter((q) => w.flags.includes(`feito-${q.id}`)).length;

export const TROPHIES: Trophy[] = [
  { id: 'platino', name: 'Torque de platino', desc: 'Consigue todos los demás trofeos.', platinum: true },
  { id: 'sal', name: 'Sala', desc: 'Vence a Caturo en las salazones.', world: at('caturo') },
  { id: 'ponte', name: 'El pilar aguanta', desc: 'Acaba con lo que sostenía el puente.', world: at('sello') },
  { id: 'serpe', name: 'Nadie', desc: 'Despierta a la sierpe del Pico Sacro. Y vuelve.', world: at('serpe') },
  { id: 'lupa', name: 'Audiencia', desc: 'Sal del castro de Lupa por la puerta.', world: at('lupa') },
  { id: 'oeste', name: 'Donde se pone el sol', desc: 'Abre la puerta de Ara Solis.', world: at('solpor') },
  { id: 'fin', name: 'Aquí está la red', desc: 'Termina la historia.', world: at('campo') },
  { id: 'roi', name: 'El séptimo', desc: 'Quema la piel del lobo, y no al lobo.', world: has('roi') },
  { id: 'encargo', name: 'Ya que vas', desc: 'Haz un encargo.', world: (w) => done(w) > 0 },
  { id: 'encargos', name: 'Chico para todo', desc: 'Haz todos los encargos.', world: (w) => done(w) === QUESTS.length },
  { id: 'cofres', name: 'Estaba abierto', desc: 'Junta treinta piezas de equipo.', world: (w) => w.owned.filter((g) => GEAR[g]).length >= 30 },
  { id: 'afiador', name: 'Cliente de siempre', desc: 'Visita al Afiador en siete sitios.', world: (w) => w.flags.filter((f) => f.startsWith('afiador-')).length >= 7 },
  { id: 'bolsa', name: 'Bolsa bien cerrada', desc: 'Lleva 5000 monedas encima.', world: (w) => w.coins >= 5000 },
  { id: 'nivel30', name: 'Ya no eres el de la red', desc: 'Llega al nivel 30.', world: (w) => Object.values(w.xp).some((n) => levelOf(n) >= 30) },
  { id: 'nivel50', name: 'No queda nada que aprender', desc: 'Llega al nivel 50.', world: (w) => Object.values(w.xp).some((n) => levelOf(n) >= 50) },
  { id: 'mesa', name: 'Mesa completa', desc: 'Ve a buscar a los cuatro, un año después.', world: has('post-eira', 'post-pincheroto', 'post-artai', 'post-xabarin') },
  { id: 'contada', name: 'Mil doscientas diez', desc: 'Sal de la cueva del rey sin haber abierto ni un cofre suyo.', secret: true, world: has('post-sendebeda') },
  { id: 'raio', name: 'Se pone claro antes', desc: 'Que te caigan tres rayos encima en el Pindo.', secret: true, world: has('post-torrado') },
  { id: 'nome', name: 'Presente', desc: 'Llama al soldado del Limia por su nombre.', secret: true, world: has('limia-feito', 'limia-nome') },
  { id: 'forza', name: 'A la fuerza', desc: 'Vence al soldado del Limia sin saber quién era.', secret: true, world: (w) => w.flags.includes('limia-feito') && !w.flags.includes('limia-nome') },
  { id: 'dous', name: 'Con dos basta', desc: 'Vence en el Limia solo con Breixo y Sabela.', secret: true, fight: (r) => r.id === 'respondeu' && r.crew <= 2 },
  { id: 'parada', name: 'Clinc', desc: 'Para un golpe.', fight: (r) => r.parries > 0 },
  { id: 'paradas', name: 'Clinc, clinc, clinc', desc: 'Para doscientos golpes.', fight: (_, n) => n.parries >= 200 },
  { id: 'limpo', name: 'Ni despeinado', desc: 'Gana a un jefe sin que te entre ni un golpe.', fight: (r) => r.boss && r.threats >= 4 && !r.hurt },
  { id: 'enteiros', name: 'Todos de pie', desc: 'Gana a un jefe sin que caiga nadie.', fight: (r) => r.boss && !r.falls },
  { id: 'fio', name: 'Por un pelo', desc: 'Gana con alguien en pie a menos del 5 % de vida.', fight: (r) => r.worst < 0.05 },
  { id: 'perfecto', name: 'En su sitio', desc: 'Clava un ataque especial entero.', fight: (r) => r.perfect > 0 },
  { id: 'debil', name: 'Donde duele', desc: 'Descoloca a cien enemigos.', fight: (_, n) => n.staggers >= 100 },
  { id: 'cen', name: 'Otro más', desc: 'Gana cien combates.', fight: (_, n) => n.wins >= 100 },
];

const KEY = 'bretema.trofeos';
interface Store { got: string[]; n: Counts }
const empty = (): Store => ({ got: [], n: { parries: 0, staggers: 0, wins: 0 } });
let store: Store | null = null;
const read = (): Store => {
  if (store) return store;
  store = empty();
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Store> | null;
    if (v) store = { got: (v.got ?? []).filter((id) => TROPHIES.some((t) => t.id === id)), n: { ...store.n, ...v.n } };
  } catch { /* sin almacenamiento duran lo que la visita */ }
  return store;
};
const write = (): void => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* igual que arriba */ } };
export const earned = (id: string): boolean => read().got.includes(id);
/** Recién ganados, a la espera de su aviso. */
export const fresh: Trophy[] = [];

function win(test: (t: Trophy) => boolean): void {
  const s = read();
  const give = (t: Trophy) => { s.got.push(t.id); fresh.push(t); };
  for (const t of TROPHIES) if (!t.platinum && !s.got.includes(t.id) && test(t)) give(t);
  for (const t of TROPHIES) if (t.platinum && !s.got.includes(t.id) && TROPHIES.every((o) => o.platinum || s.got.includes(o.id))) give(t);
  write();
}
export const review = (w: World): void => win((t) => !!t.world?.(w));
export function battled(r: Report): void {
  const { n } = read();
  n.parries += r.parries;
  n.staggers += r.staggers;
  n.wins++;
  win((t) => !!t.fight?.(r, n));
}
/** Para las pruebas. */
export const forget = (): void => { store = empty(); fresh.length = 0; };
