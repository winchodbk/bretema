/** Combates del Salgadoiro: el camino junto a la ría y las salazones de Caturo. */
import { seeded } from '../combat/rng';
import { AW, GROUND, makeFog } from './backdrop';
import { foeSheet, isHuge, type FoeId, type FoePose, type FoeSheet } from './foes';
import type { Fx } from './fx';
import { broadleaf, cells, fbm, fern, frame, hash, leaves, noise, ridge, sky, tone, trunk, tuft, turf } from './nature';
import { battler, SIZE } from './people';
import { bayer, blend, blit, canvas, crop, dissolve, H, INK, Paint, R } from './pixels';
import { IMPACT, Shore, type EnemyLook, type Stage } from './stage';
import { bloom, cast, contact, mirror, vignette } from './light';
import { drawFog, drawSplashes, Motes, Rain, type Drift } from './weather';

type G = CanvasRenderingContext2D;
export type Ground = 'praia' | 'camino' | 'sal' | 'cova' | 'furna' | 'monte' | 'fraga' | 'castro' | 'alen' | 'cabo' | 'solpor' | 'ouro' | 'mina' | 'lume';
interface Place { id: FoeId; x: number; y: number }

type Rnd = () => number;
const DIRT = [R.wood[0], R.wood[1], R.wood[1], R.wood[2], R.wood[2], R.wood[3]], GRASS = [R.moss[0], R.moss[1], R.moss[1], R.moss[1], R.moss[2], R.moss[2]];
const SAND = [R.wood[1], R.cloth[0], R.cloth[0], R.cloth[1], R.cloth[1], R.cloth[2]], STONE = [R.slate[0], R.slate[1], R.slate[1], R.slate[2], R.slate[2], R.slate[3]];

/** Briznas y chinas: crecen hacia el espectador. */
function litter(rnd: Rnd, y0: number, count: number, draw: (x: number, y: number, s: number) => void): void {
  const spots = Array.from({ length: count }, () => [rnd() * AW, y0 + rnd() ** 1.4 * (GROUND + 8 - y0)]).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of spots) draw(x, y, 0.5 + (y - y0) / 50);
}
const pebble = (p: Paint, x: number, y: number, s: number) => void p.px(R.wood[0], x, y + 2, 2 + s * 3, 1).px(R.slate[3], x, y, 2 + s * 2, 2).px(R.slate[5], x, y, 1 + s * 2, 1);
/** Muro de mampostería en seco. */
function masonry(p: Paint, rnd: Rnd, y0: number, y1: number, k: number): void {
  for (let y = y0; y < y1; y += 5) for (let x = -Math.floor(rnd() * 8); x < AW;) {
    const w = 7 + Math.floor(rnd() * 9), t = k + (rnd() > 0.75 ? 1 : rnd() > 0.8 ? -1 : 0);
    p.px(R.slate[Math.max(0, k - 1)], x, y, w, 5).px(R.slate[t], x, y, w - 1, 4).px(R.slate[t + 1], x, y, w - 2, 1).px(R.slate[Math.max(0, t - 1)], x + 1, y + 3, w - 2, 1);
    if (rnd() > 0.6) p.px(R.slate[t + 1], x + 2 + rnd() * (w - 5), y + 2, 2, 1);
    if (rnd() > 0.86) p.px(R.moss[1], x, y + 2, 5, 2).px(R.moss[2], x, y + 2, 3, 1);
    x += w;
  }
}

