/** El mapa de Iria: de la ría al Pico Sacro. Se elige sitio y Breixo va andando hasta él. */
import { audio } from '../audio/audio';
import { progress, QUESTS } from '../data/quests';
import { ahead, FIRST, known, past, PATHS, region, REGIONS, route, type Region, type RegionId, type Sign } from '../data/regions';
import type { World } from '../save';
import { ROAM } from '../map/roam';
import { WALK, walkSheet } from '../map/walkers';
import { Dialog } from '../ui/dialog';
import { C, cursor, hints, panel, text } from '../ui/draw';
import type { Input } from '../ui/input';
import { PartySheet } from '../ui/party';
import { AW, makeFog } from './backdrop';
import { fbm, hash, noise, tone } from './nature';
import { dress } from './people';
import { bayer, canvas, density, INK, Paint, R } from './pixels';
import type { Scene } from './scene';
import { drawFog } from './weather';

type G = CanvasRenderingContext2D;
type Pt = [number, number];
/** Alto del dibujo; debajo va la ficha del sitio. */
const FLOOR = 138;

/** La ría, los dos ríos y la laguna, como líneas con grosor. */
const RIA: [number, number, number][] = [[-10, 132, 30], [24, 124, 17], [58, 118, 11], [92, 114, 7], [112, 104, 4]];
const RIVERS: Pt[][] = [
  [[112, 104], [140, 100], [172, 106], [204, 112], [236, 106], [268, 108], [330, 118]],
  [[116, 102], [146, 86], [170, 60], [200, 58], [240, 34], [262, -4]],
  [[-4, 36], [34, 46], [70, 44], [104, 48], [134, 44], [176, 14], [214, -4]],
];
const near = (x: number, y: number, a: readonly number[], b: readonly number[]): [number, number] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return [Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k), k];
};
/** Cuánto se mete en el agua: positivo es agua. */
function depth(x: number, y: number): number {
  const w = (fbm(x * 0.05, y * 0.06, 21) - 0.5) * 13;
  let d = 9 + Math.sin(y * 0.06) * 5 + w - x;
  for (let i = 1; i < RIA.length; i++) { const [n, k] = near(x, y, RIA[i - 1], RIA[i]); d = Math.max(d, RIA[i - 1][2] + (RIA[i][2] - RIA[i - 1][2]) * k - n + w * 0.45); }
  return Math.max(d, 8 - Math.hypot(x - 24, (y - 80) * 1.5) + w * 0.2);
}
const HILLS: [number, number, number, number][] = [[52, 66, 30, 17], [164, 104, 26, 17], [282, 58, 22, 30], [240, 82, 20, 12], [190, 22, 26, 13], [84, 22, 28, 13], [300, 28, 30, 15], [226, 128, 34, 13], [30, 18, 26, 12]];

