/** Encargos: uno por mazmorra, y las dos mazmorras que son un encargo entero. Lo que hace cada uno está en map/errands.ts y map/roam.ts. */
import type { Line } from './script';
import type { RegionId } from './regions';

export type QuestId = 'axuar' | 'saba' | 'vela' | 'landras' | 'vella' | 'cabalo' | 'espertar' | 'soltas' | 'cidade' | 'setimo' | 'marcos' | 'herba' | 'fanais' | 'post-espello' | 'post-regar' | 'post-raio' | 'post-tose';
/** El Alén no sale en el mapa: se entra por Libredón. */
export interface Quest { id: QuestId; name: string; where: RegionId | 'alen'; brief: string; gear: string }
export const QUESTS: Quest[] = [
  { id: 'axuar', name: 'Tres cosas para el viaje', where: 'mamoa', brief: 'Una sombra busca su peine, su cuenta y su cuenco.', gear: 'conta' },
  { id: 'saba', name: 'La otra punta', where: 'furna', brief: 'Una lavandeira necesita a alguien que retuerza con ella.', gear: 'retal' },
  { id: 'vela', name: 'La última de la fila', where: 'monte', brief: 'A alguien se le ha apagado la vela.', gear: 'candea' },
  { id: 'landras', name: 'Cuatro bellotas', where: 'fraga', brief: 'Un tocón no recuerda dónde enterró cuatro bellotas.', gear: 'sorte' },
  { id: 'vella', name: 'A Babilonia', where: 'pico', brief: 'Una cóbrega vieja no puede quitarse la piel.', gear: 'muda' },
  { id: 'cabalo', name: 'La que no duerme', where: 'alxibe', brief: 'Una niña ha perdido un caballo de barro.', gear: 'boneco' },
  { id: 'espertar', name: 'Hora de levantarse', where: 'castro', brief: 'Tres vecinos duermen más hondo que los demás.', gear: 'chave' },
  { id: 'marcos', name: 'Cuatro piedras', where: 'vakner', brief: 'Un carretero no encuentra el camino a casa.', gear: 'cencerro' },
  { id: 'herba', name: 'La hierba de enamorar', where: 'teixido', brief: 'Tomé quiere tres flores y le da miedo el borde.', gear: 'ramallo' },
  { id: 'fanais', name: 'Las luces del buey', where: 'solis', brief: 'Alguien enciende luces falsas para hundir un barco.', gear: 'fanal' },
  { id: 'soltas', name: 'Tres luces sueltas', where: 'alen', brief: 'A la Estadea se le han escapado tres.', gear: 'farol' },
  { id: 'cidade', name: 'El cuerno de la laguna', where: 'carregal', brief: 'La aldea de Sabela sigue cenando bajo el agua.', gear: 'corno' },
  { id: 'setimo', name: 'El séptimo hijo', where: 'xiabre', brief: 'Seis hermanos atrancan la puerta para que no entre el pequeño.', gear: '' },
  { id: 'post-espello', name: 'El espejo roto', where: 'cintolo', brief: 'Una encantada no recuerda qué cara tiene.', gear: 'espello' },
  { id: 'post-regar', name: 'Cuatro arbolitos', where: 'brasas', brief: 'Un sapo no puede dormir: los árboles tienen sed.', gear: 'cinta' },
  { id: 'post-raio', name: 'Una para cada esquina', where: 'pindo', brief: 'Un pastor quiere tres piedras del rayo para su casa.', gear: 'esquina' },
  { id: 'post-tose', name: 'Los que tosen', where: 'medulas', brief: 'Cuatro mineros se esconden a oscuras.', gear: 'lucerna' },
];
export const quest = (id: QuestId): Quest => QUESTS.find((q) => q.id === id)!;
export type Progress = 'new' | 'open' | 'done';
export const progress = (flags: string[], id: QuestId): Progress => (flags.includes(`feito-${id}`) ? 'done' : flags.includes(`encargo-${id}`) ? 'open' : 'new');

