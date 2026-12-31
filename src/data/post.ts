/**
 * Textos de un año después: el emisario, los cuatro que hay que ir a buscar y la vuelta.
 * Breixo y Sabela están siempre. Lo que dice otro solo se oye si va en el grupo; `or` es quien lo dice en su lugar.
 */
import type { Line } from './script';

type Texts = Record<string, string | string[] | Line[] | Line[][]>;

export const AVISO = {
  title: 'Un ano despois', sub: 'La aldea de Breixo, principios de verano',
  nets: [
    { text: 'La red tiene tres remiendos nuevos. Dos son de Breixo y uno es de Sabela. Los tres están mal.' },
    { who: 'Sabela', text: 'Un año cosiendo y sigue pareciendo un nido.' },
    { who: 'Breixo', text: 'Mejor. A los peces les dará confianza.' },
    { who: 'Sabela', text: 'Breixo. Viene alguien por el camino. Lleva un rato parado en la entrada, leyéndose la mano.' },
  ],
  meet: [
    { who: 'Emisario', text: '¿Tú eres…? Espera. Lo traigo apuntado.' },
    { text: 'Lleva una tira de tela atada a la muñeca. La lee moviendo los labios.' },
    { who: 'Emisario', text: '«Breixo. La casa que huele a sardina». Eres tú.' },
    { who: 'Breixo', text: '¿Y tú quién eres?' },
    { who: 'Emisario', text: 'Eso no lo traigo apuntado.' },
    { who: 'Emisario', text: 'Vengo del Limia. Al otro lado del río hay una aldea, y hace un mes que en la aldea se nos caen los nombres. Primero, a los que cruzaban. Ahora, a todos.' },
    { who: 'Emisario', text: 'Mi mujer me puso la tela en la muñeca. Tiene los ojos claros. Se llama…' },
    { text: 'Mira la tela por los dos lados. No está.' },
    { who: 'Sabela', text: '¿Quién te habló de nosotros?' },
    { who: 'Emisario', text: 'Un afilador. Dijo que hace un año cerrasteis una puerta por la que se iba la gente. Que igual entendíais de ríos.' },
  ],
  friends: [
    { who: 'Breixo', text: 'No la cerramos solos.' },
    { who: 'Emisario', text: 'Los otros también los busqué. Me costó un mes, y no me atreví con ninguno.' },
    { who: 'Emisario', text: 'La que lleva dos cuchillos entró en la cueva del rey Cintolo. Se la oye contar desde la boca.' },
    { who: 'Emisario', text: 'El de madera está en un bosque joven que arde. El humo se ve desde tres valles.' },
    { who: 'Emisario', text: 'El chico de la vara subió al Pindo, y desde entonces no ha dejado de tronar.' },
    { who: 'Emisario', text: 'Y el de la cara de jabalí está debajo de un monte, en las minas de oro. Dicen que lo sujeta.' },
    { who: 'Sabela', text: 'Todos bien, entonces.' },
    { who: 'Breixo', text: 'Podemos ir a buscarlos. O podemos ir derechos al río.' },
    { who: 'Emisario', text: 'Como queráis. Yo espero aquí. Si salgo otra vez al camino, igual no me acuerdo de para qué.' },
  ],
  camala: [
    { who: 'Camala', text: 'Os he hecho empanada. Y no me digas que no tienes hambre, que ese río no da de comer.' },
    { who: 'Camala', text: 'Si pasas por donde están los otros, diles que aquí hay mesa. Y a la de los cuchillos, que me debe una cuchara.' },
  ],
  camala2: [{ who: 'Camala', text: 'Ponte algo en la cabeza, que te da el relente.' }],
  reburro: [{ who: 'Reburro', text: 'El señor del camino me ha preguntado cómo me llamo. Se lo he dicho, y me ha dado las gracias. Tres veces.' }],
  medamo: [{ who: 'Medamo', text: 'De joven estuve en el Limia. Creo. Ahora que lo dices, no me acuerdo.' }, { who: 'Medamo', text: 'Es broma, hombre. Quita esa cara.' }],
  aunia: [{ who: 'Aunia', text: 'Anda, sal. Este año no te digo nada. Pero trae la red.' }],
  emisario: [{ who: 'Emisario', text: 'La cueva, el humo, los truenos y el monte rojo. Y el río, al sur. No sé cuál va antes. No lo traigo apuntado.' }],
  rede: [{ text: 'La red. Tiene más nudos que agujeros, que ya es algo.' }],
  goal: 'Prepárate, y sal por el norte',
} satisfies Texts;

