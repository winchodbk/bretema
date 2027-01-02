import '@fontsource/press-start-2p/latin-400.css';
import { FURNAS, MAMOA } from './data/dungeons';
import { chapterAt, chapter, CHAPTERS, finished, type Chapter as Replay } from './data/chapters';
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
import { BENCH, dismiss, load, fielded, members, newWorld, reached, recruit, replay, save, SLOTS, visit, type Checkpoint, type World } from './save';
import { AtlasScene } from './scenes/atlas';
import { AH as H, AW as W } from './scenes/backdrop';
import { BattleScene } from './scenes/battle';
import { FieldStage } from './scenes/field';
import { bayer, canvas, INK } from './scenes/pixels';
import { nextQuality, pace, quality, setQuality, startQuality, type Quality } from './scenes/quality';
import type { Scene } from './scenes/scene';
import { BridgeStage } from './scenes/stage';
import { toast, TrophyScene } from './scenes/trophies';
import { SavesScene } from './scenes/saves';
import { TitleScene } from './scenes/title';
import { battled, review } from './trophies';
import { hints, NUMBER_FONT, panel, text } from './ui/draw';
import { measure } from './ui/pixelfont';
import { Input } from './ui/input';
import { system } from './ui/saves';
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

/** La partida que se está jugando: su reloj corre mientras no se esté en el título. */
let playing: World | null = null;
/** Un aviso corto, arriba. */
const notice = { text: '', left: 0 };
const tell = (s: string, seconds = 3): void => { notice.text = s; notice.left = seconds; };

function resume(w: World): void {
  if (w.where) toRegion(w.where, w);
  else toStory(w.at, w);
}
function toTitle(): void {
  playing = null;
  const w = load(), any = !!w || SLOTS.some((n) => load(n));
  go(() => new TitleScene(input, [
    ...(w ? [{ label: 'Continuar', go: () => resume(load()!) }] : []),
    { label: 'Nueva partida', go: w ? toOverwrite : () => toPrologue() },
    ...(any ? [{ label: 'Cargar partida', go: () => go(() => new SavesScene(input, false, (_, s) => resume(s!), toTitle)) }] : []),
    ...(w && CHAPTERS.some((c) => finished(w, c)) ? [{ label: 'Repetir capítulo', go: toChapters }] : []),
    { label: 'Trofeos', go: () => go(() => new TrophyScene(input, toTitle)) },
    { label: 'Opciones', go: toOptions },
  ], { cover: { world: w } }));
}
function toOptions(): void {
  go(() => new TitleScene(input, [
    { label: 'Idioma: castellano', go: () => setLang(language() === 'es' ? 'gl' : 'es') },
    { get label() { return GRADE[quality()]; }, go: nextQuality },
    { label: 'Volver', go: toTitle },
  ], { back: toTitle }));
}
/** La partida nueva ocupa el guardado automático: antes se ofrece ponerla a salvo. */
function toOverwrite(): void {
  go(() => new TitleScene(input, [
    { label: 'Guardar antes la que hay', go: () => go(() => new SavesScene(input, true, (slot) => { const ok = save(load()!, slot); tell(ok ? 'Partida guardada' : 'No se ha podido guardar.'); if (ok) toPrologue(); else toTitle(); }, toTitle)) },
    { label: 'Empezar de nuevo', go: () => toPrologue() },
    { label: 'Volver', go: toTitle },
  ], { note: 'Pisará la partida automática', back: toTitle }));
}

/** Solo los acabados, con el nivel y el equipo de ahora. */
function toChapters(): void {
  playing = null;
  const w = load();
  if (!w) return toTitle();
  const again = (c: Replay) => ({ label: c.name, go: () => resume(replay(w, c)) });
  go(() => new TitleScene(input, [
    { label: 'Prólogo: A sombra da barca', go: () => toPrologue(true) },
    ...CHAPTERS.filter((c) => finished(w, c)).map(again),
    { label: 'Volver', go: toTitle },
  ], { note: 'Con tu nivel y tu equipo. Tu partida no cambia', back: toTitle }));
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
      return award(w.xp, ids, n, (x) => (field.includes(x) ? 1 : BENCH), past(reached(w), 'aviso') ? MAX_LEVEL : STORY_LEVEL);
    },
    coins: purse(encounter),
    report: (r) => { if (!w.trial || w.revisit) battled(r); },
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
/** Una revisita no se guarda, pero sus trofeos cuentan: son de quien juega. */
const persist = (w: World) => (w.revisit ? () => review(w) : w.trial ? undefined : () => store(w));
/** Apunta hasta dónde se ha llegado. Revisitando, lo de fuera del capítulo no cuenta: la historia ya pasó por ahí. */
const keep = (w: World) => (at: Checkpoint): void => {
  const was = chapterAt(w.at), now = chapterAt(at);
  if (w.revisit && !chapter(w.revisit.chapter)?.at?.includes(at)) return;
  w.at = at;
  if (w.revisit) review(w);
  if (w.trial) return;
  store(w);
  if (was !== now) tell('Capítulo completado. Partida guardada');
};
Object.assign(system, {
  save: (w: World, slot: number) => { store(w); return save(w, slot); },
  leave: () => toChapters(),
  quit: (w: World) => { if (!w.trial && game.scene !== prologue) store(w); toTitle(); },
});

