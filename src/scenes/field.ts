/** Combates del Salgadoiro: el camino junto a la ría y las salazones de Caturo. */
import { seeded } from '../combat/rng';
import { AW, GROUND, gradient, makeFog } from './backdrop';
import { foeSheet, isHuge, type FoeId, type FoePose, type FoeSheet } from './foes';
import type { Fx } from './fx';
import { battler, SIZE } from './people';
import { bayer, blend, dissolve, H, INK, Paint, R } from './pixels';
import { IMPACT, Shore, type EnemyLook, type Stage } from './stage';
import { drawFog, Rain } from './weather';

type G = CanvasRenderingContext2D;
export type Ground = 'praia' | 'camino' | 'sal' | 'cova' | 'furna' | 'monte' | 'fraga' | 'castro' | 'alen';
interface Place { id: FoeId; x: number; y: number }

function paintField(salt: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), g = p.c.getContext('2d')!, rnd = seeded(salt ? 81 : 44);
  gradient(g, 0, 60, [R.slate[0], R.slate[1], R.slate[2], R.slate[3], R.slate[4]]);
  for (let i = 0; i < 22; i++) {
    const x = rnd() * AW, y = 6 + rnd() * 34, w = 24 + rnd() * 50;
    for (let r = 0; r < 4; r++) p.px(R.slate[r ? 2 : 3], x + r * 3, y + r, Math.max(4, w * (1 - r * 0.22)), 1);
  }
  for (let x = 0; x < AW; x++) {
    const y = Math.round(50 - Math.sin(x * 0.013 + 2) * 7 - Math.sin(x * 0.045) * 2);
    p.px(R.slate[2], x, y, 1, 80 - y).px(R.slate[3], x, y);
  }
  // Una lengua de ría al fondo.
  gradient(g, 64, 80, [R.water[3], R.water[2], R.water[1]]);
  for (let i = 0; i < 40; i++) p.px(R.water[4], rnd() * AW, 65 + rnd() * 13, 4 + rnd() * 14, 1);
  const base = salt ? R.cloth : R.moss;
  for (let y = 78; y < 180; y++) for (let x = 0; x < AW; x++) {
    const edge = 79 + Math.sin(x * 0.05) * 2;
    if (y < edge) continue;
    const road = !salt && Math.abs(y - 108 - Math.sin(x * 0.02) * 5) < 14 + bayer(x, y) * 5;
    const v = (y - edge) / 40 + bayer(x, y) * 0.6 + Math.sin(x * 0.07 + y * 0.2) * 0.12;
    p.px(road ? R.wood[v > 0.75 ? 1 : 2] : base[v > 0.9 ? (salt ? 0 : 0) : 1], x, y);
  }
  for (let i = 0; i < 260; i++) {
    const x = rnd() * AW, y = 84 + rnd() * 90;
    p.px((salt ? [R.cloth[2], R.slate[3], R.cloth[3]] : [R.moss[2], R.moss[3], R.wood[0]])[Math.floor(rnd() * 3)], x, y, 1 + rnd() * 3, 1);
  }
  if (salt) {
    // Muro de las salazones, píos de piedra, montones de sal y ganchos.
    for (let y = 60; y < 82; y += 5) for (let x = -Math.floor(rnd() * 8); x < AW;) {
      const w = 7 + Math.floor(rnd() * 9);
      p.px(R.slate[1], x, y, w, 5).px(R.slate[2], x, y, w - 1, 4).px(R.slate[3], x, y, w - 1, 1);
      x += w;
    }
    p.px(INK, 0, 82, AW, 1).px(R.slate[4], 0, 59, AW, 1);
    for (const x of [150, 188]) p.px(INK, x - 1, 78, 32, 16).px(R.slate[3], x, 79, 30, 14).px(R.slate[5], x, 79, 30, 1).px(R.water[0], x + 3, 82, 24, 6).px(R.water[2], x + 6, 84, 10, 1);
    for (const [x, y, s] of [[12, 92, 13], [30, 95, 9], [292, 90, 12]]) p.ball(x, y, s * 1.3, s * 0.8, [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]]);
    for (const x of [232, 262]) p.line(R.wood[1], x, 52, x, 86, 2);
    p.line(R.wood[2], 226, 54, 268, 54, 2);
    for (let x = 236; x < 262; x += 7) p.line(R.iron[1], x, 56, x, 63).px(R.iron[2], x - 2, 63, 3, 1);
  } else {
    for (const [x, h] of [[8, 60], [40, 48], [132, 40], [168, 46], [300, 62], [272, 44]]) {
      p.tube(x, 86, x + 2, 86 - h, 4, 2.4, R.wood);
      for (let i = 0; i < 6; i++) p.ball(x + (rnd() - 0.5) * 34, 84 - h + (rnd() - 0.5) * 22, 13, 9, R.moss.slice(0, 3), -0.1);
    }
  }
  return p.c;
}

