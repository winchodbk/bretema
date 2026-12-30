/** Textos del Acto III: el camino del oeste, de O Vákner a la puerta del sol. */
import type { Line } from './script';

type Texts = Record<string, string | string[] | Line[] | Line[][]>;

export const VAKNER = {
  title: 'O Vákner', sub: 'Monte de Dumbría, camino del oeste',
  opening: [
    { who: 'Eira', text: 'Nueve días. Mientras el carro da su vuelta, nosotros vamos hasta donde se acaba el mundo.' },
    { who: 'Sabela', text: 'Hasta donde se pone el sol. La puerta estaba allí.' },
    { who: 'Carretero', text: '¿Hacia el mar? Hacia el mar se puede ir. Lo que no se puede es volver.' },
    { who: 'Breixo', text: '¿Por qué?' },
    { who: 'Carretero', text: 'Por el Vákner. De día no sale. De noche, no sé: los que lo saben no han vuelto.' },
    { who: 'Xabarín', text: 'Entonces miramos el monte de día. Y luego decidimos.' },
  ],
  clues: [
    [{ text: 'Tres pares de botas al borde del camino. Apuntan todas al este: hacia casa.' }, { who: 'Eira', text: 'Nadie se deja las botas si puede elegir.' }],
    [{ text: 'Una yunta sin bueyes. La carga está entera: pescado seco, sal y un vestido nuevo. Volvía del mar.' }, { who: 'Xabarín', text: 'No tenía hambre. No tocó ni el pescado.' }],
    [{ text: 'En el corro de piedras hay huellas. Las que van al oeste pasan y siguen. Las que vuelven se acaban aquí.' }, { who: 'Artai', text: 'A los que van no les hace nada.' }],
  ],
  solved: [
    { who: 'Breixo', text: 'Solo ataca a los que vuelven.' },
    { who: 'Xabarín', text: 'Seguirá el rastro. Yo haría eso. Mientras andemos hacia el oeste, irá detrás. Si damos un paso atrás, se nos echará encima.' },
    { who: 'Sabela', text: 'Entonces hay que saberse el camino antes de que anochezca. Sin equivocarse.' },
    { who: 'Eira', text: 'Y dormir un rato. El fuego del carretero está a la entrada.' },
  ],
  wait: [{ text: 'El fuego del carretero. Aún no sabéis qué hace el Vákner. Mejor mirar el monte mientras haya luz.' }],
  fire: '¿Esperar aquí a que anochezca?',
  night: [
    { text: 'Se apaga el último pájaro. En algún sitio, detrás de vosotros, una rama se parte muy despacio.' },
    { who: 'Xabarín', text: 'Ya está ahí. Al oeste, hasta las piedras. No os volváis.' },
  ],
  caught: [
    [{ text: 'Algo muy grande os cierra el paso. No muerde. Os empuja monte arriba hasta el fuego, y se va.' }, { who: 'Xabarín', text: 'Hemos ido hacia atrás. Hacia el este, ni un paso.' }],
    [{ text: 'Otra vez el fuego. El carretero os mira, y echa otro leño sin decir nada.' }],
    [{ text: 'El Vákner os devuelve al fuego. Empieza a parecer que le aburrís.' }, { who: 'Eira', text: 'A lo mejor mañana, de día, repasamos el camino.' }],
  ],
  boss: [
    { text: 'En el corro de piedras ya no hay más camino. Detrás, algo pisa la hojarasca y se para.' },
    { who: 'Vákner', text: 'Los que van, van. Los que vuelven, no.' },
    { who: 'Breixo', text: 'Nosotros vamos a volver.' },
    { who: 'Vákner', text: 'Entonces, no.' },
  ],
  after: [
    { who: 'Vákner', text: 'Por aquí pasan los muertos hacia la puerta. Yo cuido de que no se den la vuelta. Es lo que me mandaron.' },
    { who: 'Sabela', text: 'La puerta está cerrada. Hace cuarenta años que por aquí no pasa ningún muerto.' },
    { who: 'Vákner', text: '…Nadie me lo ha dicho.' },
    { who: 'Vákner', text: 'Pero volvió uno. Uno solo. Pasó hacia el mar con una niña en brazos, y volvió sin ella. Llevaba un bastón de tejo.' },
    { who: 'Breixo', text: '¿Y lo dejaste pasar?' },
    { who: 'Vákner', text: 'Lloraba. No me habían dicho qué se hace con los que lloran.' },
    { text: 'Artai mira el bastón que lleva en la mano. No dice nada. Los demás tampoco.' },
    { who: 'Vákner', text: 'Los muertos cogen ahora el camino del norte, por el acantilado. Teixido. Hacen cola.' },
    { who: 'Xabarín', text: 'Duerme un rato. El camino ya no necesita que lo guarden.' },
    { text: 'El Vákner da tres vueltas sobre sí mismo, como un perro, y se echa.' },
  ],
  back: [{ text: 'El Vákner duerme en medio del corro. Ronca como un molino. Podéis ir y volver cuanto queráis.' }],
} satisfies Texts;

