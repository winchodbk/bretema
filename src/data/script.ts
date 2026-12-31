export interface Line {
  /** Quien lo dice si el primero no está en el grupo. */
  or?: string;
  who?: string;
  text: string;
}

export const INTRO: Line[] = [
  { text: 'Bajo el puente, de noche. Los dos forasteros y su carro cruzarán al amanecer.' },
  { who: 'Eira', text: 'Hay marcas en el pilar. No son de cantero.' },
  { who: 'Cernu', text: 'Es un sello. Obra de Lupa, tiene que serlo… aunque la piedra está más gastada de lo que debería.' },
  { who: 'Sabela', text: 'Callad. Ahí dentro hay gente respirando.' },
  { who: 'Xabarín', text: 'Gente no. Ya no.' },
];

export const VICTORY: Line[] = [
  { text: 'El sello se parte. Uno a uno, los ahogados sueltan la piedra y se dejan llevar río abajo.' },
  { who: 'Breixo', text: 'El pilar está rajado de arriba abajo.' },
  { who: 'Cernu', text: 'Aguantará un carro. No aguantará una tropa.' },
  { who: 'Sabela', text: 'Cernu… las marcas miran hacia dentro. Un sello así no guarda una puerta. Encierra algo.' },
  { text: 'Amanece. Arriba, unas ruedas cruzan el puente despacio. Nadie mira hacia abajo.' },
];

// ───────────── Prólogo ─────────────

export const CHAPTER = { title: 'A sombra da barca', sub: 'Ría de Arousa, hacia el año 44' };