export const REI = {
  title: 'O rei Cintolo', sub: 'Mondoñedo, debajo del monte',
  opening: [
    { text: 'Una boca de cueva con los bordes lisos, de tanto entrar. No tanto de salir.' },
    { text: 'Muy al fondo, alguien cuenta en voz alta: «…mil ciento noventa y siete. Mil ciento noventa y ocho…».' },
    { who: 'Breixo', text: 'Es ella.' },
    { who: 'Sabela', text: 'Está contando algo que no es suyo. Se le nota en la voz.' },
  ],
  rule: [
    { text: 'Una piedra grabada en la entrada: «Todo lo de aquí tiene dueño y está contado. Lo que se coge, se paga».' },
    { who: 'Pincheroto', or: 'Sabela', text: 'Al menos avisa.' },
  ],
  tablets: [
    [{ text: 'Una tabla de cuentas: «Sala del oro. Cuatro montones de diez».' }, { text: 'Los cuentas. Hay cuatro, y son de diez. Aquí no se hacen trampas con los montones.' }],
    [{ text: 'Una tabla de cuentas: «Sala de la plata. Veinticinco. Menos siete, que el rey se debe a sí mismo».' }, { who: 'Sabela', text: '¿Se puede uno deber algo a sí mismo?' }, { who: 'Breixo', text: 'Si eres rey, parece que sí.' }],
    [{ text: 'Una tabla de cuentas: «Sala del cobre. Doce, y cada una vale por dos».' }],
  ],
  gate: [{ text: 'Una reja sin cerradura. Al otro lado, un guardia de oro con un ábaco.' }, { who: 'Mouro', text: 'A la sala del rey se entra sabiendo lo que hay. ¿Cuánto suman las tres salas?' }],
  gateQ: '¿Cuánto suman?', gateA: ['89', '82', '76'],
  gateNo: [{ who: 'Mouro', text: 'No. Hay una tabla en cada sala: oro, plata y cobre. Léelas. Son cortas.' }],
  gateYes: [{ who: 'Mouro', text: 'Ochenta y dos. Está bien. Está muy bien.' }, { text: 'Mueve una cuenta del ábaco, y la reja sube sola.' }],
  throne: [
    { text: 'El oro llega a la rodilla. En medio, sentada en un montón, está Eira. Va poniendo monedas en columnas.' },
    { who: 'Eira', text: 'Mil doscientas cinco. Mil doscientas seis. No me habléis. Mil doscientas siete.' },
    { who: 'Breixo', text: 'Eira.' },
    { who: 'Eira', text: 'MIL DOSCIENTAS OCHO. Que no me habléis.' },
    { who: 'Rey Cintolo', text: 'Apostó que contaba mi tesoro entero en una noche. Si acierta, se lo lleva. Si se equivoca, empieza otra vez.' },
    { who: 'Sabela', text: '¿Y cuántas noches lleva?' },
    { who: 'Rey Cintolo', text: 'Una. Aquí abajo es siempre la misma.' },
    { text: 'Eira coloca la última. Se oye un tintín: otra moneda rueda por el suelo, desde la manga del rey.' },
    { who: 'Breixo', text: 'Le estás echando monedas tú.' },
    { text: 'Un silencio largo. Eira levanta la cabeza por primera vez.' },
    { who: 'Eira', text: '¿Que me está QUÉ?' },
    { who: 'Rey Cintolo', text: 'Ochocientos años sin visitas. ¿Sabéis lo que es eso?' },
    { who: 'Rey Cintolo', text: 'Vosotros también sabéis contar. Os quedáis.' },
  ],
  debt: [{ who: 'Rey Cintolo', text: 'Y habéis abierto mis cofres. Eso se paga por adelantado.' }],
  after: [
    { text: 'El rey se sienta en su montón. Parece más pequeño. La corona le baila.' },
    { who: 'Rey Cintolo', text: 'Se iba a ir. Todos los que acaban, se van.' },
    { who: 'Eira', text: 'Mil doscientas nueve. Con la de tu manga, mil doscientas diez.' },
    { who: 'Rey Cintolo', text: '…Está bien. Es tuyo.' },
    { who: 'Eira', text: '¿Y qué hago yo con mil doscientas diez monedas? Pesan una barbaridad.' },
    { text: 'Coge una. Se lo piensa y coge otra.' },
    { who: 'Eira', text: 'El resto, guárdamelo. Vendré a contarlo. De vez en cuando.' },
    { text: 'El rey se endereza la corona. No dice nada, pero aparta un montón y le pone una marca.' },
    { who: 'Eira', text: 'Bueno. ¿Quién se ha muerto?' },
    { who: 'Breixo', text: 'Nadie. Hay un río que se queda con los nombres.' },
    { who: 'Eira', text: 'Un río que roba. Eso quiero verlo.' },
  ],
  joined: 'Eira vuelve al grupo.',
  back: [{ who: 'Rey Cintolo', text: 'Mil doscientas ocho. Las tuyas están aparte. Nadie las ha tocado. Ni yo.' }],
  goal: 'Lee las tres tablas de cuentas', goal2: 'Habla con el guardia de la reja, al este', goal3: 'Entra en la sala del rey', done: 'La cueva está en paz. O en cuentas',
} satisfies Texts;

