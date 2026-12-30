import '@fontsource/press-start-2p/latin-400.css';
import { CHARACTERS } from './data/characters';
import { FURNAS, MAMOA } from './data/dungeons';
import { GEAR } from './data/gear';
import * as L from './data/lands';
import { award, levels, xpAt } from './data/progress';
import { SALGADOIRO, VILLAGE, type MapDef } from './data/village';
import { startMonte, startPonte } from './map/act1';
import { startCastro, startFraga, startPico } from './map/act2';
import { startAlen, startCasa, startLibredon } from './map/act3';
import type { Chapter, Fight } from './map/common';
import { startFurnas, startMamoa } from './map/dungeon';
import { FIGHTS, type FightDef } from './map/fights';
import { MapScene } from './map/map';
import { startPrologue } from './map/prologue';
import { startSalgadoiro } from './map/salgadoiro';
import { dismiss, load, fielded, members, newWorld, recruit, save, type Checkpoint, type World } from './save';
import { AH as H, AW as W } from './scenes/backdrop';
import { BattleScene } from './scenes/battle';
import { FieldStage } from './scenes/field';
import { bayer, canvas, INK } from './scenes/pixels';
import type { Scene } from './scenes/scene';
import { BridgeStage } from './scenes/stage';
import { TitleScene } from './scenes/title';
import { NUMBER_FONT } from './ui/draw';
import { Input } from './ui/input';

const el = document.querySelector<HTMLCanvasElement>('#game')!;
const g = el.getContext('2d')!;
// El escenario mide 320×180; por dentro se pinta al doble para que las figuras tengan más detalle.
const [buffer, pixels] = canvas(W * 2, H * 2);
pixels.scale(2, 2);
pixels.imageSmoothingEnabled = false;
/** Paso intermedio cuando la ampliación es impar: cada medio píxel se reparte por igual. */
const [mid, wide] = canvas(1, 1);

/** Ampliación siempre entera en píxeles físicos: ningún píxel sale más grande que otro. */
function resize(): void {
  const dpr = devicePixelRatio || 1;
  const n = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / W, (innerHeight * dpr) / H)));
  el.width = W * n;
  el.height = H * n;
  mid.width = n % 2 ? el.width * 2 : 1;
  mid.height = n % 2 ? el.height * 2 : 1;
  el.style.width = `${el.width / dpr}px`;
  el.style.height = `${el.height / dpr}px`;
}
addEventListener('resize', resize);
resize();

const input = new Input(el, (x, y) => {
  const r = el.getBoundingClientRect();
  return [((x - r.left) / r.width) * W, ((y - r.top) / r.height) * H];
});

// ?seed=123 repite siempre el mismo combate; útil para depurar.
const fixed = new URLSearchParams(location.search).get('seed');
const seed = () => (fixed ? Number(fixed) : Math.floor(Math.random() * 2 ** 32));

// ───────────── Escenas ─────────────

const game: { scene: Scene } = { scene: { update() {}, draw() {} } };
/** Cambio en curso: la escena se tapa con trama, se sustituye y se destapa. */
let change: { make: () => Scene; t: number; done: boolean } | null = null;
const FADE = 0.45;

function go(make: () => Scene): void {
  change ??= { make, t: 0, done: false };
}

/** Capítulos que se recorren en un solo mapa, y en qué puntos se puede retomar cada uno. */
const LANDS: { def: MapDef; start: Chapter; at: Checkpoint[] }[] = [
  { def: L.MONTE_MAP, start: startMonte, at: ['monte', 'xabarin'] },
  { def: L.PONTE_MAP, start: startPonte, at: ['ponte', 'sello'] },
  { def: L.FRAGA_MAP, start: startFraga, at: ['fraga', 'decurion'] },
  { def: L.PICO_MAP, start: startPico, at: ['pico', 'serpe'] },
  { def: L.CASTRO_MAP, start: startCastro, at: ['castro', 'lupa'] },
  { def: L.LIBREDON_MAP, start: startLibredon, at: ['libredon', 'fin'] },
  { def: L.ALEN_MAP, start: startAlen, at: ['alen', 'ente'] },
  { def: { ...VILLAGE, loot: [] }, start: startCasa, at: ['casa'] },
];