export const PROLOGUE = {
  opening: [
    { who: 'Camala', text: 'Breixo. Baja a por la red antes de que cierre la niebla.' },
    { who: 'Breixo', text: 'Si la niebla lleva tres días cerrada, tía.' },
    { who: 'Camala', text: 'Pues antes de que cierre más. Toma, y no te lo comas por el camino.' },
    { text: 'Recibes: Pan de bellota ×2.' },
  ],
  camala: [{ who: 'Camala', text: 'La red está en la arena, pasada la muralla. Sigue el camino hacia el sur.' }],
  camalaAfter: [{ who: 'Camala', text: '¿Y la red? Vienes empapado, y con cara de haber visto a tu padre.' }],
  reburro: [
    { who: 'Reburro', text: 'La abuela no ha soñado con el abuelo esta noche. Ni la otra.' },
    { who: 'Reburro', text: 'Dice que llevaba veinte años viniendo a verla cada noche, y que ahora no viene nadie.' },
  ],
  aunia: [
    { who: 'Aunia', text: 'Por ahí se sube al castro de Lupa. Hoy no pasa nadie.' },
    { who: 'Aunia', text: 'No es que esté prohibido. Es que ayer subieron dos y no los he visto bajar.' },
  ],
  medamo: [
    { who: 'Medamo', text: 'Tres días sin un pez. Y los perros, callados.' },
    { who: 'Medamo', text: 'Cuando el mar no da nada es que está guardando sitio.' },
  ],
  altar: [
    { text: 'La piedra de los muertos de la aldea. Alguien dejó bellotas ayer.' },
    { text: 'Se han vuelto polvo gris. Las de anteayer, también.' },
  ],
  hearth: [{ text: 'El fuego común. Arde bajo, como si le faltara aire.' }],
  rack: [{ text: 'El secadero. Quedan los ganchos.' }],
  currach: [{ text: 'Barca de cuero sobre varas de sauce. Seca desde hace tres días.' }],
  net: [
    { text: 'Tiras de la red. Pesa, pero no trae nada.' },
    { who: 'Breixo', text: '…¿Quién anda ahí?' },
  ],
  landing: [
    { text: 'Una barca de piedra entra en la ría. No lleva remos ni vela.' },
    { who: 'Medamo', text: 'Eso no flota. Eso no puede flotar.' },
  ],
  strangers: [
    { who: 'Teodoro', text: 'Paz. Traemos a nuestro maestro. Buscamos tierra para enterrarlo.' },
    { who: 'Medamo', text: 'Aquí la tierra es de Lupa. Y el agua. Y el hambre.' },
    { who: 'Atanasio', text: 'Entonces hablaremos con ella.' },
    { who: 'Medamo', text: 'Seguid el camino. Encontrarla es fácil. Lo difícil es volver.' },
  ],
  medamoLeaves: [{ who: 'Medamo', text: 'Yo no he visto nada, Breixo. Y tú estabas con la red.' }],
  boat: [
    { text: 'La piedra guarda la forma de un cuerpo, hundida como en cera.' },
    { text: 'Apoyas la mano. Dentro, muy lejos, alguien pide paso.' },
    { text: 'Los perros de la aldea aúllan todos a la vez. Se callan todos a la vez.' },
  ],
  urco: [
    { text: 'Del agua ha salido un perro negro. Arrastra una cadena que no se acaba.' },
    { who: 'Breixo', text: 'El Urco.' },
    { text: 'El perro de los muertos. Cuando sale del mar es que viene a por alguien. Olfatea el camino de los forasteros.' },
    { who: 'Breixo', text: 'No. Por ahí no.' },
  ],
  dead: [
    { text: 'No duele. Hace frío, y hay gente.' },
    { who: '???', text: 'Nos beben.' },
    { who: 'Breixo', text: '¿Quién sois?' },
    { who: '???', text: 'Los que ya no venimos en sueños. Algo tira de nosotros, tierra adentro.' },
    { who: '???', text: 'El Urco nos llevaba a la puerta. Ya no hay puerta, y anda perdido. Coge a cualquiera.' },
    { who: '???', text: 'A ese muerto que llevan no lo pueden beber. Por eso van a por él.' },
    { who: 'Breixo', text: 'Yo ya no puedo hacer nada. Estoy aquí.' },
    { who: '???', text: 'Tú estás de paso.' },
  ],
  father: [
    { text: 'Un hombre con una red al hombro se agacha y te coge por los brazos. No le ves la cara.' },
    { who: '???', text: 'Nos queda poco. Llévalo tú.' },
    { who: '???', text: 'Nueve olas. A la novena se nace.' },
  ],
  rise: [
    { text: 'A la novena haces pie.' },
    { text: 'La espada arde y no quema. En la palma te queda una espiral, como de quemadura vieja.' },
    { who: '???', text: 'Ve detrás de ellos. Que no te vean. Que nadie te vea.' },
  ],
  again: [
    { text: 'El Urco se vuelve. Olfatea el sitio donde estabas muerto.' },
    { who: 'Breixo', text: 'He dicho que por ahí no.' },
  ],
  urcoLeaves: [
    { text: 'El Urco agacha la cabeza y te huele la mano. Luego da media vuelta.' },
    { text: 'La cadena tarda mucho en entrar en el agua.' },
  ],
  cernu: [
    { who: 'Cernu', text: 'Te he visto ahogarte. Y te he visto volver con el hierro encendido.' },
    { who: 'Breixo', text: '¿Y no has bajado a ayudar?' },
    { who: 'Cernu', text: 'A lo primero no llegaba. A lo segundo no hacía falta.' },
    { who: 'Breixo', text: '¿Quién eres?' },
    { who: 'Cernu', text: 'Cernu. Llevo tres noches esperando a que alguien de esta aldea los oyera.' },
    { who: 'Cernu', text: 'Esos dos creen que Lupa les dará una tumba. Les dará tres.' },
    { who: 'Breixo', text: 'Pues hay que avisarlos.' },
    { who: 'Cernu', text: 'No. Si saben que vamos delante, ella también lo sabrá.' },
    { who: 'Cernu', text: 'Despídete de quien tengas que despedirte. Sin decir por qué.' },
  ],
} satisfies Record<string, Line[]>;

// ───────────── O Salgadoiro ─────────────

export const CHAPTER_2 = { title: 'O Salgadoiro', sub: 'Dos noches después, ría arriba' };