export const AXUAR = {
  ask: [
    { who: 'Sombra', text: 'Tú tienes luz. Mira por el suelo.' },
    { who: 'Breixo', text: '¿Qué has perdido?' },
    { who: 'Sombra', text: 'Me enterraron con tres cosas. Un peine, una cuenta azul y un cuenco. Sin ellas no sé quién soy.' },
    { who: 'Breixo', text: '¿Te las han robado?' },
    { who: 'Sombra', text: 'Los trasnos no roban. Esconden. Dicen que es distinto.' },
  ],
  wait: [{ who: 'Sombra', text: 'Un peine, una cuenta azul y un cuenco. No andarán lejos. Los trasnos se cansan enseguida.' }],
  found: [
    [{ text: 'Un peine de hueso, debajo de una piedra. Aún tiene un pelo muy largo y muy blanco.' }],
    [{ text: 'Una cuenta azul, metida en una grieta. Alguien ha intentado morderla.' }],
    [{ text: 'Un cuenco de barro, boca abajo. Dentro, una risa muy pequeña que sale corriendo.' }],
  ],
  end: [
    { text: 'La sombra bebe del cuenco vacío. Se cuelga la cuenta. Luego se peina, y debajo del pelo hay una cara.' },
    { who: 'Ambata', text: 'Ambata. Me llamaba Ambata. Y era la mejor de mi pueblo tirando piedras.' },
    { who: 'Breixo', text: 'Encantado, Ambata.' },
    { who: 'Ambata', text: 'Quédate la cuenta. Ahora ya me acuerdo sola.' },
  ],
} satisfies Record<string, Line[] | Line[][]>;

export const SABA = {
  ask: [
    { who: 'Lavandeira', text: 'Tú. Coge de la otra punta.' },
    { text: 'Una sábana larguísima, chorreando. En la aldea dicen que hay que girar igual que ella. Quien gira al revés acaba retorcido dentro.' },
  ],
  turns: [
    { q: 'La lavandeira gira la tela hacia el mar.', a: ['Girar hacia la roca', 'Girar hacia el mar'], ok: 1 },
    { q: 'Ahora gira hacia su derecha. La tienes enfrente.', a: ['Girar a mi derecha', 'Girar a mi izquierda'], ok: 1 },
    { q: 'Ahora no gira. Te mira.', a: ['No moverme', 'Girar, por si acaso'], ok: 0 },
  ],
  good: 'La tela cruje. El agua que sale es cada vez más clara.',
  bad: [{ text: 'La sábana se te enrosca en el brazo y tira.' }, { who: 'Lavandeira', text: 'Así no era.' }],
  again: [{ who: 'Lavandeira', text: 'Otra vez. Desde el principio.' }],
  end: [
    { who: 'Lavandeira', text: 'Seca. Hacía cien años que no acababa una.' },
    { who: 'Breixo', text: '¿Y ahora?' },
    { who: 'Lavandeira', text: 'Ahora hay que doblarla. Pero eso lo hago yo, que tú tienes las manos sucias.' },
  ],
  after: [{ who: 'Lavandeira', text: 'No pises lo doblado.' }],
} satisfies Record<string, unknown>;

export const VELA = {
  ask: [
    { who: 'Cativo', text: 'Se me ha apagado.' },
    { text: 'Un niño muy pálido te enseña un cabo de vela. No proyecta sombra. Tampoco parece echarla de menos.' },
    { who: 'Cativo', text: 'Sin vela no me dejan ir en la fila. Y si no voy en la fila, me quedo aquí.' },
    { who: 'Breixo', text: '¿Dónde se enciende?' },
    { who: 'Cativo', text: 'En la piedra que hay a la entrada de los árboles. Pero la cera es de la barata. Hay que correr.' },
  ],
  wait: [{ who: 'Cativo', text: 'En la piedra, a la entrada de los árboles. Y luego, corre.' }],
  light: [{ text: 'En el hueco de la piedra queda una brasa que no quema. El cabo prende a la primera.' }],
  out: [{ text: 'La vela da un último salto y se apaga. Habrá que volver a la piedra.' }],
  end: [
    { who: 'Cativo', text: '¡Aún luce!' },
    { text: 'La coge con las dos manos y echa a andar muy tieso, como quien lleva una sopa.' },
    { who: 'Cativo', text: 'Voy el último. Pero el último también cuenta.' },
  ],
} satisfies Record<string, Line[]>;