/** Camino junto a la ría, o la explanada de las salazones. */
function paintField(salt: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(salt ? 81 : 44);
  sky(p, 0, 62, [R.slate[1], R.slate[2], R.slate[3], R.slate[4], R.slate[5]], salt ? 3 : 1);
  ridge(p, 52, 9, 66, [R.slate[3], R.slate[4], R.slate[5]], 2, 0.4);
  ridge(p, 60, 7, 68, [R.slate[1], R.slate[2], R.slate[3]], 6, 1);
  // Una lengua de ría al fondo.
  p.fill((x, y) => tone([R.water[4], R.water[3], R.water[3], R.water[2], R.water[1]], (y - 66) / 15 + (noise(x * 0.06, y * 0.9, 4) - 0.5) * 0.7, x, y), 66, 82);
  const road = (x: number, y: number) => !salt && Math.abs(y - 109 - Math.sin(x * 0.02) * 5 - (noise(x * 0.09, y * 0.2, 5) - 0.5) * 9) < 15;
  turf(p, 78, salt ? SAND : GRASS, salt ? 9 : 5, (x, y) => (road(x, y) ? (road(x, y - 2) ? DIRT : [R.wood[0]]) : null));
  if (salt) {
    // Muro de las salazones, píos de piedra, montones de sal y ganchos.
    masonry(p, rnd, 58, 82, 2);
    p.px(INK, 0, 82, AW, 1).px(R.slate[4], 0, 57, AW, 1);
    p.fill((x, y) => (bayer(x, y) > (y - 83) / 6 ? R.wood[1] : null), 83, 89);
    for (const x of [150, 188]) {
      p.px(INK, x - 1, 77, 32, 18).px(R.slate[3], x, 78, 30, 16).px(R.slate[5], x, 78, 30, 1).px(R.slate[4], x, 79, 30, 2).px(R.water[0], x + 3, 81, 24, 6).px(R.water[2], x + 6, 83, 10, 1).px(R.water[4], x + 7, 82, 4, 1);
      for (let i = 0; i < 10; i++) p.px(R.slate[i % 2 ? 2 : 4], x + 1 + rnd() * 26, 88 + rnd() * 5, 3, 1);
    }
    const grains = [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]];
    for (const [x, y, s] of [[12, 92, 13], [30, 95, 9], [292, 90, 12]]) {
      p.ball(x, y, s * 1.3, s * 0.8, grains);
      for (let i = 0; i < 40; i++) { const u = rnd() * 2 - 1; p.px(grains[Math.floor(rnd() * 4)], x + u * s * 1.1, y + (rnd() - 0.5) * s, 2, 1); }
      p.px(R.wood[1], x - s, y + s * 0.8, s * 2, 1);
    }
    for (const x of [232, 262]) p.line(R.wood[1], x, 50, x, 88, 3).line(R.wood[3], x, 50, x, 88);
    p.line(R.wood[2], 226, 52, 270, 52, 2).line(R.wood[3], 226, 52, 270, 52);
    // Peces puestos a secar.
    for (let x = 237; x < 262; x += 6) p.px(R.iron[1], x, 54, 1, 3).px(R.slate[5], x - 1, 57, 3, 7).px(R.slate[6], x - 1, 57, 1, 6).px(R.slate[3], x + 1, 60, 1, 4).px(R.slate[4], x - 1, 65, 3, 1);
    litter(rnd, 88, 120, (x, y, s) => void p.px([R.cloth[2], R.cloth[3], R.wood[1]][Math.floor(rnd() * 3)], x, y, 1 + s * 2, 1));
    litter(rnd, 88, 30, (x, y, s) => pebble(p, x, y, s));
  } else {
    [[8, 56, 24], [44, 46, 19], [136, 38, 16], [172, 45, 19], [272, 42, 18], [304, 58, 25]].forEach(([x, h, w], i) => broadleaf(p, rnd, x, 88, h, w, 30 + i * 9, [0, 1, 2, 2, 3].map((k) => R.moss[k])));
    litter(rnd, 82, 330, (x, y, s) => { if (!road(x, y)) tuft(p, rnd, x, y, 2 + s * 4, R.moss); else if (rnd() > 0.6) pebble(p, x, y, s); });
    litter(rnd, 86, 60, (x, y) => { if (!road(x, y)) p.px(R.cloth[4], x, y, 2, 1).px(R.bronze[3], x, y + 1); });
    frame(p, rnd, GROUND);
  }
  return p.c;
}