/** Partida ya avanzada, para empezar por cualquier capítulo. No se guarda. */
function skipTo(at: Checkpoint, level: number, ids: string[], owned: string[] = []): World {
  const w = newWorld(Object.fromEntries(ids.map((id) => [id, Math.max(xpAt(level), xpAt(CHARACTERS[id].joins))])));
  Object.assign(w, { at, items: { pan: 6, mel: 4, ondas: 2 }, owned: [...owned], trial: true });
  // Cada pieza, a quien mejor le va.
  for (const g of owned) {
    const { slot, who } = GEAR[g], id = who.find((x) => ids.includes(x) && !w.worn[x]?.[slot]);
    if (id) (w.worn[id] ??= {})[slot] = g;
  }
  return w;
}
const FOUR = ['breixo', 'eira', 'cernu', 'sabela'], SIX = ['breixo', 'xabarin', 'cernu', 'sabela', 'eira', 'pincheroto'], LAST = SIX.map((id) => (id === 'cernu' ? 'artai' : id));
const EARLY = ['bronce', 'acivro', 'oso', 'acibeche', 'sago', 'capelo', 'lino'], LATE = ['falcata', 'lua', 'cairo', 'ferrada', 'buxo', 'loriga', 'pelello', 'hedra', 'lino', 'coroza'];

function toTitle(): void {
  const w = load();
  go(() => new TitleScene(input, [
    ...(w ? [{ label: 'Continuar', go: () => toStory(w.at, load()!) }] : []),
    { label: 'Nueva partida', go: toPrologue },
    { label: 'Elegir capítulo', go: toChapters },
  ]));
}

function toChapters(): void {
  const jump = (label: string, at: Checkpoint, level: number, ids: string[], owned?: string[]) => ({ label, go: () => toStory(at, skipTo(at, level, ids, owned)) });
  go(() => new TitleScene(input, [
    { label: 'Prólogo: A sombra da barca', go: () => toPrologue(true) },
    jump('O Salgadoiro', 'salgadoiro', 2, ['breixo']),
    jump('O monte', 'monte', 6, FOUR, EARLY),
    jump('A ponte', 'ponte', 7, SIX.slice(0, 5), EARLY),
    jump('A fraga talada', 'fraga', 8, SIX.slice(0, 5), [...EARLY, 'ferrada', 'pelello']),
    jump('O Pico Sacro', 'pico', 10, SIX, ['falcata', ...EARLY.slice(1), 'ferrada', 'pelello', 'buxo', 'loriga']),
    jump('Castro Lupario', 'castro', 12, LAST, ['teixo', ...LATE.filter((g) => g !== 'lua')]),
    jump('Libredón e o Alén', 'libredon', 14, LAST, ['teixo', 'manto', ...LATE]),
    { label: 'Volver', go: toTitle },
  ], 'Se juegan sueltos: no guardan partida'));
}

/** Combate de la historia: usa y gasta lo que lleva el grupo, y al ganar vuelve al mapa. */
function storyFight(map: MapScene, w: World, id: Fight, won: () => void): void {
  const f: FightDef = FIGHTS[id], row = members(w);
  const encounter = { ...f.encounter, party: fielded(w, f.encounter.party, f.encounter.guests) };
  go(() => new BattleScene(input, {
    encounter, stage: f.ground === 'ponte' ? new BridgeStage() : new FieldStage(f.ground, encounter.enemies),
    song: f.boss ? 'jefe' : 'combate', intro: [], outro: [], seed, defeat: { title: f.title, sub: f.sub },
    // La formación solo se pregunta ante un jefe; en las demás vale el orden de la ficha.
    formation: !!f.boss, ready: f.ready,
    levels: levels(w.xp), items: w.items, worn: w.worn,
    keep: (items, order) => {
      w.items = items;
      if (f.boss) w.order = [...order, ...row.filter((x) => !order.includes(x))];
    },
    award: (ids, n) => award(w.xp, ids, n),
    onWin: () => go(() => {
      won();
      return map;
    }),
  }));
}