export const LANDRAS = {
  alone: [{ text: 'Un tocón enorme. Por dentro aún sube algo de savia, sin saber adónde.' }],
  ask: [
    { text: 'Pincheroto pega la oreja al tocón. Está así un buen rato.' },
    { who: 'Pincheroto', text: 'Dice que enterró cuatro bellotas antes de que vinieran con las hachas. Y que no se acuerda de dónde.' },
    { who: 'Eira', text: '¿Un árbol se olvida de las cosas?' },
    { who: 'Pincheroto', text: 'Le falta la parte de arriba.' },
    { who: 'Pincheroto', text: 'Yo noto si están cerca. Tú anda, y yo te digo.' },
  ],
  wait: [{ who: 'Pincheroto', text: 'Anda por ahí. Yo te digo si te quemas.' }],
  found: ['Una bellota, a dos dedos de la hierba. Está empezando a abrirse.', 'Otra. Algo la había mordido y luego lo pensó mejor.', 'Otra, justo donde un legionario dormía la siesta.', 'La última. Es más grande que las demás y lo sabe.'],
  end: [
    { who: 'Pincheroto', text: 'Cuatro. Una para la sombra, otra para los pájaros, otra para las hojas.' },
    { who: 'Breixo', text: '¿Y la cuarta?' },
    { who: 'Pincheroto', text: 'Por si acaso.' },
    { text: 'Las planta alrededor del tocón, en corro, y les da una palmada a cada una.' },
    { who: 'Breixo', text: '¿Cuánto tardan?' },
    { who: 'Pincheroto', text: 'Cien años. Por eso hay que darse prisa.' },
  ],
  after: [{ text: 'Cuatro montoncitos de tierra alrededor del tocón. Alguien ha venido a regarlos.' }],
} satisfies Record<string, Line[] | string[]>;

export const VELLA = {
  ask: [
    { who: 'Cóbrega vieja', text: 'Quietos. Antes de pegarme, escuchadme.' },
    { who: 'Eira', text: 'La sierpe habla. Muy bien. Perfecto.' },
    { who: 'Cóbrega vieja', text: 'Cuando nos hacemos viejas nos salen alas y nos vamos a Babilonia. Es lo que toca. Hay un mar allí.' },
    { who: 'Cóbrega vieja', text: 'Pero la piel vieja no me suelta, y yo no tengo manos.' },
    { who: 'Breixo', text: '¿Y qué hacemos?' },
    { who: 'Cóbrega vieja', text: 'Lo de siempre. Pero con ganas.' },
  ],
  again: [{ who: 'Cóbrega vieja', text: '¿Ya? Me aprieta mucho por los hombros. Los hombros son nuevos.' }],
  q: 'Está pidiendo que le peguéis.', a: ['Ayudarla con todo', 'Aún no'],
  end: [
    { text: 'La piel se raja de punta a punta y cae al suelo, entera, como una manga. Debajo hay dos alas arrugadas y mojadas.' },
    { who: 'Cóbrega vieja', text: 'Ah. Ahí. Justo ahí.' },
    { who: 'Breixo', text: '¿Sabes por dónde se va?' },
    { who: 'Cóbrega vieja', text: 'Hacia donde haga calor. ¿Vosotros sabéis adónde vais?' },
    { who: 'Breixo', text: '…Hacia abajo.' },
    { who: 'Cóbrega vieja', text: 'Entonces no me quejo. Quedaos la piel, que es de las buenas.' },
  ],
} satisfies Record<string, unknown>;

export const CABALO = {
  ask: [
    { who: 'Eburia', text: '¿Tú eres de los que duermen?' },
    { who: 'Breixo', text: 'Hoy no.' },
    { who: 'Eburia', text: 'Arriba están todos dormidos. Mi madre también. Le pedí la cena y siguió de pie, con el cazo.' },
    { text: 'Mira a Xabarín. Mira uno de los muñecos de barro. Vuelve a mirar a Xabarín.' },
    { who: 'Eburia', text: 'A ti ya te tengo. Me falta el caballo. Se me cayó en la poza del fondo, y sin el caballo no subo.' },
  ],
  wait: [{ who: 'Eburia', text: 'En la poza del este. El agua viene de una compuerta, pero pesa mucho para mí.' }],
  gate: { low: [{ text: 'La compuerta cae hasta la mitad y se atranca. En alguna parte, una poza empieza a vaciarse.' }], high: [{ text: 'La compuerta sube. El agua vuelve a su poza.' }] },
  found: [{ text: 'En el fondo de la poza vacía hay un caballo de barro. Le falta una pata. Por la forma de la rotura, le falta desde siempre.' }],
  end: [
    { who: 'Eburia', text: '¡Tres Patas!' },
    { who: 'Breixo', text: '¿Y ahora subes?' },
    { who: 'Eburia', text: 'Cuando despierten. Pero ya tengo con quién esperar.' },
    { who: 'Eburia', text: 'Toma. Este hacía de ti, cuando jugábamos a que venía alguien.' },
  ],
  after: [{ who: 'Eburia', text: 'Si ves a mi madre, dile que estoy abajo. Y que tengo hambre.' }],
} satisfies Record<string, unknown>;