export const ESPELLO = {
  ask: [
    { text: 'Una mujer se peina al lado del agua. El peine es de oro. El agua no la refleja.' },
    { who: 'Xila', text: 'Tenía un espejo. Se lo tiré al rey a la cabeza, y se rompió en tres. El espejo.' },
    { who: 'Xila', text: 'Desde entonces me peino de memoria. Y la memoria ya no es lo que era. ¿Tengo la nariz grande?' },
    { who: 'Breixo', text: 'Normal.' },
    { who: 'Xila', text: 'Eso dicen siempre. Traedme los tres trozos y lo miro yo.' },
  ],
  found: [
    [{ text: 'Un trozo de cobre pulido. Se ve un ojo tuyo.' }],
    [{ text: 'Otro trozo. Se ve media boca. Se ríe un poco antes que tú.' }],
    [{ text: 'El último trozo. Se ve a alguien peinándose, muy lejos.' }],
  ],
  wait: [{ who: 'Xila', text: 'Son tres trozos. Brillan un poco, en azul. Y no os miréis mucho rato.' }],
  end: [
    { text: 'Junta los tres trozos con las manos mojadas. No se nota ni la raya.' },
    { who: 'Xila', text: 'Ah. Era así.' },
    { who: 'Xila', text: 'Pues no estaba mal la nariz.' },
    { text: 'Se mira una vez más, sonríe y os lo da.' },
    { who: 'Xila', text: 'Llevadlo vosotros. Si lo tengo aquí, no hago otra cosa.' },
  ],
  after: [{ who: 'Xila', text: 'Pasad, pasad. Hoy me peino de memoria, pero ya con conocimiento.' }],
} satisfies Texts;

