/** Textos del vado del Limia: el río del olvido, los que se llaman desde la orilla y el soldado al que no llamaron. */
import type { Line } from './script';

/** La lista de la paga. Tres pistas del campamento dejan uno solo. */
export const NAMES = ['Quinto Fabio', 'Lucio Ummio', 'Marco Albio', 'Tito Rufo', 'Cayo Vetio', 'Publio Sila'];
export const RIGHT = 'Marco Albio';

/** Cada uno se queda parado en mitad del río hasta oír algo que solo sepan los suyos. */
export interface Crossing { id: string; stop: Line[]; q: string; a: [string, string, string]; ok: number; no: Line; yes: Line[] }

export const VAO = {
  title: 'O río do esquecemento', sub: 'El Limia, un año después',
  opening: [
    { text: 'Un río ancho y sin ruido. La niebla no viene del monte: sale del agua.' },
    { who: 'Artai', or: 'Sabela', text: 'Los romanos no querían cruzarlo. Decían que quien pasa se olvida de su casa y de su nombre.' },
    { who: 'Breixo', text: '¿Y era verdad?' },
    { who: 'Artai', or: 'Sabela', text: 'Su general cruzó el primero, con el estandarte. Y desde la otra orilla los llamó uno a uno, para que vieran que se acordaba.' },
    { who: 'Xabarín', or: 'Breixo', text: 'Hace mucho de eso.' },
    { who: 'Artai', or: 'Sabela', text: 'Ciento ochenta años.' },
    { who: 'Sabela', text: 'Pues ahí enfrente hay alguien contestando.' },
    { text: 'Escucháis. Muy lejos, en la otra orilla, una voz de hombre dice: «Presente».' },
    { who: 'Breixo', text: 'De uno en uno. Los que quedamos en tierra llamamos al que está en el agua.' },
    { who: 'Eira', or: 'Sabela', text: '¿Y qué le decimos?' },
    { who: 'Breixo', text: 'Algo que solo sepamos nosotros.' },
  ] as Line[],
  go: 'El vado. El agua no llega a la rodilla.', ask: ['Cruzar', 'Aún no'],
  crossings: [
    {
      id: 'eira', stop: [{ who: 'Eira', text: 'Voy yo. Soy la que menos tiene que perder.' }, { text: 'A la mitad se para. Se mira las manos, primero una y luego la otra.' }, { who: 'Eira', text: 'Perdonad. ¿Esto de quién es?' }],
      q: '¿Qué le gritas a Eira?', a: ['¡Te toca pagar la cena!', '¡Falta una cuchara!', '¡Eres de Iria, como yo!'], ok: 1,
      no: { who: 'Eira', text: 'Será otra persona. Lo siento.' },
      yes: [{ who: 'Eira', text: '¿Y por qué me miráis a mí?' }, { who: 'Eira', text: '…Ah. Porque fui yo. Hola.' }],
    },
    {
      id: 'xabarin', stop: [{ text: 'Xabarín entra sin decir nada. En medio del río se lleva la mano a la cara y toca la máscara como si fuera de otro.' }],
      q: '¿Qué le gritas a Xabarín?', a: ['¡Siete velas!', '¡Once velas!', '¡Doce velas!'], ok: 1,
      no: { text: 'Cuenta con los dedos. No le salen las cuentas. Niega con la cabeza.' },
      yes: [{ who: 'Xabarín', text: 'Once.' }, { text: 'Las dice en voz baja, una por una, con su nombre. Y sigue andando.' }],
    },
    {
      id: 'sabela', stop: [{ who: 'Sabela', text: 'Qué silencio. Aquí no se oye a nadie. Ni a mí.' }, { text: 'No es una queja. Eso es lo malo.' }],
      q: '¿Qué le gritas a Sabela?', a: ['¿Se te da bien coser redes?', '¿Quién fue el que te ató?', '¿De dónde es esa hoz?'], ok: 0,
      no: { who: 'Sabela', text: 'No lo sé. Se está bien sin saberlo.' },
      yes: [{ who: 'Sabela', text: 'Fatal.' }, { who: 'Breixo', text: 'Entonces ya somos dos.' }],
    },
    {
      id: 'pincheroto', stop: [{ text: 'Pincheroto flota. No lo tenía previsto. Da una vuelta entera, muy despacio.' }, { who: 'Pincheroto', text: 'Soy un tronco. Creo que siempre he sido un tronco.' }],
      q: '¿Qué le gritas a Pincheroto?', a: ['¡El pan era de castaña!', '¡El pan era de sardina!', '¡El pan era de bellota!'], ok: 2,
      no: { who: 'Pincheroto', text: 'Los troncos no comen de eso.' },
      yes: [{ text: 'Un silencio largo. Encalla en una piedra.' }, { who: 'Pincheroto', text: 'Estaba muy rico.' }],
    },
    {
      id: 'artai', stop: [{ text: 'Artai se para, mira el bastón y lo suelta. El agua no se lo lleva.' }, { who: 'Artai', text: 'Se le ha caído esto a alguien.' }],
      q: '¿Qué le gritas a Artai?', a: ['¡Que eres un druida!', '¡Que lo coges al revés!', '¡Que te espera Decio!'], ok: 1,
      no: { who: 'Artai', text: 'No me suena. Pero gracias.' },
      yes: [{ text: 'Lo recoge. Le da la vuelta sin pensarlo.' }, { who: 'Artai', text: 'Eso me lo decía… Eso me lo decía Cernu.' }],
    },
  ] as Crossing[],
  last: [
    { text: 'Quedas tú. En la otra orilla ya están todos los que venían contigo. El agua está fría, y luego ya no.' },
    { text: 'A la mitad te das cuenta de que has venido a buscar algo. No sabes qué. Tampoco parece importante.' },
    { text: 'Enfrente hay alguien dando voces, con la falda mojada hasta la rodilla. Parece enfadada. Qué gente más rara.' },
    { who: 'Sabela', text: '¡BREIXO! ¿Y LA RED?' },
  ] as Line[],
  lastQ: '¿A qué habías venido?', lastA: ['A descansar', 'No me acuerdo', 'A por la red'], lastOk: 2,
  lastNo: [{ text: 'Podría ser. El agua sube un dedo. Las voces siguen.' }, { who: 'Sabela', text: '¡LA RED, BREIXO! ¡LA DE CAMALA!' }] as Line[],
  lastYes: [{ who: 'Breixo', text: 'A por la red. Me mandaron a por la red.' }, { text: 'Y detrás de la red viene todo lo demás, de golpe, como cuando se tira de un cabo.' }] as Line[],
  over: [
    { text: 'La otra orilla. Tiendas en fila, bien tensas. Un estandarte sin polvo. El fuego está encendido.' },
    { who: 'Sabela', text: 'El campamento de Bruto. Está como lo dejaron.' },
    { who: 'Eira', or: 'Breixo', text: '¿Y quién lo barre?' },
    { text: 'Al fondo hay un soldado en posición de firmes, mirando al río.' },
    { who: 'Breixo', text: 'Antes de hablar con él, a ver qué cuentan sus cosas.' },
  ] as Line[],
  list: [
    { text: 'La lista de la paga, clavada en un poste. Seis nombres: Quinto Fabio, Lucio Ummio, Marco Albio, Tito Rufo, Cayo Vetio y Publio Sila.' },
    { text: 'Lucio, Tito y Publio firmaron al otro lado del río. Los otros tres no han cobrado.' },
  ] as Line[],
  grave: [
    { text: 'Una losa estrecha, puesta con cuidado: «A Cayo Vetio, que murió de fiebres antes de ver el río. Se la puso su compañero de tienda».' },
    { who: 'Xabarín', or: 'Sabela', text: 'El que puso la piedra no es el que está debajo.' },
  ] as Line[],
  boots: [
    { text: 'Unas botas y una cantimplora con algo rayado: «Quinto, me la debes. Tú pasaste el primero y te oyó todo el mundo».' },
    { who: 'Eira', or: 'Sabela', text: 'O sea que a Quinto sí lo llamaron.' },
  ] as Line[],
  solved: [{ who: 'Artai', or: 'Sabela', text: 'Seis en la lista. Quitando a los que cobraron, al de la losa y al de la cantimplora, solo queda uno.' }, { who: 'Breixo', text: 'No lo digas aún. Que lo oiga él.' }] as Line[],
  stand: [
    { who: 'Soldado', text: 'Presente.' },
    { who: 'Breixo', text: 'Nadie ha llamado.' },
    { who: 'Soldado', text: 'Llamó a todos. Los oí. Uno, y otro, y otro. Yo estaba el último de la fila.' },
    { who: 'Soldado', text: 'Contesté igual. Por si acaso.' },
    { who: 'Sabela', text: '¿Y los nombres de la gente que cruza?' },
    { who: 'Soldado', text: 'Los recojo. Se les caen. Los voy probando, a ver si alguno es el mío.' },
    { who: 'Xabarín', text: 'Yo llevo once que no son míos. No te los doy.' },
    { text: 'Os mira de uno en uno, como quien mira ropa tendida.' },
    { who: 'Soldado', text: 'Los vuestros suenan bien.' },
  ] as Line[],
  ready: 'El soldado espera.', readyA: ['Acercarse', 'Aún no'],
  named: [
    { who: 'Soldado', text: 'Marco Albio.' },
    { who: 'Marco', text: 'Marco Albio. Presente.' },
    { text: 'Deja el escudo en el suelo, con mucho cuidado, y mira el río. Es la primera vez que lo mira en vez de vigilarlo.' },
    { who: 'Marco', text: '¿Los demás están lejos?' },
    { who: 'Breixo', text: 'Bastante. Pero sabemos quién conoce el camino.' },
  ] as Line[],
  gone: [
    { text: 'Marco Albio cruza el Limia. A la mitad no se para.' },
    { text: 'Los nombres que guardaba se quedan en el vado, entre las piedras. Quien quiera el suyo sabe dónde está.' },
  ] as Line[],
  nameless: [
    { text: 'El soldado cae sin hacer ruido. No queda ni la armadura.' },
    { who: 'Sabela', text: 'No hemos llegado a saber cómo se llamaba.' },
    { who: 'Breixo', text: 'No.' },
    { text: 'Nadie dice nada más. Del vado, muy bajito, sigue llegando una voz: «Presente».' },
  ] as Line[],
  shield: [{ text: 'En la orilla ha quedado el escudo. Por dentro, rayado con la punta de algo, hay un nombre. Ya se puede leer.' }] as Line[],
  end: 'Presente', endSub: 'El Limia vuelve a ser un río', endNameless: 'Sin nombre',
  back: [{ text: 'El vado. El agua no llega a la rodilla, y está fría. Nada más.' }] as Line[],
};