function paint(): HTMLCanvasElement {
  const p = new Paint(AW, 180), wet = Array.from({ length: FLOOR }, (_, y) => Array.from({ length: AW }, (_, x) => depth(x, y)));
  const river = (x: number, y: number) => Math.min(...RIVERS.map((r) => Math.min(...r.slice(1).map((b, i) => near(x + (noise(x * 0.09, y * 0.09, 7) - 0.5) * 9, y + (noise(x * 0.09, y * 0.09, 9) - 0.5) * 7, r[i], b)[0]))));
  p.fill((x, y) => {
    const d = wet[y][x], n = fbm(x * 0.05, y * 0.07, 3), g = noise(x * 0.4, y * 0.5, 5);
    if (d > 0) return d < 1.4 ? R.water[5] : tone([R.water[4], R.water[3], R.water[2], R.water[1], R.water[1]], d / 26 + (noise(x * 0.09, y * 0.7, 2) - 0.5) * 0.4, x, y);
    if (d > -1.6) return R.cloth[1];
    const r = river(x, y);
    if (r < 1.3) return R.water[r < 0.7 ? 4 : 2];
    if (r < 2.2) return R.moss[0];
    return tone([R.moss[0], R.moss[1], R.moss[1], R.moss[2], R.moss[2], R.moss[3]], 0.1 + n * 0.62 + g * 0.2, x, y);
  }, 0, FLOOR);
  // Montes: cada uno con su cara de luz.
  for (const [cx, base, w, h] of [...HILLS].sort((a, b) => a[1] - b[1])) for (let x = -w; x <= w; x++) {
    const top = h * Math.max(0, 1 - Math.abs(x / w) ** 1.5) * (0.76 + noise((cx + x) * 0.16, cx, 4) * 0.42);
    for (let y = 0; y < top; y++) {
      const lit = x < -w * 0.08 + (noise(x * 0.2, y * 0.2, cx) - 0.5) * w * 0.7, v = y / h, rock = h > 16 && v > 0.52, ramp = rock ? R.slate : R.moss, k = (lit ? 3 : 1) + (v > 0.8 ? 1 : 0);
      if (base - y >= 0 && base - y < FLOOR) p.px(y > top - 1.4 ? ramp[Math.min(5, k + 1)] : ramp[k - (bayer(x + 99, y) > 0.72 ? 1 : 0)], cx + x, base - y, 1, 1);
    }
  }
  // Arboledas: copas menudas, más prietas donde el bosque es viejo.
  for (let y = 6; y < FLOOR; y += 4) for (let x = (y >> 2) % 2 ? 1 : 4; x < AW; x += 6) {
    const jx = x + Math.floor(hash(x, y, 1) * 4), jy = y + Math.floor(hash(x, y, 2) * 3), old = 1 - Math.hypot(jx - 206, (jy - 40) * 1.4) / 46, cut = Math.hypot(jx - 146, (jy - 24) * 1.4) < 22;
    if ((wet[Math.min(FLOOR - 1, jy + 2)]?.[jx] ?? 1) > -4 || river(jx, jy) < 4 || HILLS.some(([a, b, w, h]) => Math.abs(jx - a) < w * 0.8 && jy < b && jy > b - h) || REGIONS.some((r) => Math.hypot(r.x - jx, r.y - jy) < 9)) continue;
    if (cut) { if (hash(x, y, 5) > 0.5) p.px(R.wood[3], jx, jy + 1, 2, 1).px(R.wood[1], jx, jy + 2, 2, 1); continue; }
    if (fbm(jx * 0.045, jy * 0.06, 31) + Math.max(0, old) * 0.4 < 0.52) continue;
    p.px(R.moss[0], jx - 1, jy + 3, 6, 1).px(R.moss[1], jx, jy, 4, 4).px(R.moss[2], jx, jy - 1, 3, 3).px(R.moss[3], jx, jy - 1, 2, 1).px(R.wood[1], jx + 1, jy + 4, 1, 1);
  }
  return p.c;
}

/** Signo de cada sitio: 'o' luz, '#' color, '-' sombra. */
const SIGNS: Record<Sign, [readonly string[], readonly string[]]> = {
  lake: [['.........', '..ooooo..', '.o#####o.', 'o##oo###o', 'o####oo#o', '.o#####-.', '..-----..'], R.water.slice(2)],
  huts: [['...o.....', '..o##....', '.o####o..', 'o#####o#.', '.-##-o##o', '.-##--##.', '.....-##.'], R.wood.slice(1)],
  dolmen: [['.........', '.ooooooo.', 'o#######-', '.-------.', '..o-.o-..', '..o-.o-..', '..#-.#-..'], R.slate.slice(3)],
  salt: [['.........', '....o....', '...oo#...', '..oo##-..', '.ooo##--.', 'oooo###--', '---------'], R.slate.slice(4)],
  cave: [['...ooo...', '.oo###o..', 'o##---##.', 'o#-----#-', 'o#-----#-', '##-----#-', '#-------#'], R.slate.slice(2)],
  wood: [['....o....', '...o#-...', '..oo#--..', '...o#-...', '..oo##-..', '.oo###--.', '....-....'], R.moss.slice(1)],
  bridge: [['.........', '...ooo...', '.oo###oo.', 'o###-###-', '##-...-##', '#-.....-#', '#.......#'], R.slate.slice(3)],
  camp: [['....oo...', '....o##..', '....o....', '...o#-...', '..o##--..', '.o###---.', 'o####----'], R.red.slice(1)],
  peak: [['....o....', '...o#....', '...o#-...', '..o##--..', '..o#-#-..', '.o##-##-.', 'o###-##--'], R.slate.slice(3)],
  tree: [['..oooo...', '.oo###o..', 'oo#####-.', 'o###o##-.', '.-####--.', '...##....', '...#-....'], R.bronze.slice(0)],
  fort: [['o.o.o.o.o', 'ooooooooo', '#o#####o#', '#-##-##-#', '##o---o##', '###---###', '-#-----#-'], R.slate.slice(3)],
  well: [['.ooooooo.', '..-...-..', '..-.o.-..', '.ooooooo.', 'o#-----#o', '-#######-', '.-------.'], R.cloth.slice(1)],
  star: [['....o....', '....o....', '..o.#.o..', 'oo#####oo', '..o.#.o..', '....#....', '....#....'], R.fire.slice(1)],
  beast: [['o..o.o..o', '.oo...oo.', '..o###o..', '.o#-#-#o.', '.#######.', '..#---#..', '...###...'], R.moss.slice(2)],
  cliff: [['..oooooo.', '.o#####-.', '.##-##--.', '.o#-#-#-.', '.##-#--..', 'ooo.....o', '.oooooooo'], R.slate.slice(3)],
  sun: [['....o....', '.o.ooo.o.', '..o###o..', '.o#####o.', 'ooooooooo', '..-----..', '.--...--.'], R.fire.slice(1)],
  crown: [['o...o...o', 'oo.ooo.oo', 'ooooooooo', 'o#o#o#o#o', '#########', '.-------.', '.........'], R.bronze],
  fire: [['....o....', '...oo.o..', '..o##oo..', '.o####o#.', '.o#--##-.', '..#---#..', '...---...'], R.fire],
  bolt: [['.....ooo.', '....oo#..', '...oo#...', '..oooooo.', '....o#...', '...o#....', '..o......'], R.fire.slice(1)],
  mine: [['...ooo...', '.oo###oo.', 'o#######-', '##o---o##', '##o---o##', '##o---o##', '#-o---o-#'], ['#3a160f', '#7d3420', '#b85c34', '#e8a468']],
  ford: [['.........', '.oo...oo.', 'o##o.o##o', '....o....', '.oo...oo.', 'o##o.o##o', '.........'], R.water.slice(2)],
  wolf: [['o.....o..', 'oo...oo..', 'o##o##o..', '.#-#-#...', '.o###o...', '..#-#....', '...#.....'], R.cloth.slice(1)],
};