export const TEIXIDO = {
  title: 'Teixido', sub: 'A Teixido va de muerto quien no fue de vivo',
  opening: [
    { who: 'Sabela', text: 'Cuidado con los pies. Los bichos del camino no son bichos.' },
    { text: 'Un lagarto cruza despacio la senda. Detrás va otro. Y otro. Todos hacia arriba.' },
    { who: 'Sabela', text: 'Son los que prometieron venir y se murieron antes. Ahora vienen como pueden.' },
    { who: 'Eira', text: '¿Y si piso uno?' },
    { who: 'Sabela', text: 'No lo pises.' },
  ],
  stepped: [
    [{ text: 'Algo pequeño se queja debajo de tu pie. El suelo se te va, y cuando vuelve estás donde descansaste.' }, { who: 'Sabela', text: 'Te he dicho que no lo pisaras.' }],
    [{ text: 'Otra vez abajo. El lagarto te mira, muy digno, y sigue su camino.' }],
    [{ text: 'Has pisado a alguien que llevaba veinte años subiendo. Le pides perdón. Dice que estás perdonado, pero abajo.' }],
  ],
  rest: [{ text: 'Un rellano al abrigo del viento. Desde aquí se puede volver a empezar.' }],
  souls: [
    [
      { text: 'Un sapo pequeño, sentado al pie de la cuesta. Mira hacia arriba y suspira.' },
      { who: 'Sapo', text: 'Yo decía: el año que viene. Lo dije cincuenta y tres veces. Y mira qué patas me han tocado.' },
      { who: 'Breixo', text: 'Sube. Te llevo.' },
    ],
    [
      { text: 'Un lagarto da vueltas en el rellano. Avanza un poco, se para y vuelve.' },
      { who: 'Lagarta', text: 'Es que dejé el caldo al fuego. Y a los niños solos. No puedo irme así.' },
      { who: 'Sabela', text: '¿Cuánto hace?' },
      { who: 'Lagarta', text: 'Los niños ya tienen nietos.' },
      { who: 'Sabela', text: 'Entonces el caldo ya está hecho. Ven.' },
    ],
    [
      { text: 'Un lagarto verde, tumbado al sol, silba tres notas. Las mismas tres, una y otra vez.' },
      { text: 'Eira se para en seco.' },
      { who: 'Eira', text: 'Esa canción la inventó mi hermano.' },
      { who: 'Clouto', text: 'Has tardado, enana.' },
      { who: 'Eira', text: '…Me dijiste que volvías en un rato.' },
      { who: 'Clouto', text: 'Y pensaba volver. Era solo una gallina. Pero el dueño corría más que yo.' },
      { text: 'Eira lo coge con las dos manos, como si fuera de cristal, y se lo pone en el hombro.' },
    ],
  ],
  miss: [{ text: 'Arriba se oye viento, y a mucha gente callada. Aún falta alguien por recoger en la cuesta.' }],
  boss: [
    { text: 'Arriba no hay más camino: hierba, viento y el mar muy abajo. La cola llega hasta el borde y no se mueve.' },
    { text: 'Al final de la cola hay un sapo del tamaño de una puerta. Abre la boca. El primero de la fila entra.' },
    { who: 'Eira', text: '¡Eh! ¿Qué haces?' },
    { who: 'O Sapo Vello', text: 'Sitio. Aquí fuera hace frío, y la puerta no se abre. Dentro de mí se está caliente. No se espera. No se nota nada.' },
    { who: 'Clouto', text: 'Yo no quiero no notar nada.' },
    { who: 'O Sapo Vello', text: 'Eso lo dicen todos. Al principio.' },
  ],
  after: [
    { text: 'El sapo tose. Sale un lagarto. Sale otro. Salen cuarenta años de lagartos, algo despeinados.' },
    { who: 'O Sapo Vello', text: 'Yo solo quería que no pasaran frío.' },
    { who: 'Sabela', text: 'Ya. Pero querían llegar, no dormir.' },
    { who: 'Breixo', text: '¿Quién cerró la puerta?' },
    { who: 'O Sapo Vello', text: 'Uno con un bastón de tejo. Venía todos los años, el mismo día, a mirar la cola. Buscaba a una niña.' },
    { who: 'Artai', text: '…¿La encontró?' },
    { who: 'O Sapo Vello', text: 'Aquí nunca estuvo. Yo le ofrecí sitio una vez, allá en el cabo. Dijo que no, que vendrían a buscarla. Que era solo una noche.' },
    { who: 'O Sapo Vello', text: 'Sigue allí. Es la primera de la cola.' },
  ],
  clouto: [
    { text: 'El lagarto verde baja del hombro de Eira. Cuando toca la hierba es un chico flaco, con la misma nariz que ella.' },
    { who: 'Clouto', text: '¿Sigues robando?' },
    { who: 'Eira', text: 'Menos.' },
    { who: 'Clouto', text: '¿Y comes?' },
    { who: 'Eira', text: 'Ahora sí. Somos muchos. Hay uno que es un tocón.' },
    { who: 'Clouto', text: 'Bien. Yo me quedo en la cola. Vosotros abrid eso, y no corras detrás de mí, que esta vez sí que me voy.' },
    { text: 'Silba tres notas. Eira silba las tres que faltaban.' },
    { who: 'Breixo', text: '¿Estás bien?' },
    { who: 'Eira', text: 'Se me ha metido un lagarto en el ojo. Vámonos.' },
  ],
  back: [{ text: 'La cola ha desaparecido. Queda la hierba tumbada, como cuando se levanta mucha gente a la vez.' }],
  toadAfter: [{ who: 'O Sapo Vello', text: 'Ya no viene nadie. …Está bien. Se oye mejor el mar.' }],
} satisfies Texts;

