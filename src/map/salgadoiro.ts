/** Guion del segundo capítulo: el camino, Eira, Caturo y el rescate de Sabela. */
import { BARS } from '../data/acts';
import { CHAPTER_2, SALT as L, type Line } from '../data/script';
import type { Checkpoint } from '../save';
import { battleOn, type Fight } from './common';
import type { Actor, MapScene, Script } from './map';

interface Hooks {
  /** Baja a una mazmorra. */
  enter: (where: 'mamoa' | 'furna') => void;
  /** Lanza un combate; al ganarlo se reanuda el guion. */
  fight: (id: Fight, won: () => void) => void;
  save: (at: Checkpoint) => void;
  end: () => void;
}

/** Dónde aparece Breixo al retomar la partida en cada punto. */
const ENTRY: Partial<Record<Checkpoint, [number, number]>> = { mamoa: [240, 122], eira: [364, 122], furna: [470, 190], caturo: [564, 306] };

export function startSalgadoiro(m: MapScene, from: Checkpoint, { fight, save, end, enter: enterDungeon }: Hooks): void {
  const p = m.player, chat = (lines: Line[]) => function* (): Script { yield m.say(lines); };
  const examine: [string, Line[]][] = [
    ['pegadas', L.tracks], ['ara', L.altar], ['casa1', L.hut], ['casa2', L.hut], ['sal1', L.salt], ['sal2', L.salt], ['secadeiro1', L.rack], ['secadeiro2', L.rack],
    ...['pio1', 'pio2', 'pio3', 'pio4'].map((id): [string, Line[]] => [id, L.vat]),
    ...['foxa1', 'foxa2', 'foxa3', 'foxa4', 'foxa5'].map((id): [string, Line[]] => [id, L.grave]),
  ];
  for (const [id, lines] of examine) m.touch.set(id, chat(lines));
  m.song = 'camino';
  m.fog = 0.4;
  m.bars.push({ x: 0, y: 0, w: 12, h: 400, lines: BARS.salgadoiro });

  /** Los compañeros dejan la fila para hablar y vuelven a ella al terminar. */
  const out = function* (...places: [string, number, number][]): Generator<ReturnType<MapScene['wait']>, Actor[]> {
    const who = places.map(([id]) => m.callOut(id, p.dir));
    yield m.all(...who.map((a, i) => m.walk(a, p.x + places[i][1], p.y + places[i][2], 50)));
    return who;
  };
  const back = (who: Actor[]): Script => m.rejoin(who);
  const face = (dir: Actor['dir'], ...who: Actor[]) => { for (const a of who) a.dir = dir; };
  const battle = battleOn(m, fight);

  const drowned = function* (): Script {
    m.goal = '';
    const foes = [m.add('afogado', 176, 330, 'up', 'afogado1'), m.add('afogado', 206, 334, 'up', 'afogado2')];
    m.look = { x: 190, y: 250 };
    m.fog = 0;
    yield m.all(m.walk(foes[0], 172, 244, 24), m.walk(foes[1], 200, 250, 24));
    p.dir = 'down';
    const [cernu] = yield* out(['cernu', -20, 2]);
    face('down', cernu);
    yield m.say(L.drowned);
    yield m.all(m.walk(foes[0], 168, 222, 30), m.walk(foes[1], 196, 226, 30));
    yield* battle('afogados');
    for (const f of foes) f.hidden = true;
    m.look = null;
    m.fog = 0.4;
    cernu.dir = 'right';
    p.dir = 'left';
    yield m.say(L.drownedAfter);
    yield* back([cernu]);
    m.goal = 'Sigue el camino hacia el este';
  };

  const slide = function* (): Script {
    m.goal = '';
    const [cernu] = yield* out(['cernu', -20, 2]);
    face('right', cernu, p);
    yield m.say(L.blocked);
    yield* back([cernu]);
    save('mamoa');
    m.goal = 'Busca la mámoa, al norte del derrumbe';
  };

  const enter = (where: 'mamoa' | 'furna') => function* (): Script {
    enterDungeon(where);
    yield () => false;
  };

  // Con ladrones y guardias delante, el Afiador se mete debajo del carro.
  if (from === 'eira') m.actor('afiador').hidden = true;
  const thief = function* (): Script {
    m.goal = '';
    const eira = m.add('eira', 490, 158, 'left'), foes = [m.add('vixia', 462, 150, 'right', 'vixia1'), m.add('vixia', 460, 172, 'right', 'vixia2'), m.add('vixia', 514, 164, 'left', 'vixia3')];
    m.look = { x: 460, y: 176 };
    yield m.wait(1);
    yield m.say(L.eira.slice(0, 2));
    face('left', foes[0], foes[1]);
    yield m.say(L.eira.slice(2, 4));
    const [cernu] = yield* out(['cernu', -22, 3]);
    face('right', cernu, p);
    yield m.say(L.eira.slice(4));
    yield* battle('vixias');
    for (const f of foes) f.hidden = true;
    m.look = null;
    yield m.walk(eira, p.x + 24, p.y, 46);
    eira.dir = 'left';
    yield m.say(L.eiraAfter);
    m.actor('afiador').hidden = false;
    yield m.say(L.knife);
    yield m.give({ gear: 'capelo' });
    yield m.say(L.furnaIn);
    yield* back([cernu, eira]);
    save('furna');
    m.goal = 'Baja a la playa y busca la gruta';
    m.touch.set('furna', enter('furna'));
  };

  /** Peleas opcionales: la primera vez se avisa; si se insiste, se lucha. */
  const optional = (id: Fight, touch: string, warn: Line[], after: () => void) => {
    let warned = false;
    m.touch.set(touch, function* () {
      if (!warned) {
        warned = true;
        yield m.say(warn);
        return;
      }
      yield* battle(id);
      after();
    });
  };
  if (!m.world!.flags.includes('manada')) {
    m.wolves = [{ x: 318, y: 306 }, { x: 344, y: 314 }, { x: 326, y: 326 }];
    m.spots = [{ id: 'manada', x: 328, y: 316, half: 24 }];
    optional('manada', 'manada', L.pack, () => {
      m.world!.flags.push('manada');
      m.wolves = [];
      m.spots = [];
    });
  }
  if (!m.world!.flags.includes('pios')) optional('pios', 'pio4', L.vatFoes, () => {
    m.world!.flags.push('pios');
    m.touch.set('pio4', chat(L.vat));
  });

  // Presentes desde el principio: se los ve de lejos al entrar en el patio.
  const boss = m.add('caturo', 860, 188, 'left'), sabela = m.add('sabela', 860, 158, 'down');
  m.fixed.add('sabela');

  const rescue = function* (): Script {
    m.goal = '';
    m.look = { x: 826, y: 172 };
    yield m.walk(p, 800, 190, 50);
    const [cernu, eira] = yield* out(['cernu', -22, 6], ['eira', -20, -14]);
    face('right', p, cernu, eira);
    yield m.say(L.caturo);
    yield* battle('caturo');
    m.take('estaca1');
    m.take('estaca2');
    yield m.walk(boss, 772, 128, 26);
    boss.dir = 'left';
    yield m.walk(sabela, 826, 184, 26);
    face('up', p, cernu, eira);
    sabela.dir = 'left';
    yield m.say(L.caturoAfter.slice(0, 4));
    face('right', p, cernu, eira);
    yield m.say(L.caturoAfter.slice(4));
    save('monte');
    yield* back([cernu, eira, sabela]);
    m.look = null;

    // Amanece: la comitiva cruza el patio sin saber nada.
    yield m.showCard('Amanece', 'Los forasteros bajan del alto', 3);
    boss.x = 404;
    boss.y = 124;
    boss.dir = 'right';
    m.fog = 0.2;
    p.x = 466;
    p.y = 124;
    p.dir = 'left';
    const hidden = yield* out(['sabela', -14, -10], ['eira', 6, -14], ['cernu', -8, -24]);
    face('left', p, ...hidden);
    m.look = { x: 420, y: 176 };
    yield m.say(L.dawn);
    const teo = m.add('teodoro', 300, 172, 'right'), ata = m.add('atanasio', 256, 172, 'right');
    const litter = (m.litter = { x: 278, y: 188 });
    const carry = (x: number, s: number) => m.all(m.walk(teo, x + 22, 172, s), m.walk(ata, x - 22, 172, s), () => { litter.x = (teo.x + ata.x) / 2; return Math.abs(ata.x - x + 22) < 1; });
    yield carry(420, 30);
    yield m.say(L.pass);
    yield carry(610, 34);
    teo.hidden = ata.hidden = true;
    m.litter = null;
    face('down', p, ...hidden);
    yield m.say(L.close);
    yield m.showCard('Fin del capítulo', 'Sabela se une a ti. Algo olfatea en el monte.', 60);
    end();
    yield () => false;
  };

  if (from === 'salgadoiro') m.zones.push({ x: 150, run: drowned }, { x: 252, run: slide });
  if (from === 'eira') m.zones.push({ x: 412, run: thief });
  if (from === 'caturo') m.zones.push({ x: 772, run: rescue });
  // El portón solo se abre desde dentro; las bocas, según se avance.
  m.touch.set('porton', chat(L.gateShut));
  m.touch.set('mamoa', from === 'salgadoiro' || from === 'mamoa' ? enter('mamoa') : chat(L.exitShut));
  m.touch.set('mamoa2', chat(L.exitShut));
  m.touch.set('furna', from === 'furna' ? enter('furna') : chat(L.gateShut));
  m.touch.set('furna2', chat(L.furnaShut));

  const entry = ENTRY[from];
  if (entry) {
    [p.x, p.y] = entry;
    p.dir = 'down';
    m.snap();
    m.goal = { mamoa: 'Entra en la mámoa', eira: 'Sigue el camino hacia el este', furna: 'Baja a la playa y busca la gruta', caturo: 'Busca a quien canta' }[from as string] ?? '';
    save(from);
    return;
  }
  save('salgadoiro');
  m.play((function* (): Script {
    yield m.showCard(CHAPTER_2.title, CHAPTER_2.sub, 3.6);
    p.dir = 'right';
    const who = yield* out(['cernu', 20, 0]);
    face('left', who[0]);
    yield m.say(L.opening);
    yield* back(who);
    m.goal = 'Sigue el camino hacia el este';
  })());
}