export const SALT = {
  opening: [
    { who: 'Cernu', text: 'Los forasteros duermen en el alto. Al amanecer bajarán por aquí.' },
    { who: 'Breixo', text: 'Entonces hay que pasar antes.' },
    { who: 'Cernu', text: 'Y que al pasar no encuentren nada. Ese es todo el oficio.' },
  ],
  tracks: [
    { text: 'Jirones de red pisados en el barro. Y huellas descalzas, muchas, que salen del agua.' },
    { text: 'Ninguna vuelve.' },
  ],
  drowned: [
    { who: 'Breixo', text: 'Cernu. En la orilla.' },
    { who: 'Cernu', text: 'Ahogados. Les han quitado lo que eran y el agua ha devuelto el resto.' },
    { who: 'Cernu', text: 'No les hables. No queda a quién.' },
  ],
  drownedAfter: [
    { who: 'Breixo', text: 'Uno llevaba el nudo de los de Bamio. Yo a ese le compraba sal.' },
    { who: 'Cernu', text: 'Las salazones están más adelante, junto a la ría. Prepárate para conocer a alguno más.' },
  ],
  blocked: [
    { who: 'Breixo', text: 'El monte se ha venido abajo. No se pasa.' },
    { who: 'Cernu', text: 'No se ha venido: lo han tirado. Mira los cortes. Alguien no quiere a nadie en este camino.' },
    { who: 'Cernu', text: 'Hay una mámoa ahí arriba. Tiene dos bocas y nadie se atreve con ninguna.' },
  ],
  slide: [{ text: 'Peñas y tierra recién caídas. Por el camino no se pasa.' }],
  exitShut: [{ text: 'La boca de la mámoa. Dentro, la losa ha vuelto a cerrarse.' }],
  gateShut: [{ text: 'El portón de las salazones, con la tranca echada por dentro.' }],
  furnaIn: [
    { who: 'Eira', text: 'El portón solo se abre desde dentro. Pero el agua de las tinas de salar entra por algún sitio.' },
    { who: 'Eira', text: 'Bajad a la playa. Hay una gruta que usan los que no pagan la sal. Es decir, yo.' },
  ],
  furnaShut: [{ text: 'La marea ha tapado la gruta. Ya no hace falta volver.' }],
  eira: [
    { who: 'Vigía', text: 'La bolsa. Y la mano con que la cogiste.' },
    { who: 'Eira', text: 'Elegid una. Las dos me hacen falta.' },
    { who: 'Vigía', text: '¡Eh! ¿Quién va por el camino?' },
    { who: 'Eira', text: '¡Por fin! Os esperaba hace una hora.' },
    { who: 'Breixo', text: 'No la conozco de nada.' },
    { who: 'Vigía', text: 'Da igual. Los tres.' },
  ],
  eiraAfter: [
    { who: 'Eira', text: 'Me llamo Eira. Y no os debo nada: la mitad los he tumbado yo.' },
    { who: 'Cernu', text: '¿Qué les robaste?' },
    { who: 'Eira', text: 'Esto. Bronce, pensé. Pero está caliente y no se enfría.' },
    { text: 'Una chapa con una espiral. La misma que Breixo lleva en la palma.' },
    { who: 'Breixo', text: '¿Y qué hacías tú en este camino?' },
    { who: 'Eira', text: 'Seguir a dos forasteros con un bulto que pesa y sin escolta. ¿Qué habrías pensado tú?' },
    { who: 'Breixo', text: 'Es un muerto.' },
    { who: 'Eira', text: '…Ya. Pues hay más gente que lo sabe. En las salazones los esperan con ganchos.' },
    { text: 'Eira se une al grupo.' },
    { text: 'Uno de los vigías ha perdido el casco en la huida.' },
  ],
  knife: [{ text: 'Debajo de un carro con toldo a rayas asoma una nariz.' }, { who: 'O Afiador', text: '¿Ya se han ido? Pues abro.' }],
  pack: [{ who: 'Breixo', text: 'Lobos. Comen algo en la arena.' }, { who: 'Cernu', text: 'No comen. Esperan. Podemos dejarlos estar.' }, { text: 'Si te acercas otra vez, atacarán.' }],
  vatFoes: [{ text: 'La salmuera se mueve. Tres manos se agarran al borde de la tina.' }, { text: 'Aún puedes apartarte. Si vuelves, saldrán.' }],
  altar: [
    { text: 'Un ara de camino. Alguien ha raspado los nombres, uno por uno, con cuidado.' },
    { text: 'El último raspado es reciente: todavía hay polvo.' },
  ],
  hut: [{ text: 'La puerta está atrancada por dentro. Alguien respira muy bajo al otro lado.' }, { text: '«Aquí no queda ninguno más. Se lo dimos todo.»' }],
  vat: [{ text: 'Una tina de salar. La salmuera está quieta, sin un pez. En el fondo hay sandalias.' }],
  salt: [{ text: 'Sal gris. No sala: no sabe a nada.' }],
  rack: [{ text: 'Ganchos de atún. Están limpios y engrasados. Hoy esperan otra cosa.' }],
  grave: [{ text: 'Una fosa abierta desde fuera, con pala. Está vacía y barrida.' }],
  caturo: [
    { who: 'Sabela', text: 'No os acerquéis a las estacas. Beben.' },
    { who: 'Caturo', text: 'Los del carro venían mañana. Vosotros no sois los del carro.' },
    { who: 'Breixo', text: 'Suéltala.' },
    { who: 'Caturo', text: 'Hay cuarenta vivos detrás de esas puertas. Lupa pidió los muertos y le di los muertos.' },
    { who: 'Caturo', text: 'Se acabaron. La meiga aún oye a los de tres aldeas. Con ella tengo hasta el invierno.' },
    { who: 'Sabela', text: 'Y en invierno, ¿a quién atas?' },
    { who: 'Caturo', text: '…A quien haga falta.' },
  ],
  caturoAfter: [
    { text: 'Caturo se sienta en el borde de una fosa. Suelta la cadena como quien suelta una red.' },
    { who: 'Caturo', text: 'Ahora Lupa vendrá a por los vivos.' },
    { who: 'Sabela', text: 'Vendrá igual. Tú solo le estabas diciendo por dónde empezar.' },
    { who: 'Sabela', text: 'Vuelve a escribir los nombres del ara. Todos. Los que no recuerdes, los preguntas.' },
    { who: 'Breixo', text: '¿Puedes andar?' },
    { who: 'Sabela', text: 'Puedo. ¿Y tú sabes presentarte?' },
    { who: 'Breixo', text: '…Breixo.' },
    { who: 'Sabela', text: 'Sabela. Tienes la mano ardiendo, Breixo. Trae.' },
    { text: 'Sabela se une al grupo.' },
  ],
  dawn: [
    { who: 'Eira', text: 'Se oyen pasos. Agachaos.' },
  ],
  pass: [
    { who: 'Atanasio', text: 'Nos dijeron que en este sitio había peligro.' },
    { who: 'Teodoro', text: 'Y ya ves. Un hombre que escribe nombres en una piedra.' },
    { who: 'Atanasio', text: 'Alguien nos guarda.' },
  ],
  close: [
    { who: 'Eira', text: 'Alguien. Encima no sabe ni quién.' },
    { who: 'Cernu', text: 'Así debe ser. Nadie tiende una trampa a quien no sabe que existe.' },
    { who: 'Sabela', text: 'Entonces daos prisa. En el monte hay uno que sí sabe de nosotros: lleva toda la noche olfateando.' },
  ],
} satisfies Record<string, Line[]>;

