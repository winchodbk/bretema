import '@fontsource/press-start-2p/latin-400.css';
import { FURNAS, MAMOA } from './data/dungeons';
import * as L from './data/lands';
import { award, levels, MAX_LEVEL, purse, STORY_LEVEL } from './data/progress';
import { ahead, past, STORY, type RegionId } from './data/regions';
import type { StageId } from './data/stages';
import { SALGADOIRO, VILLAGE, type MapDef } from './data/village';
import { startMonte, startPonte } from './map/act1';
import { startAlxibe, startCastro, startEnterro, startFraga, startPico } from './map/act2';
import { startAlen, startCampo, startCasa, startLibredon, startTumba } from './map/act3';
import { startSolis, startTeixido, startVakner } from './map/act4';
import type { Chapter, Fight } from './map/common';
import { ALDEA } from './data/afterlands';
import { startLimia } from './map/limia';
import { startAviso, startDespois } from './map/post';
import { startFurnas, startMamoa } from './map/dungeon';
import { errand } from './map/errands';
import { ROAM } from './map/roam';
import { FIGHTS, type FightDef } from './map/fights';
import { MapScene } from './map/map';
import { startPrologue } from './map/prologue';
import { startSalgadoiro } from './map/salgadoiro';
import { BENCH, dismiss, load, fielded, members, newWorld, recruit, save, visit, type Checkpoint, type World } from './save';
import { AtlasScene } from './scenes/atlas';
import { AH as H, AW as W } from './scenes/backdrop';
import { BattleScene } from './scenes/battle';
import { FieldStage } from './scenes/field';
import { bayer, canvas, INK } from './scenes/pixels';
import { nextQuality, pace, quality, setQuality, startQuality, type Quality } from './scenes/quality';
import type { Scene } from './scenes/scene';
import { BridgeStage } from './scenes/stage';
import { toast, TrophyScene } from './scenes/trophies';
import { TitleScene } from './scenes/title';
import { battled, review } from './trophies';
import { hints, NUMBER_FONT, panel, text } from './ui/draw';
import { measure } from './ui/pixelfont';
import { Input } from './ui/input';
import { language, missing, setLang, startLang, tr } from './ui/lang';
import { attachPad } from './ui/pad';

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
  // En un móvil tumbado se deja sitio a los lados para los mandos: así no tapan ni diálogos ni menús.
  let room = innerWidth;
  if (hints.touch && innerWidth > innerHeight) {
    const s = getComputedStyle(document.querySelector('#pad')!);
    room -= 2 * (parseFloat(s.width) + Math.max(parseFloat(s.paddingLeft), parseFloat(s.paddingRight)) + 6);
  }
  const fit = Math.max(0.5, Math.min((room * dpr) / W, (innerHeight * dpr) / H));
  // En un móvil se aprovecha el sitio entero, repartiendo los píxeles que no caben justos.
  const whole = !hints.touch, n = whole ? Math.max(1, Math.floor(fit)) : fit;
  el.width = Math.round(W * n);
  el.height = Math.round(H * n);
  const k = !whole ? W * 2 * Math.ceil(n / 2 + 0.5) : n % 2 ? el.width * 2 : 1;
  mid.width = k;
  mid.height = k > 1 ? (k * H) / W : 1;
  el.style.width = `${el.width / dpr}px`;
  el.style.height = `${el.height / dpr}px`;
}
addEventListener('resize', resize);
resize();

const input = new Input(el, (x, y) => {
  const r = el.getBoundingClientRect();
  return [((x - r.left) / r.width) * W, ((y - r.top) / r.height) * H];
});

const padFor = attachPad(input, resize);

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
  { def: L.SOUTO_MAP, start: startEnterro, at: ['enterro'] },
  { def: L.ALXIBE_MAP, start: startAlxibe, at: ['alxibe'] },
  { def: L.CASTRO_MAP, start: startCastro, at: ['castro', 'lupa'] },
  { def: L.VAKNER_MAP, start: startVakner, at: ['vakner', 'besta'] },
  { def: L.TEIXIDO_MAP, start: startTeixido, at: ['teixido', 'cume'] },
  { def: L.SOLIS_MAP, start: startSolis, at: ['solis', 'solpor'] },
  { def: L.LIBREDON_MAP, start: startLibredon, at: ['libredon', 'fin'] },
  { def: L.ALEN_MAP, start: startAlen, at: ['alen', 'ente'] },
  { def: { ...VILLAGE, loot: [] }, start: startCasa, at: ['casa'] },
  { def: L.SOUTO_MAP, start: startTumba, at: ['tumba'] },
  { def: L.CAMPO_MAP, start: startCampo, at: ['campo'] },
  { def: ALDEA, start: startAviso, at: ['aviso'] },
  { def: L.LIMIA_MAP, start: (m, _at, h) => startLimia(m, h), at: ['xuntar'] },
  { def: ALDEA, start: startDespois, at: ['despois'] },
];

const GRADE: Record<Quality, string> = { baja: 'Gráficos: calidad baja', media: 'Gráficos: calidad media', alta: 'Gráficos: calidad alta' };

