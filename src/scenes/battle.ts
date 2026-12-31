import { Battle, FIELD_SIZE, type Action, type BattleEvent, type Reaction } from '../combat/battle';
import { seeded } from '../combat/rng';
import { alive, LOW, limitReady, statsAt, type Unit } from '../combat/unit';
import { CHARACTERS } from '../data/characters';
import { levelOf, type Gain, reward } from '../data/progress';
import type { Line } from '../data/script';
import { SKILLS } from '../data/skills';
import type { Outfit } from '../data/gear';
import type { CreatureId, Encounter, StatusId } from '../data/types';
import { bar, C, cursor, icon, number, panel, text, wrap } from '../ui/draw';
import { tr } from '../ui/lang';
import { title } from '../ui/capitals';
import { Dialog } from '../ui/dialog';
import { audio } from '../audio/audio';
import type { SongId } from '../audio/songs';
import { CUE } from '../audio/sounds';
import type { Input } from '../ui/input';
import { TurnMenu } from '../ui/menu';
import { face, ratio } from '../ui/party';
import { measure } from '../ui/pixelfont';
import { AH, AW, GROUND } from './backdrop';
import { CREATURE, creatureSheet } from './creatures';
import { Fx } from './fx';
import { bayer, blit, canvas, crop, density, dissolve, INK, like, Paint, R } from './pixels';
import { at as posed, BEATS, foeWay, lastHit, moveOf, MOVES, SPELLS, type Move, type Way } from './moves';
import { cast, contact, halo, mirror } from './light';
import type { Report } from '../trophies';
import type { Scene } from './scene';
import { dress } from './people';
import { FOOT, HEADS, heroSheet, type HeroSheet, type PoseId } from './sprites';
import { IMPACT, type EnemyLook, type Stage } from './stage';

export const W = AW;
export const H = AH;
const PANEL_Y = 127;
const ROW = 9;

interface StatusLook { label: string; ramp: readonly string[]; icon: string[] }
const STATUS: Record<StatusId, StatusLook> = {
  focus: { label: 'Desatado', ramp: R.fire, icon: ['...o...', '.o.o.o.', '..ooo..', 'ooo#ooo', '..ooo..', '.o.o.o.', '...o...'] },
  defUp: { label: 'DEF+', ramp: R.bronze, icon: ['...o...', '..o##..', '.o####.', '...#...', '.o####.', '.o####.', '..o##..'] },
  defend: { label: 'Defiende', ramp: R.iron, icon: ['.ooooo.', '.o####.', '.o####.', '.o####.', '.o####.', '..o##..', '...#...'] },
  cover: { label: 'Cubierto', ramp: R.blue, icon: ['oooo...', 'o##ooo.', 'o##o###', 'o##o###', '.#.o###', '...o###', '....#..'] },
  taunt: { label: 'Provoca', ramp: R.red, icon: ['..oo#..', '..oo#..', '..oo#..', '...o#..', '.......', '..oo#..', '..oo#..'] },
  poison: { label: 'Veneno', ramp: R.moss, icon: ['...o...', '...o...', '..o##..', '..o##..', '.o####.', '.o####.', '..###..'] },
  nameless: { label: 'Sin nombre', ramp: R.seal, icon: ['.oooo..', 'o....o.', '....oo.', '...oo..', '...o...', '.......', '...o...'] },
  blind: { label: 'Ciego', ramp: R.slate, icon: ['o......', '.o###..', '#.o.##.', '#..o..#', '.##.o#.', '..###o.', '......o'] },
};
const FALLEN_ICON = ['o.....o', '.o...#.', '..o.#..', '...o...', '..#.o..', '.#...o.', '#.....o'];

interface View extends Omit<EnemyLook, 'anim'> { anim: EnemyLook['anim'] | 'parry' | 'dodge' | 'move'; /** Ataque en marcha y dónde lo da. */ move?: Move; to?: [number, number]; hp: number; shown: number; mp: number; status: Set<StatusId> }
/** Margen antes del impacto para parar y para esquivar, y el que se perdona después. En segundos. */
const PARRY = 0.12, DODGE = 0.24, LATE = 0.05;
/** Mientras se aprende hay más margen y la señal llega hasta el final. */
const TEACH = { parry: 0.16, dodge: 0.3 };
/** Fuera del aprendizaje, la señal se deshace a esta distancia del impacto: el final se lee en el enemigo y en el sonido. */
const BLIND_AT = 0.32;
/** Antes de esto, pulsar no cuenta; entre esto y el margen, es precipitarse y se pierde el golpe. */
const EARLY = 0.55;

/** Ataque enemigo en camino, a la espera de la reacción del jugador. */
interface Threat {
  action: Extract<Action, { type: 'skill' }>;
  unit: string;
  foes: string[];
  t: number;
  hits: number[];
  feints: number[];
  brace: boolean;
  way: Way;
  fx: string;
  marks: Reaction[];
  tried: boolean[];
  done: boolean[];
  cued: boolean[];
}

/** Ataque especial en marcha: cada golpe es una marca que corre por una losa y hay que pulsar cuando llega a la cazoleta. */
interface Special { action: Extract<Action, { type: 'skill' }>; unit: string; t: number; beats: number[]; marks: (boolean | null)[]; at: [number, number]; targets: string[] }
/** Margen a cada lado del golpe, y píxeles por segundo que corren las marcas. */
const BEAT = 0.085, RUN = 92;
const SLAB = { x: 92, y: 27, w: 136, cup: 107 };
/** La marca de cada cual, en 7×7. */
const GLYPH: Record<string, string[]> = {
  breixo: ['.......', '..ooo..', '.o###o.', 'o#...#.', '#..o.#.', '#...##.', '##.....'],
  cernu: ['...##..', '.#####.', '#######', '.ooooo.', '.ooooo.', '..ooo..', '...o...'],
  sabela: ['..###..', '.#...#.', '#..o..#', '#.o.#.#', '#..##..', '.#.....', '..###..'],
  xabarin: ['o......', 'oo...#.', 'ooo..##', '.ooo.##', '.oooo##', '..ooo#.', '...o#..'],
  eira: ['.....oo', '....oo.', '...oo..', '..oo..#', '.oo..##', 'oo..##.', '...##..'],
  pincheroto: ['....ooo', '..oo##o', '.o##o#o', '.o#o##.', 'oo###o.', '#ooo...', '#......'],
  artai: ['...o...', '.#.o.#.', '..#o#..', 'ooooooo', '..#o#..', '.#.o.#.', '...o...'],
};

function paintSlab(): HTMLCanvasElement {
  const { w, x, cup } = SLAB, p = new Paint(w, 27), rnd = seeded(12);
  for (let i = 0; i < w; i++) {
    // Cantos rotos, sin una línea recta.
    const a = 1 + Math.round(Math.abs(Math.sin(i * 0.21) + Math.sin(i * 0.07)) * 0.8) + (i < 3 || i > w - 4 ? 3 : 0), b = 25 - Math.round(Math.abs(Math.sin(i * 0.13 + 2)) * 1.4) - (i < 2 || i > w - 3 ? 3 : 0);
    p.px(INK, i, a - 1, 1, b - a + 2).px(R.slate[2], i, a, 1, b - a).px(R.slate[4], i, a, 1, 1).px(R.slate[1], i, b - 2, 1, 2);
  }
  for (let i = 0; i < 90; i++) p.px(R.slate[rnd() > 0.6 ? 3 : 1], 3 + rnd() * (w - 8), 3 + rnd() * 18, 1 + rnd() * 3, 1);
  for (let i = 0; i < 16; i++) p.px(R.moss[rnd() > 0.5 ? 2 : 1], rnd() > 0.5 ? 2 + rnd() * 12 : w - 16 + rnd() * 12, 3 + rnd() * 16, 2, 1);
  p.px(R.slate[0], cup - x + 7, 9, w - (cup - x) - 14, 3).px(R.slate[3], cup - x + 7, 12, w - (cup - x) - 14, 1);
  p.ball(cup - x + 0.5, 10.5, 6, 6, [INK, R.slate[0], R.slate[1]]);
  return p.c;
}

/** Tiempos de una llamada: aparece, embiste y vuelve. */
const CALL = { rise: 0.6, dash: 0.3, end: 1.5 };