export interface AtlasHooks {
  /** Entra en un sitio, o retoma la historia si está ahí. */
  enter: (id: RegionId) => void;
  persist?: () => void;
}

export class AtlasScene implements Scene {
  private static ground: HTMLCanvasElement | null = null;
  private open: Region[];
  private index: number;
  private at: RegionId;
  private me: { x: number; y: number };
  private legs: Pt[] = [];
  private walked = 0;
  private left = true;
  private step = 0;
  private t = 0;
  private dialog: Dialog | null = null;
  private queue: Parameters<typeof AtlasScene.prototype.tell>[0][] = [];
  private sheet: PartySheet | null = null;
  private veil: HTMLCanvasElement;
  private mist = makeFog(384, 60, R.slate[5], 0.45, 13);
  private gone = false;

  constructor(private input: Input, readonly world: World, from: RegionId, private h: AtlasHooks) {
    dress(world.worn);
    AtlasScene.ground ??= paint();
    this.open = known(world.at);
    this.at = this.open.some((r) => r.id === from) ? from : 'salgadoiro';
    this.me = { ...region(this.at) };
    this.index = Math.max(0, this.open.findIndex((r) => r.id === (ahead(world.at)?.id ?? this.at)));
    this.veil = this.cover();
    const { flags } = world;
    if (!flags.includes('mapa')) { flags.push('mapa'); this.queue.push('cernu' in world.xp ? FIRST : FIRST.slice(1)); }
    for (const r of this.open) if (r.rumour && !flags.includes(`rumor-${r.id}`)) { flags.push(`rumor-${r.id}`); this.queue.push(r.rumour); }
    h.persist?.();
  }

  private tell(lines: Region['rumour'] & object): void { this.dialog = new Dialog(lines); }

  /** Lo que aún no se conoce queda bajo la niebla. */
  private cover(): HTMLCanvasElement {
    const [c, g] = canvas(AW, FLOOR), spots: Pt[] = [];
    for (const r of this.open) spots.push([r.x, r.y]);
    for (const [a, b] of PATHS) { const p = this.open.find((r) => r.id === a), q = this.open.find((r) => r.id === b); if (p && q) for (let i = 1; i < 6; i++) spots.push([p.x + ((q.x - p.x) * i) / 6, p.y + ((q.y - p.y) * i) / 6]); }
    for (let y = 0; y < FLOOR; y++) for (let x = 0; x < AW; x++) {
      const d = Math.min(...spots.map(([a, b]) => Math.hypot(x - a, (y - b) * 1.15))), v = (d - 30 + (fbm(x * 0.05, y * 0.06, 12) - 0.5) * 26) / 20;
      if (v <= bayer(x, y)) continue;
      g.fillStyle = R.slate[fbm(x * 0.03, y * 0.07, 40) + (bayer(x + 1, y + 2) - 0.5) * 0.12 > 0.5 ? 4 : 3];
      g.fillRect(x, y, 1, 1);
    }
    return c;
  }

