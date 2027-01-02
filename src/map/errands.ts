/** Los encargos: uno por mazmorra. Se pueden hacer durante la historia o volviendo después desde el mapa. */
import { audio } from '../audio/audio';
import { AXUAR, CABALO, ESPERTAR, LANDRAS, quest, QUESTS, SABA, SOLTAS, VELA, VELLA, type QuestId } from '../data/quests';
import { MARCO_ORDER, PLANTS, SOLIS_MAP } from '../data/lands';
import { FANAIS, HERBA, MARCOS } from '../data/solpor';
import type { Line } from '../data/script';
import { battleOn, type StartFight } from './common';
import type { Actor, MapScene, Script } from './map';

interface Kit {
  m: MapScene;
  battle: ReturnType<typeof battleOn>;
  has: (flag: string) => boolean;
  set: (flag: string) => void;
}
type Errand = (k: Kit) => void;

const chat = (m: MapScene, lines: Line[]) => function* (): Script { yield m.say(lines); };
/** Lo da por hecho: el premio, la nota y el guardado. */
export function* finish(m: MapScene, id: QuestId, gear = quest(id).gear): Script {
  m.world!.flags.push(`feito-${id}`);
  m.errand = '';
  yield m.give({ gear });
  m.persist?.();
}
function accept({ m, set }: Kit, id: QuestId, call?: { x: number; y: number }): void {
  set(`encargo-${id}`);
  if (call) m.calls = m.calls.filter((c) => c !== call);
  m.persist?.();
}
/** Algo pequeño en el suelo, con un brillo azul que lo delata. */
function hide(m: MapScene, id: string, x: number, y: number, run: () => Script): void {
  const orb = { x, y: y - 4, r: 3, color: 'blue' as const };
  m.orbs.push(orb);
  m.spots.push({ id, x, y, half: 4 });
  m.touch.set(id, function* () {
    m.orbs = m.orbs.filter((o) => o !== orb);
    m.spots = m.spots.filter((s) => s.id !== id);
    m.touch.delete(id);
    audio.sfx('found');
    yield* run();
  });
}

// ───────────── A mámoa: el ajuar que escondieron los trasnos ─────────────

const axuar: Errand = (k) => {
  const { m, has, set } = k, who = m.add('sombra', 212, 180, 'down', 'ambata');
  m.fixed.add('ambata');
  if (has('feito-axuar')) { who.hidden = true; return; }
  const n = () => [0, 1, 2].filter((i) => has(`axuar${i}`)).length, note = () => { m.errand = n() < 3 ? `Ajuar: ${n()} de 3` : 'Devuelve el ajuar a la sombra'; };
  const scatter = () => ([[72, 86], [552, 206], [470, 580]] as const).forEach(([x, y], i) => {
    if (has(`axuar${i}`)) return;
    hide(m, `axuar${i}`, x, y, function* () {
      set(`axuar${i}`);
      yield m.say(AXUAR.found[i]);
      note();
      m.persist?.();
    });
  });
  const call = { x: who.x, y: who.y };
  if (has('encargo-axuar')) { scatter(); note(); } else m.calls.push(call);
  m.touch.set('ambata', function* () {
    if (!has('encargo-axuar')) {
      yield m.say(AXUAR.ask);
      accept(k, 'axuar', call);
      scatter();
      return note();
    }
    if (n() < 3) return void (yield m.say(AXUAR.wait));
    yield m.say(AXUAR.end);
    yield* finish(m, 'axuar');
    audio.sfx('dissolve');
    who.hidden = true;
  });
};

// ───────────── As Furnas: retorcer la sábana sin quedarse dentro ─────────────

