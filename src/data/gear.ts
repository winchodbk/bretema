/** Equipo: un arma y una ropa por personaje. Cada pieza cambia el dibujo (ver OUTFITS en scenes/people.ts). */
import type { Stats } from './types';

export type Slot = 'arma' | 'roupa';
export interface Gear { id: string; name: string; desc: string; slot: Slot; who: string[]; stats: Partial<Stats> }

const list: Gear[] = [
  { id: 'bronce', name: 'Espada das mámoas', desc: 'Bronce más viejo que la aldea.', slot: 'arma', who: ['breixo'], stats: { atq: 7, mag: 2 } },
  { id: 'acivro', name: 'Caxato de acivro', desc: 'Madera de acebo. No le entra el rayo.', slot: 'arma', who: ['cernu', 'artai'], stats: { atq: 2, mag: 7 } },
  { id: 'oso', name: 'Puñais de óso', desc: 'Tallados en costilla de ballena.', slot: 'arma', who: ['eira'], stats: { atq: 6 } },
  { id: 'acibeche', name: 'Fouce de acibeche', desc: 'Filo de azabache. Espanta el mal de ojo.', slot: 'arma', who: ['sabela'], stats: { atq: 2, mag: 6 } },
  { id: 'sago', name: 'Sago azul', desc: 'Capa de lana teñida, de alguien importante.', slot: 'roupa', who: ['breixo'], stats: { def: 2, hp: 8 } },
  { id: 'coroza', name: 'Coroza de xuncos', desc: 'Capa de juncos. La lluvia resbala; los golpes, algo.', slot: 'roupa', who: ['breixo', 'cernu', 'eira', 'sabela', 'artai'], stats: { def: 3 } },
  { id: 'capelo', name: 'Capelo de vixía', desc: 'Casco de bronce con penacho rojo.', slot: 'roupa', who: ['breixo', 'eira'], stats: { def: 4, vel: -1 } },
  { id: 'lino', name: 'Liño da moura', desc: 'Lino blanco con orla de oro. No se moja.', slot: 'roupa', who: ['cernu', 'eira', 'sabela', 'artai'], stats: { def: 1, mag: 2, mp: 6 } },
  { id: 'ferrada', name: 'Maza ferrada', desc: 'Roble con rejones de carro. Pesa por dos.', slot: 'arma', who: ['xabarin'], stats: { atq: 10 } },
  { id: 'pelello', name: 'Pelello de oso', desc: 'Aún conserva las garras.', slot: 'roupa', who: ['xabarin'], stats: { def: 4, hp: 14 } },
  { id: 'buxo', name: 'Caravilla de buxo', desc: 'Una nariz nueva, de boj rojo.', slot: 'arma', who: ['pincheroto'], stats: { atq: 2, mag: 8 } },
  { id: 'hedra', name: 'Manto de hedra', desc: 'Hiedra viva. Se agarra a quien la lleva.', slot: 'roupa', who: ['pincheroto'], stats: { def: 3, mag: 2 } },
  { id: 'lua', name: 'Fouce de lúa', desc: 'Plata. Corta lo que no se ve.', slot: 'arma', who: ['sabela'], stats: { atq: 3, mag: 10 } },
  { id: 'cairo', name: 'Cairos de serpe', desc: 'Dos colmillos con empuñadura de cuero.', slot: 'arma', who: ['eira'], stats: { atq: 10, vel: 1 } },
  { id: 'loriga', name: 'Lóriga romana', desc: 'Hierro ajeno. Pesa, pero para.', slot: 'roupa', who: ['breixo', 'eira'], stats: { def: 7, vel: -1 } },
  { id: 'falcata', name: 'Falcata de Decio', desc: 'El decurión la había quitado de un muerto.', slot: 'arma', who: ['breixo'], stats: { atq: 11, mag: 3 } },
  { id: 'teixo', name: 'Bastón de Cernu', desc: 'Tejo gastado por la mano de otro.', slot: 'arma', who: ['artai'], stats: { atq: 3, mag: 9 } },
  { id: 'manto', name: 'Manto de Lupa', desc: 'Púrpura. Ella ya no lo quiere.', slot: 'roupa', who: ['breixo', 'eira', 'sabela', 'artai'], stats: { def: 4, mag: 3, mp: 8 } },
];
export const GEAR: Record<string, Gear> = Object.fromEntries(list.map((g) => [g.id, g]));

/** Lo que lleva puesto cada uno. Sin arma en la lista usa la suya de siempre. */
export type Outfit = Partial<Record<Slot, string>>;

/** «ATQ +7 MAG +2», para menús. */
export function bonus(s: Partial<Stats>): string {
  return (['hp', 'mp', 'atq', 'def', 'mag', 'vel'] as const).filter((k) => s[k]).map((k) => `${k.toUpperCase()} ${s[k]! > 0 ? '+' : ''}${s[k]}`).join(' ');
}
