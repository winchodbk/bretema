import { blocked, LANDING, TILE, VILLAGE, type Dir, type Loot, type MapDef, type Prop } from '../data/village';
import type { Line } from '../data/script';
import { AH, AW, makeFog } from '../scenes/backdrop';
import { bayer, blit, canvas, density, INK, R, rgb } from '../scenes/pixels';
import type { Scene } from '../scenes/scene';
import { drawFog, drawSplashes, Motes, Rain } from '../scenes/weather';
import { heroSheet } from '../scenes/sprites';
import { WOLF, wolfSheet } from '../scenes/wolf';
import { Dialog } from '../ui/dialog';
import { C, cursor, panel, text } from '../ui/draw';
import { title } from '../ui/capitals';
import { audio } from '../audio/audio';
import type { SongId } from '../audio/songs';
import type { SoundId } from '../audio/sounds';
import { GEAR } from '../data/gear';
import { ITEMS } from '../data/items';
import { members, type World } from '../save';
import { dress } from '../scenes/people';
import type { Input } from '../ui/input';
import { PartySheet } from '../ui/party';
import { measure } from '../ui/pixelfont';
import { paintGround, paintLadenBoat, paintLitter, paintProp, paintRock, paintTree, paintWall, TREE } from './scenery';
import { WALK, walkSheet, type WalkSheet } from './walkers';

type G = CanvasRenderingContext2D;
/** Un paso de guion: se actualiza cada fotograma y devuelve true al terminar. */
export type Task = (dt: number) => boolean;
export type Script = Generator<Task, void, void>;

export interface Actor { id: string; x: number; y: number; dir: Dir; walk: number; hidden: boolean }

