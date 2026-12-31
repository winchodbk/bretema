/**
 * Equipo: arma, ropa y sombrero son de una sola persona y cambian su dibujo (ver OUTFITS en scenes/people.ts).
 * Los accesorios los lleva cualquiera y no se ven.
 */
import { tr } from '../ui/lang';
import type { Element, Stats, StatusId } from './types';

export type Slot = 'arma' | 'roupa' | 'sombreiro' | 'accesorio';
export interface Gear {
  id: string;
  name: string;
  desc: string;
  slot: Slot;
  /** Su dueño. Sin él, vale para todos. */
  who?: string;
  stats: Partial<Stats>;
  /** Mitad de daño de estos elementos. */
  resist?: Element[];
  /** Estados que no le entran. */
  immune?: StatusId[];
  /** Fracción de los HP o MP que recupera al empezar cada turno suyo. */
  regen?: { hp?: number; mp?: number };
  crit?: number;
  /** Precio en monedas; se vende por la mitad. */
  price: number;
}

const own = (who: string) => (slot: Slot, id: string, name: string, desc: string, price: number, stats: Partial<Stats>, more: Partial<Gear> = {}): Gear => ({ id, name, desc, slot, who, stats, price, ...more });
const any = (id: string, name: string, desc: string, price: number, more: Partial<Gear>): Gear => ({ id, name, desc, slot: 'accesorio', stats: {}, price, ...more });
const breixo = own('breixo'), cernu = own('cernu'), sabela = own('sabela'), xabarin = own('xabarin'), eira = own('eira'), pinche = own('pincheroto'), artai = own('artai');