export const SOLIS = {
  title: 'Ara Solis', sub: 'El cabo donde se acaba la tierra',
  opening: [
    { text: 'No queda más tierra. El sol está bajo y rojo, y no termina de bajar.' },
    { who: 'Artai', text: 'Lleva ahí un buen rato. Como si no supiera por dónde meterse.' },
    { who: 'Sabela', text: 'Arriba están el altar y la puerta. Los oigo desde aquí. Son muchísimos.' },
    { who: 'Eira', text: 'Y abajo hay gente con faroles. Vivos. De los que hunden barcos para quedarse con la carga.' },
  ],
  arch: [{ text: 'Un arco de piedra al borde del mar. No tiene hoja. Al otro lado se ve lo mismo que a este.' }, { text: 'Metes la mano. Está fría y dura como una pared.' }],
  dogFirst: [
    { text: 'Delante del arco hay un perro negro echado, con la cadena enroscada. Mira la piedra vacía.' },
    { who: 'Breixo', text: 'El Urco. Este me ahogó.' },
    { who: 'Sabela', text: 'Trae a los muertos hasta aquí, y aquí no hay por dónde pasar. Lleva cuarenta años delante de una puerta cerrada.' },
    { who: 'Artai', text: 'El altar tiene un espejo de bronce, apagado. Si le diera el sol, quizá se vería por dónde se abre.' },
  ],
  dog: [{ text: 'El Urco no se mueve. Mira la piedra, y espera.' }],
  discs: [{ text: 'Un disco de bronce sobre un eje. Refleja el sol. Por debajo sale una cadena que va hasta el disco siguiente.' }],
  altar: [{ text: 'El altar del sol. Tiene un hueco redondo en medio, para que la luz pase hasta el arco.' }],
  lit: [
    { text: 'La luz sube por el cabo de disco en disco, entra en el altar y sale por el otro lado, contra el arco.' },
    { text: 'Donde no había nada se dibuja una puerta. Le falta una pieza en el centro. Tiene forma de concha.' },
    { text: 'En la cumbre, el Urco se pone de pie.' },
  ],
  hound: [
    { text: 'El Urco se vuelve. Te huele de lejos: hueles a ahogado, y él lleva cuarenta años sin poder entregar a nadie.' },
    { who: 'Sabela', text: 'Breixo. Cree que por fin puede acabar contigo. Es su trabajo.' },
    { who: 'Breixo', text: 'Ya lo hizo una vez. Lo entiendo.' },
    { text: 'La cadena se tensa.' },
  ],
  houndAfter: [
    { who: 'Breixo', text: 'Todavía no. Cuando me toque, vengo contigo. Te lo prometo.' },
    { text: 'El Urco te huele la mano, igual que en la playa. Luego se sienta a tu lado, mirando al mar.' },
    { text: 'Entonces la luz del arco se vuelve blanca. Algo baja por ella.' },
    { who: 'Artai', text: 'El sol se ponía por esta puerta. Y lleva cuarenta años dándose contra ella.' },
    { who: 'Pincheroto', text: 'De cerca es más pequeño.' },
    { who: 'Eira', text: 'De cerca quema igual.' },
  ],
  sunAfter: [
    { text: 'El sol se queda quieto encima del agua, colorado y sin aliento. Ya no empuja. Espera.' },
    { text: 'De detrás del arco sale una niña de unos ocho años. No hace sombra.' },
  ],
  navia: [
    { who: 'Navia', text: '¿Quién es el que lleva el bastón de mi padre?' },
    { who: 'Artai', text: '…Yo. Me lo dio él. Se llamaba Cernu.' },
    { who: 'Navia', text: 'Yo me llamo Navia. Tuve fiebre. Mi padre me trajo en brazos hasta aquí, porque los muertos pasan por aquí.' },
    { who: 'Navia', text: 'Pero cuando la puerta se abrió, no me soltó. Sacó la concha que la abre y dijo: «Solo una noche. Mañana la vuelvo a poner».' },
    { who: 'Navia', text: 'Por la mañana ya no me veía. Yo sí lo veía a él.' },
    { who: 'Breixo', text: '¿Y no volvió a ponerla?' },
    { who: 'Navia', text: 'Venía todos los días. Se sentaba ahí, con la concha en la mano. Si la ponía, yo me iba del todo. Así que decía: «Mañana».' },
    { text: 'Nadie dice nada durante un rato. Solo se oye el mar.' },
    { who: 'Sabela', text: 'Por eso los muertos no tenían por dónde irse. Por eso se despertó lo de abajo. Fue él.' },
    { who: 'Breixo', text: 'Y él lo sabía. Por eso cogió la cuerda. No quería salvarnos a nosotros: quería pagar lo que debía.' },
    { who: 'Eira', text: 'O las dos cosas. Era muy de no explicarse.' },
  ],
  shell: [
    { who: 'Navia', text: 'La concha está en el bastón. Debajo del cuero. Yo vi cómo la cosía.' },
    { text: 'Artai corta la costura. Debajo del cuero hay una vieira blanca, entera, con sus dos mitades.' },
    { who: 'Artai', text: 'Me dijo que lo cogiera al derecho. Al derecho, la costura queda en la mano. Quería que la encontrara.' },
    { who: 'Navia', text: 'Son dos. Una abre esta puerta. La otra enseña el camino hasta ella, esté donde esté quien la lleve.' },
    { who: 'Breixo', text: 'Entonces una se queda aquí. Y la otra baja con nosotros, para los que están atrapados.' },
  ],
  open: [
    { text: 'Artai encaja media concha en el arco. No hace ruido. Simplemente, al otro lado, hay otro lado.' },
    { text: 'El sol pasa el primero. Tenía prisa.' },
    { text: 'Detrás pasan los de la cola. Un viejo que decía «el año que viene». Una mujer que ya no huele a quemado. Un chico que silba.' },
    { who: 'Eira', text: '…Adiós, tonto.' },
  ],
  stay: [
    { who: 'Breixo', text: '¿Tú no pasas?' },
    { who: 'Navia', text: 'Yo espero a mi padre. ¿Está muerto?' },
    { who: 'Breixo', text: 'Sí. Está abajo, sujetando una cuerda para que no salga nadie.' },
    { who: 'Navia', text: 'Ah. Entonces esta vez sí que viene.' },
    { who: 'Artai', text: '¿No estás enfadada con él?' },
    { who: 'Navia', text: 'Se me ha hecho largo. Decidle que ya es mañana.' },
  ],
  back: [{ text: 'El arco sigue en pie, con media concha en lo alto. El sol se pone por él todas las tardes, sin hacer ruido.' }],
  naviaBack: [{ who: 'Navia', text: 'Hoy el sol ha pasado muy despacio. Creo que me saludaba.' }],
} satisfies Texts;

