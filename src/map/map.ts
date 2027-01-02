import { tr } from '../ui/lang';
import { blocked, LANDING, TILE, VILLAGE, type Dir, type Loot, type MapDef, type Prop } from '../data/village';
import type { Line } from '../data/script';
import { AH, AW, makeFog } from '../scenes/backdrop';
import { bayer, blit, canvas, density, INK, multiply, R, rgb, wash } from '../scenes/pixels';
import type { Scene } from '../scenes/scene';
import { bloom, cast, clouds, contact, Darkness, halo, mirror, shafts, vignette } from '../scenes/light';
import { low } from '../scenes/quality';
import { drawFog, drawSplashes, Motes, Rain } from '../scenes/weather';
import { heroSheet } from '../scenes/sprites';
import { WOLF, wolfSheet } from '../scenes/wolf';
import { Dialog } from '../ui/dialog';
import { C, cursor, panel, questMark, text } from '../ui/draw';
import { title } from '../ui/capitals';
import { audio } from '../audio/audio';
import type { SongId } from '../audio/songs';
import type { SoundId } from '../audio/sounds';
import { GEAR } from '../data/gear';
import { progress, type QuestId } from '../data/quests';
import { past } from '../data/regions';
import { ITEMS } from '../data/items';
import { members, type World } from '../save';
import { dress } from '../scenes/people';
import type { Input } from '../ui/input';
import { PartySheet } from '../ui/party';
import { ShopSheet } from '../ui/shop';
import { stall, type ShopId } from '../data/shops';
import { Minimap, type Mark } from './minimap';
import { soulGround, soulTint } from './souls';
import { measure } from '../ui/pixelfont';
import { paintGround, paintLadenBoat, paintLitter, paintProp, paintRock, paintTree, paintWall, TREE } from './scenery';
import { WALK, walkSheet, type WalkSheet } from './walkers';

type G = CanvasRenderingContext2D;
/** Un paso de guion: se actualiza cada fotograma y devuelve true al terminar. */
export type Task = (dt: number) => boolean;
export type Script = Generator<Task, void, void>;

export interface Actor { id: string; x: number; y: number; dir: Dir; walk: number; hidden: boolean }

const SPEED = 66;
export const RUN = 92;
const REACH = 24;
/** Separación entre los que van en fila. */
const GAP = 19;
/** Siluetas que se reutilizan para los muertos de la visión. */
const DEAD = ['medamo', 'camala', 'reburro', 'aunia'];
/** Los compañeros, por su nombre en los diálogos. */
const CAST: Record<string, string> = { Sabela: 'sabela', Eira: 'eira', Xabarín: 'xabarin', Artai: 'artai', Pincheroto: 'pincheroto', Cernu: 'cernu' };
const DIRS: Record<Dir, [number, number]> = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

/** Mapa de la aldea: movimiento, cámara, conversaciones y escenas guionizadas. */
export class MapScene implements Scene {
  readonly player: Actor;
  readonly actors = new Map<string, Actor>();
  goal = '';
  /** Lo que ocurre al examinar a alguien o algo. */
  readonly touch = new Map<string, () => Script>();
  /** Escenas que saltan al cruzar una línea hacia el este, una sola vez y en orden. */
  readonly zones: { x: number; run: () => Script }[] = [];
  /** De paseo, fuera de la historia: pelea todo el grupo. */
  roaming = false;
  song: SongId = 'aldea';
  /** 0 = despejado, 1 = no se ve a tres pasos. */
  fog = 0.25;
  /** Con el grupo reunido la cámara baja un poco: el cuadro de texto no tapa a los de atrás. */
  low = false;
  vision = 0;
  card: { title: string; sub: string; t: number } | null = null;
  boat: { x: number; y: number; laden: boolean } | null = null;
  litter: { x: number; y: number } | null = null;
  wolves: { x: number; y: number }[] = [];
  /** Tendido en el agua, sin pie. */
  adrift: { id: string; x: number; y: number } | null = null;
  /** Tendido en tierra. */
  fallen: { id: string; x: number; y: number } | null = null;
  /** Luces sueltas que flotan sobre la noche. */
  orbs: { x: number; y: number; r: number; color: 'fire' | 'seal' | 'blue' }[] = [];
  private lying: Record<string, HTMLCanvasElement> = {};
  /** Rayo de luz por el suelo, de punto en punto. */
  ray: { x: number; y: number }[] = [];
  /** Puntos examinables que no son ni vecinos ni objetos del mapa. */
  spots: { id: string; x: number; y: number; half: number }[] = [];
  private sheet: PartySheet | ShopSheet | null = null;
  /** Guarda la partida sin mover el punto de la historia. */
  persist?: () => void;
  /** Sitios donde alguien se planta y no deja pasar: lo dice y se vuelve atrás. */
  bars: { x: number; y: number; w: number; h: number; lines: Line[]; when?: () => boolean }[] = [];
  private mini: Minimap;
  private whistled = false;
  /** Rondan el mapa y pelean al tocar al grupo. Con `calm` no persiguen, atraviesan lo que haya y siguen su vuelta tras el encuentro. */
  prowlers: { a: Actor; path: { x: number; y: number }[]; run: () => Script; calm?: number; sight?: number; speed?: number; keep?: boolean }[] = [];
  /** Encargo en marcha, debajo del objetivo. */
  errand = '';
  /** Quien tiene algo que pedir: se ve en el plano y con una marca encima. */
  calls: { x: number; y: number }[] = [];
  /** Quien da un encargo. Sale en el plano desde que se llega, y hasta que se acaba. */
  givers: { quest: QuestId; who: { x: number; y: number; hidden?: boolean } }[] = [];
  /** Lo que pasa mientras se pasea. */
  ticks: ((dt: number) => void)[] = [];
  /** Salidas y sitios donde pasa algo al pisarlos. `r`: a qué distancia. `once`: solo la primera vez. */
  doors: { x: number; y: number; r?: number; once?: boolean; run: () => Script }[] = [];
  /** Rayos a punto de caer: `t` son los segundos que faltan; por debajo de cero, ya han caído. */
  bolts: { x: number; y: number; t: number }[] = [];
  /** Temblor que queda, en segundos. */
  quake = 0;
  /** Opción elegida en la última pregunta. */
  answer = 0;
  private question: { text: string; options: string[]; index: number } | null = null;
  /** Casillas inundadas ahora mismo. */
  flood = '';
  /** Luces fijas, además de la tea. */
  lights: { x: number; y: number; r: number }[] = [];
  private night: Darkness | null = null;
  /** Breixo va sin compañía, aunque el grupo siga siendo suyo. */
  alone = false;
  /** Por dónde ha pasado Breixo, del punto más viejo al más nuevo: sobre esas huellas camina el grupo. */
  private trail: { x: number; y: number; dir: Dir }[] = [];
  private marching = false;
  /** Punto que sigue la cámara; sin él, al protagonista. */
  look: { x: number; y: number } | null = null;

  /** Los que no se giran al hablarles. */
  readonly fixed = new Set<string>();

  private script: Script | null = null;
  private task: Task | null = null;
  private dialog: Dialog | null = null;
  private cam = { x: 0, y: 0 };
  private t = 0;