/** Bajo tierra: losas grabadas en la mámoa, roca y agua en las furnas. */
function paintCave(wet: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(wet ? 23 : 17);
  p.px(INK, 0, 0, AW, 180);
  if (wet) {
    // La luz entra por una grieta lejana y resbala por la roca.
    p.fill((x, y) => {
      const c = cells(x, y * 0.8, 26, 4), far = 1 - Math.min(1, Math.hypot(x - 206, (y - 58) * 1.6) / 130);
      if (c.edge < 1.4) return INK;
      return tone([INK, R.slate[0], R.slate[1], R.slate[2], R.slate[3], R.slate[4]], 0.1 + fbm(x * 0.03, y * 0.04, 2) * 0.35 + far * 0.42 + (c.id - 0.5) * 0.12 + (c.edge < 3 ? (c.lit ? 0.14 : -0.08) : 0), x, y);
    }, 0, 86);
    for (let i = 0; i < 26; i++) { const x = rnd() * AW, l = 8 + rnd() * 26; p.tube(x, 0, x + 1, l, 3 + rnd() * 3, 0.6, R.slate.slice(0, 5)).px(R.water[4], x + 1, l + 1, 1, 1); }
    p.fill((x, y) => tone([R.water[3], R.water[2], R.water[1], R.water[0]], (y - 70) / 14 + (noise(x * 0.08, y * 0.9, 3) - 0.5) * 0.7 + Math.abs(x - 206) / 420, x, y), 70, 84);
    for (let i = 0; i < 26; i++) p.px(R.water[4], 206 + (rnd() - 0.5) * 70, 71 + rnd() * 11, 3 + rnd() * 9, 1);
  } else {
    // Ortostatos: losas hincadas, con espirales que aún guardan luz.
    for (let x = -6, i = 0; x < AW; i++) {
      const w = Math.floor(26 + rnd() * 18), top = Math.floor(8 + rnd() * 12);
      for (let y = top; y < 84; y++) for (let k = 0; k < w - 2; k++) {
        const n = fbm((x + k) * 0.07, y * 0.05, i), crack = Math.abs(noise((x + k) * 0.06, y * 0.05, i + 40) - 0.5) < 0.012;
        p.px(crack ? R.slate[0] : k < 2 || y < top + 2 ? R.slate[3] : k > w - 7 ? R.slate[0] : tone([R.slate[0], R.slate[1], R.slate[1], R.slate[2], R.slate[3]], 0.12 + n * 0.75 - (y - top) / 260, x + k, y), x + k, y);
      }
      for (let k = 0; k < 9; k++) p.px(R.moss[k % 2], x + rnd() * (w - 6), 76 + rnd() * 8, 4, 1);
      if (rnd() > 0.45) for (let k = 0; k < 60; k++) { const a = k * 0.32, r = 0.5 + k * 0.15, sx = x + w / 2 + Math.cos(a) * r, sy = top + 32 + Math.sin(a) * r; p.px(INK, sx + 1, sy + 1).px(R.seal[k % 9 < 2 ? 2 : k % 3 ? 1 : 0], sx, sy); }
      x += w;
    }
    p.fill((x, y) => tone(STONE, 0.35 + fbm(x * 0.05, y * 0.2, 3) * 0.5, x, y), 0, 6);
    p.px(R.slate[3], 0, 6, AW, 1).px(INK, 0, 7, AW, 2);
  }
  p.fill((x, y) => {
    const v = y - 84, s = 1 / (0.5 + v / 45), c = cells((x - 160) * s, y * 1.9 * s + 60, 20, 6);
    if (c.edge < 1.1) return R.slate[0];
    return tone(STONE, 0.1 + fbm((x - 160) * 0.05 * s, y * 0.1 * s, 8) * 0.62 + (c.id - 0.5) * 0.2 + (c.edge < 2.4 ? (c.lit ? 0.16 : -0.1) : 0) - (v < 3 ? 0.25 : 0), x, y);
  }, 84);
  litter(rnd, 88, 34, (x, y, s) => pebble(p, x, y, s));
  if (wet) for (const [x, y, w] of [[20, 96, 40], [180, 92, 24], [270, 98, 36]]) p.ball(x, y, w / 2 + 2, 4, [R.slate[0], R.slate[0]]).ball(x, y, w / 2, 3, [R.water[1], R.water[2], R.water[3]]).px(R.water[4], x - w / 4, y - 1, w / 4, 1);
  // Peñas en sombra que enmarcan la escena.
  for (const [x, y, r] of [[-4, 134, 20], [14, 138, 13], [324, 134, 22], [303, 139, 13]]) p.ball(x, y, r, r * 0.8, [INK, INK, R.slate[0], R.slate[1]]);
  return p.c;
}