const saba: Errand = (k) => {
  const { m, has, battle } = k, who = m.add('lavandeira', 392, 88, 'down', 'laberca');
  m.fixed.add('laberca');
  if (has('feito-saba')) return void m.touch.set('laberca', chat(m, SABA.after));
  const call = { x: who.x, y: who.y };
  if (!has('encargo-saba')) m.calls.push(call);
  m.touch.set('laberca', function* () {
    yield m.say(has('encargo-saba') ? SABA.again : SABA.ask);
    if (!has('encargo-saba')) accept(k, 'saba', call);
    for (const t of SABA.turns) {
      yield m.ask(t.q, ...t.a);
      if (m.answer !== t.ok) {
        audio.sfx('stagger');
        yield m.say(SABA.bad);
        return void (yield* battle('colada'));
      }
      audio.sfx('charco');
      yield m.say([{ text: SABA.good }]);
    }
    yield m.say(SABA.end);
    yield* finish(m, 'saba');
  });
};

// ───────────── O monte: llevar la vela encendida a tiempo ─────────────

const WAX = 26;
const vela: Errand = (k) => {
  const { m, has } = k;
  if (has('feito-vela')) return;
  const who = m.add('cativo', 600, 88, 'down');
  let wax = 0;
  const flame = { x: 0, y: 0, r: 3, color: 'fire' as const }, call = { x: who.x, y: who.y };
  const dark = () => { wax = 0; m.orbs = m.orbs.filter((o) => o !== flame); m.errand = 'Enciende la vela en la piedra del soto'; };
  if (has('encargo-vela')) dark(); else m.calls.push(call);
  m.touch.set('lousa', function* () {
    if (!has('encargo-vela') || has('feito-vela')) return void (yield m.say([{ text: 'Una piedra con un hueco en medio. Dentro queda una brasa muy pequeña.' }]));
    yield m.say(VELA.light);
    audio.sfx('fuego');
    if (!wax) m.orbs.push(flame);
    wax = WAX;
  });
  m.ticks.push((dt) => {
    if (!wax) return;
    wax = Math.max(0, wax - dt);
    Object.assign(flame, { x: m.player.x + 6, y: m.player.y - 16, r: wax > WAX / 2 ? 4 : wax > 6 ? 3 : 2 });
    m.errand = `Queda vela para ${Math.ceil(wax)}`;
    if (wax) return;
    audio.sfx('early');
    dark();
    m.play((function* (): Script { yield m.say(VELA.out); })());
  });
  m.touch.set('cativo', function* () {
    if (!has('encargo-vela')) {
      yield m.say(VELA.ask);
      accept(k, 'vela', call);
      return dark();
    }
    if (!wax) return void (yield m.say(VELA.wait));
    dark();
    yield m.say(VELA.end);
    yield m.walk(who, 616, 150, 34);
    who.hidden = true;
    yield* finish(m, 'vela');
  });
};

// ───────────── A fraga: bellotas enterradas, frío y caliente ─────────────

const ACORNS: [number, number][] = [[520, 80], [108, 88], [600, 256], [440, 356]];
const landras: Errand = (k) => {
  const { m, has, set } = k, left = () => ACORNS.map((_, i) => i).filter((i) => !has(`landra${i}`)), stump = { x: 300, y: 246 }, call = { ...stump };
  if (has('feito-landras')) return void m.touch.set('tocon4', chat(m, LANDRAS.after));
  if (!has('encargo-landras')) m.calls.push(call);
  const bury = () => left().forEach((i) => {
    const [x, y] = ACORNS[i], id = `landra${i}`;
    m.spots.push({ id, x, y, half: 5 });
    m.touch.set(id, function* () {
      set(id);
      m.spots = m.spots.filter((s) => s.id !== id);
      m.touch.delete(id);
      audio.sfx('found');
      yield m.say([{ text: LANDRAS.found[3 - left().length] }]);
      m.persist?.();
    });
  });
  if (has('encargo-landras')) bury();
  m.ticks.push(() => {
    if (!has('encargo-landras') || has('feito-landras')) return;
    const n = left().length;
    if (!n) return void (m.errand = 'Lleva las bellotas al tocón');
    const d = Math.min(...left().map((i) => Math.hypot(ACORNS[i][0] - m.player.x, ACORNS[i][1] - m.player.y)));
    m.errand = `Bellotas ${4 - n} de 4: ${d < 26 ? '¡te quemas!' : d < 70 ? 'caliente' : d < 130 ? 'templado' : d < 220 ? 'frío' : 'helado'}`;
  });
  m.touch.set('tocon4', function* () {
    if (!('pincheroto' in m.world!.xp)) return void (yield m.say(LANDRAS.alone));
    if (!has('encargo-landras')) {
      yield m.say(LANDRAS.ask);
      accept(k, 'landras', call);
      return bury();
    }
    if (left().length) return void (yield m.say(LANDRAS.wait));
    yield m.say(LANDRAS.end);
    yield* finish(m, 'landras');
    m.touch.set('tocon4', chat(m, LANDRAS.after));
  });
};