export const LUME = {
  title: 'O monte queimado', sub: 'Un bosque de un año',
  opening: [
    { text: 'Son árboles de la altura de un niño, en filas torcidas. La mitad arde. El aire sabe a cuchara de palo.' },
    { who: 'Sabela', text: 'Esto lo plantaron ellos. Mira las filas.' },
    { who: 'Breixo', text: 'No arde como arde un monte. Va de árbol en árbol. Elige.' },
    { text: 'En una piedra hay un caldero de madera, con un agujero. Cabe agua para una carrera.' },
    { who: 'Breixo', text: 'De la fuente al fuego, sin pararse.' },
  ],
  spring: [{ text: 'Llenas el caldero. Empieza a gotear enseguida.' }],
  empty: [{ text: 'El caldero ya no lleva nada. Queda un reguero que dice por dónde has venido.' }],
  fire: [{ text: 'El fuego cierra el paso. No hay forma de rodearlo. Hace falta agua.' }],
  quench: [
    [{ text: 'El agua cae entera. El fuego se queja y se va por donde vino.' }],
    [{ text: 'Otro menos. El siguiente árbol suelta un suspiro, o lo parece.' }],
    [{ text: 'Se apaga con un ruido feo. En la ceniza hay una hoja verde. Una.' }],
    [{ text: 'Este era el último. Se oye el agua de la fuente por primera vez.' }],
  ],
  meet: [
    { text: 'En el centro del claro hay un tocón viejo. Encima, con los brazos abiertos, está Pincheroto. Le humea la seta.' },
    { who: 'Breixo', text: '¡Pincheroto! ¡Baja de ahí!' },
    { who: 'Pincheroto', text: 'No.' },
    { who: 'Pincheroto', text: 'Los demás no se pueden mover. Tienen raíces de las de verdad.' },
    { who: 'Pincheroto', text: 'Yo soy el único que se puede ir. Así que me quedo.' },
    { who: 'Sabela', text: 'Pincheroto, eres de madera.' },
    { who: 'Pincheroto', text: 'Ya. Por eso lo entretengo. Soy el que mejor huele.' },
    { text: 'El fuego de alrededor se levanta de golpe, se junta y se pone de pie. Huele, en efecto.' },
    { who: 'A Queima', text: 'Hambre.' },
  ],
  after: [
    { text: 'La Queima se encoge hasta caber en una mano. Tirita.' },
    { who: 'A Queima', text: 'Hambre.' },
    { who: 'Pincheroto', text: 'Lo que pasa es que nadie le ha dado de comer a sus horas.' },
    { text: 'Pincheroto le acerca una rama seca. Una sola. La brasa se la come muy despacio, y se duerme.' },
    { who: 'Sabela', text: '¿Te la vas a quedar?' },
    { who: 'Pincheroto', text: 'En una olla. Con tapa. Un bosque también necesita que alguien le quite lo seco.' },
    { text: 'Mira las filas de árboles. Faltan bastantes. Los cuenta y mueve los labios.' },
    { who: 'Pincheroto', text: 'Hay que volver a plantar. Noventa años más. Bueno.' },
    { who: 'Breixo', text: '¿Vienes con nosotros mientras tanto?' },
    { who: 'Pincheroto', text: 'Voy. Pero antes de cien años tengo que estar aquí.' },
  ],
  joined: 'Pincheroto vuelve al grupo.',
  back: [{ text: 'El tocón viejo. Alguien ha dejado encima una olla con tapa. Se oye roncar.' }],
  water: 'Caldero', goal: 'Lleva agua de las fuentes a los fuegos', done: 'El bosque humea, pero ya no arde',
} satisfies Texts;