/** Guarda, salvo en los capítulos sueltos. */
const keep = (w: World) => (at: Checkpoint): void => {
  w.at = at;
  if (!w.trial) save(w);
};

function toPrologue(trial = false): void {
  go(() => {
    const w = newWorld(), map = new MapScene(input, undefined, w);
    if (trial) w.trial = true;
    startPrologue(map, (id, won) => storyFight(map, w, id, won), () => toStory('salgadoiro', w));
    return map;
  });
}

function toStory(at: Checkpoint, w: World): void {
  const land = LANDS.find((l) => l.at.includes(at));
  if (!land) return toSalgadoiro(at, w);
  go(() => {
    const map = new MapScene(input, land.def, w);
    land.start(map, at, {
      fight: (id, won) => storyFight(map, w, id, won),
      save: keep(w),
      go: (next) => (next ? toStory(next, w) : toTitle()),
      recruit: (id) => recruit(w, id),
      dismiss: (id) => dismiss(w, id),
    });
    return map;
  });
}

function toSalgadoiro(from: Checkpoint, w: World): void {
  go(() => {
    recruit(w, 'cernu');
    const map = new MapScene(input, SALGADOIRO, w);
    startSalgadoiro(map, from, {
      save: (at) => {
        // Quien se une aunque no llegara a pelear.
        if (at === 'furna' || at === 'caturo') recruit(w, 'eira');
        if (at === 'monte') recruit(w, 'sabela');
        keep(w)(at);
      },
      end: () => toStory('monte', w),
      enter: (where) => toDungeon(where, w),
      fight: (id, won) => storyFight(map, w, id, won),
    });
    return map;
  });
}

function toDungeon(where: 'mamoa' | 'furna', w: World): void {
  go(() => {
    const map = new MapScene(input, where === 'mamoa' ? MAMOA : FURNAS, w);
    const fight = (id: Fight, won: () => void) => storyFight(map, w, id, won);
    if (where === 'mamoa') startMamoa(map, fight, (through) => toSalgadoiro(through ? 'eira' : 'mamoa', w));
    else startFurnas(map, fight, (through) => toSalgadoiro(through ? 'caturo' : 'furna', w));
    return map;
  });
}

function update(dt: number): void {
  if (!change) return game.scene.update(dt);
  change.t += dt;
  if (!change.done && change.t >= FADE) {
    game.scene = change.make();
    change.done = true;
  }
  if (change.t >= FADE * 2) change = null;
}

function draw(): void {
  game.scene.draw(pixels);
  if (!change) return;
  const cover = change.done ? 2 - change.t / FADE : change.t / FADE;
  pixels.fillStyle = INK;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x >> 1, y >> 1) < cover) pixels.fillRect(x, y, 1, 1);
}

// Para inspeccionar el juego desde la consola en desarrollo.
if (import.meta.env.DEV) Object.assign(window, { game, input, step: update, toStory, skipTo });

let last = 0;
function frame(now: number): void {
  // El primer fotograma puede traer una marca anterior a `last`.
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  update(dt);
  input.endFrame();
  draw();
  const odd = mid.width > 1;
  if (odd) {
    wide.imageSmoothingEnabled = false;
    wide.drawImage(buffer, 0, 0, mid.width, mid.height);
  }
  g.imageSmoothingEnabled = odd;
  g.drawImage(odd ? mid : buffer, 0, 0, el.width, el.height);
  requestAnimationFrame(frame);
}
document.fonts.load(NUMBER_FONT).finally(() => {
  toTitle();
  last = performance.now();
  requestAnimationFrame(frame);
});