export const MAMOA_TEXT = {
  title: 'A Mámoa', sub: 'La casa de los que vivieron antes',
  enter: [
    { who: 'Cernu', text: 'Aquí enterraban antes de que hubiera castros. Los viejos dicen que ahora viven aquí los mouros, los de debajo de la tierra.' },
    { who: 'Breixo', text: '¿Y viven?' },
    { who: 'Cernu', text: 'No toques nada que brille más de lo que debe. Y si oyes risas, no las sigas.' },
  ],
  carving: [{ text: 'Una losa grabada: dos cazoletas con llama, y entre ellas una puerta abierta.' }],
  slab: [{ text: 'Una losa cierra el corredor. En las jambas hay dos cazoletas de piedra, apagadas.' }],
  lamp1: [{ text: 'Enciendes la lámpara. Muy lejos, algo de piedra se mueve un dedo.' }],
  lamp2: [{ text: 'Enciendes la lámpara. La losa del corredor se desliza hasta el fondo.' }],
  lit: [{ text: 'La llama está quieta. Aquí no corre el aire.' }],
  moura: [
    { who: 'Moura', text: 'Dos luces. Hacía mucho que nadie sabía pedir paso.' },
    { who: 'Breixo', text: '¿Eres una moura?' },
    { who: 'Moura', text: 'Soy la que peina. Los que duermen aquí venían de noche a contarme sus cosas. Ya no viene ninguno.' },
    { who: 'Cernu', text: '¿Desde cuándo?' },
    { who: 'Moura', text: 'Desde que algo aprendió a beber. No sube de la tierra, viejo. Baja.' },
    { who: 'Moura', text: 'Llevaos esto. La que iba a ponérselo ya no se acuerda de que existía.' },
  ],
  mouraAfter: [{ who: 'Moura', text: 'Salid antes de que se gasten las luces.' }],
} satisfies Record<string, string | Line[]>;

export const FURNAS_TEXT = {
  title: 'As Furnas', sub: 'Por donde bebe la sal',
  enter: [
    { who: 'Eira', text: 'Hay dos comportas. Las de arriba llenan las tinas; al vaciarlas, el agua sale por otro lado.' },
    { who: 'Cernu', text: 'O sea, que al abrir un paso se cierra otro.' },
    { who: 'Eira', text: 'Mira, el druida. Ni que hubiera robado sal en su vida.' },
  ],
  low: [{ text: 'La comporta cruje y el agua se retira hacia las tinas. En algún sitio, otra galería se llena.' }],
  high: [{ text: 'La comporta cae. El agua vuelve a su sitio y otra galería se vacía.' }],
  boat: [{ text: 'Una barca de cuero con la quilla rota. Dentro, sal envuelta en hojas y un peine de niña.' }],
  exit: [
    { who: 'Eira', text: 'Encima están las salazones. Oíd.' },
    { text: 'No se oye nada. Ni gaviotas.' },
    { who: 'Cernu', text: 'Alguien está cantando muy bajo. A los muertos se les canta así.' },
  ],
} satisfies Record<string, string | Line[]>;