  private ground: HTMLCanvasElement;
  private stride = 0;
  private sheets: Record<string, WalkSheet> = {};
  private props: Record<string, ReturnType<typeof paintProp>> = {};
  private trees = [1, 2, 3, 4].map((n) => paintTree(n));
  private walls = [1, 2, 3].map((s) => [paintWall(s, false), paintWall(s + 9, true)]);
  private rocks: HTMLCanvasElement[][];
  private laden = paintLadenBoat();
  private litterImg = paintLitter();
  private wolf = wolfSheet();
  private rain = new Rain(70, AH);
  private motes: Motes;
  private mist = [makeFog(384, 60, R.slate[4], 0.5, 13), makeFog(384, 60, R.slate[4], 0.5, 17)];

  constructor(private input: Input, private def: MapDef = VILLAGE, readonly world: World | null = null, id = '') {
    if (world) dress(world.worn);
    this.rocks = [1, 2, 3, 4].map((n) => [paintRock(n, false, !!def.dark, !!(def.dark || def.deep)), paintRock(n + 5, true, !!def.dark)]);
    if (def.hue?.rock) this.rocks = this.rocks.map((r) => r.map((c) => wash(c, def.hue!.rock!, 0.8)));
    // Un bosque quemado no lo está por igual: queda algún árbol verde.
    if (def.hue?.tree) this.trees = this.trees.map((c, i) => (i === 2 ? c : multiply(wash(c, def.hue!.tree!, 0.85), i ? '#6d5a58' : '#9a7a68')));
    if (def.dark) this.night = new Darkness(this.indoors ? '#29324e' : '#394a76');
    this.ground = this.land();
    const wild = def.grid.some((r) => r.includes('T'));
    this.motes = def.deep ? new Motes('soul', 40) : def.dark ? new Motes(wild ? 'fly' : 'dust', wild ? 22 : 34) : new Motes('leaf', 13);
    this.player = this.add('breixo', def.start.x, def.start.y);
    for (const n of def.npcs) this.add(n.id, n.x, n.y, n.dir);
    for (const p of def.props) this.props[p.kind] ??= paintProp(p.kind);
    this.props.chest = paintProp('chest');
    this.props.stoneboat = paintProp('stoneboat');
    if (def.deep) {
      this.rocks = this.rocks.map((r) => r.map((c, i) => soulTint(c, i ? 0.6 : 0, i ? 3.4 : 0.5)));
      for (const k of Object.keys(this.props)) this.props[k] = { ...this.props[k], img: soulTint(this.props[k].img, 0.4, 6) };
    }
    if (def.stall) this.openStall(def.stall);
    if (def.way) this.prop({ id: 'milladoiro', kind: 'milladoiro', ...def.way, solid: [11, 9] });
    this.mini = new Minimap(def, id && world ? world.seen : null, id);
    this.snap();
  }

  /** El suelo pintado; el del Alén, ya con sus tonos y con el borde de cada camino marcado. */
  private land(): HTMLCanvasElement {
    const c = paintGround(this.def), hue = this.def.hue?.ground;
    return this.def.deep ? soulGround(this.def, c) : hue ? wash(c, hue, 0.62) : c;
  }

  /** El puesto del Afiador: carro, farol y él delante. */
  private openStall({ x, y, shop }: NonNullable<MapDef['stall']>): void {
    this.prop({ id: 'stall', kind: 'stall', x, y, solid: [36, 14] });
    this.add('afiador', x + 4, y + 7, 'down');
    this.lights.push({ x: x + 36, y: y - 36, r: 62 });
    const visit = function* (this: MapScene): Script {
      const flags = this.world!.flags, been = `afiador-${shop}`;
      if (!flags.includes(been)) {
        flags.push(been);
        yield this.say(stall(shop as ShopId).hello);
      }
      this.sheet = new ShopSheet(this.world!, shop as ShopId);
    }.bind(this);
    this.touch.set('stall', visit);
    this.touch.set('afiador', visit);
  }

  // ───────────── Guion ─────────────

  /** `key` distingue a varios con el mismo aspecto. */
  add(id: string, x: number, y: number, dir: Dir = 'down', key = id): Actor {
    this.sheets[id] ??= walkSheet(id);
    const a: Actor = { id, x, y, dir, walk: 0, hidden: false };
    this.actors.set(key, a);
    return a;
  }

  actor(id: string): Actor { return this.actors.get(id)!; }
  /** Quita un objeto: ni se ve ni estorba. */
  take(prop: string): void { this.def = { ...this.def, props: this.def.props.filter((p) => p.id !== prop) }; }

  /** Cambia unas casillas, y con ellas el suelo pintado. */
  redraw(grid: readonly string[]): void {
    this.def = { ...this.def, grid };
    this.ground = this.land();
    this.mini.redraw(this.def);
  }

  /** Pregunta con opciones; lo elegido queda en `answer`. */
  ask(question: string, ...options: string[]): Task {
    let open = false;
    return () => {
      if (!open) {
        this.question = { text: question, options, index: 0 };
        open = true;
        return false;
      }
      const q = this.question!, { keys, mouse } = this.input, over = options.findIndex((_, i) => mouse.y >= 149 + i * 10 && mouse.y < 159 + i * 10);
      if (over >= 0 && (mouse.moved || mouse.clicked)) q.index = over;
      for (const k of keys) {
        if (k === 'up' || k === 'down') {
          q.index = (q.index + (k === 'up' ? -1 : 1) + options.length) % options.length;
          audio.sfx('move');
        }
      }
      if (!keys.includes('ok') && !(mouse.clicked && over >= 0)) return false;
      this.answer = q.index;
      this.question = null;
      audio.sfx('ok');
      return true;
    };
  }

  /** La cámara salta, sin viaje. */
  cut(x: number, y: number): void { this.cam = { x: this.clampX(x), y: this.clampY(y) }; }
  /** Añade un objeto al mapa. */
  prop(o: Prop): void {
    this.props[o.kind] ??= paintProp(o.kind);
    this.def = { ...this.def, props: [...this.def.props, o] };
  }

  play(s: Script): void {
    this.script = s;
    this.task = null;
    this.next();
  }

  /** Se hace de noche, salvo en torno a estas luces. */
  nightfall(dark: number, ...lights: { x: number; y: number; r: number }[]): void {
    this.def = { ...this.def, dark };
    this.night = new Darkness('#394a76');
    this.motes = new Motes('fly', 22);
    this.lights = lights;
  }

  private next(): void {
    const r = this.script!.next();
    if (r.done) this.script = this.task = null;
    else this.task = r.value;
  }

  /** Después del final cada uno anda por su lado: solo habla quien está. */
  private heardFrom(lines: Line[]): Line[] {
    const w = this.world;
    if (!w || !past(w.at, 'aviso')) return lines;
    const here = (name?: string) => { const id = name && CAST[name]; return !id || id in w.xp || this.actors.get(id)?.hidden === false; };
    return lines.flatMap((l) => (here(l.who) ? [l] : l.or && here(l.or) ? [{ ...l, who: l.or }] : []));
  }

  say(said: Line[]): Task {
    const lines = this.heardFrom(said);
    let open = false;
    return (dt) => {
      if (!open) {
        this.dialog = new Dialog(lines);
        open = true;
        return false;
      }
      if (!this.dialog!.update(dt, this.input)) return false;
      this.dialog = null;
      return true;
    };
  }

  // ───────────── Hallazgos ─────────────

  private get loot(): Loot[] { return this.world ? (this.def.loot ?? []).filter((l) => !this.world!.flags.includes(l.id)) : []; }

