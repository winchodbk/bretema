/** La portada: una ría de noche, la luna, la barca de piedra y, por el monte, la Estadea con sus velas. En la orilla espera el grupo de la partida. */
import { seeded } from '../combat/rng';
import { members, type World } from '../save';
import { WALK, walkSheet } from '../map/walkers';
import { AW, makeFog } from './backdrop';
import { bloom, halo, vignette } from './light';
import { fbm, noise, sky, tone, tuft } from './nature';
import { dress } from './people';
import { bayer, blit, INK, Paint, R } from './pixels';
import { low } from './quality';
import { paintStoneBoat } from './stage';
import { drawFog, Motes } from './weather';

type G = CanvasRenderingContext2D;
const SEA = 92, MOON = { x: 246, y: 40, r: 17 };
/** Perfil del monte por el que pasa la procesión. */
const crest = (x: number): number => Math.round(SEA - 5 - 21 * Math.exp(-(((x - 78) / 62) ** 2)) - 11 * Math.exp(-(((x - 190) / 46) ** 2)) - Math.sin(x * 0.07) * 1.6 - noise(x * 0.12, 3, 8) * 3);
/** La orilla de este lado: sube hacia la derecha, donde está el grupo. */
const bank = (x: number): number => Math.round(171 - 25 / (1 + Math.exp((196 - x) / 16)) - Math.sin(x * 0.09) * 1.3 - noise(x * 0.15, 7, 3) * 2);
const TRISKEL = ['....##...', '...#..#..', '...#.....', '....#.##.', '.#.###..#', '#..#.#..#', '#..#..##.', '.##......'];