  private get here(): Region { return this.open[this.index]; }

  update(dt: number): void {
    this.t += dt;
    audio.play('camino');
    audio.ambience({ wind: 0.5, rain: 0.2 });
    if (this.gone) return;
    const { keys, mouse } = this.input;
    if (this.sheet) {
      if (this.sheet.update(dt, this.input)) { this.sheet = null; dress(this.world.worn); this.h.persist?.(); }
      return;
    }
    if (this.dialog) {
      if (this.dialog.update(dt, this.input)) this.dialog = null;
      return;
    }
    if (this.queue.length && this.t > 0.7) return this.tell(this.queue.shift()!);
    if (this.legs.length) return this.travel(dt);
    const over = this.open.findIndex((r) => Math.hypot(mouse.x - r.x, mouse.y - r.y) < 10);
    const was = this.index;
    if (over >= 0 && (mouse.moved || mouse.clicked)) this.index = over;
    for (const k of keys) {
      if (k === 'back') { audio.sfx('ok'); this.sheet = new PartySheet(this.world); return; }
      if (k === 'ok') return this.set();
      this.turn(k);
    }
    if (this.index !== was) audio.sfx('move');
    if (mouse.clicked && (mouse.y > FLOOR || (over >= 0 && over === was))) this.set();
  }

  /** El sitio más cercano hacia ese lado. */
  private turn(k: string): void {
    const c = this.here, [ux, uy] = k === 'up' ? [0, -1] : k === 'down' ? [0, 1] : k === 'left' ? [-1, 0] : [1, 0];
    let min = Infinity;
    this.open.forEach((r, i) => {
      const dx = r.x - c.x, dy = r.y - c.y, along = dx * ux + dy * uy, side = Math.abs(dx * uy) + Math.abs(dy * ux), score = along + side * 2;
      if (along > 2 && side < along * 2.2 && score < min) { min = score; this.index = i; }
    });
  }

  private set(): void {
    const to = this.here;
    if (to.shut && !past(this.world.at, 'aviso')) { audio.sfx('back'); return this.tell(to.shut); }
    audio.sfx('ok');
    this.legs = route(this.at, to.id, this.open.map((r) => r.id)).slice(1).map((id) => { const r = region(id); return [r.x, r.y]; });
    this.at = to.id;
    if (!this.legs.length) this.arrive();
  }
  private arrive(): void { this.gone = true; this.h.enter(this.at); }

  private travel(dt: number): void {
    // Con Enter se llega de golpe.
    if (this.input.keys.includes('ok') || this.input.mouse.clicked) { this.me = { ...region(this.at) }; this.legs = []; return this.arrive(); }
    const [x, y] = this.legs[0], dx = x - this.me.x, dy = y - this.me.y, d = Math.hypot(dx, dy), s = 62 * dt;
    this.left = dx < 0;
    this.walked += s;
    if ((this.step += s) > 11) { this.step = 0; audio.sfx('step'); }
    if (d > s) { this.me = { x: this.me.x + (dx / d) * s, y: this.me.y + (dy / d) * s }; return; }
    this.me = { x, y };
    this.legs.shift();
    if (!this.legs.length) this.arrive();
  }