function toTitle(): void {
  const w = load();
  go(() => new TitleScene(input, [
    ...(w ? [{ label: 'Continuar', go: () => { const mine = load()!; if (mine.where) toRegion(mine.where, mine); else toStory(mine.at, mine); } }] : []),
    { label: 'Nueva partida', go: toPrologue },
    { label: 'Elegir capítulo', go: toChapters },
    { label: 'Idioma: castellano', go: () => setLang(language() === 'es' ? 'gl' : 'es') },
    { get label() { return GRADE[quality()]; }, go: nextQuality },
    { label: 'Trofeos', go: () => go(() => new TrophyScene(input, toTitle)) },
  ]));
}

function toChapters(): void {
  const jump = (label: string, at: Checkpoint, stage: StageId) => ({ label, go: () => toStory(at, visit(at, stage, load())) });
  go(() => new TitleScene(input, [
    { label: 'Prólogo: A sombra da barca', go: () => toPrologue(true) },
    jump('O Salgadoiro', 'salgadoiro', 'salgadoiro'),
    jump('O monte', 'monte', 'monte'),
    jump('A ponte', 'ponte', 'ponte'),
    jump('A fraga talada', 'fraga', 'fraga'),
    jump('O Pico Sacro', 'pico', 'pico'),
    jump('Castro Lupario', 'alxibe', 'castro'),
    jump('O Vákner', 'vakner', 'vakner'),
    jump('Teixido', 'teixido', 'vakner'),
    jump('Ara Solis', 'solis', 'solis'),
    jump('Libredón e o Alén', 'libredon', 'libredon'),
    jump('Un ano despois', 'aviso', 'aviso'),
    jump('O Limia', 'xuntar', 'limia'),
    { label: 'Volver', go: toTitle },
  ], load() ? 'Con tu grupo, si ya llegaste. No guardan partida' : 'Se juegan sueltos: no guardan partida'));
}

/** Combate de la historia: usa y gasta lo que lleva el grupo, y al ganar vuelve al mapa. */
function storyFight(map: MapScene, w: World, id: Fight, won: () => void): void {
  const f: FightDef = FIGHTS[id], row = members(w);
  // Sin haber dado con la lista no hay nombres que probar.
  const naming = f.encounter.naming && w.flags.includes(f.encounter.naming.flag) ? f.encounter.naming : undefined;
  const encounter = { ...f.encounter, naming, party: map.roaming ? row : fielded(w, f.encounter.party, f.encounter.guests) };
  go(() => new BattleScene(input, {
    encounter, stage: f.ground === 'ponte' ? new BridgeStage() : new FieldStage(f.ground, encounter.enemies),
    song: f.boss ? 'jefe' : 'combate', intro: [], outro: [], seed, defeat: { title: f.title, sub: f.sub },
    // La formación solo se pregunta ante un jefe; en las demás vale el orden de la ficha.
    formation: !!f.boss, ready: f.ready,
    levels: levels(w.xp), items: w.items, worn: w.worn,
    keep: (items, order, named) => {
      if (named) w.flags.push('limia-nome');
      w.items = items;
      if (f.boss) w.order = [...order, ...row.filter((x) => !order.includes(x))];
    },
    award: (ids, n, field) => {
      // Quien entra en plena pelea se une aquí, con su nivel.
      for (const x of ids) recruit(w, x);
      return award(w.xp, ids, n, (x) => (field.includes(x) ? 1 : BENCH), past(w.at, 'aviso') ? MAX_LEVEL : STORY_LEVEL);
    },
    coins: purse(encounter),
    report: (r) => { if (!w.trial) battled(r); },
    onWin: () => go(() => {
      w.coins += purse(encounter);
      won();
      map.persist?.();
      return map;
    }),
  }));
}

/** Guarda sin mover el punto de la historia: al cambiar de equipo, comprar, abrir un cofre o ganar un combate. */
const store = (w: World): void => { save(w); review(w); };
const persist = (w: World) => (w.trial ? undefined : () => store(w));
/** Guarda, salvo en los capítulos sueltos. */
const keep = (w: World) => (at: Checkpoint): void => {
  w.at = at;
  if (!w.trial) store(w);
};

function toPrologue(trial = false): void {
  go(() => {
    const w = newWorld(), map = new MapScene(input, undefined, w, 'aldea');
    if (trial) w.trial = true;
    startPrologue(map, (id, won) => storyFight(map, w, id, won), () => toStory('salgadoiro', w));
    return map;
  });
}

/** Ganchos de un mapa cualquiera de la historia. */
const hooks = (map: MapScene, w: World, here: RegionId) => ({
  fight: (id: Fight, won: () => void) => storyFight(map, w, id, won),
  save: keep(w),
  go: (next?: Checkpoint) => (next ? onward(here, next, w) : toTitle()),
  recruit: (id: string) => recruit(w, id),
  dismiss: (id: string) => dismiss(w, id),
  atlas: () => toAtlas(here, w),
});