// ───────────── O Pico: ayudar a una cóbrega a cambiar la piel ─────────────

const vella: Errand = (k) => {
  const { m, has, battle } = k;
  if (has('feito-vella')) return;
  const who = m.add('vella', 104, 372, 'left'), call = { x: who.x, y: who.y };
  m.fixed.add('vella');
  if (!has('encargo-vella')) m.calls.push(call);
  m.touch.set('vella', function* () {
    yield m.say(has('encargo-vella') ? VELLA.again : VELLA.ask);
    if (!has('encargo-vella')) accept(k, 'vella', call);
    yield m.ask(VELLA.q, ...VELLA.a);
    if (m.answer) return;
    yield* battle('vella');
    yield m.say(VELLA.end);
    yield m.tween(0, 1, 1.4, (v) => { who.y = 372 - v * v * 220; who.walk += 1; });
    who.hidden = true;
    yield* finish(m, 'vella');
  });
};

// ───────────── O alxibe: vaciar la poza y devolver el caballo ─────────────

const cabalo: Errand = (k) => {
  const { m, has, set } = k, who = m.add('eburia', 84, 196, 'down'), call = { x: who.x, y: who.y };
  m.flood = 'm';
  m.touch.set('comporta', function* () {
    const low = m.flood === 'm';
    audio.sfx('sluice');
    yield m.wait(0.5);
    m.flood = low ? '' : 'm';
    yield m.say(low ? CABALO.gate.low : CABALO.gate.high);
  });
  if (has('feito-cabalo')) return void m.touch.set('eburia', chat(m, CABALO.after));
  const note = () => { m.errand = has('cabalo') ? 'Devuelve el caballo a Eburia' : 'Un caballo de barro, en la poza del este'; };
  const sink = () => { if (!has('cabalo')) hide(m, 'cabalo', 560, 306, function* () { set('cabalo'); yield m.say(CABALO.found); note(); m.persist?.(); }); };
  if (has('encargo-cabalo')) { sink(); note(); } else m.calls.push(call);
  m.touch.set('eburia', function* () {
    if (!has('encargo-cabalo')) {
      yield m.say(CABALO.ask);
      accept(k, 'cabalo', call);
      sink();
      return note();
    }
    if (!has('cabalo')) return void (yield m.say(CABALO.wait));
    yield m.say(CABALO.end);
    yield* finish(m, 'cabalo');
    m.touch.set('eburia', chat(m, CABALO.after));
  });
};

// ───────────── O castro: decirle a cada uno lo que quiere oír ─────────────