export const REGAR = {
  ask: [
    { text: 'Un sapo muy viejo, sentado en su charco. El charco es del tamaño del sapo.' },
    { who: 'Sapo', text: 'No hay quien duerma. Con el ruido.' },
    { who: 'Breixo', text: '¿El fuego?' },
    { who: 'Sapo', text: 'Al fuego se acostumbra uno. Los árboles. Tienen sed y no hacen más que hablar de eso.' },
    { who: 'Sapo', text: 'Son cuatro pequeños, los de las bellotas. Dadles agua, a ver si se callan.' },
  ],
  drink: [{ text: 'El arbolito se bebe el caldero entero y se estira un dedo. A lo mejor siempre fue así de alto.' }],
  dry: [{ text: 'Un roble de un palmo. Tiene las hojas dobladas. Le vendría bien un caldero de agua.' }],
  wet: [{ text: 'El arbolito está regado. Ya no habla del agua. Habla del tiempo.' }],
  wait: [{ who: 'Sapo', text: 'Aún oigo a alguno. Son cuatro. El caldero se llena en las fuentes, no conmigo.' }],
  end: [
    { text: 'El sapo escucha un rato largo, con los ojos cerrados.' },
    { who: 'Sapo', text: 'Ahora cantan.' },
    { who: 'Sabela', text: '¿Mejor?' },
    { who: 'Sapo', text: 'No. Pero cantan bajito. Toma, esto se le cayó a uno. Llevaba un nudo.' },
  ],
  after: [{ text: 'El sapo duerme. De vez en cuando, uno de los arbolitos dice algo y los demás le chistan.' }],
} satisfies Texts;

export const TREBOADA = {
  title: 'O Pindo', sub: 'Donde duermen los truenos',
  opening: [
    { text: 'Una montaña de granito rosa, pelada, con la forma de algo que se ha echado a dormir. Encima hay una sola nube.' },
    { who: 'Pastor', text: 'Trece días. Sube el chico, le pregunta algo a la tormenta, la tormenta le contesta, y vuelve a preguntar.' },
    { who: 'Sabela', text: '¿Qué le pregunta?' },
    { who: 'Pastor', text: 'No se oye. Con los truenos.' },
    { who: 'Pastor', text: 'Si subís, mirad el suelo. Donde va a caer se pone claro un momento antes. Y debajo de las piedras grandes no cae nunca.' },
  ],
  shelter: [{ text: 'Bajo la losa el suelo está seco. Hay marcas de dedos en la piedra, de otros que esperaron.' }],
  struck: [
    [{ text: 'Todo se vuelve blanco. Luego hay un ruido. Luego estáis otra vez debajo de la piedra, y huele a pelo.' }],
    [{ text: 'El rayo cae donde estabas. Tú caes más allá. Volvéis a la piedra a contaros los dedos.' }],
    [{ text: 'Otro. Empieza a parecer que apunta.' }, { who: 'Eira', or: 'Sabela', text: 'Se pone claro ANTES. Es la gracia.' }],
  ],
  meet: [
    { text: 'La cumbre. Artai está de pie en la piedra más alta, con la vara en alto. La tiene cogida al revés.' },
    { who: 'Artai', text: '¡TE LO PREGUNTO OTRA VEZ! ¿LO ESTOY HACIENDO BIEN?' },
    { text: 'La nube truena. No parece ni que sí ni que no.' },
    { who: 'Breixo', text: '¿Artai? ¿Desde cuándo estás aquí?' },
    { who: 'Artai', text: 'Es que él me lo decía. «Lo coges al revés». Todos los días. Y ahora no me lo dice nadie.' },
    { who: 'Artai', text: 'Puede que ya lo coja bien. ¿Cómo voy a saberlo?' },
    { who: 'O Tronante', text: 'TRECE VECES. TRECE. YO SOLO QUERÍA LLOVER.' },
    { text: 'La nube se baja a la cumbre. Trae sombrero, barba y muy mala cara.' },
    { who: 'Breixo', text: 'Cógela del otro lado y ponte detrás de mí.' },
  ],
  after: [
    { text: 'La nube se sienta en una piedra y se escurre la barba.' },
    { who: 'O Tronante', text: 'La cogía mal. Desde el primer día.' },
    { who: 'Artai', text: '¿Y por qué no me lo dijiste?' },
    { who: 'O Tronante', text: 'Porque cada vez que hablo se cae un árbol.' },
    { text: 'Artai se echa a reír, y luego ya no se ríe. Sabela se sienta a su lado y mira hacia el mar un buen rato.' },
    { who: 'Sabela', text: 'La sigues cogiendo al revés.' },
    { who: 'Artai', text: '…¿Sí?' },
    { who: 'Sabela', text: 'Un poco. Mañana te lo vuelvo a decir.' },
    { text: 'Artai le da la vuelta a la vara. Asiente. Se seca la cara con la manga, que está empapada, y no sirve de nada.' },
    { who: 'O Tronante', text: '¿Puedo llover ya?' },
    { who: 'Artai', text: 'Puedes. Gracias. Perdona.' },
  ],
  joined: 'Artai vuelve al grupo.',
  back: [{ text: 'La piedra más alta. Hay trece rayas hechas con el canto de una vara, y una más, debajo, que pone «bien».' }],
  goal: 'Sube a la cumbre. Cuidado con dónde pisas', done: 'Llueve, sin más',
} satisfies Texts;

