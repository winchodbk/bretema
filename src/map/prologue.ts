import { LANDING, WATERLINE } from '../data/village';
import { BARS } from '../data/acts';
import { CHAPTER, PROLOGUE as L, type Line } from '../data/script';
import { audio } from '../audio/audio';
import type { Actor, MapScene, Script } from './map';

/** Guion del prólogo. `fight` lanza un combate y continúa al acabarlo; `end` cierra. */
export function startPrologue(m: MapScene, fight: (id: 'urco' | 'volta', done: () => void) => void, end: () => void): void {
  const p = m.player;
  const chat = (lines: Line[]) => function* (): Script { yield m.say(lines); };
  const examine: [string, Line[]][] = [
    ['camala', L.camala], ['reburro', L.reburro], ['aunia', L.aunia], ['medamo', L.medamo],
    ['ara', L.altar], ['lareira', L.hearth], ['secadeiro', L.rack], ['barca1', L.currach], ['barca2', L.currach],
  ];
  m.bars.push({ x: 200, y: 0, w: 80, h: 56, lines: BARS.aldea });
  for (const [id, lines] of examine) m.touch.set(id, chat(lines));

  m.touch.set('rede', function* () {
    yield m.say(L.net);
    m.take('rede');
    m.goal = '';
    m.look = { x: LANDING.x, y: LANDING.y };
    m.boat = { x: LANDING.x - 30, y: WATERLINE + 110, laden: true };
    const boat = m.boat, medamo = m.actor('medamo');
    p.dir = 'down';
    yield m.all(
      m.tween(m.fog, 0.4, 3, (v) => (m.fog = v)),
      m.tween(boat.y, LANDING.y, 6, (v) => (boat.y = v)),
      m.tween(boat.x, LANDING.x, 6, (v) => (boat.x = v)),
      m.walk(p, 296, 318, 30),
      m.walk(medamo, 164, 318, 14),
    );
    medamo.dir = 'right';
    p.dir = 'left';
    yield m.say(L.landing);
    const teo = m.add('teodoro', LANDING.x - 12, LANDING.y - 12), ata = m.add('atanasio', LANDING.x + 14, LANDING.y - 12);
    yield m.all(m.walk(teo, 202, 312), m.walk(ata, 236, 310));
    teo.dir = 'left';
    ata.dir = 'left';
    yield m.say(L.strangers);
    // Descargan el cuerpo y suben por el camino, uno delante y otro detrás.
    yield m.all(m.walk(teo, LANDING.x - 8, 322), m.walk(ata, LANDING.x + 10, 322));
    yield m.wait(0.7);
    boat.laden = false;
    m.litter = { x: LANDING.x, y: 312 };
    yield m.all(m.walk(teo, LANDING.x, 283, 34), m.walk(ata, LANDING.x, 327, 14));
    const litter = m.litter, carry = (x: number, y: number) => m.all(
      m.walk(teo, x, y - 27, 34), m.walk(ata, x, y + 17, 34),
      () => { litter.x = (teo.x + ata.x) / 2; litter.y = (teo.y + ata.y) / 2 + 8; return Math.abs(teo.y - (y - 27)) < 1 && Math.abs(ata.y - (y + 17)) < 1; },
    );
    yield carry(LANDING.x, 262);
    yield carry(236, 214);
    teo.hidden = ata.hidden = true;
    m.litter = null;
    m.look = null;
    yield m.walk(medamo, 150, 306, 34);
    medamo.dir = 'right';
    yield m.say(L.medamoLeaves);
    yield m.all(m.walk(medamo, 60, 268, 46), m.wait(0.4));
    medamo.hidden = true;
    m.touch.set('boat', stone);
    m.goal = 'Acércate a la barca de piedra';
  });

  /** Sale del mar delante de Breixo, y la primera vez se lo lleva. */
  const stone = function* (): Script {
    m.touch.delete('boat');
    m.goal = '';
    p.dir = 'down';
    yield m.say(L.boat);
    // Por el lado que no tapa la barca.
    const side = p.x < LANDING.x ? -1 : 1, urco = m.add('urco', p.x + side * 74, WATERLINE + 44, 'up');
    audio.play(null);
    m.song = 'alen';
    yield m.all(m.tween(m.fog, 0.28, 2, (v) => (m.fog = v)), m.walk(urco, p.x + side * 60, 326, 14));
    const facing = side < 0 ? 'right' : 'left', away = side < 0 ? 'left' : 'right';
    urco.dir = facing;
    p.dir = away;
    yield m.say(L.urco);
    fight('urco', () => m.play(drown(urco)));
    // El combate tapa el mapa: aquí ya no se avanza hasta que acabe.
    yield () => false;
  };

  /** Muere, y los suyos lo devuelven a la orilla en nueve olas. */
  const drown = function* (urco: Actor): Script {
    const land = { x: p.x, y: p.y }, sea = WATERLINE + 80, { dir: facing } = urco, away = facing === 'left' ? 'right' : 'left';
    urco.hidden = p.hidden = true;
    m.vision = 1;
    m.fog = 0;
    m.adrift = { id: 'breixo', x: land.x, y: sea };
    m.look = { x: land.x, y: 400 };
    m.cut(land.x, 400);
    yield m.showCard('Breixo', 'Ahogado en la ría, hacia el año 44', 4);
    yield m.wait(1.2);
    yield m.say(L.dead);
    // Un hombre se separa de los demás.
    const man = m.add('breixo', land.x + 78, sea - 6, 'left', 'pai');
    yield m.walk(man, land.x + 22, sea + 1, 18);
    yield m.say(L.father);
    const body = m.adrift, waves = 9, step = (sea - land.y) / waves;
    for (let i = 1; i <= waves; i++) {
      audio.sfx('wave');
      m.quake = 0.12;
      yield m.all(m.tween(body.y, sea - step * i, 0.5 - i * 0.02, (v) => (body.y = v)), i < 6 ? m.walk(man, man.x, man.y - step, 30) : m.wait(0));
      yield m.wait(Math.max(0.05, 0.4 - i * 0.04));
    }
    m.adrift = null;
    p.hidden = false;
    p.dir = away;
    audio.sfx('awaken');
    m.quake = 0.6;
    yield m.tween(1, 0, 1.8, (v) => (m.vision = v));
    man.hidden = true;
    m.fog = 0.28;
    Object.assign(urco, { hidden: false, dir: away });
    m.look = null;
    yield m.say(L.rise);
    urco.dir = facing;
    yield m.say(L.again);
    fight('volta', () => m.play(after(urco)));
    yield () => false;
  };

  const after = function* (urco: Actor): Script {
    m.song = 'aldea';
    yield m.say(L.urcoLeaves);
    yield m.walk(urco, urco.x - 14, WATERLINE + 50, 22);
    urco.hidden = true;
    const cernu = m.add('cernu', 224, 262);
    m.look = { x: (p.x + 224) / 2, y: 306 };
    yield m.wait(0.8);
    p.dir = 'up';
    yield m.walk(cernu, Math.max(200, p.x - 26), Math.min(p.y, 316) - 6, 30);
    cernu.dir = 'right';
    p.dir = 'left';
    yield m.say(L.cernu);
    m.look = null;
    m.goal = 'Vuelve a casa y despídete de Camala';
    m.touch.set('cernu', chat([{ who: 'Cernu', text: 'Te espero aquí. No tardes: ellos no se paran.' }]));
    m.touch.set('camala', function* () {
      yield m.say(L.camalaAfter);
      m.goal = '';
      yield m.wait(0.5);
      yield m.showCard('Fin del prólogo', 'Cernu se une a ti. El rastro sube hacia el norte.', 60);
      end();
      yield () => false;
    });
  };

  m.play((function* (): Script {
    yield m.showCard(CHAPTER.title, CHAPTER.sub, 3.6);
    yield m.wait(0.5);
    yield m.say(L.opening);
    m.goal = 'Recoge la red en la playa';
  })());
}