/** Vuelta a casa tras un ataque especial. */
const HOME: Move = { frames: [{ t: 0, pose: 'guard', go: 1 }, { t: 0.12, pose: 'leap', go: 0.5, up: 14 }, { t: 0.24, pose: 'guard', go: 0 }], hits: [], end: 0.3 };
const middle = (p: [number, number][]): [number, number] => [p.reduce((n, a) => n + a[0], 0) / p.length, p.reduce((n, a) => n + a[1], 0) / p.length];

interface Popup { x: number; y: number; t: number; text: string; color: string; num: boolean }
interface Hit { x: number; y: number; w: number; h: number; hover: () => void; click: () => void }

export interface BattleOptions {
  encounter: Encounter;
  stage: Stage;
  intro: Line[];
  outro: Line[];
  defeat: { title: string; sub: string };
  /** Cartel tras ganar. Sin él, se sigue directamente con onWin. */
  won?: { title: string };
  onWin: () => void;
  /** Cuenta cómo ha ido, al ganar. */
  report?: (r: Report) => void;
  song?: SongId;
  /** Nivel de cada uno; sin él, el del encuentro. Lo mismo con el zurrón y la ropa. */
  levels?: Record<string, number>;
  items?: Record<string, number>;
  worn?: Record<string, Outfit>;
  /** Preguntar la formación aunque el orden venga dado. Sin decir nada, se pregunta si hay reserva. */
  formation?: boolean;
  /** Texto del botón de la formación. */
  ready?: string;
  /** Lo que queda en el zurrón al ganar, y el orden elegido. */
  keep?: (items: Record<string, number>, order: string[], named: boolean) => void;
  /** Reparte la experiencia. Sin él, el combate no la da. */
  award?: (ids: string[], xp: number, field: string[]) => Gain[];
  /** Monedas que se ganan. */
  coins?: number;
  seed: () => number;
}

export class BattleScene implements Scene {
  private phase: 'dialog' | 'formation' | 'battle' | 'spoils' | 'end' = 'dialog';
  private heroes: Record<string, HeroSheet> = {};
  private fx = new Fx();
  private time = 0;

  private dialog: Dialog;
  private afterDialog: () => void = () => this.prepare();

  private order: string[];
  private formIndex: number;
  private formMark = -1;

  private b!: Battle;
  private view = new Map<string, View>();
  private field: string[] = [];
  private reserve: string[] = [];
  private queue: Unit[] = [];
  /** El próximo turno enemigo es el movimiento anunciado. */
  private warned = false;
  private events: BattleEvent[] = [];
  private wait = 0;
  private threat: Threat | null = null;
  /** Ataques seguidos defendidos enteros: cuantos más, más enrevesados llegan los siguientes. */
  private streak = 0;
  private luck: () => number;
  private special: Special | null = null;
  /** Ataques corrientes que lleva dados cada uno: va turnando los suyos. */
  private flipped = new Map<string, HTMLCanvasElement>();
  private turns = new Map<string, number>();
  private tally = { parries: 0, threats: 0, hurt: 0, falls: 0, staggers: 0, perfect: 0 };
  private slab: HTMLCanvasElement | null = null;
  private gains: Gain[] = [];
  private spoilT = 0;
  private readonly shade: HTMLCanvasElement;
  /** Pausa breve al parar un golpe, para que se note. */
  private freeze = 0;
  private menu: TurnMenu | null = null;
  private acting: string | null = null;
  private banner = { text: '', t: 0 };
  private popups: Popup[] = [];
  private moves = new Map<number, { t: number; out: string }>();
  private hits: Hit[] = [];
  private creatures: Record<CreatureId, HTMLCanvasElement> | null = null;
  /** Criatura llamada: `t` cuenta desde su último golpe; con `leaving` se va al acabarlo. */
  private called: { id: CreatureId; owner: string; t: number; to: [number, number]; leaving: boolean } | null = null;
  private result: 'victory' | 'defeat' = 'victory';

  private stage: Stage;