/** Monte de noche o fraga talada: troncos en pie, o lo que queda de ellos. */
function paintWood(felled: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(felled ? 5 : 12);
  if (felled) {
    sky(p, 0, 70, [R.slate[2], R.slate[3], R.slate[4], R.slate[4], R.slate[5]], 8);
    ridge(p, 56, 9, 84, [R.slate[2], R.slate[3], R.slate[4]], 3, 0.6);
    // Humo del campamento y empalizada al fondo.
    for (const x0 of [70, 210]) for (let i = 0; i < 60; i++) { const y = 62 - i, r = 2 + i * 0.12, cx = x0 + Math.sin(i * 0.12) * 5 + i * 0.5; for (let dx = -r; dx <= r; dx++) if (noise((cx + dx) * 0.25, y * 0.25, 3) + (1 - i / 60) * 0.45 > bayer(Math.round(cx + dx), y) * 0.6 + 0.45) p.px(R.slate[dx < 0 ? 5 : 4], cx + dx, y); }
    for (let x = 0; x < AW; x += 6) { const h = Math.floor(rnd() * 5); p.px(R.wood[1], x, 60 + h, 5, 26).px(R.wood[2], x, 60 + h, 3, 24).px(R.wood[3], x, 60 + h, 1, 22).px(R.wood[2], x + 1, 59 + h, 3, 1).px(R.wood[3], x + 2, 58 + h).px(INK, x + 5, 63, 1, 21).px(R.wood[0], x + 1 + rnd() * 3, 66 + rnd() * 12, 1, 4); }
    p.px(R.wood[0], 0, 74, AW, 2).px(R.wood[3], 0, 73, AW, 1);
  } else {
    // Tres planos de troncos: cada uno más oscuro y más cerca. Entre ellos, luna y bruma.
    p.fill((x, y) => tone([INK, R.slate[0], R.slate[1], R.slate[2], R.slate[3], R.slate[4]], 0.08 + y / 190 + (1 - Math.min(1, Math.hypot(x - 158, (y - 44) * 1.3) / 95)) * 0.55 + (fbm(x * 0.03, y * 0.05, 4) - 0.5) * 0.35, x, y), 0, 86);
    for (let i = 0; i < 30; i++) { const x = rnd() * AW, w = 2 + rnd() * 3; p.px(R.slate[1], x, 0, w, 86).px(R.slate[2], x, 0, 1, 86); if (i % 3 === 0) p.line(R.slate[1], x, 30 + rnd() * 20, x + (rnd() - 0.5) * 26, 16 + rnd() * 10); }
    for (const x of [38, 94, 146, 196, 246, 268]) trunk(p, x, 88, -4, 6, (rnd() - 0.5) * 8, x, [INK, R.slate[0], R.slate[1], R.moss[0], R.slate[2]], [INK, R.moss[0]]);
    for (const [x, w] of [[10, 22], [66, 16], [118, 17], [214, 19], [290, 24]]) {
      p.line(R.wood[0], x, 34, x + (x % 4 ? 30 : -30), 8, 4).line(R.wood[1], x, 33, x + (x % 4 ? 30 : -30), 7);
      trunk(p, x, 94, -4, w, 3, x, [INK, R.wood[0], R.wood[0], R.wood[1], R.wood[2]]);
    }
    for (let i = 0; i < 34; i++) leaves(p, i * 10 + rnd() * 8 - 4, rnd() * 12 - 5, 15, 9, [INK, INK, R.moss[0], R.moss[1], R.moss[2]], i, -0.05);
  }
  turf(p, 83, felled ? DIRT : [R.moss[0], R.moss[0], R.moss[1], R.moss[1], R.moss[2]], felled ? 7 : 4, (x, y, v) => (felled && fbm(x * 0.03, y * 0.08, 12) > 0.56 ? GRASS : !felled && noise(x * 0.03, v * 0.05, 3) > 0.62 ? DIRT.slice(0, 4) : null));
  if (felled) {
    // Tocones con sus anillos, astillas y rodadas.
    for (const [x, y, s] of [[52, 90, 5], [168, 90, 7], [22, 93, 9], [300, 93, 9], [196, 94, 5]]) {
      p.ball(x + s * 0.5, y + 2, s * 1.8, 3, [R.wood[0], R.wood[0]]);
      trunk(p, x, y + 2, y - s, s * 1.9, 0, x);
      p.ball(x, y - s, s * 0.95, s * 0.42, [R.cloth[1], R.cloth[2], R.cloth[3]]).ball(x, y - s, s * 0.6, s * 0.25, [R.wood[3], R.cloth[1]]).ball(x, y - s, s * 0.4, s * 0.15, [R.cloth[2], R.cloth[3]]);
    }
    litter(rnd, 86, 170, (x, y, s) => void p.px(R.wood[0], x, y + 1, 1 + s * 3, 1).px([R.cloth[1], R.cloth[2], R.wood[3]][Math.floor(rnd() * 3)], x, y, 1 + s * 3, 1));
    litter(rnd, 86, 70, (x, y, s) => tuft(p, rnd, x, y, 2 + s * 4, R.moss));
  } else {
    litter(rnd, 86, 230, (x, y, s) => tuft(p, rnd, x, y, 2 + s * 4, [R.moss[0], R.moss[0], R.moss[1], R.moss[2]]));
    litter(rnd, 87, 70, (x, y) => void p.px([R.wood[2], R.bronze[0], R.wood[1]][Math.floor(rnd() * 3)], x, y, 3, 1));
    for (let i = 0; i < 22; i++) fern(p, rnd, rnd() * AW, 88 + rnd() * 8, 8 + rnd() * 4, [R.moss[0], R.moss[1], R.moss[2], R.moss[2]]);
    frame(p, rnd, GROUND);
  }
  return p.c;
}