const list: Gear[] = [
  breixo('arma', 'bronce', 'Espada de la mámoa', 'Bronce más viejo que la aldea.', 160, { atq: 9, mag: 2 }),
  breixo('arma', 'falcata', 'Falcata de Decio', 'El decurión se la había quitado a un muerto.', 520, { atq: 18, mag: 4 }),
  breixo('arma', 'novena', 'Espada de la novena ola', 'El filo siempre está mojado.', 1200, { atq: 28, mag: 8 }, { crit: 0.05 }),
  breixo('roupa', 'sago', 'Sayo azul', 'Capa de lana teñida, de alguien importante.', 130, { def: 4, hp: 14 }),
  breixo('roupa', 'loriga', 'Loriga romana', 'Hierro ajeno. Pesa, pero para.', 480, { def: 12, hp: 20, vel: -1 }),
  breixo('roupa', 'manto', 'Manto del ahogado', 'Lana parda que no se seca nunca. Ni falta que hace.', 1000, { def: 15, mag: 5, hp: 40 }, { resist: ['agua'] }),
  breixo('sombreiro', 'capelo', 'Casco de vigía', 'Casco de bronce con penacho rojo.', 110, { def: 4 }),
  breixo('sombreiro', 'cascoferro', 'Casco de antenas', 'Dos cuernos de hierro. Nadie se ríe dos veces.', 560, { def: 9, atq: 3 }),

  cernu('arma', 'acivro', 'Cayado de acebo', 'Madera de acebo. No le entra el rayo.', 150, { atq: 2, mag: 9 }, { resist: ['trueno'] }),
  cernu('roupa', 'liquen', 'Hábito de liquen', 'Lo que crece encima de Cernu cuando se queda quieto.', 140, { def: 4, mp: 8 }),
  cernu('sombreiro', 'coroacarballo', 'Corona de roble', 'Hojas que no se caen en invierno.', 120, { def: 2, mag: 4 }),

  sabela('arma', 'acibeche', 'Hoz de azabache', 'Filo de azabache. Espanta el mal de ojo.', 160, { atq: 3, mag: 9 }),
  sabela('arma', 'lua', 'Hoz de luna', 'Plata. Corta lo que no se ve.', 540, { atq: 5, mag: 17 }),
  sabela('arma', 'alba', 'Hoz del alba', 'Con ella se corta la noche, un poco cada vez.', 1200, { atq: 8, mag: 27 }),
  sabela('roupa', 'lino', 'Lino de la moura', 'Lino blanco con orla de oro. No se moja.', 150, { def: 3, mag: 3, mp: 10 }),
  sabela('roupa', 'purpura', 'Manto de Lupa', 'Púrpura. Ella ya no lo quiere.', 900, { def: 11, mag: 8, mp: 20 }),
  sabela('sombreiro', 'panotinto', 'Pañuelo de fiesta', 'Rojo, con flores bordadas. El de los días buenos.', 120, { def: 2, mag: 3 }),
  sabela('sombreiro', 'coroaflores', 'Corona de San Juan', 'Siete hierbas trenzadas. Huele a noche de hogueras.', 520, { def: 5, mag: 7 }, { immune: ['blind'] }),

  xabarin('arma', 'ferrada', 'Maza ferrada', 'Roble con rejones de carro. Pesa por dos.', 220, { atq: 13 }),
  xabarin('arma', 'xugo', 'Yugo de bueyes', 'Tiraba de un carro. Ahora tira de otros.', 560, { atq: 21, def: 3 }),
  xabarin('arma', 'menhir', 'Maza de piedra hincada', 'La clavó alguien muy fuerte. La arrancó alguien más.', 1200, { atq: 32, def: 5 }),
  xabarin('roupa', 'pelello', 'Pellejo de oso', 'Aún conserva las garras.', 220, { def: 6, hp: 24 }),
  xabarin('roupa', 'coiraza', 'Coraza de escamas', 'Escamas de sierpe, cosidas con tripa.', 760, { def: 14, hp: 50 }, { resist: ['fuego'] }),
  xabarin('sombreiro', 'cornos', 'Cuernos de toro', 'Por si la cara no bastaba.', 260, { def: 4, atq: 4 }),
  xabarin('sombreiro', 'onceveas', 'Corona de cera', 'Once cabos de vela. No se apagan con la lluvia.', 700, { def: 7, hp: 40 }, { resist: ['oscuro'] }),

  eira('arma', 'oso', 'Puñales de hueso', 'Tallados en costilla de ballena.', 160, { atq: 9 }),
  eira('arma', 'cairo', 'Colmillos de sierpe', 'Dos colmillos con empuñadura de cuero.', 520, { atq: 17, vel: 1 }),
  eira('arma', 'vento', 'Filos de viento', 'Se oyen después de haber cortado.', 1200, { atq: 26, vel: 3 }, { crit: 0.1 }),
  eira('roupa', 'coroza', 'Coroza de juncos', 'Capa de juncos. La lluvia resbala; los golpes, algo.', 130, { def: 4, vel: 1 }),
  eira('roupa', 'noite', 'Jubón de noche', 'Negro por fuera y lleno de bolsillos por dentro.', 720, { def: 10, vel: 2, hp: 20 }),
  eira('sombreiro', 'carapucha', 'Capucha verde', 'Tapa la cara justo lo necesario.', 120, { def: 3, vel: 1 }),
  eira('sombreiro', 'plumas', 'Sombrero de plumas', 'Era de un recaudador. Él también corría, pero menos.', 540, { def: 6, atq: 4 }),

  pinche('arma', 'buxo', 'Nariz de boj', 'Una nariz nueva, de boj rojo.', 260, { atq: 3, mag: 11 }),
  pinche('arma', 'narizferro', 'Nariz de hierro', 'Se oxida si miente. No miente nunca.', 560, { atq: 6, mag: 18 }),
  pinche('arma', 'landra', 'Rama del roble viejo', 'Es suya. La llevaba puesta cuando era árbol.', 1200, { atq: 8, mag: 28 }),
  pinche('roupa', 'hedra', 'Manto de hiedra', 'Hiedra viva. Se agarra a quien la lleva.', 300, { def: 6, mag: 3 }),
  pinche('roupa', 'cortiza', 'Corcho doble', 'Corteza de alcornoque, con su corcho y todo.', 720, { def: 14, hp: 30 }, { resist: ['fuego'] }),
  pinche('sombreiro', 'cogomelo', 'Sombrero de seta', 'Seta roja con lunares. No se come.', 240, { def: 3, mag: 5 }),
  pinche('sombreiro', 'nino', 'Nido de mirlo', 'Con dos huevos. Hay que andar despacio.', 560, { def: 6, mp: 24 }),

  artai('arma', 'teixo', 'Bastón de Cernu', 'Tejo gastado por la mano de otro.', 500, { atq: 4, mag: 18 }),
  artai('arma', 'raiobaston', 'Vara del rayo', 'Le cayó uno encima. Se lo quedó.', 1200, { atq: 6, mag: 28 }),
  artai('roupa', 'aprendiz', 'Túnica de estrellas', 'Las bordó él. Están todas en su sitio, menos una.', 420, { def: 8, mp: 16 }),
  artai('roupa', 'treboa', 'Capa de tormenta', 'Truena un poco cuando se enfada.', 1000, { def: 12, mag: 6, mp: 24 }, { resist: ['trueno'] }),
  artai('sombreiro', 'pico', 'Sombrero de pico', 'De ala ancha y punta torcida. Cernu lo habría tirado al río.', 380, { def: 4, mag: 5 }),

  // Un año después
  breixo('arma', 'ourorei', 'Espada de Cintolo', 'Oro por fuera, hierro por dentro. Se la debía a alguien.', 2400, { atq: 38, mag: 12 }, { crit: 0.06 }),
  breixo('roupa', 'minador', 'Sayo de minero', 'Barro rojo hasta en las costuras. Ya no se cae: es la mitad de la tela.', 2200, { def: 22, hp: 80, mag: 4 }, { resist: ['tierra'] }),
  sabela('arma', 'lueiro', 'Hoz de luciérnagas', 'Alumbra más cuanto menos se la mira.', 2400, { atq: 11, mag: 37 }),
  sabela('roupa', 'nubela', 'Vestido de nube', 'No pesa. A veces llovizna.', 2200, { def: 18, mag: 12, mp: 36 }, { resist: ['trueno'] }),
  eira('arma', 'coitelos', 'Cuchillos de los mouros', 'Contados y pesados. Dos, por si alguien pregunta.', 2400, { atq: 36, vel: 4 }, { crit: 0.12 }),
  eira('roupa', 'xustillo', 'Justillo de cobre', 'Lo encontró. De verdad: estaba en el suelo.', 2200, { def: 18, vel: 3, hp: 50 }),
  pinche('arma', 'gromo', 'Nariz con brote', 'Le ha salido una hoja en la punta. No quiere que se la quiten.', 2400, { atq: 10, mag: 38 }),
  pinche('roupa', 'casca2', 'Corteza nueva', 'Un anillo más. Le aprieta de orgullo.', 2200, { def: 22, hp: 60 }, { resist: ['fuego'] }),
  artai('arma', 'vara', 'Vara del Tronante', 'Era el mango de un paraguas muy grande.', 2400, { atq: 8, mag: 39 }),
  artai('roupa', 'nimbo', 'Capa de nimbo', 'La cosió la tormenta, que cose fatal.', 2200, { def: 18, mag: 10, mp: 36 }, { resist: ['agua'] }),
  xabarin('arma', 'mazo', 'Mazo de Las Médulas', 'Partió un monte. Con cariño, parte lo que sea.', 2400, { atq: 43, def: 7 }),
  xabarin('roupa', 'ferrollo', 'Peto de hierro y barro', 'Cocido encima. No hay otra manera de quitárselo.', 2200, { def: 24, hp: 110 }, { resist: ['oscuro'] }),

  any('dente', 'Dente de lobo', 'De la manada de la niebla.', 120, { stats: { atq: 4 } }),
  any('brazalete', 'Brazalete de oro', 'Una espiral que da tres vueltas.', 180, { stats: { mag: 5 } }),
  any('torques', 'Torques de guerrero', 'Solo se quita después de muerto.', 520, { stats: { atq: 6, def: 6 } }),
  any('sandalias', 'Sandalias de peregrino', 'Aún no hay camino, pero ya hay sandalias.', 300, { stats: { vel: 3 } }),
  any('trevo', 'Trébol de cuatro hojas', 'Golpes críticos más a menudo.', 340, { crit: 0.12 }),
  any('allo', 'Ristra de ajos', 'El veneno no entra. Las visitas tampoco.', 150, { immune: ['poison'] }),
  any('figa', 'Higa de azabache', 'Contra el mal de ojo: no hay quien la ciegue.', 150, { immune: ['blind'] }),
  any('vieira', 'Concha de vieira', 'Quien la lleva se moja la mitad.', 260, { resist: ['agua'], stats: { def: 1 } }),
  any('pedrario', 'Piedra del rayo', 'Donde cayó uno no cae otro.', 260, { resist: ['trueno', 'tierra'] }),
  any('cinza', 'Ceniza de hoguera', 'De una hoguera que se saltó nueve veces.', 260, { resist: ['fuego'] }),
  any('salbendita', 'Bolsita de sal', 'Lo oscuro da un rodeo.', 320, { resist: ['oscuro'] }),
  any('namorar', 'Hierba de enamorar', 'Recupera un 5 % de los HP en cada turno.', 480, { regen: { hp: 0.05 } }),
  any('abella', 'Cera de abeja', 'Recupera un 5 % de los MP en cada turno.', 480, { regen: { mp: 0.05 } }),
  any('estrela', 'Estrella caída', 'Una piedra que brilla. Recupera HP y MP en cada turno.', 1600, { regen: { hp: 0.05, mp: 0.05 }, stats: { def: 4 } }),

  // De los encargos: no se venden en ningún puesto.
  any('conta', 'Cuenta de Ambata', 'Azul, con un agujero en medio. Alguien intentó morderla.', 300, { stats: { mp: 14, mag: 4 } }),
  any('retal', 'Retal de sábana', 'Limpísimo. Nada malo se le pega.', 360, { immune: ['poison', 'blind'] }),
  any('candea', 'Cabo de vela', 'No se apaga si vas el último.', 340, { stats: { mag: 5 }, resist: ['oscuro'] }),
  any('sorte', 'Bellota de la suerte', 'La cuarta. Por si acaso.', 420, { stats: { hp: 40, def: 4 } }),
  any('muda', 'Muda de cóbrega', 'De las buenas. Aprieta un poco por los hombros.', 560, { stats: { vel: 3, def: 3 }, resist: ['tierra', 'fuego'] }),
  any('boneco', 'Muñeco de barro', 'Hace de ti cuando no estás. Recupera un 5 % de los HP en cada turno.', 560, { stats: { def: 6 }, regen: { hp: 0.05 } }),
  any('chave', 'Llave puesta', 'Abre una puerta que ya estaba abierta.', 560, { stats: { atq: 7, vel: 2 }, crit: 0.08 }),
  any('cencerro', 'Cencerro de la vaca buena', 'Con él se vuelve siempre. Y se te oye venir.', 900, { stats: { hp: 70, vel: 3, def: 4 } }),
  any('ramallo', 'Ramo de Teixido', 'Tres flores. Recupera un 5 % de los HP en cada turno.', 950, { stats: { mag: 8, hp: 30 }, regen: { hp: 0.05 } }),
  any('fanal', 'Farol sin buey', 'Apagado hace más bien que encendido.', 950, { stats: { atq: 9, mag: 5 }, crit: 0.06, resist: ['fuego'] }),
  any('farol', 'Farol de la Estadea', 'De repuesto. Recupera un 5 % de los MP en cada turno.', 900, { stats: { mag: 8 }, regen: { mp: 0.05 }, resist: ['oscuro'] }),
  any('corno', 'Cuerno de Amaro', 'Ya no llama al agua. Suena a que es hora de cenar.', 800, { stats: { hp: 40, mag: 7 }, resist: ['agua'] }),
  any('cinto', 'Cinto de Roi', 'Siete agujeros. Le sobran seis.', 900, { stats: { hp: 50, vel: 4, def: 5 } }),
  any('espello', 'Espejo de Xila', 'De cobre, en tres trozos. Devuelve lo que ve, y un poco más.', 1500, { stats: { mag: 14, mp: 30 }, resist: ['sagrado', 'oscuro'] }),
  any('cinta', 'Cinta del arbolito', 'Con un nudo que no se suelta. Recupera un 6 % de los HP en cada turno.', 1500, { stats: { def: 10, hp: 60 }, regen: { hp: 0.06 } }),
  any('esquina', 'Piedra de la cuarta esquina', 'Aquí ya cayó uno.', 1500, { stats: { vel: 5, def: 6 }, resist: ['trueno', 'agua'] }),
  any('lucerna', 'Lucerna de Anio', 'De mina. No la apaga ni un río.', 1500, { stats: { atq: 14, hp: 60 }, crit: 0.1 }),
  any('presente', 'Escudo de Marco', 'El último de la fila. Contesta por ti.', 2000, { stats: { def: 16, hp: 100 }, immune: ['nameless', 'blind'] }),
  any('cairolobo', 'Colmillo del séptimo', 'Pesa más de lo que debería.', 900, { stats: { atq: 14 }, crit: 0.1 }),
];
export const GEAR: Record<string, Gear> = Object.fromEntries(list.map((g) => [g.id, g]));