const SLEEPERS: Record<string, { x: number; y: number; house: string }> = { ferreiro: { x: 176, y: 212, house: 'casa0' }, panadeira: { x: 612, y: 312, house: 'casa4' }, nai: { x: 276, y: 484, house: 'casa7' } };
const espertar: Errand = (k) => {
  const { m, has, set } = k, awake = () => ESPERTAR.people.filter((p) => has(`esperto-${p.id}`)).length, calls = new Map<string, { x: number; y: number }>();
  const note = () => { m.errand = has('encargo-espertar') && !has('feito-espertar') ? `Vecinos despiertos: ${awake()} de 3` : ''; };
  for (const s of ESPERTAR.people) {
    const { x, y, house } = SLEEPERS[s.id], who = m.add(s.id, x, y, 'down');
    m.fixed.add(s.id);
    m.touch.set(house, chat(m, s.clue));
    if (has(`esperto-${s.id}`)) { who.hidden = true; continue; }
    if (!has('encargo-espertar')) { const c = { x, y }; calls.set(s.id, c); m.calls.push(c); }
    m.touch.set(s.id, function* () {
      yield m.say([{ text: s.at }]);
      if (!has('encargo-espertar')) {
        yield m.say(ESPERTAR.first);
        accept(k, 'espertar');
        m.calls = m.calls.filter((c) => ![...calls.values()].includes(c));
        note();
      }
      yield m.ask(ESPERTAR.q, ...s.a);
      if (m.answer !== s.ok) return void (yield m.say(ESPERTAR.no));
      set(`esperto-${s.id}`);
      yield m.say(s.wake);
      yield m.walk(who, who.x, who.y + 14, 60);
      who.hidden = true;
      note();
      m.persist?.();
      if (awake() < 3) return;
      yield m.say(ESPERTAR.end);
      yield* finish(m, 'espertar');
    });
  }
  note();
};

// ───────────── O Alén: tres luces que huyen ─────────────

const soltas: Errand = (k) => {
  const { m, has, set } = k, who = m.add('estadea', 120, 548, 'right', 'guia');
  m.fixed.add('guia');
  if (has('feito-soltas')) return void m.touch.set('guia', chat(m, SOLTAS.after));
  const call = { x: who.x, y: who.y }, got = () => [0, 1, 2].filter((i) => has(`solta${i}`)).length;
  const note = () => { m.errand = got() < 3 ? `Luces sueltas: ${got()} de 3` : 'Lleva las luces a la Estadea'; };
  const lights = [[380, 560], [400, 500], [720, 500]].map(([x, y], i) => ({ i, x, y, vx: 1, vy: 0, orb: { x, y, r: 4, color: 'fire' as const } }));
  let trail: { x: number; y: number }[] = [];
  const loose = () => { for (const l of lights) m.orbs.push(l.orb); };
  if (has('encargo-soltas')) { loose(); note(); } else m.calls.push(call);
  m.ticks.push((dt) => {
    if (!has('encargo-soltas') || has('feito-soltas')) return;
    const p = m.player;
    trail.push({ x: p.x, y: p.y });
    trail = trail.slice(-60);
    let behind = 0;
    for (const l of lights) {
      if (has(`solta${l.i}`)) {
        const at = trail[Math.max(0, trail.length - 1 - 16 * ++behind)];
        l.x += (at.x - l.x) * Math.min(1, dt * 5);
        l.y += (at.y - l.y) * Math.min(1, dt * 5);
      } else {
        const dx = l.x - p.x, dy = l.y - p.y, d = Math.hypot(dx, dy) || 1;
        if (d < 13) {
          set(`solta${l.i}`);
          audio.sfx('sagrado');
          m.persist?.();
          note();
          m.play((function* (): Script { yield m.say([{ text: SOLTAS.got[got() - 1] }]); })());
        } else if (d < 78) {
          // Huye por donde más se aleje; en un rincón se queda sin sitio.
          let best = -Infinity;
          for (let a = 0; a < 16; a++) {
            const vx = Math.cos((a / 16) * 6.283), vy = Math.sin((a / 16) * 6.283);
            if (!m.free(l.x + vx * 9, l.y + vy * 9)) continue;
            const score = (vx * dx + vy * dy) / d + (vx * l.vx + vy * l.vy) * 0.35;
            if (score > best) { best = score; l.vx = vx; l.vy = vy; }
          }
          const s = 50 * dt;
          if (best > -Infinity && m.free(l.x + l.vx * s, l.y + l.vy * s)) { l.x += l.vx * s; l.y += l.vy * s; }
        }
      }
      l.orb.x = l.x;
      l.orb.y = l.y - 8;
    }
  });
  m.touch.set('guia', function* () {
    if (!has('encargo-soltas')) {
      yield m.say(SOLTAS.ask);
      accept(k, 'soltas', call);
      loose();
      return note();
    }
    if (got() < 3) return void (yield m.say(SOLTAS.wait));
    yield m.say(SOLTAS.end);
    m.orbs = m.orbs.filter((o) => !lights.some((l) => l.orb === o));
    yield* finish(m, 'soltas');
    m.touch.set('guia', chat(m, SOLTAS.after));
  });
};