/** Dentro del castro, de noche: muralla, casas redondas y dos teas. */
function paintCastro(): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(70), torches = [108, 236];
  sky(p, 0, 52, [INK, R.slate[0], R.slate[1], R.blue[0], R.slate[2]], 5);
  masonry(p, rnd, 40, 86, 1);
  for (let x = 0; x < AW; x += 14) p.px(R.slate[1], x, 35, 9, 6).px(R.slate[2], x, 35, 8, 1);
  for (const [cx, w] of [[44, 34], [286, 38], [172, 26]]) {
    for (let y = 60; y < 89; y += 4) for (let x = cx - w * 0.75, i = 0; x < cx + w * 0.7; x += 7, i++) p.px(R.slate[0], x, y, 7, 4).px(R.slate[x < cx - w * 0.2 ? 3 : x < cx + w * 0.3 ? 2 : 1], x + (y % 8 ? 2 : 0), y, 5, 3).px(R.slate[x < cx ? 3 : 2], x + (y % 8 ? 2 : 0), y, 4, 1);
    for (let y = 24; y < 65; y++) {
      const h = ((y - 24) / 40) * w + 1;
      for (let x = Math.ceil(cx - h); x < cx + h; x++) {
        const u = (x - cx) / h, curve = y - (1 - u * u) * 4 * ((y - 24) / 40), straw = hash(Math.round(u * 40), Math.floor(y / 4), cx);
        p.px(Math.floor(curve) % 9 === 0 ? INK : R.wood[Math.max(0, Math.min(3, (u < -0.35 ? 2 : u < 0.25 ? 1 : 0) + (straw > 0.75 ? 1 : straw < 0.15 ? -1 : 0)))], x, y);
      }
    }
    for (let i = 0; i < 24; i++) { const u = rnd() * 2 - 1; p.line(R.wood[1], cx + u * w, 63, cx + u * w * 1.04, 66 + rnd() * 2); }
    p.px(R.wood[1], cx - 8, 67, 16, 2).px(R.wood[2], cx - 8, 67, 16, 1).px(INK, cx - 6, 69, 12, 20).px(R.fire[0], cx - 4, 79, 8, 9).px(R.fire[1], cx - 2, 83, 4, 5).px(R.fire[2], cx - 1, 85, 2, 3);
  }
  // Enlosado, y la lumbre de las teas sobre él.
  p.fill((x, y) => {
    const v = y - 87, s = 1 / (0.5 + v / 45), c = cells((x - 160) * s, y * 1.9 * s + 40, 17, 11), warm = Math.max(...torches.map((t) => 1 - Math.hypot(x - t, (y - 92) * 2.2) / 62));
    if (c.edge < 1.2) return R.slate[0];
    if (warm * 0.75 > bayer(x, y) + 0.08) return c.edge < 2.6 && c.lit ? R.bronze[0] : c.id > 0.5 ? R.wood[2] : R.wood[1];
    return tone([R.slate[0], R.slate[1], R.slate[1], R.slate[2], R.slate[2]], 0.12 + fbm((x - 160) * 0.05 * s, y * 0.1 * s, 2) * 0.55 + (c.id - 0.5) * 0.24 + (c.edge < 2.6 ? (c.lit ? 0.18 : -0.1) : 0), x, y);
  }, 87);
  const lit = blend(p.c, R.fire[1], (x, y) => (y < 87 ? Math.max(...torches.map((t) => 0.5 * (1 - Math.hypot(x - t, y - 58) / 46))) : 0), 26);
  const [c, g] = canvas(AW, 180);
  g.drawImage(lit, 0, 0);
  const q = new Paint(AW, 180);
  for (const x of torches) q.px(INK, x - 1, 61, 4, 28).line(R.wood[2], x, 62, x, 87, 2).line(R.wood[3], x, 62, x, 87).px(R.iron[0], x - 2, 60, 6, 3);
  g.drawImage(q.c, 0, 0);
  return c;
}