export const RAIO = {
  ask: [
    { who: 'Pastor', text: 'Ya que subís. Para que un rayo no caiga en casa, hay que enterrar una piedra del rayo en cada esquina.' },
    { who: 'Pastor', text: 'Tengo una esquina hecha. Me faltan tres.' },
    { who: 'Breixo', text: '¿Y de dónde se sacan?' },
    { who: 'Pastor', text: 'De donde acaba de caer uno. Se quedan calientes, en azul. Yo no las cojo porque corro poco.' },
  ],
  found: [
    { text: 'Una piedra lisa, negra, con forma de lengua. Quema un poco. Una.' },
    { text: 'Otra piedra del rayo. Zumba si te la acercas a la oreja. Dos.' },
    { text: 'La tercera. Esta todavía echa chispas. Ya están todas.' },
  ],
  wait: [{ who: 'Pastor', text: 'Tres. Donde caiga el rayo. No donde estéis vosotros cuando caiga, eso ya no.' }],
  end: [
    { text: 'El pastor entierra las tres piedras, una en cada esquina, y se queda mirando la cuarta.' },
    { who: 'Pastor', text: 'Esta la puso mi abuelo. Llévatela, que vas a sitios peores que yo.' },
    { who: 'Breixo', text: '¿Y tu casa?' },
    { who: 'Pastor', text: 'En esa esquina ya cayó uno. Dos veces no cae.' },
  ],
  after: [{ who: 'Pastor', text: 'Llueve en toda la casa menos dentro. No pido más.' }],
} satisfies Texts;