  /** Mete algo en el zurrón y lo cuenta. */
  give({ item, gear }: Pick<Loot, 'item' | 'gear'>): Task {
    const w = this.world!, lines: Line[] = [];
    if (item) {
      w.items[item[0]] = (w.items[item[0]] ?? 0) + item[1];
      lines.push({ text: `Encuentras ${ITEMS[item[0]].name}${item[1] > 1 ? ` ×${item[1]}` : ''}.` });
    }
    if (gear && !w.owned.includes(gear)) {
      w.owned.push(gear);
      lines.push({ text: `Encuentras ${GEAR[gear].name}. ${GEAR[gear].desc}` }, { text: 'Puedes ponértelo desde la ficha del grupo.' });
    } else if (gear) lines.push({ text: `Encuentras ${GEAR[gear].name}. Ya tenías uno igual, así que lo dejas.` });
    audio.sfx('found');
    return this.say(lines);
  }

  private *open(l: Loot): Script {
    this.world!.flags.push(l.id);
    yield this.give(l);
    this.persist?.();
  }

  wait(s: number): Task { return (dt) => (s -= dt) <= 0; }

  /** Camina en línea recta, sin colisiones: el guion elige rutas libres. */
  walk(a: Actor, x: number, y: number, speed = 40): Task {
    return (dt) => {
      const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), s = speed * dt;
      if (d <= s) {
        a.x = x;
        a.y = y;
        a.walk = 0;
        return true;
      }
      a.x += (dx / d) * s;
      a.y += (dy / d) * s;
      a.walk += s;
      a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      return false;
    };
  }

  /** Lleva un valor hasta su destino en `s` segundos. */
  tween(from: number, to: number, s: number, set: (v: number) => void): Task {
    let t = 0;
    return (dt) => {
      t = Math.min(1, t + dt / s);
      set(from + (to - from) * t);
      return t >= 1;
    };
  }

  all(...tasks: Task[]): Task {
    const done = tasks.map(() => false);
    return (dt) => {
      tasks.forEach((t, i) => (done[i] ||= t(dt)));
      return done.every(Boolean);
    };
  }

  showCard(name: string, sub: string, seconds: number): Task {
    this.card = { title: name, sub, t: 0 };
    return (dt) => {
      this.card!.t += dt;
      if (this.card!.t < seconds && !this.input.keys.includes('ok') && !(this.input.mouse.clicked && this.card!.t > 0.5)) return false;
      this.card = null;
      return true;
    };
  }

  // ───────────── Actualización ─────────────

  /** ¿Se puede estar aquí de pie? */
  free(x: number, y: number): boolean { return !blocked(x, y, this.solids(), this.def, this.flood); }

  private solids(): Prop[] {
    const list: Prop[] = [...this.actors.values()].filter((a) => a !== this.player && !a.hidden && !this.prowlers.some((o) => o.a === a)).map((a) => ({ id: a.id, kind: 'rock', x: a.x, y: a.y, solid: [5, 6] }));
    for (const l of this.loot) if (l.kind === 'chest') list.push({ id: l.id, kind: 'chest', x: l.x, y: l.y, solid: [10, 8] });
    if (this.boat) list.push({ id: 'boat', kind: 'stoneboat', x: this.boat.x, y: this.boat.y, solid: [34, 12] });
    return list;
  }

  /** Lo examinable más cercano hacia donde mira el protagonista. */
  private target(): { id: string; x: number; y: number; loot?: Loot } | null {
    const p = this.player, [fx, fy] = DIRS[p.dir];
    const all = [
      ...[...this.actors].filter(([, a]) => a !== p && !a.hidden).map(([id, a]) => ({ id, x: a.x, y: a.y, half: 0 })),
      ...this.def.props.filter((o) => o.solid || o.kind === 'net').map((o) => ({ id: o.id, x: o.x, y: o.y, half: o.solid?.[0] ?? 10 })),
      ...(this.boat ? [{ id: 'boat', x: this.boat.x, y: this.boat.y, half: 30 }] : []),
      ...this.spots,
      ...this.loot.map((l) => ({ id: l.id, x: l.x, y: l.y, half: l.kind === 'chest' ? 10 : 2, loot: l })),
    ].filter((o) => 'loot' in o || this.touch.has(o.id));
    let best = null, min = REACH;
    for (const o of all) {
      // Distancia al borde del objeto, no a su centro.
      const dx = Math.sign(o.x - p.x) * Math.max(0, Math.abs(o.x - p.x) - o.half), dy = o.y - 4 - p.y, d = Math.hypot(dx, dy);
      if (d < min && (d < 9 || dx * fx + dy * fy > 0)) { min = d; best = o; }
    }
    return best;
  }

  get walking(): boolean { return !this.task && !this.sheet; }

  update(dt: number): void {
    this.t += dt;
    this.quake = Math.max(0, this.quake - dt);
    audio.play(this.song);
    this.listen(dt);
    for (const b of this.bolts) b.t -= dt;
    this.bolts = this.bolts.filter((b) => b.t > -0.22);
    this.rain.update(dt);
    this.motes.update(dt);
    if (this.sheet) {
      if (this.sheet.update(dt, this.input)) this.undress();
      return;
    }
    if (this.task) {
      if (this.task(dt)) this.next();
    } else {
      this.control(dt);
      if (!this.script && !this.sheet) for (const f of this.ticks) f(dt);
      if (!this.script && !this.sheet && this.prowl(dt)) return;
      const door = !this.script && !this.sheet && this.doors.find((d) => Math.hypot(d.x - this.player.x, d.y - this.player.y) < (d.r ?? 11));
      if (door) {
        this.player.walk = 0;
        if (door.once) this.doors = this.doors.filter((d) => d !== door);
        this.play(door.run());
      } else if (!this.script && !this.sheet && this.player.x >= this.zones[0]?.x) {
        this.player.walk = 0;
        this.play(this.zones.shift()!.run());
      }
    }
    this.track();
    this.mini.reveal(this.player.x, this.player.y);
    if (this.input.map) this.mini.hidden = !this.mini.hidden;
    this.whistle();
    // Se dibuja un paso por fotograma, antes de que haga falta.
    ['breixo', ...this.company].some((id) => (this.sheets[id] ??= walkSheet(id)).warm());
    const f = this.look ?? this.player, k = Math.min(1, dt * 5);
    this.cam.x += (this.clampX(f.x) - this.cam.x) * k;
    this.cam.y += (this.clampY(f.y + (this.low ? 22 : 0)) - this.cam.y) * k;
  }

  /** Cierra la ficha y vuelve a dibujar a quien haya cambiado de ropa. */
  private undress(): void {
    this.sheet = null;
    this.refresh();
    this.persist?.();
  }
  refresh(): void {
    dress(this.world!.worn);
    for (const id of Object.keys(this.world!.xp)) if (this.sheets[id]) this.sheets[id] = walkSheet(id);
  }

  /** Al Afiador se le oye el chifre antes de verlo. */
  private whistle(): void {
    const s = this.def.stall, d = s ? Math.hypot(s.x - this.player.x, s.y - this.player.y) : 1e9;
    if (!this.whistled && d < 190 && !this.script) { this.whistled = true; audio.sfx('chifre'); }
    if (d > 420) this.whistled = false;
  }

  /** Ronda y persecución. Devuelve true si alguien alcanza al grupo. */
  private prowl(dt: number): boolean {
    // Corriendo se oye al grupo de más lejos.
    const p = this.player, solids = this.solids(), loud = p.walk && this.input.run ? 1.45 : 1;
    for (const o of this.prowlers) {
      const a = o.a, d = Math.hypot(p.x - a.x, p.y - a.y), chase = !o.calm && d < (o.sight ?? 64) * loud;
      if (d < 13) {
        p.walk = 0;
        if (!o.calm && !o.keep) this.prowlers = this.prowlers.filter((x) => x !== o);
        this.play(o.run());
        return true;
      }
      const to = chase ? p : o.path[1], dx = to.x - a.x, dy = to.y - a.y, n = Math.hypot(dx, dy) || 1, s = (o.calm ?? (chase ? o.speed ?? 44 : (o.speed ?? 40) / 2)) * dt;
      if (!chase && n < 3) o.path.push(o.path.shift()!);
      const nx = a.x + (dx / n) * s, ny = a.y + (dy / n) * s, x0 = a.x, y0 = a.y;
      if (o.calm || !blocked(nx, a.y, solids, this.def, this.flood)) a.x = nx;
      if (o.calm || !blocked(a.x, ny, solids, this.def, this.flood)) a.y = ny;
      const moved = Math.hypot(a.x - x0, a.y - y0);
      if (!chase && moved < s * 0.3) o.path.push(o.path.shift()!);
      a.walk = moved ? a.walk + moved : 0;
      a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    return false;
  }

  // ───────────── El grupo, en fila ─────────────

  private get company(): string[] { return this.world && !this.alone ? members(this.world).filter((id) => id !== 'breixo') : []; }

  /** Al aparecer en un sitio, la fila se tiende por suelo libre a su espalda. */
  private lineUp(): void {
    const p = this.player, S = 8, steps = Math.ceil((GAP * 5) / S) + 1, solids = this.solids(), key = (x: number, y: number) => `${x},${y}`;
    type Node = { x: number; y: number; n: number; from: Node | null };
    const seen = new Set([key(0, 0)]), queue: Node[] = [{ x: 0, y: 0, n: 0, from: null }], [fx, fy] = DIRS[p.dir];
    let best = queue[0], top = -Infinity;
    for (const c of queue) {
      const score = c.n * 10 - (c.x * fx + c.y * fy) * 2 - Math.abs(c.x * fy) - Math.abs(c.y * fx);
      if (score > top) { top = score; best = c; }
      if (c.n < steps) for (const [dx, dy] of Object.values(DIRS)) {
        const x = c.x + dx, y = c.y + dy;
        if (seen.has(key(x, y)) || blocked(p.x + x * S, p.y + y * S, solids, this.def, this.flood)) continue;
        seen.add(key(x, y));
        queue.push({ x, y, n: c.n + 1, from: c });
      }
    }
    this.trail = [];
    for (let c: Node | null = best; c; c = c.from) {
      const to: Node = c.from ?? c, dx = to.x - c.x, dy = to.y - c.y;
      this.trail.push({ x: p.x + c.x * S, y: p.y + c.y * S, dir: dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : dy > 0 ? 'down' : p.dir });
    }
  }

  /** Apunta las huellas. Un salto grande no es un paseo: se vuelve a formar. */
  private track(): void {
    const p = this.player, last = this.trail[this.trail.length - 1], d = last ? Math.hypot(p.x - last.x, p.y - last.y) : Infinity;
    this.marching = d > 0.05 && d < 24;
    if (d >= 24) this.lineUp();
    else if (d > 0.05) {
      this.trail.push({ x: p.x, y: p.y, dir: p.dir });
      if (this.trail.length > 400) this.trail.splice(0, 100);
    }
  }

  /** Sitio en la fila de un compañero. */
  slot(id: string): { x: number; y: number; dir: Dir } {
    const last = this.trail[this.trail.length - 1], n = this.company.indexOf(id);
    if (!last || Math.hypot(this.player.x - last.x, this.player.y - last.y) >= 24) this.lineUp();
    // Quien aún no es del grupo se pone al final.
    let left = GAP * (n < 0 ? this.company.length + 1 : n + 1), at = this.trail[this.trail.length - 1];
    for (let i = this.trail.length - 2; i >= 0 && left > 0; i--) {
      const b = this.trail[i], d = Math.hypot(at.x - b.x, at.y - b.y);
      if (d >= left) { const k = left / d; return { x: at.x + (b.x - at.x) * k, y: at.y + (b.y - at.y) * k, dir: b.dir }; }
      left -= d;
      at = b;
    }
    return { ...at };
  }
  /** Sale de la fila y pasa a ser uno más del guion. */
  callOut(id: string, dir: Dir): Actor { const { x, y } = this.slot(id); return this.add(id, x, y, dir); }
  /** Vuelven a la fila. */
  *rejoin(who: Actor[], speed = 60): Script {
    yield this.all(...who.map((a) => { const s = this.slot(a.id); return this.walk(a, s.x, s.y, speed); }));
    for (const a of who) a.hidden = true;
  }

  private clampX(x: number): number { return Math.max(0, Math.min(this.def.w - AW, x - AW / 2)); }
  private clampY(y: number): number { return Math.max(0, Math.min(this.def.h - AH, y - AH / 2 - 8)); }
  snap(): void { this.trail = []; this.cam = { x: this.clampX(this.player.x), y: this.clampY(this.player.y) }; }

  private control(dt: number): void {
    const { held, mouse, keys } = this.input, p = this.player;
    if (this.world && keys.includes('back')) {
      p.walk = 0;
      this.sheet = new PartySheet(this.world, !!this.persist && !this.world.trial);
      audio.sfx('ok');
      return;
    }
    const target = this.target();
    const onTarget = target && Math.abs(mouse.x + this.cam.x - target.x) < 24 && Math.abs(mouse.y + this.cam.y - target.y + 10) < 26;
    if (target && (keys.includes('ok') || (mouse.clicked && onTarget))) {
      if (target.loot) {
        p.walk = 0;
        this.play(this.open(target.loot));
        return;
      }
      audio.sfx('ok');
      const other = this.actors.get(target.id);
      if (other && !this.fixed.has(target.id)) other.dir = p.dir === 'left' ? 'right' : p.dir === 'right' ? 'left' : p.dir === 'up' ? 'down' : 'up';
      p.walk = 0;
      this.play(this.touch.get(target.id)!());
      return;
    }
    let dx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), dy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    if (!dx && !dy && mouse.down) {
      dx = mouse.x + this.cam.x - p.x;
      dy = mouse.y + this.cam.y - p.y + 8;
      if (Math.hypot(dx, dy) < 5) dx = dy = 0;
    }
    const d = Math.hypot(dx, dy);
    if (!d) {
      p.walk = 0;
      return;
    }
    if (Math.abs(dx) !== Math.abs(dy)) p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    const run = this.input.run, s = (run ? RUN : SPEED) * dt, nx = p.x + (dx / d) * s, ny = p.y + (dy / d) * s, solids = this.solids();
    const bar = this.bars.find((b) => nx > b.x && nx < b.x + b.w && ny > b.y && ny < b.y + b.h && (!b.when || b.when()));
    if (bar) {
      const bx = p.x - (dx / d) * 10, by = p.y - (dy / d) * 10, dir = p.dir;
      p.walk = 0;
      this.play((function* (this: MapScene): Script {
        yield this.say(bar.lines);
        if (!blocked(bx, by, solids, this.def, this.flood)) yield this.walk(p, bx, by, 60);
        p.dir = dir;
      }).call(this));
      return;
    }
    // Cada eje por separado, para resbalar por las paredes.
    if (!blocked(nx, p.y, solids, this.def, this.flood)) p.x = nx;
    if (!blocked(p.x, ny, solids, this.def, this.flood)) p.y = ny;
    p.walk += s;
    if ((this.stride += s) > (run ? 20 : 14)) {
      this.stride = 0;
      audio.sfx(this.footing(p.x, p.y));
    }
  }

  // ───────────── Sonido ─────────────

  private heard = 0;
  /** Fondo del sitio: cambia con lo cerca que estén el agua y la lumbre. */
  private listen(dt: number): void {
    if ((this.heard -= dt) > 0) return;
    this.heard = 0.25;
    const { def, player: p } = this, cave = this.indoors;
    if (def.deep) return audio.ambience({ wind: 0.7, room: 1 });
    const near = (d: number, reach: number) => Math.max(0, 1 - d / reach);
    let water = 1e9;
    const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE);
    for (let y = -9; y <= 9; y++) for (let x = -11; x <= 11; x++) if ('~w'.includes(def.grid[ty + y]?.[tx + x] ?? '.')) water = Math.min(water, Math.hypot(x, y) * TILE);
    const fire = Math.max(0, ...def.props.filter((o) => o.kind === 'hearth').map((o) => near(Math.hypot(o.x - p.x, o.y - p.y), 130)));
    const sea = def.waterline < def.h ? 0.35 + 0.65 * near(def.waterline - p.y, 260) : 0;
    audio.ambience(cave ? { drips: 1, wind: 0.25, river: near(water, 120) * 0.6, fire, room: 1 } : { rain: def.dusk ? 0 : 1, sea, river: sea ? 0 : near(water, 170), wind: sea ? 0.15 : 0.35, fire });
  }
  /** Bajo techo de roca: el monte de noche también es oscuro, pero está al aire. */
  private get indoors(): boolean { return !!this.def.dark && this.def.grid.some((r) => r.includes('%')); }
  private footing(x: number, y: number): SoundId {
    const c = this.def.grid[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? '.';
    if ('wmn~'.includes(c)) return 'charco';
    return '_=#'.includes(c) || this.def.deep || this.indoors ? 'pedra' : c === '.' || c === 'T' ? 'herba' : 'step';
  }

  // ───────────── Dibujo ─────────────

  draw(g: G): void {
    if (this.sheet) return this.sheet.draw(g);
    const shake = this.quake > 0 ? Math.round(Math.sin(this.t * 70) * Math.min(3, this.quake * 4)) : 0;
    const ox = Math.round(this.cam.x) + shake, oy = Math.round(this.cam.y);
    g.drawImage(this.ground, -ox, -oy);
    this.drawSea(g, ox, oy);
    if (this.flood) this.drawFlood(g, ox, oy);
    if (this.ray.length) this.drawRay(g, ox, oy);

    const items: { y: number; draw: () => void }[] = [];
    const put = (img: HTMLCanvasElement, x: number, y: number, ax: number, ay: number, sort = y) => {
      const sx = Math.round(x) - ax - ox, sy = Math.round(y) - ay - oy;
      if (sx < AW && sy < AH && sx + img.width > 0 && sy + img.height > 0) items.push({ y: sort, draw: () => blit(g, img, sx, sy) });
    };
    this.def.grid.forEach((row, ty) => [...row].forEach((c, tx) => {
      const x = tx * TILE, y = (ty + 1) * TILE, n = (tx * 7 + ty * 13) % 12;
      if (c === '#') put(this.walls[n % 3][this.def.grid[ty + 1]?.[tx] === '#' ? 0 : 1], x, y, 0, 26);
      if (c === '%') put(this.rocks[(tx * 5 + ty * 3) % 4][(this.def.grid[ty + 1]?.[tx] ?? '%') === '%' ? 0 : 1], x, y, 0, 26);
      if (c === 'T') put(this.trees[n % 4], x + 8 + (n % 5) - 2, y - (n % 3), TREE.x, TREE.y);
    }));
    for (const p of this.def.props) {
      const a = this.props[p.kind];
      if (p.solid) { const sh = this.shade(p.kind, a.img.width); put(sh, p.x + 3, p.y, sh.width >> 1, sh.height >> 1, -1); }
      put(a.img, p.x, p.y, a.ox, a.oy, p.solid ? p.y : 0);
      if (p.kind === 'hut' && !this.night) items.push({ y: p.y + 0.1, draw: () => this.drawSmoke(g, p.x - ox, p.y - 72 - oy) });
      if (p.kind === 'lamp' && this.lights.some((l) => l.x === p.x)) items.push({ y: p.y + 0.1, draw: () => this.drawFlame(g, p.x - ox, p.y - 17 - oy) });
      if (p.kind === 'stall') items.push({ y: p.y + 0.1, draw: () => this.drawSparks(g, p.x + 34 - ox, p.y - 18 - oy) });
      if (p.kind === 'blaze') items.push({ y: p.y + 0.1, draw: () => this.drawBlaze(g, p, ox, oy) });
      if (p.kind === 'hearth') items.push({ y: p.y + 0.1, draw: () => this.drawFire(g, p.x - ox, p.y - 8 - oy) });
    }
    for (const l of this.loot) {
      if (l.kind === 'chest') put(this.props.chest.img, l.x, l.y, this.props.chest.ox, this.props.chest.oy);
      else this.drawGlint(g, l, ox, oy, items);
    }
    if (this.boat) put(this.boat.laden ? this.laden : this.props.stoneboat.img, this.boat.x, this.boat.y + Math.sin(this.t * 1.6), 38, 22, this.boat.y);
    if (this.litter) put(this.litterImg, this.litter.x, this.litter.y, 10, 30);
    const figures = [...this.actors.values()].filter((a) => !a.hidden);
    if (!this.player.hidden && !this.adrift) this.company.forEach((id, i) => {
      if (this.actors.get(id)?.hidden === false) return;
      this.sheets[id] ??= walkSheet(id);
      // Cada cual lleva su paso; quietos, todos a la vez.
      const at = this.slot(id);
      // De arriba abajo irían uno encima de otro: se abren a los lados.
      if (at.dir === 'up' || at.dir === 'down') at.x += (i % 2 ? -1 : 1) * 6;
      figures.push({ id, x: at.x, y: at.y, dir: at.dir, walk: this.marching ? this.player.walk + 1 + (i + 1) * 11 : 0, hidden: false });
    });
    for (const a of figures) {
      const img = this.sheets[a.id].frame(a.dir, a.walk), sx = Math.round(a.x) - ox, sy = Math.round(a.y) - oy;
      if (sx > -40 && sx < AW + 40 && sy > -10 && sy < AH + 50) items.push({ y: a.y - 0.5, draw: () => {
        // Al ponerse el sol, la sombra se estira hacia el este.
        if (this.def.dusk) cast(g, img, sx, sy, WALK.x, WALK.y, -1.5, 0.42, 0.3);
        else if (!this.night) cast(g, img, sx, sy, WALK.x, WALK.y, -0.5, 0.3, 0.2);
        if (this.footing(a.x, a.y) === 'charco' || (!this.def.dusk && this.footing(a.x, a.y) === 'pedra')) mirror(g, img, sx, sy, WALK.x, WALK.y, 0.4);
        contact(g, sx, sy, 8, 3);
      } });
      put(this.departed(a) ? this.soul(img) : img, a.x, a.y, WALK.x, WALK.y);
    }
    if (this.adrift) {
      const { id, x, y } = this.adrift, img = (this.lying[id] ??= heroSheet(id).fallen);
      put(img, x, y + Math.sin(this.t * 1.3) * 1.5, img.width / density(img) / 2, img.height / density(img) / 2, y);
    }
    if (this.fallen) {
      const { id, x, y } = this.fallen, img = (this.lying[id] ??= heroSheet(id).fallen);
      put(img, x, y, img.width / density(img) / 2, img.height / density(img) / 2, y);
    }
    this.wolves.forEach((w, i) => put(this.wolf.pose[Math.floor(this.t * 4 + i) % 2 ? 'idle0' : 'idle1'], w.x, w.y, WOLF.x, WOLF.y));
    if (this.vision > 0.3 && !this.def.deep && this.sheets.medamo) for (let i = 0; i < 26; i++) {
      // Los muertos, en pie dentro del agua y mirando tierra adentro.
      const x = LANDING.x - 200 + ((i * 53) % 400), y = this.def.waterline + 14 + ((i * 29) % 50);
      put(this.sheets[DEAD[i % DEAD.length]].ghost, x, y + Math.sin(this.t + i) * 1.5, WALK.x, WALK.y);
    }
    items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());

    if (!this.night && !this.def.deep) clouds(g, ox, oy, this.t, this.def.dusk ? 0.12 : 0.24);
    if (!this.night && !this.def.deep && !this.def.dusk) drawSplashes(g, this.t, 16, 0, Math.max(1, Math.min(AH, this.def.waterline - 6 - oy)), ox, oy);
    // Las luciérnagas alumbran solas; el polvo solo se ve donde hay luz.
    if (!this.motes.glows) this.motes.draw(g, ox, oy);
    if (this.def.dusk) this.drawDusk(g);
    if (this.night) this.drawNight(g, ox, oy);
    if (this.motes.glows) this.motes.draw(g, ox, oy);
    this.orbs.forEach((o, i) => this.drawOrb(g, o, i, ox, oy));
    for (const b of this.bolts) this.drawBolt(g, b, ox, oy);
    if (!this.task) {
      for (const c of this.calls) this.drawCall(g, Math.round(c.x) - ox, Math.round(c.y) - oy);
      for (const c of this.asking()) if (c.open) this.drawCall(g, Math.round(c.x) - ox, Math.round(c.y) - oy, true);
    }
    const near = !this.task && this.target();
    if (near && near.loot?.kind !== 'glint') this.drawPrompt(g, Math.round(this.player.x) - ox, Math.round(this.player.y) - 36 - oy);

    if (this.vision > 0) this.drawVision(g);
    else if (!this.night && !this.def.deep) {
      const rows = this.def.dusk ? 0 : Math.min(low() ? 1 : 9, Math.round(this.fog * 7));
      for (let i = 0; i < rows; i++) drawFog(g, this.mist[i % 2], AH - 34 - i * 26 - (oy % 26) * 0.4, this.t * (6 + i * 2) + ox + i * 90);
      if (!this.def.dusk) this.rain.draw(g);
    }

    if (!this.night && !this.def.deep && this.vision <= 0) shafts(g, this.t, this.def.dusk ? 0.42 : 0.24);
    vignette(g);
    halo(g);
    if (this.goal && !this.task) {
      panel(g, 2, 2, measure(tr(this.goal)) + 14, 17);
      text(g, this.goal, 9, 14);
    }
    if (this.errand && !this.task) {
      const y = this.goal ? 20 : 2;
      panel(g, 2, y, measure(tr(this.errand)) + 14, 17, true);
      text(g, this.errand, 9, y + 12, { color: C.gold });
    }
    const map = this.mini.hidden ? 0 : Math.min(36, this.def.grid.length) + 8;
    if (map && !this.task) this.mini.draw(g, AW - 5, 5, this.player, this.marks(), this.t);
    if (this.world && !this.task) text(g, 'Esc: grupo', AW - 5, 12 + map, { align: 'right', color: C.dim, outline: true });
    this.dialog?.draw(g);
    if (this.question) this.drawQuestion(g, this.question);
    if (this.card) this.drawCard(g, this.card);
  }

  /** En el Alén solo tienen color los vivos, Cernu y quien está trabajando. */
  private departed(a: Actor): boolean { return !!this.def.deep && a !== this.player && !['cernu', 'afiador'].includes(a.id) && (a.id === 'breixo' || !(a.id in this.world!.xp)); }
  private souls = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  private soul(img: HTMLCanvasElement): HTMLCanvasElement {
    let c = this.souls.get(img);
    if (!c) this.souls.set(img, (c = soulTint(img, 2, 7)));
    return c;
  }

  /** Encargos sin acabar de este sitio, y dónde está quien los da. */
  private asking(): { x: number; y: number; open: boolean }[] {
    const flags = this.world?.flags ?? [];
    return this.givers.map(({ quest, who }) => ({ x: who.x, y: who.y, hidden: who.hidden, how: progress(flags, quest) })).filter((c) => !c.hidden && c.how !== 'done').map((c) => ({ x: c.x, y: c.y, open: c.how === 'open' }));
  }

  /** Lo que se señala en el plano: el puesto, los cofres, las salidas y quien da un encargo. */
  private marks(): Mark[] {
    return [
      ...this.loot.filter((l) => l.kind === 'chest').map((l) => ({ x: l.x, y: l.y, color: R.bronze[2] })),
      ...this.def.props.filter((o) => o.kind === 'light' || o.kind === 'cave' || o.kind === 'dolmen').map((o) => ({ x: o.x, y: o.y, color: R.blue[3] })),
      ...this.calls.map((c) => ({ x: c.x, y: c.y, color: R.bronze[3], blink: true })),
      ...(this.def.way ? [{ x: this.def.way.x, y: this.def.way.y, color: R.red[3] }] : []),
      ...(this.def.stall ? [{ x: this.def.stall.x, y: this.def.stall.y, color: R.fire[3], blink: true }] : []),
      ...this.asking().map((c) => ({ x: c.x, y: c.y, color: '', quest: c.open ? 'open' as const : 'new' as const })),
    ];
  }

  private drawQuestion(g: G, q: NonNullable<MapScene['question']>): void {
    // Las opciones se apoyan en el borde de abajo; con cuatro, la pregunta sube.
    const n = q.options.length, first = 172 - (n - 1) * 10 + (n > 3 ? 2 : 0);
    panel(g, 1, 122, AW - 2, 57);
    text(g, q.text, 10, n > 3 ? 133 : 137, { color: C.gold });
    q.options.forEach((o, i) => {
      if (i === q.index) cursor(g, 12 + (Math.floor(this.t * 3) % 2), first - 4 + i * 10);
      text(g, o, 22, first + i * 10, { color: i === q.index ? C.gold : C.text });
    });
  }

  /** ¿Hay un puente sobre el agua en este punto? */
  private deck(x: number, y: number): boolean { return '=#'.includes(this.def.grid[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? '~'); }

  private drawSea(g: G, ox: number, oy: number): void {
    const top = this.def.waterline - 5 - oy;
    if (top > AH) return;
    const tide = Math.sin(this.t * 0.8) * 3;
    for (let sx = 0; sx < AW; sx += 2) {
      const x = sx + ox;
      if (this.deck(x, this.def.waterline + 4)) continue;
      const y = Math.round(top - 1 + tide + Math.sin(x * 0.045) * 3 + Math.sin(x * 0.17 + this.t) * 0.8);
      g.fillStyle = R.water[2];
      g.fillRect(sx, y, 2, Math.max(1, top + 7 - y));
      g.fillStyle = R.water[5];
      g.fillRect(sx, y, 2, 1);
      if ((x >> 1) % 3) { g.fillStyle = R.water[4]; g.fillRect(sx, y + 1, 2, 1); }
      // Dos olas más por detrás, y el brillo que la última dejó en la arena.
      for (const [d, c, s] of [[11, R.water[4], 0.031], [23, R.water[3], 0.027]] as const) {
        const w = Math.sin(x * s + d + this.t * 0.5) + Math.sin(x * 0.13 + d) * 0.5;
        if (w > -0.35) { g.fillStyle = c; g.fillRect(sx, Math.round(top + d + tide * 0.7 + Math.sin(x * 0.05 + d) * 3), 2, 1); }
      }
      if (tide < 0 && (x >> 1) % 4) { g.fillStyle = R.cloth[1]; g.fillRect(sx, Math.round(top + 1 + Math.sin(x * 0.045) * 3 - 1), 2, 1); }
    }
    for (let i = 0; i < 60; i++) {
      const wx = (i * 97 + this.t * (4 + (i % 5))) % this.def.w, wy = this.def.waterline + 8 + ((i * 41) % 70);
      if (Math.sin(this.t * 1.4 + i * 2) < -0.2 || this.deck(wx, wy) || this.deck(wx + 12, wy)) continue;
      g.fillStyle = R.water[wy < this.def.waterline + 36 ? 3 : 2];
      g.fillRect(Math.round(wx) - ox, wy - oy, 5 + (i % 9), 1);
    }
  }

  /** Un destello de un píxel, un instante cada pocos segundos. */
  private drawGlint(g: G, l: Loot, ox: number, oy: number, items: { y: number; draw: () => void }[]): void {
    const k = (this.t * 0.45 + l.x * 0.013) % 1;
    if (k > 0.16) return;
    const x = Math.round(l.x) - ox, y = Math.round(l.y) - 2 - oy, wide = k > 0.05 && k < 0.11;
    items.push({ y: l.y, draw: () => {
      g.fillStyle = R.slate[6];
      if (wide) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillRect(x + dx, y + dy, 1, 1);
      g.fillStyle = R.cloth[4];
      g.fillRect(x, y, 1, 1);
    } });
  }

  private drawFlood(g: G, ox: number, oy: number): void {
    this.def.grid.forEach((row, ty) => [...row].forEach((c, tx) => {
      const x = tx * TILE - ox, y = ty * TILE - oy;
      if (!this.flood.includes(c) || x < -TILE || y < -TILE || x > AW || y > AH) return;
      g.fillStyle = R.water[1];
      g.fillRect(x, y, TILE, TILE);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = R.water[i % 2 ? 2 : 3];
        const w = 5 + ((tx + i) % 3) * 2, dx = Math.round((tx * 7 + i * 5 + this.t * 5) % (TILE - w));
        g.fillRect(x + dx, y + 2 + i * 4, w, 1);
      }
    }));
  }

  /** La última luz: oro por el oeste y sombra malva por el este. */
  private drawDusk(g: G): void {
    if (!this.warm) {
      const s = g.createLinearGradient(0, 0, AW, 0);
      s.addColorStop(0, '#ffdca6');
      s.addColorStop(0.55, '#f3b69c');
      s.addColorStop(1, '#b897ba');
      this.warm = s;
    }
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = this.warm;
    g.fillRect(0, 0, AW, AH);
    g.restore();
  }
  private warm: CanvasGradient | null = null;

  /** El rayo: un hilo claro con polvo que lo recorre. */
  private drawRay(g: G, ox: number, oy: number): void {
    for (let i = 1; i < this.ray.length; i++) {
      const a = this.ray[i - 1], b = this.ray[i], n = Math.round(Math.hypot(b.x - a.x, b.y - a.y)), ux = (b.x - a.x) / n, uy = (b.y - a.y) / n;
      for (let k = 0; k < n; k++) {
        const x = Math.round(a.x + ux * k) - ox, y = Math.round(a.y + uy * k) - oy - 6;
        if (x < -4 || y < -4 || x > AW + 4 || y > AH + 4) continue;
        for (let w = -3; w <= 3; w++) {
          const px = x + (uy ? w : 0), py = y + (ux ? w : 0);
          if (Math.abs(w) > 1 && bayer(px, py) > 0.62 - Math.abs(w) * 0.14) continue;
          g.fillStyle = R.fire[w === 0 ? 4 : Math.abs(w) === 1 ? 3 : 2];
          if (w === 0 && (k + Math.floor(this.t * 40)) % 23 < 3) g.fillStyle = '#ffffff';
          g.fillRect(px, py, 1, 1);
        }
      }
    }
  }

  /** La tea de Breixo y las demás luces, sobre la noche. */
  private drawNight(g: G, ox: number, oy: number): void {
    const flick = Math.floor(this.t * 7) % 3 ? 0 : 1;
    this.night!.draw(g, [
      { x: this.player.x - ox, y: this.player.y - 10 - oy, r: Math.round(this.def.dark! * 1.45) + flick },
      ...this.lights.map((l) => ({ x: l.x - ox, y: l.y - oy, r: Math.round(l.r * 1.5) + flick, color: this.indoors ? '#ffcf96' : '#ffc27c' })),
      ...this.orbs.map((o) => ({ x: o.x - ox, y: o.y - oy, r: 34, color: o.color === 'fire' ? '#ffb060' : '#8fe0c8' })),
    ]);
    for (const l of this.lights) bloom(g, l.x - ox, l.y - 6 - oy, Math.round(l.r * 0.8), '#ff9a40', 0.2);
  }

  private shades: Record<string, HTMLCanvasElement> = {};
  /** Sombra de un objeto en el suelo, de su mismo ancho. */
  private shade(kind: string, w: number): HTMLCanvasElement {
    if (this.shades[kind]) return this.shades[kind];
    const h = Math.max(8, Math.round(w * 0.3)), [c, s] = canvas(w + 4, h);
    s.fillStyle = R.moss[0];
    if (this.def.deep || !this.def.grid.some((r) => r.includes('.'))) s.fillStyle = INK;
    for (let y = 0; y < h; y++) for (let x = 0; x < c.width; x++) { const k = 1.25 - ((x - c.width / 2) / (c.width / 2)) ** 2 - ((y - h / 2) / (h / 2)) ** 2; if (k > 0.2) { s.globalAlpha = k > 0.6 ? 0.55 : 0.3; s.fillRect(x, y, 1, 1); } }
    return (this.shades[kind] = c);
  }

  /** Humo que se filtra por la paja y se lleva el viento. */
  private drawSmoke(g: G, x: number, y: number): void {
    for (let i = 0; i < 9; i++) {
      const k = (this.t * 0.22 + i / 9) % 1, r = 1 + k * 5, cx = Math.round(x - k * k * 26 + Math.sin(this.t + i * 2) * 2), cy = Math.round(y - k * 34);
      g.fillStyle = R.slate[k < 0.5 ? 4 : 5];
      for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) if (dx * dx + dy * dy < r * r && (1 - k) * 0.55 > bayer(cx + dx, cy + dy)) g.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }

  private drawFire(g: G, x: number, y: number): void {
    const f = Math.floor(this.t * 8) % 4, r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
    bloom(g, x, y - 2, 40 + f, '#ff7a2c', 0.34);
    r(R.fire[0], -5, -2, 10, 4);
    r(R.fire[1], -4, -6 - (f % 2), 7, 7);
    r(R.fire[2], -2 + (f % 3) - 1, -9 + (f % 2), 3, 8);
    r(R.fire[3], -1, -4, 3, 5);
    r(R.fire[4], 0, -1, 1, 2);
    // Chispas que suben y se apagan.
    for (let i = 0; i < 6; i++) { const k = (this.t * 0.6 + i / 6) % 1; if (k < 0.85) r(R.fire[k < 0.4 ? 3 : k < 0.65 ? 2 : 1], Math.round(Math.sin(this.t * 2 + i * 2.4) * (2 + k * 6)), Math.round(-9 - k * 24), 1, 1); }
  }

  /** Llamas por todo el hueco que cierran. */
  private drawBlaze(g: G, p: Prop, ox: number, oy: number): void {
    const [hw, deep] = p.solid ?? [16, 10], cols = Math.max(2, Math.round(hw / 6)), rows = Math.max(1, Math.round(deep / 14));
    bloom(g, p.x - ox, p.y - deep / 2 - 8 - oy, 54 + (Math.floor(this.t * 8) % 3), '#ff7a2c', 0.4);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = Math.round(p.x - hw + ((i + 0.5) * hw * 2) / cols) - ox, y = Math.round(p.y - deep + ((j + 1) * deep) / rows) - oy, f = Math.floor(this.t * 9 + i * 2.7 + j * 1.9) % 4, h = 15 + ((i * 7 + j * 5) % 9) + (f % 3) * 2;
      for (const [c, w, k, dx] of [[R.fire[0], 9, 0.72, 0], [R.fire[1], 7, 1, f > 2 ? 1 : 0], [R.fire[2], 5, 0.74, f % 2 ? -1 : 0], [R.fire[3], 3, 0.42, 0]] as const) for (let v = 0; v < h * k; v++) {
        const u = Math.max(1, Math.round(w * (1 - v / (h * k)) ** 0.7));
        g.fillStyle = c;
        g.fillRect(x - (u >> 1) + dx + Math.round(Math.sin(v * 0.5 + this.t * 8 + i) * (v / h) * 2), y - v, u, 1);
      }
    }
  }

  /** El cerco avisa y se cierra; luego cae. */
  private drawBolt(g: G, b: MapScene['bolts'][number], ox: number, oy: number): void {
    const x = Math.round(b.x) - ox, y = Math.round(b.y) - oy;
    if (b.t > 0) {
      const r = 9 + Math.min(1.2, b.t) * 13, n = 44;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        g.fillStyle = (i + Math.floor(this.t * 14)) % 4 < 2 ? R.fire[3] : R.fire[4];
        g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.55), 1, 1);
      }
      return;
    }
    let px = x + 14, py = -4;
    for (let i = 1; py < y; i++) {
      const ny = Math.min(y, py + 9), nx = ny === y ? x : Math.round(x + 14 * (1 - ny / Math.max(1, y)) + (((i * 37) % 13) - 6));
      for (const [c, w] of [['#8fb8ff', 3], ['#ffffff', 1]] as const) for (let v = py; v < ny; v++) { g.fillStyle = c; g.fillRect(Math.round(px + ((nx - px) * (v - py)) / (ny - py)) - (w >> 1), v, w, 1); }
      px = nx;
      py = ny;
    }
    bloom(g, x, y, 46, '#bcd4ff', 0.7);
  }

  /** Una luz que flota y respira. */
  private drawOrb(g: G, o: MapScene['orbs'][number], i: number, ox: number, oy: number): void {
    const ramp = o.color === 'seal' ? R.seal : o.color === 'blue' ? [R.blue[0], R.blue[1], R.blue[2], R.blue[3], R.cloth[4]] : R.fire;
    const x = Math.round(o.x - ox + Math.sin(this.t * 0.9 + i * 1.7) * 3), y = Math.round(o.y - oy + Math.sin(this.t * 1.3 + i * 2.1) * 3), r = o.r + (Math.sin(this.t * 3 + i) > 0.6 ? 1 : 0);
    if (x < -r || y < -r || x > AW + r || y > AH + r) return;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const k = 1 - Math.hypot(dx, dy) / r;
      if (k <= 0 || k * 1.5 < bayer(x + dx, y + dy)) continue;
      g.fillStyle = ramp[Math.min(4, Math.floor(k * 5.5))];
      g.fillRect(x + dx, y + dy, 1, 1);
    }
  }

  /** La rueda del Afiador: un chorro de chispas a ratos, y el farol que se mece. */
  private drawSparks(g: G, x: number, y: number): void {
    if (this.t % 2.6 > 1.5) return;
    for (let i = 0; i < 12; i++) {
      const k = (this.t * 1.9 + i / 12) % 1, dx = k * (12 + (i % 4) * 5), dy = -k * (10 + (i % 3) * 6) + k * k * 26;
      g.fillStyle = R.fire[k < 0.35 ? 4 : k < 0.65 ? 3 : 2];
      g.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1);
    }
  }

  private drawFlame(g: G, x: number, y: number): void {
    const f = Math.floor(this.t * 8) % 3;
    [[R.fire[1], -2, -3, 4, 4], [R.fire[2], -1, -5 - (f % 2), 3, 5], [R.fire[3], -1 + (f > 1 ? 1 : 0), -4, 1, 4]].forEach(([c, dx, dy, w, h]) => { g.fillStyle = c as string; g.fillRect(x + (dx as number), y + (dy as number), w as number, h as number); });
  }

  /** Alguien tiene algo que pedir: una hoja doblada que flota sobre su cabeza. */
  /** Exclamación: pide algo. Interrogación azul: espera a que vuelvas. */
  private drawCall(g: G, x: number, y: number, open = false): void { questMark(g, x, y - 40 + Math.round(Math.sin(this.t * 3) * 1.5), open); }

  private drawPrompt(g: G, x: number, y: number): void {
    const py = y - 8 + (Math.floor(this.t * 3) % 2);
    g.fillStyle = INK;
    g.fillRect(x - 5, py - 6, 11, 11);
    g.fillRect(x - 2, py + 5, 5, 2);
    g.fillStyle = R.cloth[4];
    g.fillRect(x - 4, py - 5, 9, 9);
    g.fillRect(x - 1, py + 4, 3, 1);
    g.fillStyle = R.wood[0];
    for (const dx of [-2, 0, 2]) g.fillRect(x + dx, py - 1, 1, 1);
  }

  private veil: Uint32Array | null = null;
  /** El otro lado visto un momento: la misma escena, reducida a los tonos del sello. */
  private drawVision(g: G): void {
    const ramp = (this.veil ??= new Uint32Array([INK, R.slate[0], ...R.seal].map((c) => { const [r, gg, b] = rgb(c); return (255 << 24) | (b << 16) | (gg << 8) | r; })));
    const W = AW * 2, H = AH * 2, img = g.getImageData(0, 0, W, H), d = new Uint32Array(img.data.buffer), n = ramp.length, row = new Float32Array(4);
    for (let y = 0, i = 0; y < H; y++) {
      const shift = 0.06 * Math.sin(y * 0.06 - this.t * 2.4) * n - 0.5;
      for (let x = 0; x < 4; x++) row[x] = bayer(x, y >> 1);
      for (let x = 0; x < W; x++, i++) {
        const b = row[(x >> 1) & 3];
        if (b > this.vision) continue;
        const c = d[i], l = ((c & 255) * 0.3 + ((c >> 8) & 255) * 0.55 + ((c >> 16) & 255) * 0.15) * (1.15 / 255), k = (l * n + shift + b) | 0;
        d[i] = ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
      }
    }
    g.putImageData(img, 0, 0);
  }

  private drawCard(g: G, card: NonNullable<MapScene['card']>): void {
    g.fillStyle = INK;
    g.fillRect(0, 0, AW, AH);
    if (card.t < 0.4) return;
    title(g, card.title, AW / 2, 84);
    if (card.t > 1) text(g, card.sub, AW / 2, 106, { align: 'center', color: C.dim });
  }
}