// ───────────── Encargos del acto ─────────────

export const MARCOS = {
  ask: [
    { who: 'Carretero', text: 'De día tampoco puedo irme. El camino a casa ya no está.' },
    { who: 'Eira', text: 'Es ese.' },
    { who: 'Carretero', text: 'Ese da la vuelta y me deja aquí. Van tres veces.' },
    { who: 'Carretero', text: 'Mi abuela decía que lo sujetaban cuatro piedras, y que había que saludarlas por orden: «Primero la que bebe. Después la que perdió la cabeza. Luego la que tiene hijos. Y la última, la que duerme».' },
  ],
  wait: [{ who: 'Carretero', text: '«Primero la que bebe. Después la que perdió la cabeza. Luego la que tiene hijos. Y la última, la que duerme».' }],
  stones: [
    { text: 'Una piedra alta, clavada al borde de una charca. La base está siempre mojada.' },
    { text: 'Una piedra partida por arriba. El trozo que falta no está por ningún lado.' },
    { text: 'Una piedra ancha, con tres pequeñas a su lado, muy juntas.' },
    { text: 'Una piedra tumbada en la hierba. Las demás están de pie.' },
  ],
  q: '¿La saludas?', a: ['Poner la mano', 'Dejarla'],
  good: 'La piedra está tibia. En algún sitio, un trozo de camino se endereza.',
  bad: 'La piedra está helada. Las otras se enfrían también. Habrá que empezar de nuevo.',
  idle: 'Está tibia. Ya la has saludado.',
  done: [{ text: 'Las cuatro piedras se calientan a la vez. En el camino del este, la curva que daba la vuelta ya no la da.' }],
  end: [
    { who: 'Carretero', text: '¡Se ve mi casa! Bueno, se ve el humo. Alguien está quemando la cena. Es mi casa.' },
    { who: 'Carretero', text: 'Tomad el cencerro de la vaca buena. Con él se vuelve siempre.' },
  ],
} satisfies Record<string, unknown>;