export const MINA = {
  title: 'As Médulas', sub: 'Oro de Roma, agua y monte',
  opening: [
    { text: 'Un monte rojo, abierto por la mitad como un pan. De dentro sale ruido de agua y de gente tosiendo.' },
    { who: 'Sabela', text: 'Suben el agua a lo alto, llenan el monte por dentro y lo revientan. Luego criban el barro.' },
    { who: 'Breixo', text: '¿Con la gente dentro?' },
    { who: 'Sabela', text: 'La gente la sacan antes. Casi siempre.' },
    { text: 'Tiembla el suelo. El agua entra a golpes por las galerías, se para y vuelve a entrar.' },
    { who: 'Breixo', text: 'Hay que pasar entre un golpe y el siguiente. Y en los huecos de los lados no llega.' },
  ],
  warn: 'El monte gruñe. Viene agua', washed: [
    [{ text: 'El agua te coge por las piernas y te deja donde estabas antes. Con más barro.' }],
    [{ text: 'Otra vez la tromba. Os saca de la galería como quien barre.' }, { who: 'Sabela', text: 'Cuando gruñe, o sales corriendo o ya es tarde.' }],
  ],
  plate: [{ text: 'Una placa de bronce: «Aquí no pasa nada. El procurador». Debajo, con un clavo: «Pasa».' }],
  gate: [
    { text: 'La rueda de la compuerta. Está atada con cuerda de Roma, que es mucha cuerda.' },
    { text: 'La cortáis entre los dos. La rueda gira sola, y arriba, muy arriba, el agua cambia de idea.' },
    { text: 'El monte deja de gruñir. En el silencio se oye a alguien respirar muy despacio, por la nariz.' },
  ],
  gated: [{ text: 'La compuerta está cerrada. Alguien vendrá a abrirla. Pero hoy no.' }],
  meet: [
    { text: 'Una sala enorme. El techo está rajado de lado a lado, y debajo de la raja está Xabarín, con las dos manos en alto.' },
    { who: 'Xabarín', text: 'No habléis alto.' },
    { who: 'Breixo', text: '¿Cuánto llevas así?' },
    { who: 'Xabarín', text: 'Tres días. Había once dentro.' },
    { who: 'Xabarín', text: 'Ya han salido siete. No, no he contado mal. Faltan cuatro, y siguen tosiendo.' },
    { who: 'Sabela', text: 'Hemos cerrado el agua. Puedes soltar.' },
    { who: 'Xabarín', text: 'Puedo. Pero lo de arriba también lleva tres días apoyado en mí. Y creo que se ha despertado.' },
    { text: 'Quita una mano. Quita la otra. El techo no se cae: se incorpora.' },
    { who: 'O Monte', text: '¿Y LO DE DENTRO? ¿DÓNDE ESTÁ LO DE DENTRO?' },
  ],
  after: [
    { text: 'El monte se sienta contra la pared. Por los agujeros le entra la luz de fuera.' },
    { who: 'O Monte', text: 'Era poco. Era amarillo. No me servía para nada. Pero era lo de dentro.' },
    { who: 'Xabarín', text: 'Lo que se han llevado no te lo puedo devolver.' },
    { text: 'Recoge un puñado de castañas del suelo, de la merienda de alguien, y se lo mete en un hueco. Lo tapa con barro.' },
    { who: 'Xabarín', text: 'Esto tarda. Pero ya no estás vacío.' },
    { text: 'El monte se palpa el sitio. Cierra los ojos. No vuelve a moverse, y no parece que esté muerto.' },
    { who: 'Breixo', text: 'Vamos al Limia. Hay gente que pierde el nombre.' },
    { who: 'Xabarín', text: 'Once nombres sé yo. No me quita ninguno.' },
    { text: 'Se mira las manos. Le tiemblan. Las cierra y echa a andar delante.' },
  ],
  joined: 'Xabarín vuelve al grupo.',
  back: [{ text: 'El monte, sentado. Entre dos piedras le asoma algo verde.' }],
  goal: 'Busca la rueda de la compuerta', goal2: 'Ya no baja agua: ve a la sala grande, al este', done: 'El monte descansa',
} satisfies Texts;

export const TOSE = {
  ask: [
    { who: 'Anio', text: 'Shh. ¿Sois de los de fuera?' },
    { who: 'Breixo', text: 'Somos de más fuera todavía.' },
    { who: 'Anio', text: 'Quedan cuatro escondidos. Creen que si salen los vuelven a meter. Tosen, y así no hay quien se esconda bien.' },
    { who: 'Anio', text: 'Están en los huecos, a oscuras. Decidles que Anio ha dicho que ya.' },
  ],
  each: [
    [{ who: 'Minero', text: '¿Anio ha dicho que ya? Pues ya.' }, { text: 'Se levanta. Deja el pico bien colocado, como si fuera a volver mañana. Luego lo tira.' }],
    [{ who: 'Minera', text: 'No veía ni quiénes erais. Llevo un año sin ver de lejos.' }, { text: 'Se tapa los ojos con la mano y sale hacia la luz, poco a poco.' }],
    [{ who: 'Minero', text: 'Yo no estaba escondido. Estaba descansando. Desde el martes.' }],
    [{ who: 'Minera', text: 'Tengo oro en los pulmones. Si me muero, que nadie me abra.' }, { who: 'Sabela', text: 'Hoy no te mueres. Fuera hay sol.' }],
  ],
  early: [{ text: 'Alguien tose en lo oscuro y se calla de golpe. No va a salir porque se lo diga un desconocido.' }],
  wait: [{ who: 'Anio', text: 'Aún oigo toser. Son cuatro. Tres dicen que no estaban escondidos.' }],
  end: [
    { text: 'Los cuatro están en la entrada, sentados en fila, al sol. No hablan. Uno se está comiendo una naranja con cáscara.' },
    { who: 'Anio', text: 'Once. Están los once.' },
    { who: 'Anio', text: 'Tomad mi lucerna. Yo no pienso volver a entrar en un sitio donde haga falta.' },
  ],
  after: [{ who: 'Anio', text: 'Me voy a pastorear. O a lo que sea. Pero arriba.' }],
} satisfies Texts;