/** Bajo tierra: losas grabadas en la mámoa, roca y agua en las furnas. */
function paintCave(wet: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(wet ? 23 : 17);
  p.px(INK, 0, 0, AW, 180);
  if (wet) {
    for (let y = 0; y < 86; y++) for (let x = 0; x < AW; x++) {
      const n = Math.sin(x * 0.05 + Math.sin(y * 0.11) * 2) + Math.sin(y * 0.13 + x * 0.02) * 0.7, k = n * 0.35 + 0.35 + (y - 40) / 160;
      p.px(k > 0.75 + bayer(x, y) * 0.3 ? R.slate[2] : k > 0.3 + bayer(x, y) * 0.35 ? R.slate[1] : R.slate[0], x, y);
    }
    for (let i = 0; i < 26; i++) { const x = rnd() * AW, l = 8 + rnd() * 26; p.tube(x, 0, x + 1, l, 3 + rnd() * 3, 0.6, R.slate.slice(0, 4)); }
    for (let y = 70; y < 84; y++) for (let x = 0; x < AW; x++) p.px(R.water[bayer(x, y) < (y - 70) / 20 ? 2 : 1], x, y);
    for (let i = 0; i < 40; i++) p.px(R.water[i % 4 ? 3 : 4], rnd() * AW, 71 + rnd() * 11, 4 + rnd() * 12, 1);
  } else {
    // Ortostatos: losas hincadas, con espirales que aún guardan luz.
    for (let x = -6; x < AW;) {
      const w = 26 + rnd() * 18, top = 8 + rnd() * 12;
      for (let y = top; y < 84; y++) for (let i = 0; i < w - 2; i++) p.px(R.slate[i < 2 || y < top + 2 ? 3 : i > w - 7 ? 0 : bayer(x + i, y) < 0.25 + Math.sin(i * 0.4 + y * 0.07) * 0.2 ? 2 : 1], x + i, y);
      if (rnd() > 0.45) for (let i = 0; i < 44; i++) { const a = i * 0.4, r = 0.5 + i * 0.2; p.px(R.seal[i % 6 ? 0 : 1], x + w / 2 + Math.cos(a) * r, top + 32 + Math.sin(a) * r); }
      x += w;
    }
    p.px(R.slate[2], 0, 0, AW, 7).px(R.slate[3], 0, 6, AW, 1).px(INK, 0, 7, AW, 2);
  }
  for (let y = 84; y < 180; y++) for (let x = 0; x < AW; x++) {
    const v = (y - 84) / 60 + bayer(x, y) * 0.5 + Math.sin(x * 0.06 + y * 0.17) * 0.1;
    p.px(v < 0.25 ? R.slate[1] : v < 0.75 ? R.slate[2] : R.slate[1], x, y);
  }
  for (let i = 0; i < 180; i++) p.px([R.slate[3], R.slate[0], wet ? R.moss[1] : R.wood[1]][Math.floor(rnd() * 3)], rnd() * AW, 88 + rnd() * 86, 2 + rnd() * 5, 1);
  if (wet) for (const [x, y, w] of [[20, 96, 40], [180, 92, 24], [270, 98, 36]]) p.ball(x, y, w / 2, 3, [R.water[1], R.water[2], R.water[3]]);
  return p.c;
}