/** El Alén: la misma tierra vista desde abajo, con los que esperan de pie al fondo. */
function paintAlen(): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(9), S = [INK, R.slate[0], ...R.seal];
  p.fill((x, y) => { const h = Math.abs(y - 40) / 44; return tone([S[0], S[1], S[1], S[2], S[2], S[3]], 0.05 + h * 0.62 + (fbm(x * 0.018, y * 0.07, 3) - 0.5) * 0.75, x, y); }, 0, 87);
  // Raíces que cuelgan del cielo.
  for (let i = 0; i < 38; i++) {
    const x = rnd() * AW, l = 14 + rnd() * 44, b = rnd() * 14 - 7, e = rnd() * 20 - 10;
    p.limb([[x, -2], [x + b, l * 0.5], [x + e, l]], 1.5 + rnd() * 3, 0.5, [INK, S[1], S[2], S[3]]);
    p.line(S[2], x + b, l * 0.5, x + b + (rnd() - 0.5) * 16, l * 0.5 + 6 + rnd() * 8);
    if (rnd() > 0.6) p.px(S[5], x + e, l + 1, 1, 2);
  }
  // Los que esperan, en dos filas: la de atrás casi se borra.
  for (const [n, dy, c, e] of [[60, -4, 1, 3], [40, 1, 2, 5]] as const) for (let i = 0; i < n; i++) {
    const x = ((i * 53.7 + dy * 7) % (AW + 8)) - 4, h = 11 + (i * 5) % 8, y = 87 + dy;
    p.px(S[c], x, y - h, 5, h).px(S[c], x - 1, y - h + 2, 7, h - 4).px(S[c], x + 1, y - h - 4, 3, 4).px(S[c + 1], x, y - h, 1, h - 2).px(S[c + 1], x + 1, y - h - 4, 1, 3);
    if (i % 4 === 0) p.px(S[e], x + 1, y - h - 2).px(S[e], x + 3, y - h - 2);
  }
  p.fill((x, y) => {
    const v = y - 86, s = 1 / (0.45 + v / 42), n = fbm((x - 160) * 0.03 * s, y * 0.16 * s, 5), vein = Math.abs(fbm((x - 160) * 0.022 * s, y * 0.07 * s, 9) - 0.5);
    return vein < 0.008 ? S[4] : tone([S[0], S[1], S[2], S[2], S[3], S[3]], 0.18 + n * 0.7 - v / 200, x, y);
  }, 86);
  litter(rnd, 90, 70, (x, y, s) => void p.px(S[3], x, y, 2 + s * 9, 1).px(S[4], x + 1, y, 1 + s * 3, 1));
  frame(p, rnd, GROUND, [INK, INK, S[1], S[2]]);
  return p.c;
}

/** El cabo: hierba, dos piedras hincadas y el mar entero detrás. Con el sol encima del agua, o sin él. */
function paintCape(low: boolean): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(low ? 91 : 38), sun = 214;
  const SKY = low ? ['#3a2748', '#6f3a58', '#a84e52', '#dd7440', '#f6a647', '#ffdc83'] : [R.slate[2], R.slate[3], R.slate[4], R.slate[4], R.slate[5], R.slate[6]];
  p.fill((x, y) => tone(SKY, y / 66 + (fbm(x * 0.012, y * 0.09, 4) - 0.5) * 0.42 + (low ? 0.24 * (1 - Math.min(1, Math.hypot(x - sun, (y - 58) * 1.6) / 90)) : 0), x, y), 0, 62);
  if (low) for (let i = 0; i < 9; i++) { const y = 14 + i * 5, w = 24 + rnd() * 60, x = rnd() * AW; p.px('#4a2c4c', x, y, w, 2).px('#f08a4a', x + 2, y + 2, w - 6, 1); }
  // El mar, con la senda de luz.
  p.fill((x, y) => {
    const v = (y - 62) / 22, n = noise(x * 0.07, y * 1.1, 6) - 0.5, glow = low ? Math.max(0, 1 - Math.abs(x - sun) / (14 + (y - 62) * 1.5)) : 0;
    if (glow > 0.15 && bayer(x, y) + n * 0.8 < glow) return glow > 0.6 ? '#ffe08a' : '#f0914a';
    return tone(low ? ['#a8565a', '#6a3f60', '#43335a', '#2b2748'] : [R.water[4], R.water[3], R.water[2], R.water[1]], v + n * 0.6, x, y);
  }, 62, 84);
  for (let i = 0; i < 40; i++) p.px(low ? '#f6a647' : R.water[5], rnd() * AW, 63 + rnd() * 19, 4 + rnd() * 9, 1);
  const G = low ? ['#241c2c', '#3a2f36', '#4f4a38', '#6f6440', '#97804a'] : GRASS;
  turf(p, 82, G, low ? 15 : 7, (x, _y, v) => (noise(x * 0.028, v * 0.06, 9) > 0.66 ? (low ? ['#3a2f36', '#5d4a44', '#7d5f4c'] : [R.slate[2], R.slate[3], R.slate[4]]) : null));
  litter(rnd, 84, 260, (x, y, s) => tuft(p, rnd, x, y, 2 + s * 4, low ? ['#241c2c', '#4f4a38', '#8a7444', '#e0a052'] : R.moss));
  // Piedras hincadas a los lados y, detrás, el borde.
  for (const [x, h, w] of [[26, 46, 9], [52, 30, 7], [292, 40, 9]]) {
    p.limb([[x, 92], [x + 1, 92 - h * 0.5], [x + 2, 92 - h]], w, w * 0.6, low ? ['#201a2c', '#3d3044', '#6b4a52', '#b0704c'] : R.slate.slice(1, 6), 0.02);
    p.px(low ? '#ffb45c' : R.slate[5], x + (low ? 5 : -4), 92 - h, 2, h * 0.7);
  }
  litter(rnd, 86, 40, (x, y, s) => pebble(p, x, y, s));
  frame(p, rnd, GROUND, low ? [INK, INK, '#241c2c', '#3a2f36'] : undefined);
  return p.c;
}