function paint(): HTMLCanvasElement {
  const p = new Paint(AW, 180), rnd = seeded(77);
  sky(p, 0, SEA, [R.slate[0], R.slate[0], R.blue[0], R.slate[1], R.blue[0], R.blue[1], R.slate[3]], 12);
  // El camino de estrellas, de punta a punta.
  for (let i = 0; i < 210; i++) {
    const x = rnd() * AW, band = 50 - (x - 20) * 0.16, near = rnd() < 0.62, y = near ? band + (rnd() + rnd() - 1) * 15 : rnd() * 74;
    if (y < 1 || y > 78 || Math.hypot(x - MOON.x, y - MOON.y) < 27) continue;
    p.px(R.slate[rnd() < 0.2 ? 6 : rnd() < 0.5 ? 5 : 4], x, y, 1, 1);
  }
  // La luna, con sus manchas y un cerco de humedad.
  p.fill((x, y) => {
    const d = Math.hypot(x - MOON.x, y - MOON.y);
    if (d < MOON.r) return tone([R.cloth[2], R.cloth[3], R.cloth[4], R.cloth[4], R.fire[4]], 1 - d / 46 - Math.max(0, fbm(x * 0.13, y * 0.13, 5) - 0.44) * 2.3 + (MOON.x - x) / 90, x, y, 0.3);
    return d < 40 && (1 - (d - MOON.r) / 23) * 0.5 > bayer(x, y) ? R.blue[1] : null;
  }, 0, SEA);
  // Nubes rotas.
  p.fill((x, y) => { if (Math.hypot(x - MOON.x, y - MOON.y) < MOON.r + 1) return null; const n = fbm(x * 0.018, y * 0.085, 31) + (y - 40) * 0.0032; return n > 0.6 + bayer(x, y) * 0.06 ? (n > 0.69 ? R.slate[2] : R.slate[1]) : null; }, 0, SEA);
  // Monte lejano, y el de la Estadea.
  p.fill((x, y) => (y > SEA - 9 - 9 * noise(x * 0.022, 1, 2) - 5 * noise(x * 0.07, 1, 4) ? (bayer(x, y) < 0.3 ? R.slate[2] : R.blue[1]) : null), 60, SEA);
  p.fill((x, y) => {
    const v = y - crest(x);
    if (v < 0) return null;
    return v < 1 ? R.slate[3] : tone([R.slate[1], R.slate[0], R.slate[0], INK], v / 30 + (noise(x * 0.3, y * 0.3, 6) - 0.5) * 0.7, x, y);
  }, 50, SEA);
  for (let x = 4; x < AW; x += 3) if (noise(x * 0.06, 2, 9) > 0.52) { const h = 2 + Math.floor(rnd() * 4), y = crest(x); p.px(R.slate[0], x, y - h, 1, h).px(R.slate[0], x - 1, y - h + 1, 3, h - 1); }
  // La ría.
  p.fill((x, y) => {
    const v = (y - SEA) / 70, glow = 1 - Math.abs(x - MOON.x + 4) / (16 + v * 62);
    return tone([R.water[0], R.slate[0], R.water[0], R.water[1], R.water[2], R.water[3]], 0.22 + Math.max(0, glow) * 0.5 - v * 0.16 + (noise(x * 0.045, y * 0.9, 4) - 0.5) * 0.5, x, y, 0.5);
  }, SEA, 180);
  p.px(R.slate[4], 0, SEA, AW, 1);
  // Nuestra orilla, a contraluz.
  p.fill((x, y) => {
    const v = y - bank(x);
    if (v < 0) return null;
    return v < 1 ? (x > 168 ? R.moss[2] : R.moss[1]) : tone([R.moss[1], R.moss[0], R.slate[0], INK, INK], v / 22 + (noise(x * 0.25, y * 0.35, 11) - 0.5) * 0.6, x, y);
  }, 130, 180);
  for (let i = 0; i < 74; i++) { const x = rnd() * AW; tuft(p, rnd, x, bank(x) + 2 + rnd() * 3, 3 + rnd() * 6, [INK, R.slate[0], R.moss[0], R.moss[1]]); }
  // Una piedra hincada con su trisquel.
  const sx = 301, sy = bank(sx) + 3;
  for (let y = 0; y < 35; y++) { const w = y < 4 ? 5 + y : 9 + (y > 24 ? 1 : 0); p.px(R.slate[1], sx - w, sy - 35 + y, w * 2, 1).px(R.slate[4], sx - w, sy - 35 + y, 1, 1).px(R.slate[2], sx - w + 1, sy - 35 + y, 5 + Math.floor(rnd() * 3), 1).px(INK, sx + w, sy - 35 + y, 1, 1); }
  p.px(R.slate[4], sx - 4, sy - 36, 8, 1);
  TRISKEL.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') p.px(R.slate[5], sx - 5 + i, sy - 27 + j, 1, 1); }));
  for (let i = 0; i < 9; i++) p.px(R.moss[1 + (i % 2)], sx - 9 + rnd() * 17, sy - 9 + rnd() * 9, 2, 1);
  return p.c;
}
function boat(): HTMLCanvasElement {
  const p = new Paint(72, 30);
  paintStoneBoat(p, 1, 14, true);
  return p.c;
}

export class Cover {
  private static art: { bg: HTMLCanvasElement; boat: HTMLCanvasElement } | null = null;
  private t = 40;
  private far = makeFog(384, 34, R.slate[4], 0.42, 5);
  private near = makeFog(384, 30, R.slate[3], 0.4, 9);
  private flies = new Motes('fly', 12, 52);
  private crew: string[];
  constructor(w: World | null = null) {
    Cover.art ??= { bg: paint(), boat: boat() };
    dress(w?.worn ?? {});
    this.crew = w ? members(w) : ['breixo'];
  }
  update(dt: number): void { this.t += dt; this.flies.update(dt); }