export const DESPOIS = {
  title: 'Despois', sub: 'La aldea, a la vuelta',
  back: [
    { text: 'El emisario está sentado en el mismo sitio donde lo dejasteis. Se está mirando la muñeca.' },
    { who: 'Breixo', text: 'Ya está.' },
  ],
  named: [
    { text: 'Abre la boca, la cierra y se queda muy quieto.' },
    { who: 'Emisario', text: 'Vero. Me llamo Vero.' },
    { who: 'Vero', text: 'Y mi mujer, Amma. Amma. La de los ojos claros. ¡Amma!' },
    { text: 'Lo dice siete u ocho veces, cada vez de una manera. Luego se quita la tela de la muñeca y la guarda.' },
    { who: 'Vero', text: '¿Qué les debo?' },
    { who: 'Breixo', text: 'Nada. Era un soldado que quería que lo llamaran.' },
    { who: 'Vero', text: '¿Y lo llamaron?' },
    { who: 'Breixo', text: 'Marco Albio. Presente.' },
  ],
  nameless: [
    { who: 'Emisario', text: 'Ya no se cae ninguno más. Eso se nota. Pero el mío no ha vuelto.' },
    { who: 'Sabela', text: 'Lo siento.' },
    { who: 'Emisario', text: 'He estado pensando. Si no lo encuentro, tendré que ponerme otro. Me gusta Breixo.' },
    { who: 'Breixo', text: 'Ese ya está cogido.' },
    { who: 'Emisario', text: 'Hay sitio. En el Limia no conoce nadie al tuyo.' },
    { text: 'Se lo apunta en la tela. Lo lee en voz alta. Le queda un poco grande, pero ya encogerá.' },
  ],
  table: [
    { who: 'Camala', text: '¿Habéis acabado ya con los ríos? Pues a la mesa.' },
    { who: 'Eira', text: 'Traigo una cuchara. No es la misma. Es mejor.' },
    { who: 'Pincheroto', text: 'Traigo una olla. No la abras.' },
    { who: 'Artai', text: 'Hoy no va a llover. He preguntado. Una sola vez.' },
    { who: 'Xabarín', text: '¿Hay pan?' },
    { who: 'Camala', text: 'Hay pan.' },
  ] as Line[],
  few: [{ text: 'Camala pone platos de más. Los deja puestos toda la noche, por si acaso.' }, { who: 'Sabela', text: 'Aún estamos a tiempo de ir a buscarlos.' }],
  end: [{ who: 'Sabela', text: '¿Oyes?' }, { who: 'Breixo', text: 'No.' }, { who: 'Sabela', text: 'Yo sí. Alguien está llamando a los demás para cenar. De uno en uno.' }],
  goal: '', close: 'Presentes', closeSub: 'Gracias por jugar. El mapa sigue abierto',
  vero: [{ who: 'Vero', text: 'Me voy mañana. Quiero practicar el nombre de Amma por el camino, para que me salga bien.' }],
  breixo2: [{ who: 'Breixo del Limia', text: 'Buenas. Soy Breixo. ¿Y tú?' }],
} satisfies Texts;