export const ESPERTAR = {
  /** Pistas en las casas, y a quién despierta cada cosa. */
  people: [
    {
      id: 'ferreiro', name: 'Herrero', at: 'Un hombre dormido, de pie, con el brazo en alto. Le falta el martillo.',
      clue: [{ text: 'Dentro, un yunque y una fragua. Queda una brasa, una sola, a punto de apagarse.' }],
      a: ['«Buenos días»', '«Se te apaga la fragua»', '«Viene Lupa»'], ok: 1,
      wake: [{ who: 'Herrero', text: '¿Quién? ¡Que nadie sople!' }, { text: 'Sale corriendo. Vuelve a los dos pasos.' }, { who: 'Herrero', text: 'Gracias. ¿Y mi martillo?' }, { who: 'Eira', text: 'Ni idea.' }],
    },
    {
      id: 'panadeira', name: 'Panadera', at: 'Una mujer dormida, con las manos llenas de harina seca.',
      clue: [{ text: 'Dentro, un horno tapiado con barro. Lo que haya ahí lleva un mes haciéndose.' }],
      a: ['«Hay lobos»', '«Es de noche»', '«Se quema el pan»'], ok: 2,
      wake: [{ who: 'Panadera', text: '¡El pan!' }, { text: 'Abre el horno. Sale una nube negra. Dentro hay algo que fue redondo.' }, { who: 'Panadera', text: 'Un poco hecho. Pero hay a quien le gusta así.' }],
    },
    {
      id: 'nai', name: 'Mujer del cazo', at: 'Una mujer dormida, con un cazo en la mano. El cazo está vacío.',
      clue: [{ text: 'Una mesa puesta para dos. En la pared, a la altura de un niño, alguien ha dibujado un caballo de tres patas.' }],
      a: ['«La cena está lista»', '«Tu hija tiene hambre»', '«Despierta»'], ok: 1,
      wake: [{ who: 'Mujer del cazo', text: '…Ya va, Eburia, ya va.' }, { who: 'Mujer del cazo', text: '¿Dónde está? ¿Cuánto llevo así?' }, { who: 'Breixo', text: 'Abajo, en el aljibe. Está bien. Y un rato.' }, { text: 'No pregunta cuánto es un rato. Ya está corriendo.' }],
    },
  ],
  q: '¿Qué le dices al oído?',
  no: [{ text: 'Ni parpadea. No es eso lo que está esperando oír.' }],
  first: [{ who: 'Sabela', text: 'Este duerme más hondo que los demás. No basta con soltar un hilo. Hay que decirle algo que le importe.' }, { who: 'Eira', text: 'Será cuestión de mirar en su casa.' }],
  end: [{ text: 'En tres casas se enciende una luz. La gente de este castro duerme con la puerta cerrada, pero mañana la dejará abierta.' }, { who: 'Eira', text: 'Se han dejado las llaves puestas. Qué gente tan maja.' }],
} satisfies Record<string, unknown>;