export const HERBA = {
  ask: [
    { who: 'Tomé', text: '¿Vosotros sabéis de hierbas? Busco tres matas de la de enamorar.' },
    { who: 'Eira', text: '¿Para quién?' },
    { who: 'Tomé', text: 'Para una chica que viene mañana. Crece en el borde, donde pega el viento. Yo me mareo.' },
    { who: 'Tomé', text: 'Es rosa. Tiene la flor redonda, como un botón, y el tallo sin hojas. Si pincha o huele, no es.' },
  ],
  wait: [{ who: 'Tomé', text: 'Rosa, redonda como un botón y con el tallo sin hojas. Si pincha o huele, no es.' }],
  /** Las seis matas: qué se ve y si es la buena. */
  plants: [
    ['Una bola rosa en la punta de un tallo pelado. No huele a nada.', true],
    ['Una mata rosa. Al tocarla, pincha.', false],
    ['Un botón rosa que se mueve con el viento. El tallo no tiene ni una hoja.', true],
    ['Unas flores rosas en espiga. Huelen a miel desde lejos.', false],
    ['Flores amarillas, redondas, con el tallo pelado.', false],
    ['Varias bolas rosas, muy apretadas contra la roca. El tallo está limpio.', true],
  ] as [string, boolean][],
  q: '¿La arrancas?', a: ['Arrancarla', 'Dejarla'],
  no: [{ text: 'La llevas un rato en la mano. No es esta. La vuelves a plantar y le pides disculpas.' }],
  end: [
    { who: 'Tomé', text: '¡Tres! Ahora se la meto en el bolsillo sin que se entere, y se enamora de mí.' },
    { who: 'Sabela', text: '¿Y no has pensado en decírselo?' },
    { who: 'Tomé', text: '…¿Decírselo?' },
    { text: 'Se queda mirando el mar con la boca abierta. Luego te devuelve las flores.' },
    { who: 'Tomé', text: 'Voy a probar eso. Me da más miedo que el acantilado.' },
  ],
  after: [{ who: 'Tomé', text: 'Ha dicho que se lo va a pensar. ¡Se lo va a pensar!' }],
} satisfies Record<string, unknown>;