  constructor(private input: Input, private o: BattleOptions) {
    this.stage = o.stage;
    this.luck = seeded(o.seed() + 1);
    dress(o.worn ?? {});
    this.order = [...o.encounter.party];
    this.formIndex = this.order.length;
    this.dialog = new Dialog(o.intro);
    for (const id of [...this.order, ...(o.encounter.rescue ? [o.encounter.rescue.unit] : [])]) this.heroes[id] = heroSheet(id);
    if (this.order.some((id) => CHARACTERS[id].learn.some(([, s]) => SKILLS[s].summon))) this.creatures = creatureSheet();
    const [shade, sg] = canvas(W, GROUND);
    sg.fillStyle = INK;
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < 0.55) sg.fillRect(x, y, 1, 1);
    this.shade = shade;
    if (!o.intro.length) this.prepare();
  }

  // ───────────── Flujo ─────────────

  private say(lines: Line[], then: () => void): void {
    this.dialog = new Dialog(lines);
    this.afterDialog = then;
    this.phase = 'dialog';
  }

  /** Con reserva se elige formación; sin ella no hay nada que ordenar. */
  private prepare(): void {
    if (this.order.length > FIELD_SIZE && this.o.formation !== false) this.phase = 'formation';
    else this.begin();
  }

  private begin(): void {
    this.b = new Battle(this.o.encounter, seeded(this.o.seed()), this.order, { levels: this.o.levels, items: this.o.items, worn: this.o.worn });
    this.streak = 0;
    this.view.clear();
    for (const u of [...this.b.party, ...this.b.enemies]) {
      this.view.set(u.id, { hp: u.hp, shown: u.hp, mp: u.mp, status: new Set(), flash: 0, anim: 'none', animT: 9, fade: 1 });
    }
    this.field = this.b.field.map((u) => u.id);
    this.reserve = this.b.reserve.map((u) => u.id);
    this.events = [];
    this.wait = 0.5;
    this.menu = null;
    this.acting = null;
    this.popups = [];
    this.moves.clear();
    this.called = null;
    this.threat = this.special = null;
    this.stage.reset();
    this.warned = false;
    this.queue = this.b.upcoming(9);
    this.phase = 'battle';
    audio.sfx('encontro');
  }

  private commit(a: Action): void {
    this.menu = null;
    const s = a.type === 'skill' ? SKILLS[a.skill] : null;
    if (a.type === 'skill' && s?.beats) return this.startSpecial(a, s.beats);
    this.events.push(...this.b.perform(a));
  }

  /** Sin animaciones pendientes: siguiente paso del combate. */
  private step(): void {
    const b = this.b;
    if (b.result) {
      if (b.result === 'defeat' && this.o.encounter.doomed) return this.o.onWin();
      this.result = b.result;
      this.stage.reset();
      if (b.result === 'victory') {
        const up = b.party.filter(alive).map((u) => u.hp / u.stats.hp);
        this.o.report?.({ ...this.tally, id: this.o.encounter.id, boss: b.enemies.some((e) => e.enemy!.boss), named: b.named, crew: b.party.length, worst: Math.min(1, ...up) });
        this.o.keep?.({ ...b.items }, this.order, b.named);
        // Los caídos se levantan para la escena final; el resultado no cambia.
        for (const u of b.party) this.view.get(u.id)!.hp ||= 1;
        for (const e of b.enemies) if (!e.enemy!.mercy && !b.named) this.view.get(e.id)!.fade = 0;
        const last = () => (this.o.won ? (this.phase = 'end') : this.o.onWin());
        const next = () => {
          const xp = reward(this.o.encounter);
          if (!this.o.award || !xp) return last();
          this.gains = this.o.award(b.party.map((u) => u.id), xp, b.field.map((u) => u.id));
          this.spoilT = 0;
          this.phase = 'spoils';
        };
        if (this.o.outro.length) this.say(this.o.outro, next);
        else next();
      }
      else this.phase = 'end';
      return;
    }
    if (!b.actor) {
      this.acting = null;
      this.events.push(...b.advance());
      if (this.events.length) return;
    }
    if (!b.actor) return;
    this.queue = b.upcoming(9);
    this.acting = b.actor.id;
    if (b.actor.enemy) {
      this.threaten(b.actor, b.enemyAction() as Threat['action']);
    } else this.menu = new TurnMenu(b, b.actor, (a) => this.commit(a));
  }

  // ───────────── Defensa a tiempo ─────────────

  private threaten(u: Unit, action: Threat['action']): void {
    const s = SKILLS[action.skill];
    if (!s.hits) {
      // Curarse no es un ataque: no hay nada que parar.
      this.animate(u.id, 'cast');
      this.events.push(...this.b.perform(action));
      return;
    }
    const ways = [{ hits: s.hits, feints: undefined as number[] | undefined }, ...(this.o.encounter.teach ? [] : s.rhythms ?? [])];
    const from = this.streak >= 3 && ways.length > 1 ? 1 : 0, to = Math.min(ways.length, 2 + this.streak);
    const { hits, feints = [] } = ways[from + Math.floor(this.luck() * (to - from))];
    this.threat = {
      feints,
      action, unit: u.id, foes: this.b.defenders(action).map((d) => d.id), t: 0, hits, brace: !!s.brace, ...foeWay(action.skill),
      marks: hits.map(() => null), tried: hits.map(() => false), done: hits.map(() => false), cued: hits.map(() => false),
    };
    this.warned = false;
    this.banner = { text: s.line ?? s.name, t: 1.4 };
    if (s.element === 'agua') audio.sfx('wave');
    if (s.element === 'agua') this.fx.later(hits[0] - 0.5, () => {
      this.fx.play('agua', 0, 0);
      this.stage.reset();
    });
  }

  private updateThreat(th: Threat, dt: number): void {
    th.t += dt;
    const i = th.done.indexOf(false), left = th.hits[i] - th.t, { parry, dodge } = this.margins;
    if (!th.cued[i] && left <= CUE) {
      th.cued[i] = true;
      if (!th.brace) audio.sfx('cue');
    }
    for (const k of this.input.keys) {
      if ((k !== 'ok' && k !== 'back') || th.tried[i]) continue;
      if (left > EARLY) {
        // Picar en un amago también gasta la reacción.
        if (!th.feints.some((f) => f - th.t < 0.3 && f - th.t > -0.2)) continue;
        th.tried[i] = true;
        audio.sfx('early');
        for (const id of th.foes) this.popup(id, 'Amago', C.dim, -10);
        continue;
      }
      th.tried[i] = true;
      if (th.brace ? left <= dodge : left <= (k === 'ok' ? parry : dodge)) {
        th.marks[i] = k === 'ok' ? 'parry' : 'dodge';
        for (const id of th.foes) this.animate(id, k === 'ok' || th.brace ? 'parry' : 'dodge');
        if (th.brace || k === 'back') audio.sfx(th.brace ? 'brace' : 'dodge');
      } else {
        audio.sfx('early');
        for (const id of th.foes) this.popup(id, 'Pronto', C.dim, -10);
      }
    }
    // El enemigo toma impulso y descarga justo en el impacto.
    const foe = this.view.get(th.unit)!, k = Math.max(0, Math.min(1, 1 - left / 0.22));
    foe.anim = th.brace ? 'cast' : 'strike';
    foe.animT = left > 0.08 ? 0 : IMPACT + 0.08 - left;
    const [x, y] = this.spot(th.foes[0]);
    // En un amago sale igual, pero se queda a medias.
    const fake = Math.max(0, ...th.feints.map((f) => { const u = f - th.t; return u > 0 ? 1 - u / 0.22 : 1 + u / 0.2; }));
    const far = Math.max(k * k, fake * fake * 0.55), still = th.way === 'lanza' || th.way === 'dardo';
    foe.reach = { x, y: y + 12, k: still ? far * 0.08 : far, up: th.way === 'salta' ? Math.sin(Math.PI * Math.min(1, Math.max(k, fake * 0.6))) * 30 : 0 };

    const mark = th.marks[i];
    if (left > (mark ? 0 : -LATE)) return;
    th.done[i] = true;
    for (const id of th.foes) {
      const [px, py] = this.spot(id);
      // Un golpe a todo el grupo se ve llegue como llegue. La crecida ya trae su ola.
      if (th.brace && SKILLS[th.action.skill].element !== 'agua') this.fx.play(th.fx, px, py);
      if (mark === 'parry' && !th.brace) {
        this.fx.play('parada', px - 8, py);
        audio.sfx('parry');
        this.popup(id, 'Parada', C.gold, -10);
        this.freeze = 0.12;
      } else if (!mark) {
        this.view.get(id)!.flash = 1;
        if (!th.brace) this.fx.play(th.fx, px, py);
        audio.sfx('hurt');
        this.fx.quake(3, 0.15);
      }
    }
    if (th.done.includes(false)) return;
    this.threat = null;
    this.tally.threats++;
    if (!th.brace) this.tally.parries += th.marks.filter((m) => m === 'parry').length;
    if (!th.marks.every(Boolean)) this.tally.hurt++;
    if (!th.brace) this.streak = th.marks.every(Boolean) ? this.streak + 1 : 0;
    foe.animT = IMPACT;
    // La frase del ataque ya se ha leído en el aviso.
    const line = SKILLS[th.action.skill].line;
    this.events.push(...this.b.perform(th.action, th.marks).filter((e) => e.type !== 'message' || e.text !== line));
    this.wait = 0;
  }

  /** Trisquel que se enrosca sobre quien va a recibir. Mientras se aprende: azul, se puede esquivar; dorado, parar. */
  private drawThreat(g: CanvasRenderingContext2D): void {
    const th = this.threat;
    if (!th) return;
    this.drawShot(g, th);
    // Los amagos traen la misma señal: se distinguen porque no suenan.
    th.hits.forEach((at, i) => { if (!th.done[i] && !th.tried[i]) this.drawTriskele(g, th, at - th.t); });
    if (!th.tried[th.done.indexOf(false)]) for (const at of th.feints) this.drawTriskele(g, th, at - th.t);
  }

  /** Lo que lanza quien no se acerca: se junta en su mano y sale justo a tiempo. En un amago se deshace a medio camino. */
  private drawShot(g: CanvasRenderingContext2D, th: Threat): void {
    if (th.way !== 'lanza' && th.way !== 'dardo') return;
    const FLY = 0.24, el = SKILLS[th.action.skill].element, c = el === 'fuego' ? R.fire : el === 'agua' ? R.water.slice(1) : el === 'trueno' ? [...R.blue, R.iron[3]] : el === 'tierra' ? [...R.wood, R.cloth[3]] : el === 'sagrado' ? [...R.bronze, R.fire[4]] : R.seal;
    const [ex, ey] = this.spot(th.unit), ball = (x: number, y: number, r: number) => {
      for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
        const d = Math.hypot(u, v) + Math.sin(Math.atan2(v, u) * 5 + this.time * 14) * r * 0.12;
        if (d > r) continue;
        g.fillStyle = d < r * 0.4 ? c[4] : d < r * 0.72 ? c[3] : c[1];
        g.fillRect(Math.round(x + u), Math.round(y + v), 1, 1);
      }
    };
    for (const [i, when] of [...th.hits, ...th.feints].entries()) {
      const feint = i >= th.hits.length, left = when - th.t;
      if (left > 0.75 || left < (feint ? 0.09 : 0) || th.done[i]) continue;
      const k = Math.max(0, 1 - left / FLY);
      for (const id of th.brace && el === 'agua' ? [] : th.foes) {
        const [hx, hy] = this.spot(id), x = ex + 12 + (hx - 6 - ex - 12) * k, y = ey - 6 + (hy - ey + 6) * k - (th.way === 'dardo' ? Math.sin(Math.PI * k) * 8 : 0);
        if (th.way === 'lanza') ball(x, y, k ? 5 : 1 + (1 - left / 0.75) * 5);
        else if (k) for (let d = 0; d < 15; d++) { g.fillStyle = d < 3 ? R.iron[3] : d > 12 ? R.cloth[4] : R.wood[3]; g.fillRect(Math.round(x - d), Math.round(y - ((hy - ey) / (hx - ex)) * d) - (d > 12 ? 1 : 0), 1, d > 12 ? 3 : 1); }
      }
    }
  }

  private drawTriskele(g: CanvasRenderingContext2D, th: Threat, left: number): void {
    const teach = !!this.o.encounter.teach, { parry, dodge } = this.margins;
    if (left > 0.8 || left < (teach ? 0 : BLIND_AT)) return;
    const near = teach && left <= parry, color = !teach ? R.slate[6] : near ? R.bronze[3] : left <= dodge ? R.blue[3] : R.slate[5];
    const spots = th.foes.map((id) => this.spot(id)), mean = (k: 0 | 1) => spots.reduce((n, p) => n + p[k], 0) / spots.length;
    // Contra todo el grupo, uno solo en el centro: cuatro encimados no se leen.
    const reach = (spots.length > 1 ? 14 : 5) + Math.max(0, left) * 38, dots: [number, number, number][] = [];
    const x = mean(0), y = mean(1);
    for (let arm = 0; arm < 3; arm++) {
      // Cada brazo entra de cabeza, como un gancho; la cola queda atrás y se abre hacia fuera.
      for (let j = 0; j < 24; j++) {
        const a = (arm * Math.PI * 2) / 3 - 1.57 - left * 1.5 - (j < 9 ? j * 0.8 : 7.2 + (j - 9) * 0.35) / (reach + 2), r = reach + (j < 9 ? j * 0.45 : 4 + (j - 9) * 0.95);
        dots.push([Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), j < 4 ? 4 : j < 12 ? 3 : j < 18 ? 2 : 1]);
      }
    }
    for (const [c, m] of [[INK, 1], [color, 0]] as const) {
      g.fillStyle = c;
      for (const [x, y, w] of dots) g.fillRect(x - (w >> 1) - m, y - (w >> 1) - m, w + m * 2, w + m * 2);
    }
    if (near) for (const [x, y, w] of dots) if (w === 4) { g.fillStyle = R.cloth[4]; g.fillRect(x, y, 1, 1); }
  }

  // ───────────── Ataque especial ─────────────

  private startSpecial(action: Special['action'], beats: number[]): void {
    const s = SKILLS[action.skill], targets = action.target && s.target === 'enemy' ? [action.target] : this.b.targets(s.target).map((u) => u.id);
    const spots = targets.map((id) => this.spot(id)), mid = (k: 0 | 1) => Math.round(spots.reduce((n, p) => n + p[k], 0) / spots.length);
    this.special = { action, unit: this.b.actor!.id, t: 0, beats, marks: beats.map(() => null), at: [mid(0), mid(1)], targets };
    // El nombre ya está abajo; arriba va la losa, que así no tapa a nadie.
    this.banner.t = 0;
    this.view.get(this.special.unit)!.to = this.reachOf(targets);
    this.animate(this.special.unit, 'none');
    audio.sfx('charged');
  }

  private updateSpecial(sp: Special, dt: number): void {
    sp.t += dt;
    const s = SKILLS[sp.action.skill];
    for (const k of this.input.keys) {
      const i = sp.marks.indexOf(null);
      if (k !== 'ok' || i < 0) continue;
      const left = sp.beats[i] - sp.t, gap = i ? sp.beats[i] - sp.beats[i - 1] : 1;
      if (Math.abs(left) <= BEAT) {
        sp.marks[i] = true;
        audio.sfx('beat');
        const own = BEATS[s.id], fx = own?.[i % own.length][1];
        for (const id of sp.targets) {
          if (s.kind !== 'heal') this.view.get(id)!.flash = 1;
          this.fx.play(fx ?? (s.kind === 'heal' ? 'heal' : 'slash'), ...this.spot(id), s.element);
          if (s.element === 'sagrado' && i === sp.beats.length - 1) this.fx.play('sagrado', ...this.spot(id));
        }
        if (s.kind !== 'heal') this.fx.quake(2, 0.1);
      } else if (left > 0 && left <= Math.min(0.35, gap / 2)) {
        // Precipitarse gasta el golpe; aporrear la tecla no sirve.
        sp.marks[i] = false;
        audio.sfx('early');
      }
    }
    sp.marks.forEach((m, i) => { if (m === null && sp.t > sp.beats[i] + BEAT) sp.marks[i] = false; });
    if (sp.t < sp.beats[sp.beats.length - 1] + 0.35) return;
    this.special = null;
    const mine = this.view.get(sp.unit)!;
    if (s.kind === 'physical') Object.assign(mine, { anim: 'move', animT: 0, move: HOME });
    const hit = sp.marks.filter(Boolean).length / sp.beats.length;
    if (hit === 1) {
      this.tally.perfect++;
      audio.sfx('flawless');
      this.popups.push({ x: sp.at[0], y: sp.at[1] - 26, t: 0, text: '¡Perfecto!', color: C.gold, num: false });
    }
    this.events.push(...this.b.perform(sp.action, [], hit));
    this.wait = 0.1;
  }

  /** Losa grabada: las marcas de quien ataca corren por la ranura y hay que pulsar cuando caen en la cazoleta. */
  private drawSpecial(g: CanvasRenderingContext2D): void {
    const sp = this.special;
    if (!sp) return;
    const { x, y, cup } = SLAB, mid = y + 10, glyph = GLYPH[sp.unit] ?? GLYPH.breixo, ramp = SKILLS[sp.action.skill].element === 'fuego' ? R.fire : R.seal;
    g.drawImage((this.slab ??= paintSlab()), x, y);
    const next = sp.marks.indexOf(null), last = sp.marks.lastIndexOf(true), hot = last >= 0 && sp.t - sp.beats[last] < 0.16 + BEAT;
    const near = next >= 0 && Math.abs(sp.beats[next] - sp.t) <= BEAT;
    g.fillStyle = hot ? R.bronze[3] : near ? R.bronze[2] : R.slate[5];
    for (const [dx, dy, w, h] of [[-3, -6, 7, 1], [-3, 6, 7, 1], [-6, -3, 1, 7], [6, -3, 1, 7], [-5, -5, 2, 2], [4, -5, 2, 2], [-5, 4, 2, 2], [4, 4, 2, 2]]) g.fillRect(cup + dx, mid + dy, w, h);
    const stamp = (cx: number, c: string, lit: string) => glyph.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.') return;
      g.fillStyle = ch === 'o' ? lit : c;
      g.fillRect(Math.round(cx) - 3 + i, mid - 3 + j, 1, 1);
    }));
    sp.beats.forEach((at, i) => {
      const px = cup + (at - sp.t) * RUN;
      if (sp.marks[i] !== null || px > x + SLAB.w - 7) return;
      stamp(px, i === next ? ramp[3] : R.slate[5], i === next ? ramp[4] : R.slate[6]);
    });
    if (hot) stamp(cup, R.bronze[3], R.cloth[4]);
    // Una muesca por golpe en el canto de la losa: dorada si acertó, oscura si no.
    const n = sp.beats.length, x0 = x + Math.round(SLAB.w / 2 - n * 3);
    sp.marks.forEach((m, i) => {
      g.fillStyle = INK;
      g.fillRect(x0 + i * 6, y + 21, 5, 4);
      g.fillStyle = m ? R.bronze[3] : m === false ? R.red[1] : R.slate[4];
      g.fillRect(x0 + i * 6 + 1, y + 22, 3, 2);
    });
  }

  private get margins(): { parry: number; dodge: number } {
    return this.o.encounter.teach ? TEACH : { parry: PARRY, dodge: DODGE };
  }

  private slot(i: number): readonly [number, number] {
    return this.stage.slots[Math.min(this.order.length, FIELD_SIZE) === 1 ? 1 : i];
  }

  private spot(id: string): [number, number] {
    const e = this.b.enemies.findIndex((u) => u.id === id);
    if (e >= 0) return this.stage.spot(e);
    const i = this.field.indexOf(id);
    const [x, y] = i >= 0 ? this.slot(i) : this.stage.bench;
    return [x, y - 12];
  }

  /** Dónde se planta quien ataca a estos. Con varios, en medio y un paso atrás. */
  private reachOf(ids: string[]): [number, number] {
    const all = ids.map((id) => this.b.enemies.findIndex((u) => u.id === id)).filter((i) => i >= 0).map((i) => this.stage.before(i));
    if (!all.length) return [240, 110];
    return all.length > 1 ? [Math.max(...all.map((p) => p[0])) + 4, middle(all)[1]] : all[0];
  }

  private popup(id: string, s: string, color: string, dy = 0, num = false): void {
    const [x, y] = this.spot(id);
    this.popups.push({ x: x + (id.includes('#') ? (Math.random() - 0.5) * 12 : 0), y: y + dy, t: 0, text: s, color, num });
  }

  private animate(id: string, anim: View['anim']): void {
    Object.assign(this.view.get(id)!, { anim, animT: 0 });
  }

  /** Reproduce un evento y devuelve cuánto esperar antes del siguiente. */
  private show(e: BattleEvent, next?: BattleEvent): number {
    const v = (id: string) => this.view.get(id)!;
    switch (e.type) {
      case 'act': {
        // El golpe enemigo ya se ha visto llegar.
        if (e.unit.includes('#')) return 0;
        this.acting = e.unit;
        v(e.unit).mp = e.mp;
        if (e.skill && SKILLS[e.skill].beats) return 0.05;
        const turn = e.skill === 'attack' ? (this.turns.set(e.unit, (this.turns.get(e.unit) ?? -1) + 1), this.turns.get(e.unit)!) : 0;
        const m: Move = MOVES[moveOf(e.unit, e.skill, turn)];
        if (e.skill === 'defend') this.animate(e.unit, 'none');
        else if (!e.echo) Object.assign(v(e.unit), { anim: 'move', animT: 0, move: m, to: this.reachOf(e.targets) });
        if (e.skill !== 'attack') this.banner = { text: e.label, t: 1.3 };
        const s = e.skill ? SKILLS[e.skill] : undefined;
        if (s?.summon) {
          audio.sfx('call');
          const [x, y] = e.targets.length > 1 ? this.stage.spot(1) : this.spot(e.targets[0]);
          this.called = { id: s.summon, owner: e.unit, t: e.echo ? CALL.rise : 0, to: [x, y], leaving: !!e.echo };
          const hit = (e.echo ? 0 : CALL.rise) + CALL.dash, kind = s.element === 'agua' ? 'chorro' : s.element!;
          for (const id of e.targets) this.fx.later(hit / 1.2, () => this.fx.play(kind, ...this.spot(id)));
          return hit + 0.25;
        }
        if (e.skill === 'defend') return 0.1;
        const spots = e.targets.map((id) => this.spot(id)), end = lastHit(m), blow = s && (s.kind === 'physical' || s.kind === 'steal'), spell = s && SPELLS[s.id];
        if (!spots.length) return 0.3;
        // Cada golpe del movimiento, con el filo del color del elemento; el elemento estalla con el último. El tiempo del combate corre a 1,2.
        for (const h of m.hits) if (h.fx) this.fx.later(h.t / 1.2, () => {
          const wide = h.fx === 'onda' || h.fx === 'coitelos' || h.fx === 'xiro';
          if (wide || h.fx === 'bruar') this.fx.play(h.fx, ...middle(spots), s?.element, spots);
          else for (const p of spots) this.fx.play(h.fx, ...p, s?.element);
          if (blow) for (const id of e.targets) if (h.t < end) v(id).flash = 0.7;
        });
        if (spell) {
          this.fx.later(end / 1.2, () => { if (spell.once) this.fx.play(spell.fx, ...middle(spots), s.element, spots); else for (const p of spots) this.fx.play(spell.fx, ...p, s.element); });
          return end + spell.land * 1.2;
        }
        const kind = s?.element ? (s.element === 'agua' ? 'chorro' : s.element) : blow ? null : s?.kind === 'status' ? 'status' : 'heal';
        if (kind) this.fx.later(end / 1.2, () => { for (const p of spots) this.fx.play(kind, ...p); });
        return end + (m === MOVES.coitelos ? 0.4 : blow ? 0.06 : s?.element ? 0.35 : 0.08);
      }
      case 'damage': {
        const x = v(e.target);
        x.hp = e.hp;
        x.flash = 1;
        const color = e.poison ? R.moss[4] : e.affinity === 'weak' ? C.weak : e.affinity === 'resist' ? C.dim : C.hurt;
        this.popup(e.target, `${e.amount}`, color, 0, true);
        const note = e.crit ? 'Crítico' : e.affinity === 'weak' ? 'Débil' : e.affinity === 'resist' ? 'Resiste' : e.poison ? 'Veneno' : '';
        if (note) this.popup(e.target, note, color, 10);
        if (!e.target.includes('#')) this.fx.quake(e.crit ? 5 : 3, 0.15);
        return next?.type === 'damage' || next?.type === 'ko' ? 0.07 : 0.5;
      }
      case 'heal':
        v(e.target).hp = e.hp;
        this.popup(e.target, `+${e.amount}`, C.heal, 0, true);
        return 0.5;
      case 'mp':
        v(e.target).mp = e.mp;
        this.popup(e.target, `+${e.amount} MP`, R.blue[3]);
        return 0.5;
      case 'miss':
        this.popup(e.target, 'Falla', C.dim);
        return 0.5;
      case 'status':
        if (e.on) {
          v(e.target).status.add(e.status);
          this.popup(e.target, STATUS[e.status].label, STATUS[e.status].ramp[3], -12);
          return 0.4;
        }
        v(e.target).status.delete(e.status);
        return 0;
      case 'parry':
        v(e.unit).mp = e.mp;
        return 0.05;
      case 'dodge':
        this.popup(e.unit, 'Esquiva', R.blue[3], -10);
        return 0.35;
      case 'brace':
        this.popup(e.unit, 'Aguanta', R.water[5], 12);
        return 0;
      case 'charged':
        this.popup(e.unit, 'Especial', C.low, -14);
        audio.sfx('charged');
        return 0.5;
      case 'stagger':
        this.tally.staggers++;
        this.popup(e.unit, 'Descolocado', R.fire[3], -14);
        audio.sfx('stagger');
        return 0.3;
      case 'phase':
        audio.sfx('crumble');
        this.view.get(e.unit)!.flash = 1;
        this.fx.quake(6, 0.9);
        this.banner = { text: e.text, t: 2.6 };
        return 1.8;
      case 'join':
        this.field.push(e.unit);
        this.view.set(e.unit, { hp: e.hp, shown: e.hp, mp: this.b.unit(e.unit).mp, status: new Set(), flash: 0, anim: 'cast', animT: 0, fade: 1 });
        this.fx.play('sagrado', ...this.spot(e.unit));
        this.banner = { text: `${CHARACTERS[e.unit].name} queda libre y se suma a la lucha`, t: 2.2 };
        return 1.4;
      case 'cover':
        this.popup(e.unit, 'Cubre', C.gold, -12);
        this.animate(e.unit, 'cast');
        return 0.2;
      case 'ko':
        if (!this.b.unit(e.unit).enemy) this.tally.falls++;
        v(e.unit).status.clear();
        audio.sfx(e.unit.includes('#') ? (this.b.unit(e.unit).enemy!.big ? 'crumble' : 'dissolve') : 'ko');
        if (this.called?.owner === e.unit) this.called = null;
        if (e.unit.includes('#')) {
          return this.stage.fall(this.fx, this.b.enemies.findIndex((u) => u.id === e.unit));
        }
        return next?.type === 'damage' ? 0.07 : 0.55;
      case 'revive':
        v(e.unit).hp = e.hp;
        this.popup(e.unit, `+${e.hp}`, C.heal, 0, true);
        return 0.6;
      case 'relief':
      case 'swap':
        this.reserve[this.reserve.indexOf(e.in)] = e.out;
        this.field[e.slot] = e.in;
        this.moves.set(e.slot, { t: 0, out: e.out });
        if (this.called?.owner === e.out) this.called = null;
        this.acting = null;
        audio.sfx('relief');
        if (e.type === 'relief') this.banner = { text: `${CHARACTERS[e.in].name} releva a ${CHARACTERS[e.out].name}`, t: 1.5 };
        return 0.8;
      case 'message':
        if (e.warning) {
          this.stage.warn();
          this.warned = true;
        }
        this.banner = { text: e.text, t: e.warning ? 3 : 1.7 };
        return e.warning ? 1.6 : 0.7;
      case 'end':
        audio.play(null);
        audio.sfx(e.result === 'victory' ? 'win' : 'lose');
        return 1.6;
    }
  }

  // ───────────── Actualización ─────────────

  update(dt: number): void {
    const { keys, mouse } = this.input;
    this.time += dt;
    this.stage.update(dt);
    if (this.phase === 'battle' && !this.b.result) audio.play(this.o.song ?? 'combate');
    else if (this.phase !== 'end' && !this.b?.result) audio.play(null);

    const over = this.hits.find((h) => mouse.x >= h.x && mouse.x < h.x + h.w && mouse.y >= h.y && mouse.y < h.y + h.h);
    if (over && (mouse.moved || mouse.clicked)) over.hover();
    if (over && mouse.clicked) over.click();
    else if (mouse.clicked && !this.menu && this.phase !== 'formation') keys.push('ok');
    this.hits = [];

    if (this.phase === 'dialog') {
      if (this.dialog.update(dt, this.input)) this.afterDialog();
    }
    else if (this.phase === 'formation') this.updateFormation();
    else if (this.phase === 'spoils') this.updateSpoils(dt);
    else if (this.phase === 'end') {
      if (keys.includes('ok')) {
        if (this.result === 'victory') this.o.onWin();
        else this.prepare();
      }
    } else this.updateBattle(dt * (this.input.fast && !this.menu && !this.threat && !this.special ? 3 : 1.2), dt);
    this.fx.update(dt);
  }

  private updateFormation(): void {
    const start = this.order.length;
    for (const k of this.input.keys) {
      if (k === 'left' || k === 'right') this.formIndex = (this.formIndex + (k === 'left' ? -1 : 1) + start + 1) % (start + 1);
      if (k === 'down') this.formIndex = start;
      if (k === 'up' && this.formIndex === start) this.formIndex = start - 1;
      if (k === 'back') this.formMark = -1;
      if (k === 'ok') this.pickFormation();
      audio.sfx(k === 'ok' ? 'ok' : k === 'back' ? 'back' : 'move');
      if (this.phase !== 'formation') return;
    }
  }

  private pickFormation(): void {
    const i = this.formIndex;
    if (i === this.order.length) {
      this.formMark = -1;
      this.begin();
    } else if (this.formMark < 0) this.formMark = i;
    else {
      [this.order[i], this.order[this.formMark]] = [this.order[this.formMark], this.order[i]];
      this.formMark = -1;
    }
  }

  private updateBattle(dt: number, real: number): void {
    // Las paradas se miden en tiempo real, sin acelerar.
    if (this.freeze > 0) {
      this.freeze -= real;
      return;
    }
    if (this.menu) {
      for (const k of this.input.keys) {
        if (!this.menu) break;
        audio.sfx(k === 'ok' ? 'ok' : k === 'back' ? 'back' : 'move');
        if (k === 'up' || k === 'left') this.menu.move(-1);
        if (k === 'down' || k === 'right') this.menu.move(1);
        if (k === 'back') this.menu.back();
        if (k === 'ok') this.menu.pick();
      }
    }
    for (const v of this.view.values()) {
      v.shown += (v.hp - v.shown) * Math.min(1, dt * 9);
      if (Math.abs(v.hp - v.shown) < 0.5) v.shown = v.hp;
      v.flash = Math.max(0, v.flash - dt * 5);
      v.animT += dt;
    }
    if (this.called && (this.called.t += dt) > CALL.end && this.called.leaving) this.called = null;
    for (const p of this.popups) p.t += dt;
    this.popups = this.popups.filter((p) => p.t < 1);
    for (const [slot, m] of this.moves) if ((m.t += dt * 1.6) >= 1) this.moves.delete(slot);
    this.banner.t -= dt;
    for (const e of this.b.enemies) {
      const v = this.view.get(e.id)!;
      if (v.hp <= 0) v.fade = Math.max(0, v.fade - dt * this.stage.fadeSpeed);
    }

    if (this.special) return this.updateSpecial(this.special, real);
    if (this.threat) return this.updateThreat(this.threat, real);
    this.wait -= dt;
    while (this.wait <= 0 && !this.menu && this.phase === 'battle') {
      const e = this.events.shift();
      if (e) {
        this.wait = this.show(e, this.events[0]);
        if (!this.events.length && !this.b.result) this.queue = this.b.upcoming(9);
      } else {
        this.step();
        if (!this.events.length) break;
      }
    }
  }

  // ───────────── Dibujo ─────────────

  /** Todo se pinta en la misma rejilla de 320×180; main.ts la amplía por un factor entero. */
  draw(g: CanvasRenderingContext2D): void {
    g.fillStyle = INK;
    g.fillRect(0, 0, W, H);
    if (this.phase === 'formation') return this.drawFormation(g);
    if (this.phase === 'spoils') return this.drawSpoils(g);
    if (this.phase === 'end') return this.drawEnd(g);

    const [sx, sy] = this.fx.shake;
    g.save();
    g.translate(sx, sy);
    this.stage.back(g);
    if (this.special) g.drawImage(this.shade, 0, 0);
    this.stage.enemies(g, this.o.encounter.enemies.map((_, i) => this.view.get(this.b?.enemies[i].id) as EnemyLook | undefined), this.time);
    this.drawParty(g);
    this.drawThreat(g);
    this.fx.draw(g);
    this.stage.front(g);
    halo(g);
    this.drawSpecial(g);
    g.restore();
    g.fillStyle = INK;
    g.fillRect(0, GROUND, W, H - GROUND);

    if (this.phase === 'battle') this.drawHud(g);
    else this.dialog.draw(g);
  }

  /** Ataque en marcha: postura y sitio. */
  private stance(id: string): ReturnType<typeof posed> {
    const v = this.view.get(id), sp = this.special;
    if (sp?.unit === id) {
      const own = BEATS[sp.action.skill], near = SKILLS[sp.action.skill].kind === 'physical', go = near ? Math.min(1, Math.max(0, (sp.t - 0.2) / 0.3)) : 0;
      const i = sp.marks.lastIndexOf(true), hit = i >= 0 && sp.t - sp.beats[i] < (sp.beats[i + 1] - sp.beats[i] || 1) * 0.65 + 0.04;
      const pose: PoseId = hit && own ? own[i % own.length][0] : near ? (go < 1 ? 'low' : i % 2 ? 'low' : 'windup') : 'pray';
      return { pose, go, up: hit && !near ? 3 : 0, flip: false, seen: 1 };
    }
    return v?.anim === 'move' && v.move ? posed(v.move, v.animT) : null;
  }

  private pose(id: string, i: number): PoseId {
    const v = this.view.get(id), now = this.stance(id);
    if (now) return now.pose;
    if (v) {
      if (v.anim === 'cast' && v.animT < 0.65) return 'cast';
      if (v.anim === 'parry' && v.animT < 0.4) return 'guard';
      if (v.flash > 0) return 'hurt';
      if (v.status.has('defend')) return 'guard';
    }
    return Math.floor(this.time * 1.7 + i * 0.37) % 2 ? 'idle1' : 'idle0';
  }

  private drawParty(g: CanvasRenderingContext2D): void {
    const started = !!this.b && this.view.size > 0;
    const field = started ? this.field : this.order.slice(0, 4);
    const reserve = started ? this.reserve : this.order.slice(4);
    const at = (img: HTMLCanvasElement, x: number, y: number, k = 1) => dissolve(g, img, Math.round(x) - FOOT.x, Math.round(y) - FOOT.y, k);

    reserve.forEach((id, i) => {
      if (!started || this.view.get(id)!.hp > 0) at(this.heroes[id].shade, this.stage.bench[0] + i * 9, this.stage.bench[1] - i * 4);
    });

    if (this.called && this.called.t >= CALL.end) this.drawCalled(g);
    const pointed = this.menu?.top.entries[this.menu.top.index]?.points ?? [];
    field.forEach((id, i) => {
      const v = this.view.get(id), sheet = this.heroes[id];
      let [x, y]: [number, number] = [...this.slot(i)];
      const move = this.moves.get(i);
      if (move) {
        if (this.view.get(move.out)!.hp <= 0) this.drawFallen(g, move.out, x + move.t * 20, y, 1 - move.t);
        else at(this.heroes[move.out].pose.idle0, x + move.t * 40, y, 1 - move.t);
        x += (1 - move.t) ** 2 * 60;
      }
      if (v && v.hp <= 0) { contact(g, x, y, 11, 4); return this.drawFallen(g, id, x, y, 1); }
      const pose = this.pose(id, i), now = this.stance(id);
      if (v && this.acting === id) x -= 7;
      let up = 0;
      if (now && v?.to) {
        x += (v.to[0] - x) * now.go;
        y += (v.to[1] - y) * Math.min(1, now.go);
        up = now.up;
      }
      if (v?.anim === 'dodge' && v.animT < 0.4) {
        x += Math.round(Math.sin((v.animT / 0.4) * Math.PI) * 12);
        y -= Math.round(Math.sin((v.animT / 0.4) * Math.PI) * 5);
      }
      if (pose === 'hurt') x += Math.round(4 * (v?.flash ?? 0));
      const img = now?.flip ? this.turned(id, pose) : sheet.pose[pose], seen = now?.seen ?? 1, foot = now?.flip ? img.width / density(img) - FOOT.x : FOOT.x;
      if (this.stage.wet && !up) mirror(g, img, x, y, foot, FOOT.y, 0.36 * seen);
      contact(g, x, y, up ? 8 : 11, up ? 3 : 4, seen);
      cast(g, img, x, y, foot, FOOT.y, -0.7, 0.3, 0.24 * seen);
      if (v && v.flash > 0.7) at(sheet.white, x, y);
      else if (seen > 0) dissolve(g, img, Math.round(x) - foot, Math.round(y - up) - FOOT.y, seen);
      if (pointed.includes(id)) this.drawPointer(g, x, y - 41);
    });
    if (this.called && this.called.t < CALL.end) this.drawCalled(g);
    if (this.b) this.b.enemies.forEach((u, foe) => { if (pointed.includes(u.id)) this.drawPointer(g, this.stage.spot(foe)[0], this.stage.spot(foe)[1] - (u.enemy!.big ? 30 : 26)); });
  }

  /** La misma postura mirando al otro lado. */
  private turned(id: string, pose: PoseId): HTMLCanvasElement {
    const key = `${id} ${pose}`;
    let c = this.flipped.get(key);
    if (!c) {
      const img = this.heroes[id].pose[pose], [made, g] = canvas(img.width, img.height);
      g.scale(-1, 1);
      g.drawImage(img, -img.width, 0);
      this.flipped.set(key, (c = like(made, img)));
    }
    return c;
  }

  /** Sale de la néboa junto a quien la llama, embiste y se queda detrás a la espera de repetir. */
  private drawCalled(g: CanvasRenderingContext2D): void {
    const c = this.called, slot = c ? this.field.indexOf(c.owner) : -1;
    if (!c || slot < 0) return;
    const [hx, hy] = this.slot(slot), home: [number, number] = [hx + 4, hy - 26], start: [number, number] = [hx - 34, hy - 14];
    const reach: [number, number] = [c.to[0] + 34, c.to[1] + 26];
    let [x, y] = start, k = 1;
    if (c.t < CALL.rise) {
      k = c.t / CALL.rise;
      y += (1 - k) * 16;
    } else {
      const d = (c.t - CALL.rise) / CALL.dash;
      if (d < 1) {
        const q = d * d;
        x += (reach[0] - x) * q;
        y += (reach[1] - y) * q - Math.sin(d * Math.PI) * 12;
      } else if (c.t < CALL.end) {
        [x, y] = reach;
        k = 1 - (c.t - CALL.rise - CALL.dash) / (CALL.end - CALL.rise - CALL.dash);
      } else {
        [x, y] = home;
        y += Math.round(Math.sin(this.time * 2));
        k = Math.min(0.5, (c.t - CALL.end) * 1.5);
      }
    }
    dissolve(g, this.creatures![c.id], Math.round(x) - CREATURE.x, Math.round(y) - CREATURE.y, k);
  }

  private drawPointer(g: CanvasRenderingContext2D, x: number, y: number): void {
    const py = y + (Math.floor(this.time * 4) % 2);
    for (let k = 0; k < 5; k++) {
      g.fillStyle = INK;
      g.fillRect(Math.round(x) - 5 + k, py + k, 11 - k * 2, 2);
    }
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k ? R.bronze[2] : R.bronze[3];
      g.fillRect(Math.round(x) - 3 + k, py + k, 7 - k * 2, 1);
    }
  }

  private drawFallen(g: CanvasRenderingContext2D, id: string, x: number, y: number, k: number): void {
    const img = this.heroes[id].fallen;
    dissolve(g, img, Math.round(x) - (img.width / density(img) - FOOT.y) - 12, Math.round(y) - FOOT.x - 5, k);
  }

  private portrait(g: CanvasRenderingContext2D, u: Unit, x: number, y: number, s: number, frame: string): void {
    const box = (c: string, d: number) => { g.fillStyle = c; g.fillRect(x + d, y + d, s - d * 2, s - d * 2); };
    box(INK, 0);
    box(frame, 1);
    box(u.enemy ? R.seal[0] : R.slate[2], 2);
    const n = s - 4;
    if (u.enemy) this.stage.portrait(g, x + 2, y + 2, n, this.b.enemies.indexOf(u));
    else {
      const [cx, cy] = HEADS[u.id];
      crop(g, this.heroes[u.id].pose.idle0, cx, cy, n, x + 2, y + 2);
    }
  }

  private drawHud(g: CanvasRenderingContext2D): void {
    let x = 3, marked = false;
    this.queue.forEach((u, i) => {
      const size = i === 0 ? 22 : 18, tide = !!u.enemy && this.warned && !marked;
      if (u.enemy) marked = true;
      const blink = Math.floor(this.time * 4) % 2 ? R.water[5] : R.water[4];
      this.portrait(g, u, x, 2, size, tide ? blink : i === 0 ? R.bronze[3] : u.enemy ? R.red[2] : R.slate[4]);
      if (tide) text(g, SKILLS[this.b.nextMove(u)].name, x + size / 2, size + 12, { align: 'center', color: R.water[5], outline: true });
      x += size + 1;
    });

    const boss = this.b.enemies.find((e) => e.enemy!.boss);
    if (boss) {
      const bv = this.view.get(boss.id)!;
      text(g, boss.name, W - 5, 10, { align: 'right', outline: true });
      bar(g, W - 87, 14, 83, bv.shown / boss.stats.hp, R.red);
      [...bv.status].forEach((s, i) => icon(g, STATUS[s].icon, W - 13 - i * 10, 20, STATUS[s].ramp));
    }

    if (this.banner.t > 0) {
      const w = measure(tr(this.banner.text)) + 18;
      panel(g, Math.round((W - w) / 2), 32, w, 17);
      text(g, this.banner.text, W / 2, 44, { align: 'center' });
    }

    for (const p of this.popups) {
      // Bote en dos tiempos y parpadeo al irse.
      if (p.t > 0.8 && Math.floor(p.t * 30) % 2) continue;
      const y = p.y - Math.round(Math.abs(Math.sin(Math.min(1, p.t * 2.4) * Math.PI)) * 11);
      if (p.num) number(g, p.text, p.x, y, p.color);
      else text(g, p.text, p.x, p.y, { align: 'center', color: p.color, outline: true });
    }

    this.drawMenu(g);
    this.drawStatus(g);
  }

  private drawMenu(g: CanvasRenderingContext2D): void {
    panel(g, 1, PANEL_Y, 122, H - PANEL_Y - 1);
    const m = this.menu;
    if (this.special) {
      text(g, SKILLS[this.special.action.skill].name, 8, PANEL_Y + 13, { color: C.gold });
      text(g, 'Enter', 8, PANEL_Y + 27, { color: C.dim });
      text(g, 'En la cazoleta', 42, PANEL_Y + 27, { color: R.blue[3] });
      return;
    }
    if (!m) return this.drawDefence(g);
    const { entries, index, title: name } = m.top;
    const lines = wrap(`${tr(name)}: ${tr(entries[index]?.desc ?? '')}`, 296), h = lines.length * 10 + 7;
    panel(g, 1, PANEL_Y - h, Math.max(...lines.map(measure)) + 14, h);
    lines.forEach((l, i) => {
      const y = PANEL_Y - h + 12 + i * 10;
      text(g, l, 8, y, { raw: true });
      if (i === 0) text(g, `${tr(name)}:`, 8, y, { color: C.gold, raw: true });
    });

    // Con el especial son seis entradas en el mismo hueco. Si hay más, la lista corre.
    const row = entries.length > 5 ? 8 : ROW, first = Math.max(0, Math.min(index - 3, entries.length - 6));
    entries.forEach((e, i) => {
      if (i < first || i >= first + 6) return;
      const y = PANEL_Y + (row < ROW ? 2 : 4) + (i - first) * row, on = i === index;
      if (on) {
        g.fillStyle = R.slate[1];
        g.fillRect(4, y - 1, 116, row);
        cursor(g, 6 + (Math.floor(this.time * 3) % 2), y + 3);
      }
      const color = e.disabled ? C.off : on ? C.gold : e.hot ? (Math.floor(this.time * 4) % 2 ? C.low : R.fire[3]) : C.text;
      text(g, e.label, 14, y + 7, { color });
      if (e.right) text(g, e.right, 118, y + 7, { color: e.disabled ? C.off : C.dim, align: 'right' });
      this.hits.push({ x: 1, y: y - 1, w: 122, h: row, hover: () => (m.top.index = i), click: () => m.pick() });
    });
  }

  /** Mientras llega un golpe, el panel del menú recuerda cómo responder. */
  private drawDefence(g: CanvasRenderingContext2D): void {
    const th = this.threat;
    if (!th) return;
    text(g, SKILLS[th.action.skill].name, 8, PANEL_Y + 13, { color: C.gold });
    const rows = th.brace ? [['Enter', 'Aguantar', R.water[5]]] : [['Enter', 'Parar', R.bronze[3]], ['Esc', 'Esquivar', R.blue[3]]];
    rows.forEach(([key, what, color], i) => {
      text(g, key, 8, PANEL_Y + 27 + i * 11, { color: C.dim });
      text(g, what, 42, PANEL_Y + 27 + i * 11, { color });
    });
  }

  private drawStatus(g: CanvasRenderingContext2D): void {
    const x = 124;
    panel(g, x, PANEL_Y, W - x - 1, H - PANEL_Y - 1);
    const all = [...this.field, ...this.reserve], row = all.length > 5 ? 8 : ROW, top = PANEL_Y + (all.length > 5 ? 3 : 4);
    // Un nombre largo empuja los números y acorta la barra.
    const dx = Math.max(0, ...all.map((id) => measure(tr(this.b.unit(id).name)) - 34));
    all.forEach((id, i) => {
      const u = this.b.unit(id), v = this.view.get(id)!, y = top + i * row, benched = i >= this.field.length;
      const down = v.hp <= 0, now = this.acting === id;
      if (benched) {
        g.fillStyle = R.slate[1];
        g.fillRect(x + 3, y - 1, W - x - 7, row);
      }
      if (now) cursor(g, x + 4, y + 3);
      const low = v.hp / u.stats.hp <= LOW, hot = low && !benched && limitReady(u) && Math.floor(this.time * 4) % 2;
      text(g, v.status.has('nameless') ? '¿…?' : u.name, x + 11, y + 7, { color: down ? C.off : hot ? C.low : now ? C.gold : benched ? C.dim : C.text });
      text(g, `${v.hp}`, x + 64 + dx, y + 7, { align: 'right', color: down ? C.off : low ? C.low : C.text });
      text(g, `/${u.stats.hp}`, x + 65 + dx, y + 7, { color: down ? C.off : C.dim });
      bar(g, x + 86 + dx, y + 1, 40 - dx, v.shown / u.stats.hp, low ? R.red : R.moss.slice(0, 4));
      text(g, `${v.mp}`, x + 140, y + 7, { align: 'right', color: down ? C.off : R.blue[3] });
      bar(g, x + 143, y + 1, 20, v.mp / u.stats.mp, R.blue);
      let sx = x + 165;
      if (down) icon(g, FALLEN_ICON, sx, y - 1, R.red);
      else if (benched) text(g, 'Res.', sx, y + 7, { color: C.dim });
      else for (const s of v.status) {
        icon(g, STATUS[s].icon, sx, y - 1, STATUS[s].ramp);
        sx += 9;
      }
    });
  }

  private drawFormation(g: CanvasRenderingContext2D): void {
    title(g, 'Formación', W / 2, 21);
    text(g, 'Cuatro salen al campo. La reserva releva al primero que caiga.', W / 2, 33, { align: 'center', color: C.dim });
    this.order.forEach((id, i) => {
      const six = this.order.length > 5, w = six ? 51 : 58;
      const x = six ? 2 + i * 53 : 5 + i * 62 + (i > 3 ? 4 : 0), y = 48, h = 72, sel = this.formIndex === i, def = CHARACTERS[id];
      panel(g, x, y, w, h, sel || this.formMark === i);
      g.fillStyle = R.slate[1];
      g.fillRect(x + 4, y + 4, w - 8, 36);
      g.fillStyle = R.slate[2];
      g.fillRect(x + 4, y + 34, w - 8, 6);
      const pose: PoseId = this.formMark === i ? 'cast' : sel && Math.floor(this.time * 1.7) % 2 ? 'idle1' : 'idle0';
      g.save();
      g.beginPath();
      g.rect(x + 3, y + 3, w - 6, 37);
      g.clip();
      blit(g, this.heroes[id].pose[pose], x + Math.round(w / 2) + 3 - FOOT.x, y + 38 - FOOT.y);
      g.restore();
      text(g, i > 3 ? 'Res.' : `${i + 1}`, x + 6, y + 12, { color: i > 3 ? C.gold : C.dim, outline: true });
      const s = statsAt(def, this.o.levels?.[id] ?? this.o.encounter.level, this.o.worn?.[id]);
      text(g, def.name, x + w / 2, y + 50, { align: 'center', color: sel ? C.gold : C.text });
      text(g, def.role, x + w / 2, y + 59, { align: 'center', color: C.dim });
      text(g, `${s.hp} HP`, x + w / 2, y + 68, { align: 'center' });
      this.hits.push({ x, y, w, h, hover: () => (this.formIndex = i), click: () => this.pickFormation() });
    });
    const start = this.order.length, hot = this.formIndex === start;
    panel(g, W / 2 - 34, 139, 68, 18, hot);
    if (hot) cursor(g, W / 2 - 27 + (Math.floor(this.time * 3) % 2), 148);
    text(g, this.o.ready ?? 'Al agua', W / 2, 151, { align: 'center', color: hot ? C.gold : C.text });
    this.hits.push({ x: W / 2 - 34, y: 139, w: 68, h: 18, hover: () => (this.formIndex = start), click: () => this.pickFormation() });
    const help = this.formMark >= 0 ? `Elige con quién cambia ${CHARACTERS[this.order[this.formMark]].name}.` : 'Elige a dos personajes para intercambiarlos.';
    text(g, help, W / 2, 171, { align: 'center', color: C.dim });
  }

  /** Lo que tarda la barra de experiencia en llenarse. */
  private get spoilK(): number { return Math.max(0, Math.min(1, (this.spoilT - 0.5) / 1.4)); }
  private xpNow(n: Gain): number { return n.before + (n.after - n.before) * this.spoilK; }

  private updateSpoils(dt: number): void {
    const levels = () => this.gains.reduce((n, x) => n + levelOf(this.xpNow(x)), 0), was = levels();
    this.spoilT += dt;
    if (this.input.keys.includes('ok')) {
      if (this.spoilK < 1) this.spoilT = 9;
      else return this.o.won ? void (this.phase = 'end') : this.o.onWin();
    }
    if (levels() > was) audio.sfx('level');
  }

  private drawSpoils(g: CanvasRenderingContext2D): void {
    title(g, 'Victoria', W / 2, 22);
    const most = this.o.encounter.party.length ? Math.max(...this.gains.map((n) => n.after - n.before)) : 0;
    text(g, `${most}${tr(' de experiencia')}${tr(this.gains.length > 4 ? ', menos en la reserva' : ' para cada uno')}${this.o.coins ? tr(`   ${this.o.coins} monedas`) : ''}`, W / 2, 35, { align: 'center', color: C.dim, raw: true });
    const h = Math.min(28, Math.floor(122 / this.gains.length));
    this.gains.forEach((n, i) => {
      const y = 42 + i * h, xp = this.xpNow(n), lv = levelOf(xp), up = lv > n.from;
      panel(g, 16, y, 288, h - 1, up);
      // Con cinco o seis, cada uno en una sola línea.
      const tight = h < 26;
      face(g, n.id, 22, y + (tight ? 2 : 4), Math.min(18, h - (tight ? 5 : 9)));
      text(g, CHARACTERS[n.id].name, 47, y + 12);
      text(g, `Nivel ${lv}`, tight ? 102 : 47, y + (tight ? 12 : 22), { color: up ? C.gold : C.dim });
      bar(g, tight ? 144 : 100, y + 7, tight ? 50 : 74, ratio(xp), R.bronze);
      if (up && !tight) text(g, '¡Sube de nivel!', 100, y + 22, { color: C.gold });
      if (this.spoilK >= 1) n.learned.forEach((s, j) => text(g, `Aprende ${SKILLS[s].name}`, 297, y + 12 + j * 10, { align: 'right', color: R.blue[3] }));
      else if (up && tight) text(g, '¡Sube de nivel!', 297, y + 12, { align: 'right', color: C.gold });
    });
    if (this.spoilK >= 1) text(g, 'Enter: seguir', W / 2, 175, { align: 'center', color: C.gold });
  }

  private drawEnd(g: CanvasRenderingContext2D): void {
    const won = this.result === 'victory';
    title(g, won ? this.o.won!.title : this.o.defeat.title, W / 2, 74, { ramp: won ? R.cloth : R.red });
    const standing = this.b.party.filter(alive).map((u) => u.name);
    text(g, won ? `En pie: ${standing.join(', ')}.` : this.o.defeat.sub, W / 2, 94, { align: 'center', color: C.dim });
    text(g, won ? 'Enter: seguir' : 'Enter: volver a intentarlo', W / 2, 122, { align: 'center', color: C.gold });
  }
}