/** Monte de noche o fraga talada: troncos en pie, o lo que queda de ellos. */
function paintWood(felled: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), g = p.c.getContext('2d')!, rnd = seeded(felled ? 5 : 12);
  gradient(g, 0, 84, felled ? [R.slate[2], R.slate[3], R.slate[4], R.slate[5]] : [INK, R.slate[0], R.slate[1], R.slate[2]]);
  if (felled) {
    for (let x = 0; x < AW; x++) { const y = Math.round(58 - Math.sin(x * 0.011) * 8); p.px(R.slate[3], x, y, 1, 84 - y); }
    // Humo del campamento y empalizada al fondo.
    for (const x0 of [70, 210]) for (let i = 0; i < 40; i++) p.px(R.slate[4 + (i % 2)], x0 + Math.sin(i * 0.3) * 5 + i * 0.6 + rnd() * 4, 62 - i * 1.5, 5 + i * 0.2, 2);
    for (let x = 0; x < AW; x += 6) p.px(R.wood[x % 12 ? 1 : 2], x, 62 + (x % 5), 5, 20).px(R.wood[3], x, 62 + (x % 5), 1, 18).px(INK, x + 5, 66, 1, 16);
  } else {
    for (let i = 0; i < 34; i++) { const x = rnd() * AW, w = 2 + rnd() * 3; p.px(R.slate[1], x, 0, w, 84).px(R.slate[2], x, 0, 1, 84); }
    for (const [x, w] of [[10, 13], [66, 9], [118, 11], [172, 8], [214, 12], [286, 14]]) {
      p.tube(x, 92, x + 3, -8, w, w * 0.7, [INK, R.wood[0], R.wood[1], R.moss[1]]);
      for (const s of [-1, 1]) p.tube(x, 86, x + s * w * 2, 94, w * 0.45, 1.5, [INK, R.wood[0], R.wood[1]]);
      p.tube(x + 2, 26, x + (x % 4 ? 34 : -34), 6, w * 0.4, 1.5, [INK, R.wood[0], R.wood[1]]);
    }
    for (let i = 0; i < 60; i++) p.ball(rnd() * AW, rnd() * 14 - 4, 14, 8, [INK, R.moss[0], R.moss[1]], -0.1);
  }
  for (let y = 82; y < 180; y++) for (let x = 0; x < AW; x++) {
    const v = (y - 82) / 60 + bayer(x, y) * 0.55 + Math.sin(x * 0.05 + y * 0.13) * 0.14, b = felled ? R.wood : R.moss;
    p.px(v > 0.85 ? b[0] : felled && Math.sin(x * 0.09 + y * 0.3) > 0.5 ? R.moss[1] : b[1], x, y);
  }
  for (let i = 0; i < 300; i++) p.px(felled ? [R.wood[2], R.cloth[1], R.moss[2]][i % 3] : [R.moss[1], R.moss[2], R.wood[1]][i % 3], rnd() * AW, 86 + rnd() * 90, 1 + rnd() * 4, 1);
  if (felled) for (const [x, y, s] of [[22, 92, 9], [168, 90, 7], [196, 94, 5], [300, 92, 9], [52, 90, 5]]) {
    p.tube(x, y, x, y - s, s, s * 0.9, R.wood).ball(x, y - s, s * 0.9, s * 0.4, [R.cloth[1], R.cloth[2], R.cloth[3]]);
  }
  else for (let i = 0; i < 26; i++) { const x = rnd() * AW, y = 86 + rnd() * 10; for (const a of [-2.6, -2.1, -1.57, -1, -0.5]) p.line(R.moss[a < -1.5 ? 2 : 1], x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 7); }
  return p.c;
}