/** Lo que lleva puesto cada uno. Sin arma en la lista usa la suya de siempre. */
export type Outfit = Partial<Record<Slot, string>>;
export const SLOTS: [Slot, string][] = [['arma', 'Arma'], ['roupa', 'Ropa'], ['sombreiro', 'Sombrero'], ['accesorio', 'Accesorio']];
export const fits = (g: Gear, id: string): boolean => !g.who || g.who === id;

const PART: Record<Element, string> = { agua: 'Agua', fuego: 'Fuego', tierra: 'Tierra', trueno: 'Trueno', sagrado: 'Sagrado', oscuro: 'Oscuro' };
const ILL: Partial<Record<StatusId, string>> = { poison: 'veneno', blind: 'ceguera', nameless: 'olvido' };
/** «ATQ +7 MAG +2», para menús. */
export function bonus(s: Partial<Stats>): string {
  return (['hp', 'mp', 'atq', 'def', 'mag', 'vel'] as const).filter((k) => s[k]).map((k) => `${k.toUpperCase()} ${s[k]! > 0 ? '+' : ''}${s[k]}`).join(' ');
}
/** Todo lo que da una pieza, en una línea. */
export function perks(g: Gear): string {
  return [bonus(g.stats), g.resist && `1/2 ${g.resist.map((e) => tr(PART[e])).join(tr(' y '))}`, g.immune?.map((s) => tr(`Sin ${ILL[s] ?? s}`)).join(' '),
    tr(g.regen?.hp && !g.regen.mp ? 'HP +5 %/turno' : g.regen?.mp && !g.regen.hp ? 'MP +5 %/turno' : g.regen ? 'HP y MP/turno' : ''), g.crit ? tr(`Crítico +${Math.round(g.crit * 100)} %`) : ''].filter(Boolean).join(' ');
}