export const SOLTAS = {
  ask: [
    { who: 'Estadea', text: 'Uno, dos, cuatro. Uno, dos, cuatro.' },
    { who: 'Breixo', text: 'Te falta el tres.' },
    { who: 'Estadea', text: 'Me faltan tres. Se han soltado de la fila. Son nuevas. Corren porque creen que aún pueden volver.' },
    { who: 'Sabela', text: 'Si se acercan a lo del fondo, se las bebe.' },
    { who: 'Estadea', text: 'Tráemelas. No las persigas en línea recta: arrincónalas.' },
  ],
  wait: [{ who: 'Estadea', text: 'Uno, dos, cuatro. Siguen faltando.' }],
  got: ['La luz deja de temblar y se pone detrás de ti. Pesa lo que un pájaro.', 'Otra. Esta sorbe por la nariz.', 'La última se deja coger. Estaba cansada de correr.'],
  end: [
    { who: 'Estadea', text: 'Uno, dos, tres, cuatro.' },
    { text: 'Las tres luces se ponen en su sitio. Una te roza la mano al pasar.' },
    { who: 'Estadea', text: 'Ten. Un farol de repuesto. Que no te haga falta en mucho tiempo.' },
  ],
  after: [{ who: 'Estadea', text: 'Uno, dos, tres, cuatro. Qué descanso.' }],
} satisfies Record<string, Line[] | string[]>;

export const CIDADE = {
  title: 'A cidade asulagada', sub: 'Una laguna, al oeste. El agua se abre con el cuerno',
  opening: [
    { text: 'Suena el cuerno. La laguna baja despacio, como quien toma aire, y asoman unos escalones.' },
    { who: 'Eira', text: 'Una escalera mojada que baja a un sitio oscuro. ¿Quién ha traído pan?' },
    { who: 'Sabela', text: 'Yo nací ahí abajo.' },
    { who: 'Xabarín', text: '¿Debajo del agua?' },
    { who: 'Sabela', text: 'Entonces no había agua.' },
  ],
  horns: {
    baixo: [{ text: 'Un cuerno de buey, metido en una piedra hueca. Soplas. El agua de la calle de abajo se va por las rendijas.' }],
    baixo2: [{ text: 'Soplas otra vez. La calle de abajo vuelve a llenarse.' }],
    medio: [{ text: 'Este suena más grave. La calle de arriba se vacía y la de abajo se llena.' }],
    medio2: [{ text: 'Suena al revés: se vacía la calle de abajo y se llena la de arriba.' }],
    alto: [{ text: 'El más grande de los tres. Todas las calles se vacían a la vez. En algún sitio, alguien deja de masticar.' }],
  },
  sign: [{ text: 'Una losa con marcas de altura: un niño que crecía. La última raya está a la altura de Sabela.' }, { who: 'Sabela', text: 'Fue el día que me mandaron a por leña.' }],
  table: [
    { text: 'Una mesa larga. Los que cenan llevan algas en el pelo y no levantan la vista. El pan es de barro.' },
    { who: 'Adega', text: 'Cierra la puerta, niña, que entra frío.' },
    { who: 'Sabela', text: 'Está todo lleno de agua, tía.' },
    { who: 'Adega', text: 'Pues por eso.' },
  ],
  tableAfter: [{ who: 'Adega', text: 'Aquí no ha pasado nada. Come.' }],
  tell: [
    { who: 'Sabela', text: 'De noche los muertos hablaban, y mi gente no quería oírlos. Así que mi padre tocaba el cuerno para taparlos.' },
    { who: 'Sabela', text: 'Cada noche un poco más fuerte. Hasta que una noche el agua creyó que la llamaban a ella.' },
    { who: 'Breixo', text: '¿Y tú?' },
    { who: 'Sabela', text: 'Yo volví con la leña.' },
  ],
  boss: [
    { text: 'Un hombre sopla un cuerno más grande que él, de espaldas. No para a respirar. Hace años que no lo necesita.' },
    { who: 'Sabela', text: 'Padre.' },
    { who: 'Amaro', text: 'Calla, que se oyen. Todavía se oyen.' },
    { who: 'Sabela', text: 'Somos nosotros. No queda nadie más.' },
    { who: 'Amaro', text: '¡Que no los oigas tú!' },
  ],
  after: [
    { text: 'Amaro baja el cuerno. Se oye gotear. Se oye la laguna. Nada más.' },
    { who: 'Amaro', text: '¿Sabela? Has tardado con la leña.' },
    { who: 'Sabela', text: 'Un poco.' },
    { who: 'Amaro', text: '¿Qué decían? Los muertos. Nunca los dejé acabar.' },
    { who: 'Sabela', text: 'Que era tarde. Que os fuerais a dormir.' },
    { who: 'Amaro', text: '…¿Solo eso?' },
    { text: 'En la sala, los de la mesa se levantan uno a uno. Recogen los cuencos. Alguien sacude el mantel.' },
    { who: 'Adega', text: 'El último, que apague.' },
  ],
  close: [
    { who: 'Breixo', text: '¿Estás bien?' },
    { who: 'Sabela', text: 'No. Pero ya no suena.' },
  ],
  back: [{ text: 'La sala está recogida. En la mesa solo queda un haz de leña, seco.' }],
} satisfies Record<string, unknown>;