  draw(g: G): void {
    if (this.sheet) return this.sheet.draw(g);
    g.drawImage(AtlasScene.ground!, 0, 0);
    const ids = new Set(this.open.map((r) => r.id)), goal = ahead(this.world.at)?.id;
    for (const [a, b] of PATHS) if (ids.has(a) && ids.has(b) && !(a === 'fraga' && b === 'pico' && ids.has('libredon'))) this.track(g, region(a), region(b));
    g.drawImage(this.veil, 0, 0);
    drawFog(g, this.mist, -14, this.t * 3);
    drawFog(g, this.mist, 92, this.t * -4 + 90);
    for (const r of [...this.open].sort((a, b) => a.y - b.y)) this.sign(g, r, r.id === goal);
    const c = this.here, img = walkSheet('breixo').frame(this.legs.length ? (this.left ? 'left' : 'right') : 'down', this.legs.length ? this.walked * 1.6 : 0), k = density(img) * 2;
    g.fillStyle = INK;
    for (let dx = -4; dx <= 4; dx++) if (bayer(dx + 9, 1) < 0.7) g.fillRect(Math.round(this.me.x) + dx, Math.round(this.me.y) + 8, 1, 1);
    g.drawImage(img, Math.round(this.me.x) - WALK.x / 2, Math.round(this.me.y) + 9 - WALK.y / 2, img.width / k, img.height / k);
    if (!this.legs.length) {
      const y = c.y - 15 + Math.round(Math.sin(this.t * 5));
      for (const [col, o] of [[INK, 0], [R.bronze[3], 1]] as const) for (let i = o; i < 5; i++) { g.fillStyle = col; g.fillRect(c.x - 5 + i, y + i - 3, 11 - i * 2, 1); }
    }
    this.card(g, c, c.id === goal);
    if (this.dialog) this.dialog.draw(g);
  }

  private track(g: G, a: Region, b: Region): void {
    const n = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 4);
    for (let i = 1; i < n; i++) {
      const u = i / n, bend = Math.sin(u * Math.PI) * ((a.x * 7 + b.y) % 2 ? 4 : -4), x = Math.round(a.x + (b.x - a.x) * u + (bend * (a.y - b.y)) / (n * 4)), y = Math.round(a.y + (b.y - a.y) * u + (bend * (b.x - a.x)) / (n * 4));
      g.fillStyle = INK;
      g.fillRect(x - 1, y, 3, 2);
      g.fillStyle = R.cloth[3];
      g.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  private sign(g: G, r: Region, goal: boolean): void {
    const [rows, ramp] = SIGNS[r.sign], x0 = r.x - 4, y0 = r.y - 4;
    if (goal && Math.floor(this.t * 2.4) % 2) { g.fillStyle = R.bronze[3]; g.fillRect(x0 - 3, y0 - 2, 15, 11); }
    g.fillStyle = INK;
    g.fillRect(x0 - 2, y0 - 1, 13, 9);
    g.fillRect(x0 - 1, y0 - 2, 11, 11);
    g.fillStyle = R.slate[1];
    g.fillRect(x0 - 1, y0 - 1, 11, 9);
    rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c === '.') return;
      g.fillStyle = c === 'o' ? ramp[Math.min(ramp.length - 1, 3)] : c === '#' ? ramp[Math.min(ramp.length - 1, 2)] : ramp[0];
      g.fillRect(x0 + i, y0 + j, 1, 1);
    }));
    // Un encargo sin acabar lleva su hoja.
    if (this.errands(r).some((q) => progress(this.world.flags, q.id) !== 'done')) { g.fillStyle = INK; g.fillRect(x0 + 8, y0 - 5, 6, 6); g.fillStyle = R.bronze[3]; g.fillRect(x0 + 9, y0 - 4, 4, 4); g.fillStyle = INK; g.fillRect(x0 + 10, y0 - 3, 2, 1); }
  }

  private errands(r: Region) { return QUESTS.filter((q) => q.where === r.id || (q.where === 'alen' && r.id === 'libredon')); }

  private card(g: G, r: Region, goal: boolean): void {
    panel(g, 1, FLOOR, AW - 2, 41);
    cursor(g, 8, FLOOR + 10);
    text(g, r.name, 18, FLOOR + 14, { color: C.gold });
    text(g, goal ? 'La historia sigue aquí' : r.id === this.at ? 'Estás aquí' : '', AW - 9, FLOOR + 14, { align: 'right', color: goal ? R.fire[3] : C.dim });
    const [q] = this.errands(r), how = q && progress(this.world.flags, q.id), left = (ROAM[r.id]?.def.loot ?? []).filter((l) => l.kind === 'chest' && !this.world.flags.includes(l.id)).length;
    text(g, q && how !== 'done' ? q.brief : r.about, 18, FLOOR + 25, { color: C.text });
    text(g, q ? `Encargo: ${q.name}. ${how === 'done' ? 'Hecho' : how === 'open' ? 'En marcha' : 'Sin empezar'}` : '', 18, FLOOR + 35, { color: how === 'done' ? C.dim : C.bronze });
    text(g, left ? `${left} ${left > 1 ? 'cofres' : 'cofre'}` : hints.touch || (r.shut && !past(this.world.at, 'aviso')) ? '' : 'Enter: ir', AW - 9, FLOOR + 35, { align: 'right', color: C.dim });
  }
}