/** La cueva del rey: la misma piedra, con el brillo de lo que hay amontonado. */
function paintHoard(): HTMLCanvasElement {
  const c = blend(paintCave(false), '#c08a2c', (_, y) => 0.12 + Math.max(0, y - 40) * 0.0022, 12), p = new Paint(AW, 180), rnd = seeded(77), g = c.getContext('2d')!;
  for (const [x, y, s] of [[22, 88, 20], [70, 84, 14], [158, 83, 17], [286, 88, 22], [240, 84, 11]]) {
    p.ball(x, y, s * 1.3, s * 0.62, [R.bronze[0], R.bronze[1], R.bronze[2], R.bronze[3]]);
    for (let i = 0; i < s * 5; i++) { const u = rnd() * 2 - 1, v = rnd() - 0.6; p.px(R.bronze[rnd() > 0.55 ? 3 : 1], x + u * s * 1.15, y + v * s * 0.8, 2, 1); if (rnd() > 0.93) p.px('#fff6c8', x + u * s, y + v * s * 0.7); }
  }
  for (let i = 0; i < 46; i++) { const x = rnd() * AW, y = 92 + rnd() * 40; p.px(R.bronze[1], x, y + 1, 3, 1).px(R.bronze[3], x, y, 2, 1); }
  g.drawImage(p.c, 0, 0);
  return c;
}

const PAINT: Record<Exclude<Ground, 'praia'>, () => HTMLCanvasElement> = {
  camino: () => paintField(false), sal: () => paintField(true), cova: () => paintCave(false), furna: () => paintCave(true),
  monte: () => paintWood(false), fraga: () => paintWood(true), castro: paintCastro, alen: paintAlen, cabo: () => paintCape(false), solpor: () => paintCape(true),
  lume: () => blend(paintWood(true), '#c2451e', (_, y) => 0.42 - Math.abs(y - 78) * 0.004, 14),
  ouro: () => paintHoard(), mina: () => blend(paintCave(false), '#a8492a', (_, y) => 0.42 - y * 0.0008, 10),
};

/** Sitios según cuántos sean. Caturo tiene el suyo, con Sabela atada detrás. */
const PLACES: Record<number, [number, number][]> = { 1: [[118, 112]], 2: [[134, 103], [106, 120]], 3: [[132, 100], [98, 111], [134, 124]] };
/** Lupa delante y sus dos hilos detrás; los enormes ocupan medio campo. */
const SPECIAL: Record<string, [number, number][]> = { lupa: [[130, 118], [70, 104], [104, 100]], serpe: [[76, 124]], ente: [[80, 126]], ollaparo: [[112, 118]], urco: [[128, 114]], urco_mar: [[128, 114]], urco_porta: [[128, 114]], vakner: [[126, 114]], sapovello: [[124, 114]], cintolo: [[124, 113]], queima: [[122, 116]], tronante: [[122, 110]], baleiro: [[116, 118]] };
const CATURO: Place[] = [{ id: 'caturo', x: 134, y: 119 }, { id: 'estaca', x: 58, y: 105 }, { id: 'estaca', x: 96, y: 105 }];

export class FieldStage implements Stage {
  readonly slots = [[203, 95], [222, 105], [241, 116], [262, 126]] as const;
  readonly bench = [295, 104] as const;
  readonly fadeSpeed: number;
  readonly wet: boolean;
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
  private torches: boolean;
  private motes: Motes[];
  private captive = battler('sabela', 'hurt');