/** Hasta acabarlo no hay nada que guardar. */
let prologue: Scene | null = null;
function toPrologue(trial = false): void {
  go(() => {
    const w = newWorld(), map = new MapScene(input, undefined, w, 'aldea');
    if (trial) w.trial = true;
    else playing = w;
    startPrologue(map, (id, won) => storyFight(map, w, id, won), () => (trial ? toChapters() : toStory('salgadoiro', w)));
    return (prologue = map);
  });
}

/** Ganchos de un mapa cualquiera de la historia. */
const hooks = (map: MapScene, w: World, here: RegionId) => ({
  fight: (id: Fight, won: () => void) => storyFight(map, w, id, won),
  save: keep(w),
  go: (next?: Checkpoint) => (next ? onward(here, next, w) : w.revisit ? toChapters() : toTitle()),
  recruit: (id: string) => recruit(w, id),
  dismiss: (id: string) => dismiss(w, id),
  atlas: () => toAtlas(here, w),
});

/** Escenas que siguen a la anterior sin pasar por el mapa. */
const STRAIGHT: Checkpoint[] = ['enterro', 'besta', 'castro', 'alen', 'fin', 'casa', 'tumba', 'campo', 'despois'];
function onward(from: RegionId, next: Checkpoint, w: World): void {
  if (w.revisit) {
    const c = chapter(w.revisit.chapter)!;
    return !c.at?.includes(next) || (c.flag && w.flags.includes(c.flag)) ? toChapters() : toStory(next, w);
  }
  if (STRAIGHT.includes(next)) return toStory(next, w);
  keep(w)(next);
  toAtlas(from, w);
}
function toAtlas(from: RegionId, w: World): void {
  // Una revisita no sale al mapa: se acaba ahí.
  if (w.revisit) return toChapters();
  playing = w.trial ? null : w;
  go(() => new AtlasScene(input, w, from, { enter: (id) => toRegion(id, w), persist: persist(w) }));
}
/** Un sitio del mapa: la historia, si sigue ahí; si no, de paseo. */
function toRegion(id: RegionId, w: World): void {
  const free = ROAM[id];
  if (!w.revisit && (ahead(w.at)?.id === id || !free)) return toStory(w.at, w);
  if (!free) return toTitle();
  playing = w.trial ? null : w;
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
  playing = w.trial ? null : w;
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

function draw(dt: number): void {
  game.scene.draw(pixels);
  toast(pixels, dt);
  if ((notice.left -= dt) > 0) {
    const s = tr(notice.text), w = measure(s) + 16;
    panel(pixels, (W - w) >> 1, 4, w, 18);
    text(pixels, s, W / 2, 16, { align: 'center', raw: true });
  }
  if (!change) return;
  const cover = change.done ? 2 - change.t / FADE : change.t / FADE;
  pixels.fillStyle = INK;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x >> 1, y >> 1) < cover) pixels.fillRect(x, y, 1, 1);
}

// Para inspeccionar el juego desde la consola en desarrollo.
if (import.meta.env.DEV) Object.assign(window, { missing, setLang, setQuality, game, input, step: update, toStory, toRegion, toAtlas, skipTo: (at: Checkpoint, stage: StageId) => visit(at, stage), replay: (id: string) => { resume(replay(load()!, chapter(id)!)); }, save, load, STORY });

let last = 0;
function frame(now: number): void {
  // El primer fotograma puede traer una marca anterior a `last`.
  const gone = Math.max(0, (now - last) / 1000), dt = Math.min(0.05, gone);
  // Si la pestaña ha estado escondida, ese rato no es de juego.
  if (playing && gone < 1) playing.time += gone;
  last = now;
  pace(dt);
  if (input.finer) { nextQuality(); tell(GRADE[quality()], 1.6); }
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