// ───────────── O Vákner: saludar a cuatro piedras por orden ─────────────

const marcos: Errand = (k) => {
  const { m, has, set } = k;
  if (m.world!.at === 'besta') return;
  const who = m.actor('carreteiro'), call = { x: who.x, y: who.y };
  if (has('feito-marcos')) { who.hidden = true; return; }
  let n = has('marcos') ? 4 : 0;
  const note = () => { m.errand = n < 4 ? `Piedras saludadas: ${n} de 4` : 'Cuéntaselo al carretero'; };
  if (has('encargo-marcos')) note(); else m.calls.push(call);
  MARCOS.stones.forEach((line, i) => m.touch.set(`marco${i}`, function* () {
    yield m.say([line]);
    if (!has('encargo-marcos') || n === 4) return;
    if (MARCO_ORDER.indexOf(i) < n) return void (yield m.say([{ text: MARCOS.idle }]));
    yield m.ask(MARCOS.q, ...MARCOS.a);
    if (m.answer) return;
    const ok = MARCO_ORDER[n] === i;
    n = ok ? n + 1 : 0;
    audio.sfx(ok ? 'pedra' : 'stagger');
    yield m.say([{ text: ok ? MARCOS.good : MARCOS.bad }]);
    note();
    if (n < 4) return;
    set('marcos');
    yield m.say(MARCOS.done);
    m.persist?.();
  }));
  m.touch.set('carreteiro', function* () {
    if (!has('encargo-marcos')) { yield m.say(MARCOS.ask); accept(k, 'marcos', call); return note(); }
    if (n < 4) return void (yield m.say(MARCOS.wait));
    yield m.say(MARCOS.end);
    yield* finish(m, 'marcos');
    yield m.walk(who, 1010, 272, 50);
    who.hidden = true;
  });
};

// ───────────── Teixido: tres flores entre seis ─────────────

const herba: Errand = (k) => {
  const { m, has, set } = k, who = m.add('tome', 176, 540, 'down'), call = { x: who.x, y: who.y };
  if (has('feito-herba')) return void m.touch.set('tome', chat(m, HERBA.after));
  const n = () => PLANTS.filter((_, i) => has(`flor${i}`)).length, note = () => { m.errand = n() < 3 ? `Hierba de enamorar: ${n()} de 3` : 'Lleva las flores a Tomé'; };
  const grow = () => PLANTS.forEach(({ x, y }, i) => {
    if (has(`flor${i}`)) return;
    const [text, ok] = HERBA.plants[i], id = `mata${i}`, orb = { x, y: y - 4, r: 3, color: 'blue' as const };
    m.orbs.push(orb);
    m.spots.push({ id, x, y, half: 4 });
    m.touch.set(id, function* () {
      yield m.say([{ text }]);
      yield m.ask(HERBA.q, ...HERBA.a);
      if (m.answer) return;
      if (!ok) return void (yield m.say(HERBA.no));
      set(`flor${i}`);
      m.orbs = m.orbs.filter((o) => o !== orb);
      m.spots = m.spots.filter((s) => s.id !== id);
      m.touch.delete(id);
      audio.sfx('found');
      note();
      m.persist?.();
    });
  });
  if (has('encargo-herba')) { grow(); note(); } else m.calls.push(call);
  m.touch.set('tome', function* () {
    if (!has('encargo-herba')) { yield m.say(HERBA.ask); accept(k, 'herba', call); grow(); return note(); }
    if (n() < 3) return void (yield m.say(HERBA.wait));
    yield m.say(HERBA.end);
    yield* finish(m, 'herba');
    m.touch.set('tome', chat(m, HERBA.after));
  });
};