export const FANAIS = {
  ask: [
    { who: 'Erica', text: 'Hoy entra un barco. Lo lleva mi marido. ¿Veis esas luces? Son faroles en los cuernos de un buey.' },
    { who: 'Breixo', text: '¿Para qué?' },
    { who: 'Erica', text: 'De lejos parecen otro barco. Se arrima a ellas y encuentra las rocas. Luego bajan a recoger lo que flota.' },
    { who: 'Erica', text: 'Son tres. Si apagáis una y tardáis, vuelven a encenderla. Hay que apagarlas de un tirón.' },
  ],
  wait: [{ who: 'Erica', text: 'Una está en la playa del oeste. Otra, en medio del cabo, junto al disco de arriba. La tercera, en lo alto, al este.' }],
  light: [{ text: 'Un farol atado a dos cuernos secos. Ya ni siquiera se molestan en traer el buey.' }],
  out: 'Lo apagas. Queda humo, y mucha más noche.',
  late: [{ text: 'A lo lejos, alguien vuelve a encender los faroles. Habrá que ir más deprisa.' }],
  end: [
    { text: 'La tercera luz se apaga. En el mar, una vela duda, vira y se aleja de las rocas.' },
    { text: 'En la arena, Erica levanta los brazos. No grita. Los levanta y ya está.' },
  ],
  after: [{ who: 'Erica', text: 'Ha llegado mojado y diciendo que él ya lo sabía. No sabía nada.' }],
} satisfies Record<string, unknown>;