/** Dentro del castro, de noche: muralla, casas redondas y dos teas. */
function paintCastro(): HTMLCanvasElement {
  const p = new Paint(AW, 180), g = p.c.getContext('2d')!, rnd = seeded(70);
  gradient(g, 0, 50, [INK, R.slate[0], R.slate[1], R.blue[0]]);
  for (let y = 40; y < 86; y += 5) for (let x = -Math.floor(rnd() * 8); x < AW;) {
    const w = 6 + Math.floor(rnd() * 9);
    p.px(R.slate[0], x, y, w, 5).px(R.slate[rnd() > 0.8 ? 2 : 1], x, y, w - 1, 4).px(R.slate[2], x, y, w - 1, 1);
    x += w;
  }
  for (const [cx, w] of [[44, 34], [286, 38], [172, 26]]) {
    p.px(R.slate[1], cx - w * 0.75, 62, w * 1.5, 26);
    for (let y = 63; y < 88; y += 4) for (let x = cx - w * 0.75; x < cx + w * 0.7; x += 7) p.px(R.slate[2], x + (y % 8 ? 2 : 0), y, 5, 3);
    for (let y = 26; y < 64; y++) { const h = ((y - 26) / 38) * w; for (let x = Math.ceil(cx - h); x < cx + h; x++) p.px(R.wood[(x - cx) / h < -0.2 ? (rnd() > 0.6 ? 2 : 1) : rnd() > 0.7 ? 1 : 0], x, y); }
    p.px(INK, cx - 6, 68, 12, 20).px(R.fire[0], cx - 3, 80, 6, 6);
  }
  for (let y = 86; y < 180; y++) for (let x = 0; x < AW; x++) p.px(R.slate[(y - 86) / 70 + bayer(x, y) * 0.6 + Math.sin(x * 0.08 + y * 0.2) * 0.1 > 0.75 ? 0 : 1], x, y);
  for (let i = 0; i < 90; i++) { const x = rnd() * AW, y = 90 + rnd() * 80, w = 6 + rnd() * 10; p.px(R.slate[2], x, y, w, 3).px(R.slate[0], x, y + 3, w, 1); }
  for (const x of [108, 236]) {
    for (let dy = -30; dy < 30; dy++) for (let dx = -34; dx < 34; dx++) if ((1 - Math.hypot(dx, dy) / 32) * 0.4 > bayer(x + dx, 60 + dy)) p.px(R.fire[0], x + dx, 60 + dy);
    p.line(R.wood[2], x, 62, x, 80, 2).px(R.fire[1], x - 2, 55, 6, 7).px(R.fire[2], x - 1, 52, 4, 8).px(R.fire[3], x, 55, 2, 5);
  }
  return p.c;
}

/** El Alén: la misma tierra vista desde abajo, con los que esperan de pie al fondo. */
function paintAlen(): HTMLCanvasElement {
  const p = new Paint(AW, 180), g = p.c.getContext('2d')!, rnd = seeded(9), S = [INK, R.slate[0], ...R.seal];
  gradient(g, 0, 86, [S[2], S[1], S[0], S[1], S[2], S[3]]);
  // Raíces que cuelgan del cielo.
  for (let i = 0; i < 30; i++) { const x = rnd() * AW, l = 14 + rnd() * 40; p.limb([[x, -2], [x + rnd() * 14 - 7, l * 0.5], [x + rnd() * 20 - 10, l]], 1.5 + rnd() * 3, 0.5, [INK, S[1], S[2]]); }
  for (let i = 0; i < 46; i++) { const x = (i * 7.3) % AW, h = 12 + (i * 5) % 9, y = 86 - (i % 3) * 2; p.px(S[2], x, y - h, 4, h).px(S[2], x + 1, y - h - 4, 3, 4).px(S[i % 5 ? 3 : 5], x + 2, y - h - 3); }
  for (let y = 84; y < 180; y++) for (let x = 0; x < AW; x++) { const v = Math.sin(x * 0.04 + Math.sin(y * 0.2) * 2) * 0.3 + bayer(x, y) * 0.6 - (y - 84) / 150; p.px(v > 0.45 ? S[3] : v > 0 ? S[2] : S[1], x, y); }
  for (let i = 0; i < 120; i++) p.px(S[i % 4 ? 3 : 4], rnd() * AW, 88 + rnd() * 84, 4 + rnd() * 14, 1);
  return p.c;
}