// ───────────── Ara Solis: apagar tres faroles antes de que vuelvan a encenderlos ─────────────

const RELIT = 60;
const fanais: Errand = (k) => {
  const { m, has } = k, who = m.add('erica', 832, 580, 'left'), call = { x: who.x, y: who.y }, ids = ['fanal0', 'fanal1', 'fanal2'];
  const lamps = ids.map((id) => { const o = SOLIS_MAP.props.find((q) => q.id === id)!; return { id, orb: { x: o.x, y: o.y - 24, r: 6, color: 'fire' as const } }; });
  if (has('feito-fanais')) return void m.touch.set('erica', chat(m, FANAIS.after));
  let left = 0, out = new Set<string>();
  const note = () => { m.errand = !has('encargo-fanais') ? '' : out.size ? `Faroles apagados: ${out.size} de 3. Quedan ${Math.ceil(left)}` : 'Apaga los tres faroles de un tirón'; };
  const light = () => { out = new Set(); m.orbs = [...m.orbs.filter((o) => !lamps.some((l) => l.orb === o)), ...lamps.map((l) => l.orb)]; };
  light();
  note();
  if (!has('encargo-fanais')) m.calls.push(call);
  m.ticks.push((dt) => {
    if (!out.size || has('feito-fanais')) return;
    left -= dt;
    note();
    if (left > 0) return;
    light();
    note();
    m.play((function* (): Script { yield m.say(FANAIS.late); })());
  });
  for (const { id, orb } of lamps) m.touch.set(id, function* () {
    if (!has('encargo-fanais') || has('feito-fanais')) return void (yield m.say(FANAIS.light));
    if (out.has(id)) return;
    if (!out.size) left = RELIT;
    out.add(id);
    m.orbs = m.orbs.filter((o) => o !== orb);
    audio.sfx('early');
    yield m.say([{ text: FANAIS.out }]);
    note();
    if (out.size < 3) return;
    yield m.say(FANAIS.end);
    yield* finish(m, 'fanais');
    m.touch.set('erica', chat(m, FANAIS.after));
  });
  m.touch.set('erica', function* () {
    if (has('encargo-fanais')) return void (yield m.say(FANAIS.wait));
    yield m.say(FANAIS.ask);
    accept(k, 'fanais', call);
    note();
  });
};

const HERE: Record<string, Errand> = { vakner: marcos, teixido: herba, solis: fanais, mamoa: axuar, furna: saba, monte: vela, fraga: landras, pico: vella, alxibe: cabalo, castro: espertar, alen: soltas };
/** Quién da cada uno. Al tocón no lo mueve nadie. */
const GIVER: Partial<Record<QuestId, string[]>> = { axuar: ['ambata'], saba: ['laberca'], vela: ['cativo'], vella: ['vella'], cabalo: ['eburia'], espertar: ESPERTAR.people.map((p) => p.id), soltas: ['guia'], marcos: ['carreteiro'], herba: ['tome'], fanais: ['erica'] };
/** Pone en el mapa el encargo de ese sitio, si lo tiene. */
export function errand(place: string, m: MapScene, fight: StartFight): void {
  const flags = m.world!.flags;
  HERE[place]?.({ m, battle: battleOn(m, fight), has: (f) => flags.includes(f), set: (f) => { if (!flags.includes(f)) flags.push(f); } });
  if (!HERE[place] || m.world!.at === 'besta') return;
  for (const q of QUESTS) if (q.where === place) {
    if (q.id === 'landras') m.givers.push({ quest: q.id, who: { x: 300, y: 246 } });
    for (const id of GIVER[q.id] ?? []) { const who = m.actors.get(id); if (who) m.givers.push({ quest: q.id, who }); }
  }
}
export type { Actor };