export const SETIMO = {
  title: 'O sétimo fillo', sub: 'Monte Xiabre, al sur. Aquí nadie duerme',
  opening: [
    { who: 'Minia', text: 'No subáis. Arriba anda el lobo.' },
    { who: 'Eira', text: 'Ya hemos visto lobos.' },
    { who: 'Minia', text: 'Este es mi hermano.' },
    { who: 'Minia', text: 'Somos siete. A Lupa le debíamos un carnero y se cobró al pequeño. Le quitó la cara y le dejó esa.' },
    { who: 'Xabarín', text: 'A mí me puso una encima. Duele igual.' },
    { who: 'Minia', text: 'Va dejando la ropa por el monte: la camisa, el cinto y los zuecos. Si la juntáis al lado del fuego, bajará a por ella. Siempre fue muy presumido.' },
    { who: 'Minia', text: 'No os va a morder. Pero os va a echar.' },
  ],
  wait: [{ who: 'Minia', text: 'La camisa, el cinto y los zuecos. Y si lo oís cerca, corred. Él también se cansa.' }],
  caught: [
    [{ text: 'El lobo os tumba, os huele uno a uno y os arrastra monte abajo. No muerde. Es casi peor.' }],
    [{ text: 'Otra vez monte abajo. Esta vez se queda un momento mirando a Xabarín.' }],
    [{ text: 'El lobo suspira, os coge del cuello de la capa y vuelve a empezar.' }],
  ],
  clothes: [
    [{ text: 'Una camisa de lino, doblada con cuidado encima de un tojo.' }],
    [{ text: 'Un cinto con siete agujeros. Usaba el último.' }],
    [{ text: 'Dos zuecos, uno al lado del otro, como a la puerta de casa.' }],
  ],
  fire: [{ text: 'Una hoguera casi apagada, con siete piedras alrededor para sentarse. Una está limpia de ceniza.' }],
  lay: [{ text: 'Dejáis la ropa sobre la séptima piedra: la camisa, el cinto y los zuecos.' }, { text: 'Detrás de los árboles, algo se para.' }, { who: 'Xabarín', text: 'Déjame hablar con él.' }, { text: 'Xabarín se quita la máscara. El lobo enseña los dientes.' }, { who: 'Xabarín', text: 'Bueno. Yo lo he intentado.' }],
  q: 'El lobo se ha tumbado. La piel le queda grande.', a: ['Quitarle la piel y echarla al fuego', 'Acabar con él'],
  burn: [
    { text: 'Breixo tira de la piel. Sale entera, como un abrigo mojado, y arde con un olor malísimo. Debajo hay un chico que tirita.' },
    { who: 'Roi', text: '…¿Ha parido la vaca?' },
    { who: 'Minia', text: 'Dos veces.' },
    { text: 'Minia le pone la camisa. Le queda corta de mangas. Ninguno de los dos dice nada de eso.' },
    { who: 'Roi', text: 'Tomad el cinto. A mí ya no me hace falta el último agujero.' },
  ],
  kill: [
    { text: 'No se defiende. Os mira hasta el final, y tiene los ojos de alguien.' },
    { who: 'Minia', text: 'Ya está, entonces.' },
    { text: 'Recoge la camisa, la dobla y se va monte abajo. No da las gracias. Tampoco os culpa.' },
    { text: 'Entre la ceniza queda un colmillo.' },
  ],
  back: { burn: [{ who: 'Minia', text: 'Está durmiendo. En la cama. Habla bajo.' }], kill: [{ text: 'Seis piedras alrededor de una hoguera. La séptima ya no está.' }] },
  /** En el banquete, si vino. */
  feast: [{ text: 'Al fondo se sienta un chico flaco con una camisa corta de mangas. Nadie recuerda haberlo invitado. Xabarín sí.' }, { who: 'Roi', text: 'Yo carne no, gracias. Por si acaso.' }],
} satisfies Record<string, unknown>;