const PAINT: Record<Exclude<Ground, 'praia'>, () => HTMLCanvasElement> = {
  camino: () => paintField(false), sal: () => paintField(true), cova: () => paintCave(false), furna: () => paintCave(true),
  monte: () => paintWood(false), fraga: () => paintWood(true), castro: paintCastro, alen: paintAlen,
};

/** Sitios según cuántos sean. Caturo tiene el suyo, con Sabela atada detrás. */
const PLACES: Record<number, [number, number][]> = { 1: [[118, 112]], 2: [[134, 103], [106, 120]], 3: [[132, 100], [98, 111], [134, 124]] };
/** Lupa delante y sus dos hilos detrás; los enormes ocupan medio campo. */
const SPECIAL: Record<string, [number, number][]> = { lupa: [[130, 118], [70, 104], [104, 100]], serpe: [[76, 124]], ente: [[80, 126]], ollaparo: [[112, 118]], urco: [[128, 114]], urco_mar: [[128, 114]] };
const CATURO: Place[] = [{ id: 'caturo', x: 134, y: 119 }, { id: 'estaca', x: 58, y: 105 }, { id: 'estaca', x: 96, y: 105 }];

export class FieldStage implements Stage {
  readonly slots = [[208, 96], [224, 106], [240, 116], [258, 125]] as const;
  readonly bench = [292, 104] as const;
  readonly fadeSpeed: number;
  private t = 0;
  private rain = new Rain(60, GROUND + 4);
  private near: HTMLCanvasElement = makeFog(384, 26, R.slate[4], 0.18, 9);
  private far: HTMLCanvasElement = makeFog(384, 30, R.slate[4], 0.35, 5);
  private bg: HTMLCanvasElement | null;
  private shore: Shore | null;
  private foes: Place[];
  private sheets: Partial<Record<FoeId, FoeSheet>> = {};
  /** Bajo tierra no llueve. */
  private dry: boolean;
  private held: boolean;
  private captive = battler('sabela', 'hurt');

  constructor(place: Ground, enemies: string[]) {
    this.shore = place === 'praia' ? new Shore() : null;
    this.bg = place === 'praia' ? null : PAINT[place]();
    this.dry = ['cova', 'furna', 'alen'].includes(place);
    if (place === 'alen') [this.near, this.far] = [this.near, this.far].map((f) => blend(f, R.seal[1], () => 0.7));
    this.held = enemies.includes('caturo');
    this.foes = this.held ? CATURO : enemies.map((id, i) => { const [x, y] = (SPECIAL[enemies[0]] ?? PLACES[enemies.length])[i]; return { id: id as FoeId, x, y }; });
    this.fadeSpeed = enemies.some(isHuge) ? 0.5 : 1.6;
    for (const f of this.foes) this.sheets[f.id] ??= foeSheet(f.id);
  }

