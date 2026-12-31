/** El Afiador: un vendedor ambulante que llega siempre antes que el grupo. Cada puesto añade género al anterior. */
import type { Line } from './script';

export interface Shop { hello: Line[]; goods: string[]; gear: string[] }
const say = (...t: string[]): Line[] => t.map((text) => ({ who: 'O Afiador', text }));

const SHOPS = {
  salgadoiro: {
    hello: [{ text: 'Una rueda de afilar, un toldo a rayas y un silbido que sube y baja. Se le oye antes de verlo.' }, ...say('¡Afilo, arreglo y vendo! Cuchillos, tijeras y reyes destronados.', 'Tú traes una espada que echa humo. No pregunto. Preguntar es malo para el negocio.')],
    goods: ['pan', 'mel', 'triaga', 'ondas'], gear: ['liquen', 'panotinto', 'carapucha', 'dente', 'allo', 'figa'],
  },
  monte: { hello: say('¿De noche y por el monte? Pues como yo. A mí la Estadea me compra velas.'), goods: [], gear: ['coroacarballo', 'brazalete'] },
  ponte: { hello: say('Aquí al lado hay un puente que respira. Yo me iría pronto, pero primero vendo.'), goods: ['caldo'], gear: ['cornos', 'vieira', 'sandalias'] },
  fraga: { hello: say('A los romanos les afilo las espadas. Un poco menos de lo que creen.'), goods: [], gear: ['cogomelo', 'cascoferro', 'trevo', 'pedrario'] },
  pico: { hello: say('¿Que cómo he entrado? Por la puerta. ¿Había que contestar algo?'), goods: ['augardente'], gear: ['xugo', 'narizferro', 'coroaflores', 'plumas', 'cinza', 'torques'] },
  castro: { hello: say('Aquí duermen todos de pie. Es el peor mercado de mi vida.'), goods: [], gear: ['aprendiz', 'pico', 'noite', 'nino', 'salbendita', 'namorar', 'abella'] },
  solis: { hello: say('Aquí se acaba el mundo, y yo sin haber vendido el paraguas.', 'Los de abajo me compran faroles. No pregunto. Ya os dije que es malo para el negocio.'), goods: [], gear: ['cortiza', 'estrela'] },
  alen: {
    hello: [...say('No pongas esa cara. Yo voy a todas partes.', 'Los de aquí no compran nada, pero agradecen el silbido.'), { who: 'Eira', text: '¿Está muerto?' }, ...say('Estoy trabajando.')],
    goods: [], gear: ['novena', 'alba', 'menhir', 'vento', 'landra', 'raiobaston'],
  },
  ano: {
    hello: say('Un año entero sin verte y sigues con la misma ropa.', 'He traído empanada. Es de tu tía. No se acordaba de que me la había cobrado, así que se la he pagado dos veces.'),
    goods: ['empanada', 'augamel'], gear: [],
  },
  limia: { hello: say('De este río no me acerco más. La última vez crucé y tardé un día en acordarme de los precios.', 'Los subí, por si acaso.'), goods: [], gear: [] },
} satisfies Record<string, Shop>;
export type ShopId = keyof typeof SHOPS;

/** Lo que tiene en un puesto: lo suyo y lo de todos los anteriores. */
export function stall(id: ShopId): Shop {
  const all = Object.keys(SHOPS) as ShopId[], upTo = all.slice(0, all.indexOf(id) + 1).map((k) => SHOPS[k]);
  return { hello: SHOPS[id].hello, goods: upTo.flatMap((s) => s.goods), gear: [...upTo].reverse().flatMap((s) => s.gear) };
}