const SPEED = 66;
const REACH = 24;
/** Separación entre los que van en fila. */
const GAP = 13;
/** Siluetas que se reutilizan para los muertos de la visión. */
const DEAD = ['medamo', 'camala', 'reburro', 'aunia'];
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
  private lying: HTMLCanvasElement | null = null;
  /** Puntos examinables que no son ni vecinos ni objetos del mapa. */
  spots: { id: string; x: number; y: number; half: number }[] = [];
  private sheet: PartySheet | null = null;
  /** Rondan el mapa y pelean al tocar al grupo. Con `calm` no persiguen, atraviesan lo que haya y siguen su vuelta tras el encuentro. */
  prowlers: { a: Actor; path: { x: number; y: number }[]; run: () => Script; calm?: number }[] = [];
  /** Salidas y sitios donde pasa algo al pisarlos. `r`: a qué distancia. `once`: solo la primera vez. */
  doors: { x: number; y: number; r?: number; once?: boolean; run: () => Script }[] = [];
  /** Temblor que queda, en segundos. */
  quake = 0;
  /** Opción elegida en la última pregunta. */
  answer = 0;
  private question: { text: string; options: string[]; index: number } | null = null;
  /** Casillas inundadas ahora mismo. */
  flood = '';
  /** Luces fijas, además de la tea. */
  lights: { x: number; y: number; r: number }[] = [];
  private night: { c: HTMLCanvasElement; g: G; spots: Map<number, HTMLCanvasElement> } | null = null;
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

  constructor(private input: Input, private def: MapDef = VILLAGE, readonly world: World | null = null) {
    if (world) dress(world.worn);
    this.rocks = [1, 2, 3, 4].map((n) => [paintRock(n, false, !!def.dark, !!(def.dark || def.deep)), paintRock(n + 5, true, !!def.dark)]);
    if (def.dark) {
      const [c, g] = canvas(AW, AH);
      this.night = { c, g, spots: new Map() };
    }
    this.ground = paintGround(def);
    const wild = def.grid.some((r) => r.includes('T'));
    this.motes = def.deep ? new Motes('soul', 40) : def.dark ? new Motes(wild ? 'fly' : 'dust', wild ? 22 : 34) : new Motes('leaf', 13);
    this.player = this.add('breixo', def.start.x, def.start.y);
    for (const n of def.npcs) this.add(n.id, n.x, n.y, n.dir);
    for (const p of def.props) this.props[p.kind] ??= paintProp(p.kind);
    this.props.chest = paintProp('chest');
    this.props.stoneboat = paintProp('stoneboat');
    this.snap();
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
    this.ground = paintGround(this.def);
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

  private next(): void {
    const r = this.script!.next();
    if (r.done) this.script = this.task = null;
    else this.task = r.value;
  }

  say(lines: Line[]): Task {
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
      lines.push({ text: `Encuentras ${GEAR[gear].name}. ${GEAR[gear].desc}` }, { text: 'Puedes ponértelo desde la ficha del grupo, con Esc.' });
    }
    audio.sfx('found');
    return this.say(lines);
  }

  private *open(l: Loot): Script {
    this.world!.flags.push(l.id);
    yield this.give(l);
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
      if (this.card!.t < seconds && !this.input.keys.includes('ok')) return false;
      this.card = null;
      return true;
    };
  }

  // ───────────── Actualización ─────────────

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

  update(dt: number): void {
    this.t += dt;
    this.quake = Math.max(0, this.quake - dt);
    audio.play(this.song);
    this.listen(dt);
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
    // Se dibuja un paso por fotograma, antes de que haga falta.
    ['breixo', ...this.company].some((id) => (this.sheets[id] ??= walkSheet(id)).warm());
    const f = this.look ?? this.player, k = Math.min(1, dt * 5);
    this.cam.x += (this.clampX(f.x) - this.cam.x) * k;
    this.cam.y += (this.clampY(f.y + (this.low ? 22 : 0)) - this.cam.y) * k;
  }

  /** Cierra la ficha y vuelve a dibujar a quien haya cambiado de ropa. */
  private undress(): void {
    this.sheet = null;
    dress(this.world!.worn);
    for (const id of Object.keys(this.world!.xp)) if (this.sheets[id]) this.sheets[id] = walkSheet(id);
  }

  /** Ronda y persecución. Devuelve true si alguien alcanza al grupo. */
  private prowl(dt: number): boolean {
    const p = this.player, solids = this.solids();
    for (const o of this.prowlers) {
      const a = o.a, d = Math.hypot(p.x - a.x, p.y - a.y), chase = !o.calm && d < 64;
      if (d < 13) {
        p.walk = 0;
        if (!o.calm) this.prowlers = this.prowlers.filter((x) => x !== o);
        this.play(o.run());
        return true;
      }
      const to = chase ? p : o.path[1], dx = to.x - a.x, dy = to.y - a.y, n = Math.hypot(dx, dy) || 1, s = (o.calm ?? (chase ? 44 : 20)) * dt;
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
    return at;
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
      this.sheet = new PartySheet(this.world);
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
    const s = SPEED * dt, nx = p.x + (dx / d) * s, ny = p.y + (dy / d) * s, solids = this.solids();
    // Cada eje por separado, para resbalar por las paredes.
    if (!blocked(nx, p.y, solids, this.def, this.flood)) p.x = nx;
    if (!blocked(p.x, ny, solids, this.def, this.flood)) p.y = ny;
    p.walk += s;
    if ((this.stride += s) > 14) {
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
    audio.ambience(cave ? { drips: 1, wind: 0.25, river: near(water, 120) * 0.6, fire, room: 1 } : { rain: 1, sea, river: sea ? 0 : near(water, 170), wind: sea ? 0.15 : 0.35, fire });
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
      figures.push({ id, ...this.slot(id), walk: this.marching ? this.player.walk + 1 + (i + 1) * 11 : 0, hidden: false });
    });
    for (const a of figures) {
      items.push({ y: a.y - 0.5, draw: () => this.drawShadow(g, Math.round(a.x) - ox, Math.round(a.y) - oy, 6) });
      put(this.sheets[a.id].frame(a.dir, a.walk), a.x, a.y, WALK.x, WALK.y);
    }
    if (this.adrift) {
      const { id, x, y } = this.adrift, img = (this.lying ??= heroSheet(id).fallen);
      put(img, x, y + Math.sin(this.t * 1.3) * 1.5, img.width / density(img) / 2, img.height / density(img) / 2, y);
    }
    this.wolves.forEach((w, i) => put(this.wolf.pose[Math.floor(this.t * 4 + i) % 2 ? 'idle0' : 'idle1'], w.x, w.y, WOLF.x, WOLF.y));
    if (this.vision > 0.3 && !this.def.deep && this.sheets.medamo) for (let i = 0; i < 26; i++) {
      // Los muertos, en pie dentro del agua y mirando tierra adentro.
      const x = LANDING.x - 200 + ((i * 53) % 400), y = this.def.waterline + 14 + ((i * 29) % 50);
      put(this.sheets[DEAD[i % DEAD.length]].ghost, x, y + Math.sin(this.t + i) * 1.5, WALK.x, WALK.y);
    }
    items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());

    if (!this.night && !this.def.deep) drawSplashes(g, this.t, 16, 0, Math.max(1, Math.min(AH, this.def.waterline - 6 - oy)), ox, oy);
    // Las luciérnagas alumbran solas; el polvo solo se ve donde hay luz.
    if (!this.motes.glows) this.motes.draw(g, ox, oy);
    if (this.night) this.drawNight(g, ox, oy);
    if (this.motes.glows) this.motes.draw(g, ox, oy);
    const near = !this.task && this.target();
    if (near && near.loot?.kind !== 'glint') this.drawPrompt(g, Math.round(this.player.x) - ox, Math.round(this.player.y) - 36 - oy);

    if (this.vision > 0) this.drawVision(g);
    else if (!this.night) {
      const rows = Math.round(this.fog * 7);
      for (let i = 0; i < rows; i++) drawFog(g, this.mist[i % 2], AH - 34 - i * 26 - (oy % 26) * 0.4, this.t * (6 + i * 2) + ox + i * 90);
      this.rain.draw(g);
    }

    if (this.goal && !this.task) {
      panel(g, 2, 2, measure(this.goal) + 14, 17);
      text(g, this.goal, 9, 14);
    }
    if (this.world && !this.task) text(g, 'Esc: grupo', AW - 5, 12, { align: 'right', color: C.dim, outline: true });
    this.dialog?.draw(g);
    if (this.question) this.drawQuestion(g, this.question);
    if (this.card) this.drawCard(g, this.card);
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

  /** Oscuridad tramada con un hueco por cada luz. */
  private drawNight(g: G, ox: number, oy: number): void {
    const n = this.night!, r0 = this.def.dark!;
    const hole = (r: number) => {
      let c = n.spots.get(r);
      if (!c) {
        const [made, h] = canvas(r * 2, r * 2);
        for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) if ((1 - Math.hypot(x - r, (y - r) * 1.15) / r) * 2.2 > bayer(x, y)) h.fillRect(x, y, 1, 1);
        n.spots.set(r, (c = made));
      }
      return c;
    };
    n.g.globalCompositeOperation = 'source-over';
    n.g.fillStyle = INK;
    n.g.fillRect(0, 0, AW, AH);
    n.g.globalCompositeOperation = 'destination-out';
    for (const l of [{ x: this.player.x, y: this.player.y - 10, r: r0 + (Math.floor(this.t * 7) % 3 ? 0 : 1) }, ...this.lights]) {
      // El hueco se ajusta a la trama para que no hierva al andar.
      const x = Math.round((l.x - ox - l.r) / 4) * 4, y = Math.round((l.y - oy - l.r) / 4) * 4;
      if (x < AW && y < AH && x + l.r * 2 > 0 && y + l.r * 2 > 0) n.g.drawImage(hole(l.r), x, y);
    }
    g.drawImage(n.c, 0, 0);
  }

  private shades: Record<string, HTMLCanvasElement> = {};
  /** Sombra de un objeto en el suelo, de su mismo ancho. */
  private shade(kind: string, w: number): HTMLCanvasElement {
    if (this.shades[kind]) return this.shades[kind];
    const h = Math.max(8, Math.round(w * 0.3)), [c, s] = canvas(w + 4, h);
    s.fillStyle = R.moss[0];
    if (this.def.deep || !this.def.grid.some((r) => r.includes('.'))) s.fillStyle = INK;
    for (let y = 0; y < h; y++) for (let x = 0; x < c.width; x++) if (1.25 - ((x - c.width / 2) / (c.width / 2)) ** 2 - ((y - h / 2) / (h / 2)) ** 2 > bayer(x, y) + 0.1) s.fillRect(x, y, 1, 1);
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
    for (let py = -26; py < 26; py++) for (let px = -40; px < 40; px += 1) {
      const d = Math.hypot(px, py * 1.5) / (38 + f);
      if (d < 1 && d > 0.3 && (1 - d) * 0.38 > bayer(x + px, y + py)) r(R.fire[0], px, py, 1, 1);
    }
    r(R.fire[0], -5, -2, 10, 4);
    r(R.fire[1], -4, -6 - (f % 2), 7, 7);
    r(R.fire[2], -2 + (f % 3) - 1, -9 + (f % 2), 3, 8);
    r(R.fire[3], -1, -4, 3, 5);
    r(R.fire[4], 0, -1, 1, 2);
    // Chispas que suben y se apagan.
    for (let i = 0; i < 6; i++) { const k = (this.t * 0.6 + i / 6) % 1; if (k < 0.85) r(R.fire[k < 0.4 ? 3 : k < 0.65 ? 2 : 1], Math.round(Math.sin(this.t * 2 + i * 2.4) * (2 + k * 6)), Math.round(-9 - k * 24), 1, 1); }
  }

  private drawFlame(g: G, x: number, y: number): void {
    const f = Math.floor(this.t * 8) % 3;
    [[R.fire[1], -2, -3, 4, 4], [R.fire[2], -1, -5 - (f % 2), 3, 5], [R.fire[3], -1 + (f > 1 ? 1 : 0), -4, 1, 4]].forEach(([c, dx, dy, w, h]) => { g.fillStyle = c as string; g.fillRect(x + (dx as number), y + (dy as number), w as number, h as number); });
  }

  private drawShadow(g: G, x: number, y: number, r: number): void {
    g.fillStyle = INK;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -r; dx <= r; dx++) if ((dx / r) ** 2 + (dy / 2.6) ** 2 < 1 && bayer(x + dx, y + dy) < 0.6) g.fillRect(x + dx, y + dy, 1, 1);
  }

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

  /** El Alén: la misma escena, reducida a los tonos del sello. */
  private drawVision(g: G): void {
    const img = g.getImageData(0, 0, AW * 2, AH * 2), d = img.data, ramp = [INK, R.slate[0], ...R.seal].map(rgb);
    for (let y = 0, i = 0; y < AH * 2; y++) for (let x = 0; x < AW * 2; x++, i += 4) {
      const b = bayer(x >> 1, y >> 1);
      if (b > this.vision) continue;
      const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, wave = Math.sin(y * 0.06 - this.t * 2.4 + Math.sin(x * 0.015)) * 0.06;
      const k = Math.max(0, Math.min(ramp.length - 1, Math.floor((l * 1.15 + wave) * ramp.length + b - 0.5)));
      [d[i], d[i + 1], d[i + 2]] = ramp[k];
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