  update(dt: number): void { this.t += dt; if (this.shore) this.shore.update(dt); else this.rain.update(dt); }
  back(g: G): void { if (!this.bg) return this.shore!.back(g); g.drawImage(this.bg, 0, 0); drawFog(g, this.far, 52, this.t * 6); }
  front(g: G): void { if (this.shore) return this.shore.front(g); drawFog(g, this.near, 110, this.t * 10); if (!this.dry) this.rain.draw(g); }
  warn(): void {}
  reset(): void {}
  spot(i: number): [number, number] { const f = this.foes[i]; return [f.x, f.y - this.sheets[f.id]!.mid]; }
  portrait(g: G, x: number, y: number, n: number, i: number): void {
    const s = this.sheets[this.foes[i].id]!;
    g.drawImage(s.pose.idle0, s.head[0] - n / 2, s.head[1] - n / 2, n, n, x, y, n, n);
  }
  fall(fx: Fx, i: number): number {
    const [x, y] = this.spot(i), wood = this.foes[i].id === 'estaca';
    if (isHuge(this.foes[i].id)) {
      fx.quake(8, 1.8);
      for (let k = 0; k < 7; k++) fx.burst(x - 45 + k * 15, y - 20 + (k % 3) * 22, [R.seal[3], R.slate[4], R.seal[4]], 26, { speed: 45, life: 1.6, g: -10 });
      return 1.8;
    }
    fx.burst(x, y, wood ? [R.wood[2], R.wood[3], R.seal[3]] : [R.slate[5], R.slate[6], R.seal[3]], 34, { speed: 40, life: 1, g: wood ? 90 : -14, spread: 26 });
    return 0.5;
  }

  enemies(g: G, looks: (EnemyLook | undefined)[], time: number): void {
    if (this.held && looks.slice(1).some((v) => !v || v.fade > 0)) this.drawCaptive(g, looks, time);
    this.foes.map((f, i) => ({ f, i })).sort((a, b) => a.f.y - b.f.y).forEach(({ f, i }) => {
      const v = looks[i], s = this.sheets[f.id]!;
      if (v?.fade === 0) return;
      let pose: FoePose = Math.floor(time * 1.8 + i * 0.6) % 2 ? 'idle1' : 'idle0', dx = 0, dy = 0;
      if (v?.anim === 'strike' && v.animT < 0.55) {
        pose = v.animT < IMPACT ? 'crouch' : 'leap';
        if (v.reach && !s.still) {
          dx = Math.round((v.reach.x - 15 - f.x) * v.reach.k);
          dy = Math.round((v.reach.y - f.y) * v.reach.k);
        }
      } else if (v && v.flash > 0) {
        pose = 'hurt';
        dx = s.still ? 0 : -Math.round(v.flash * 4);
      }
      g.fillStyle = INK;
      for (let sy = -3; sy <= 3; sy++) for (let sx = -s.foot; sx <= s.foot; sx++) if ((sx / s.foot) ** 2 + (sy / 3) ** 2 < 1 && bayer(f.x + sx, f.y + sy) < 0.6 * (v?.fade ?? 1)) g.fillRect(f.x + sx + dx, f.y + sy + dy, 1, 1);
      dissolve(g, v && v.flash > 0.7 ? s.white : s.pose[pose], f.x - s.x + dx, f.y - s.y + dy, v?.fade ?? 1);
    });
  }

  /** Sabela, atada entre las estacas: la soga de cada una cae con ella. */
  private drawCaptive(g: G, looks: (EnemyLook | undefined)[], time: number): void {
    const [, a, b] = this.foes, x = (a.x + b.x) / 2, y = a.y - 3;
    [a, b].forEach((s, i) => {
      if (looks[i + 1]?.fade === 0) return;
      for (let k = 0; k <= 20; k++) {
        const u = k / 20, px = Math.round(s.x + (x - s.x) * u), py = Math.round(s.y - 12 + u * 3 + Math.sin(u * Math.PI) * 4);
        g.fillStyle = H.cream[k % 3 ? 2 : 1];
        g.fillRect(px, py, 1, 1);
        // Lo que le quitan viaja por la soga.
        if (Math.abs(((time * 0.7) % 1) - (1 - u)) < 0.06) { g.fillStyle = R.seal[4]; g.fillRect(px, py - 1, 2, 2); }
      }
    });
    g.drawImage(this.captive, Math.round(x) - SIZE.x, y - SIZE.y);
  }
}