/** Escenas que siguen a la anterior sin pasar por el mapa. */
const STRAIGHT: Checkpoint[] = ['enterro', 'besta', 'castro', 'alen', 'fin', 'casa', 'tumba', 'campo', 'despois'];
function onward(from: RegionId, next: Checkpoint, w: World): void {
  if (STRAIGHT.includes(next)) return toStory(next, w);
  keep(w)(next);
  toAtlas(from, w);
}
function toAtlas(from: RegionId, w: World): void {
  go(() => new AtlasScene(input, w, from, { enter: (id) => toRegion(id, w), persist: persist(w) }));
}
/** Un sitio del mapa: la historia, si sigue ahí; si no, de paseo. */
function toRegion(id: RegionId, w: World): void {
  const free = ROAM[id];
  if (ahead(w.at)?.id === id || !free) return toStory(w.at, w);
  go(() => {
    const map = new MapScene(input, free.def, w, id);
    w.where = id;
    map.roaming = true;
    map.persist = persist(w);
    free.run(map, hooks(map, w, id));
    errand(id, map, (f, won) => storyFight(map, w, f, won));
    map.persist?.();
    return map;
  });
}

function toStory(at: Checkpoint, w: World): void {
  w.where = undefined;
  const land = LANDS.find((l) => l.at.includes(at));
  if (!land) return toSalgadoiro(at, w);
  go(() => {
    const map = new MapScene(input, land.def, w, land.at[0]);
    map.persist = persist(w);
    const here = ahead(at)?.id ?? 'libredon', { atlas, ...rest } = hooks(map, w, here);
    // Tras bajar al Alén ya no se sale de la historia.
    land.start(map, at, past(at, 'alen') && !past(at, 'aviso') ? rest : { atlas, ...rest });
    // El Alén tiene el suyo; el entierro y el final, ninguno.
    if (at === 'alen' || at === 'ente') errand('alen', map, (id, won) => storyFight(map, w, id, won));
    else if (!past(at, 'fin')) errand(here, map, (id, won) => storyFight(map, w, id, won));
    return map;
  });
}

function toSalgadoiro(from: Checkpoint, w: World): void {
  go(() => {
    recruit(w, 'cernu');
    const map = new MapScene(input, SALGADOIRO, w, 'salgadoiro');
    map.persist = persist(w);
    startSalgadoiro(map, from, {
      save: (at) => {
        // Quien se une aunque no llegara a pelear.
        if (at === 'furna' || at === 'caturo') recruit(w, 'eira');
        if (at === 'monte') recruit(w, 'sabela');
        keep(w)(at);
      },
      end: () => toAtlas('salgadoiro', w),
      enter: (where) => toDungeon(where, w),
      fight: (id, won) => storyFight(map, w, id, won),
    });
    return map;
  });
}

function toDungeon(where: 'mamoa' | 'furna', w: World): void {
  go(() => {
    const map = new MapScene(input, where === 'mamoa' ? MAMOA : FURNAS, w, where);
    map.persist = persist(w);
    const fight = (id: Fight, won: () => void) => storyFight(map, w, id, won);
    if (where === 'mamoa') startMamoa(map, fight, (through) => toSalgadoiro(through ? 'eira' : 'mamoa', w));
    else startFurnas(map, fight, (through) => toSalgadoiro(through ? 'caturo' : 'furna', w));
    errand(where, map, fight);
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

/** Lo que le queda al cartel que dice la calidad recién puesta. */
let told = 0;
function draw(dt: number): void {
  game.scene.draw(pixels);
  toast(pixels, dt);
  if ((told -= dt) > 0) {
    const s = tr(GRADE[quality()]), w = measure(s) + 16;
    panel(pixels, (W - w) >> 1, 4, w, 18);
    text(pixels, s, W / 2, 16, { align: 'center', raw: true });
  }
  if (!change) return;
  const cover = change.done ? 2 - change.t / FADE : change.t / FADE;
  pixels.fillStyle = INK;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x >> 1, y >> 1) < cover) pixels.fillRect(x, y, 1, 1);
}

// Para inspeccionar el juego desde la consola en desarrollo.
if (import.meta.env.DEV) Object.assign(window, { missing, setLang, setQuality, game, input, step: update, toStory, toRegion, toAtlas, skipTo: (at: Checkpoint, stage: StageId) => visit(at, stage, null), STORY });

let last = 0;
function frame(now: number): void {
  // El primer fotograma puede traer una marca anterior a `last`.
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  pace(dt);
  if (input.finer) { nextQuality(); told = 1.6; }
  update(dt);
  padFor(!!game.scene.walking);
  input.endFrame();
  draw(dt);
  const odd = mid.width > 1;
  if (odd) {
    wide.imageSmoothingEnabled = false;
    wide.drawImage(buffer, 0, 0, mid.width, mid.height);
  }
  g.imageSmoothingEnabled = odd;
  g.drawImage(odd ? mid : buffer, 0, 0, el.width, el.height);
  requestAnimationFrame(frame);
}
startLang();
startQuality(hints.touch);
document.fonts.load(NUMBER_FONT).finally(() => {
  toTitle();
  last = performance.now();
  requestAnimationFrame(frame);
});