  /** `party`: pinta también al grupo en la orilla. */
  draw(g: G, party = false): void {
    const t = this.t, { bg, boat: hull } = Cover.art!;
    g.drawImage(bg, 0, 0);
    // Unas pocas estrellas laten.
    for (let i = 0; i < 16; i++) {
      const x = (i * 83 + 11) % AW, y = Math.round(50 - (x - 20) * 0.16 + ((i * 37) % 25) - 12), k = Math.sin(t * (0.8 + (i % 4) * 0.3) + i * 2);
      if (k < 0.3 || y < 2 || Math.hypot(x - MOON.x, y - MOON.y) < 27) continue;
      g.fillStyle = R.slate[6];
      g.fillRect(x, y, 1, 1);
      if (k > 0.86) { g.fillStyle = R.slate[4]; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillRect(x + dx, y + dy, 1, 1); }
    }
    bloom(g, MOON.x, MOON.y, 46, '#9fb6c8', 0.3);
    // La Estadea: cruza el monte, desaparece y vuelve a empezar.
    for (let i = 0; i < 9; i++) {
      const x = ((t * 3.2) % 400) - 20 - i * 8;
      if (x < 2 || x > AW - 2) continue;
      const y = crest(x), lit = Math.sin(t * 7 + i * 2.3) > -0.6, px = Math.round(x);
      g.fillStyle = INK;
      g.fillRect(px - 1, y - 4, 2, 4);
      if (i === 0) { g.fillRect(px - 1, y - 8, 1, 8); g.fillRect(px - 2, y - 7, 3, 1); }
      g.fillStyle = lit ? R.seal[4] : R.seal[3];
      g.fillRect(px + 1, y - 4, 1, 1);
      if (lit) bloom(g, px + 1, y - 4, 7, '#a0dcbc', 0.4);
      // Su reflejo, abajo en el agua.
      if (Math.sin(t * 2.4 + i * 1.7) > 0) { g.fillStyle = R.seal[1]; g.fillRect(px, SEA + 4 + ((i * 5) % 9), 2, 1); }
    }
    drawFog(g, this.far, SEA - 26, t * 5);
    // El brillo de la luna en el agua.
    for (let i = 0; i < 46; i++) {
      const y = SEA + 2 + ((i * 13) % 54), w = 9 + (y - SEA) * 0.55, k = Math.sin(t * (1.1 + (i % 5) * 0.23) + i * 1.9);
      if (k < 0.1) continue;
      g.fillStyle = k > 0.8 ? R.cloth[4] : k > 0.45 ? R.water[4] : R.water[3];
      g.fillRect(Math.round(MOON.x - 4 + Math.sin(i * 7.3) * w - k * 4), y, Math.round(3 + k * 7), 1);
    }
    // La barca, que nadie lleva.
    const bx = Math.round(176 + Math.sin(t * 0.11) * 9), by = 103 + Math.round(Math.sin(t * 0.9) * 1.2);
    g.fillStyle = R.water[0];
    for (let i = 0; i < 9; i++) g.fillRect(bx + 8 + i + Math.round(Math.sin(t * 1.6 + i) * 2), by + 25 + i, 52 - i * 5, 1);
    g.drawImage(hull, bx, by);
    g.fillStyle = R.water[3];
    for (let i = 0; i < 4; i++) g.fillRect(bx + 6 + i * 15 + Math.round(Math.sin(t * 1.3 + i) * 3), by + 25, 8, 1);
    drawFog(g, this.near, 122, t * 9);
    if (party) this.crew.slice(0, 7).forEach((id, i) => {
      // Breixo delante; los demás, a los lados.
      const x = id === 'breixo' ? 238 : 238 + [-19, 19, -37, 37, -54, -70][(this.crew.indexOf('breixo') < i ? i - 1 : i)], y = bank(x) + 5 + (i % 2) * 2;
      g.fillStyle = INK;
      for (let dx = -7; dx <= 7; dx++) if (bayer(dx + 9, i) < 0.7) g.fillRect(x + dx, y, 1, 1);
      blit(g, walkSheet(id).frame('up', 0), x - WALK.x, y - WALK.y + (Math.sin(t * 1.5 + i * 1.3) > 0.55 ? 0.5 : 0));
    });
    if (!low()) { g.save(); g.translate(0, 128); this.flies.draw(g); g.restore(); }
    vignette(g);
    halo(g, 0.7);
  }
}