  constructor(place: Ground, enemies: string[]) {
    this.shore = place === 'praia' ? new Shore() : null;
    this.bg = place === 'praia' ? null : PAINT[place]();
    this.dry = ['cova', 'furna', 'alen', 'cabo', 'solpor', 'ouro', 'mina', 'lume'].includes(place);
    this.wet = !this.dry || place === 'furna';
    if (place === 'alen') [this.near, this.far] = [this.near, this.far].map((f) => blend(f, R.seal[1], () => 0.7));
    const air: Partial<Record<Ground, [Drift, number][]>> = { camino: [['leaf', 12]], fraga: [['ember', 9]], monte: [['fly', 16], ['leaf', 5]], cova: [['dust', 26]], furna: [['dust', 14]], castro: [['ember', 14]], alen: [['soul', 34]], cabo: [['leaf', 7]], solpor: [['ember', 18]], lume: [['ember', 26]], ouro: [['dust', 30]], mina: [['dust', 34]] };
    this.motes = (air[place] ?? []).map(([k, n]) => new Motes(k, n, GROUND));
    if (place === 'solpor' || place === 'lume') [this.near, this.far] = [this.near, this.far].map((f) => blend(f, '#c9685a', () => 0.6));
    this.torches = place === 'castro';
    this.held = enemies.includes('caturo');
    this.foes = this.held ? CATURO : enemies.map((id, i) => { const [x, y] = (SPECIAL[enemies[0]] ?? PLACES[enemies.length])[i]; return { id: id as FoeId, x, y }; });
    this.fadeSpeed = enemies.some(isHuge) ? 0.5 : 1.6;
    for (const f of this.foes) this.sheets[f.id] ??= foeSheet(f.id);
  }

  update(dt: number): void { this.t += dt; if (this.shore) this.shore.update(dt); else this.rain.update(dt); this.motes.forEach((m) => m.update(dt)); }
  back(g: G): void { if (!this.bg) return this.shore!.back(g); g.drawImage(this.bg, 0, 0); drawFog(g, this.far, 52, this.t * 6); if (this.torches) this.flames(g); if (!this.dry) drawSplashes(g, this.t, 14, 90, GROUND); }
  front(g: G): void { if (this.shore) return this.shore.front(g); this.motes.forEach((m) => m.draw(g)); drawFog(g, this.near, 110, this.t * 10); if (!this.dry) this.rain.draw(g); vignette(g, GROUND + 14); }
  private flames(g: G): void {
    for (const x of [109, 237]) {
      bloom(g, x, 56, 52 + (Math.floor(this.t * 9 + x) % 3), '#ff8030', 0.42);
      bloom(g, x, 100, 46, '#c8581e', 0.3);
      const f = Math.floor(this.t * 9 + x) % 4, r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x + dx, 58 + dy, w, h); };
      r(R.fire[0], -4, -4, 8, 6);
      r(R.fire[1], -3, -8 - (f % 2), 6, 10);
      r(R.fire[2], -2 + (f > 2 ? 1 : 0), -10 + (f % 3), 4, 11);
      r(R.fire[3], -1, -5, 2, 6);
      r(R.fire[4], 0, -1, 1, 2);
    }
  }
  warn(): void {}
  reset(): void {}
  spot(i: number): [number, number] { const f = this.foes[i]; return [f.x, f.y - this.sheets[f.id]!.mid]; }
  before(i: number): [number, number] { const f = this.foes[i]; return [f.x + this.sheets[f.id]!.foot + 15, f.y + 2]; }
  portrait(g: G, x: number, y: number, n: number, i: number): void {
    const s = this.sheets[this.foes[i].id]!;
    crop(g, s.pose.idle0, s.head[0], s.head[1], n, x, y);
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
      let pose: FoePose = Math.floor(time * 1.8 + i * 0.6) % 2 ? 'idle1' : 'idle0', dx = 0, dy = 0, lift = 0;
      if (v?.anim === 'strike' && v.animT < 0.55) {
        pose = v.animT < IMPACT ? 'crouch' : 'leap';
        if (v.reach && !s.still) {
          dx = Math.round((v.reach.x - 15 - f.x) * v.reach.k);
          dy = Math.round((v.reach.y - f.y) * v.reach.k);
          lift = Math.round(v.reach.up ?? 0);
        }
      } else if (v && v.flash > 0) {
        pose = 'hurt';
        dx = s.still ? 0 : -Math.round(v.flash * 4);
      }
      const k = v?.fade ?? 1;
      if (!s.still) cast(g, s.pose[pose], f.x + dx, f.y + dy, s.x, s.y, -0.7, 0.3, 0.24 * k);
      if (this.wet) mirror(g, s.pose[pose], f.x + dx, f.y + dy, s.x, s.y, 0.36 * k);
      contact(g, f.x + dx, f.y + dy, s.foot + 2, s.foot > 30 ? 7 : 4, k);
      dissolve(g, v && v.flash > 0.7 ? s.white : s.pose[pose], f.x - s.x + dx, f.y - s.y + dy - lift, v?.fade ?? 1);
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
    blit(g, this.captive, Math.round(x) - SIZE.x, y - SIZE.y);
  }
}
