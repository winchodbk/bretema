import { seeded } from '../combat/rng';
import { Ambient } from './ambient';
import { AW, GROUND, gradient, makeBoss, makeCrackedPillar, makeFog, makeGlow, SEAL, SPIRAL, type BossPose } from './backdrop';
import type { Fx } from './fx';
import { bayer, dissolve, INK, Paint, R } from './pixels';
import { drawFog, Rain } from './weather';

type G = CanvasRenderingContext2D;

/** Segundos de impulso antes de que un golpe conecte. */
export const IMPACT = 0.26;

/** Lo que un escenario necesita saber de un enemigo para dibujarlo. */
export interface EnemyLook {
  flash: number;
  anim: 'none' | 'strike' | 'cast';
  animT: number;
  /** 1 = entero, 0 = deshecho. */
  fade: number;
  /** Embestida: punto al que se lanza y cuánto ha recorrido (0 a 1). */
  reach?: { x: number; y: number; k: number };
}

/** Lugar del combate: fondo, enemigos y sus reacciones. */
export interface Stage {
  /** Pies de los cuatro puestos. Con un solo personaje se usa el segundo. */
  readonly slots: readonly (readonly [number, number])[];
  readonly bench: readonly [number, number];
  readonly fadeSpeed: number;
  update(dt: number): void;
  back(g: G): void;
  front(g: G): void;
  enemies(g: G, looks: (EnemyLook | undefined)[], time: number): void;
  /** Centro de un enemigo, para efectos y cifras. */
  spot(index: number): [number, number];
  portrait(g: G, x: number, y: number, size: number, index: number): void;
  /** Un enemigo cae; devuelve cuánto esperar. */
  fall(fx: Fx, index: number): number;
  /** Se anuncia el movimiento clave. */
  warn(): void;
  reset(): void;
}

const SLOTS = [[212, 97], [230, 106], [248, 115], [266, 124]] as const;
const BOSS = { x: 1, y: 13 };

/** Bajo el puente, con O Que Sostén fundido en el pilar. */
export class BridgeStage implements Stage {
  readonly slots = SLOTS;
  readonly bench = [292, 104] as const;
  readonly fadeSpeed = 0.6;
  private boss = makeBoss();
  private glow = makeGlow(R.seal[1], 24);
  private pillar = makeCrackedPillar();
  private ambient = new Ambient();

  update(dt: number): void { this.ambient.update(dt); }
  back(g: G): void { this.ambient.back(g); }
  front(g: G): void { this.ambient.front(g); }
  warn(): void { this.ambient.ebbTarget = 1; }
  reset(): void { this.ambient.ebbTarget = 0; }
  spot(): [number, number] { return [BOSS.x + SEAL.x, BOSS.y + SEAL.y - 6]; }
  portrait(g: G, x: number, y: number, n: number): void { g.drawImage(this.boss.pose.idle, 80 - n / 2, 13, n, n, x, y, n, n); }

  fall(fx: Fx): number {
    fx.quake(8, 1.6);
    for (let i = 0; i < 6; i++) fx.burst(BOSS.x + 40 + i * 16, BOSS.y + 30 + (i % 3) * 25, [R.flesh[3], R.slate[3], R.flesh[4]], 24, { speed: 45, life: 1.5, g: 40 });
    return 1.4;
  }

  enemies(g: G, [v]: (EnemyLook | undefined)[], time: number): void {
    const fade = v?.fade ?? 1;
    if (fade < 1) g.drawImage(this.pillar, BOSS.x, BOSS.y);
    if (fade > 0) {
      let pose: BossPose = 'idle';
      if (v?.anim === 'strike' && v.animT < 0.7) pose = v.animT < IMPACT ? 'raise' : 'slam';
      if (v?.anim === 'cast' && v.animT < 1) pose = 'raise';
      const img = v && v.flash > 0.6 ? this.boss.white : this.boss.pose[pose];
      if (fade < 1) dissolve(g, img, BOSS.x, BOSS.y, fade);
      else {
        // Vaivén por franjas, en saltos de un píxel.
        const step = Math.floor(time * 8) / 8;
        for (let y = 0; y < img.height; y += 2) {
          g.drawImage(img, 0, y, img.width, 2, BOSS.x + Math.round(Math.sin(step * 1.3 + y * 0.05) * 1.2), BOSS.y + y, img.width, 2);
        }
        const ox = BOSS.x + SEAL.x + Math.round(Math.sin(step * 1.3 + SEAL.y * 0.05) * 1.2), oy = BOSS.y + SEAL.y;
        g.drawImage(this.glow[[0, 1, 2, 1][Math.floor(time * 3) % 4]], ox - 24, oy - 24);
        SPIRAL.forEach(([x, sy], i) => {
          const k = (i / SPIRAL.length + time * 0.35) % 1;
          g.fillStyle = k > 0.8 ? R.seal[4] : k > 0.6 ? R.seal[3] : R.seal[2];
          g.fillRect(ox + x, oy + sy, 1, 1);
        });
      }
    }
    // Agua que rompe en la base del pilar.
    for (let x = 0; x < 160; x += 2) {
      const h = Math.round(4 + Math.sin(x * 0.4 + time * 3) * 1.4 + Math.sin(x * 0.13 - time * 2)) - Math.round(this.ambient.ebb * 6);
      if (h <= 0) continue;
      g.fillStyle = R.water[1];
      g.fillRect(BOSS.x + x, GROUND - h, 2, h);
      g.fillStyle = x > 44 && x < 112 ? R.water[4] : R.water[3];
      g.fillRect(BOSS.x + x, GROUND - h, 2, 1);
    }
  }
}

/** Barca de piedra sin remos ni vela, vista de costado. `w` ≈ 70. */
export function paintStoneBoat(p: Paint, x: number, y: number, body: boolean): void {
  for (let i = 0; i < 70; i++) {
    const u = (i - 35) / 35, top = y - 3 - Math.round(u * u * 7), bottom = y + 11 - Math.round(Math.abs(u) ** 3.2 * 13);
    if (bottom <= top) continue;
    p.px(R.slate[2], x + i, top, 1, bottom - top).px(R.slate[5], x + i, top, 1, 1).px(R.slate[4], x + i, top + 1, 1, 1);
    if (i % 5 < 2) p.px(R.slate[3], x + i, top + 3 + (i % 3), 1, 2);
    p.px(R.slate[1], x + i, bottom - 2, 1, 2);
    if (i > 5 && i < 64) p.px(INK, x + i, top, 1, 2);
  }
  if (body) p.tube(x + 18, y - 4, x + 50, y - 4, 3.2, 2.6, R.cloth.slice(1), 0.1).px(R.cloth[0], x + 28, y - 5, 1, 4).px(R.cloth[0], x + 40, y - 5, 1, 4);
}

/** Playa de la aldea al anochecer: fondo del título y de los primeros combates. */
export class Shore {
  private t = 0;
  private rain = new Rain(50, GROUND + 4);
  private far = makeFog(384, 40, R.slate[4], 0.4, 5);
  private near = makeFog(384, 26, R.slate[4], 0.2, 9);
  private bg = Shore.paint();

  private static paint(): HTMLCanvasElement {
    const p = new Paint(AW, 180), g = p.c.getContext('2d')!, rnd = seeded(60);
    gradient(g, 0, 62, [R.slate[0], R.slate[1], R.slate[2], R.slate[3], R.slate[4]]);
    for (let i = 0; i < 24; i++) {
      const x = rnd() * AW, y = 8 + rnd() * 36, w = 20 + rnd() * 50, k = y < 24 ? 2 : 3;
      for (let r = 0; r < 4; r++) p.px(R.slate[r ? k : k + 1], x + r * 3, y + r, Math.max(4, w * (1 - r * 0.22)), 1);
    }
    for (let x = 0; x < AW; x++) {
      const y = Math.round(55 - Math.sin(x * 0.017 + 1) * 6 - Math.sin(x * 0.05) * 2);
      p.px(R.slate[2], x, y, 1, 64 - y).px(R.slate[3], x, y);
    }
    gradient(g, 62, 92, [R.water[3], R.water[2], R.water[1], R.water[1]]);
    for (let i = 0; i < 70; i++) p.px(R.water[i % 3 ? 3 : 4], rnd() * AW, 64 + rnd() * 26, 4 + rnd() * 16, 1);
    // Arena mojada, conchas y algas.
    for (let y = 86; y < 180; y++) {
      for (let x = 0; x < AW; x++) {
        const edge = 90 + Math.sin(x * 0.03) * 4 + Math.sin(x * 0.11) * 1.5;
        if (y < edge) continue;
        const v = (y - edge) / 34 + (x / AW) * 0.35;
        p.px(R.cloth[v > 0.35 + bayer(x, y) * 0.6 ? 1 : 0], x, y);
        if (y < edge + 1) p.px(R.water[5], x, y);
      }
    }
    for (let i = 0; i < 240; i++) {
      const x = rnd() * AW, y = 98 + rnd() * 80;
      p.px([R.wood[1], R.cloth[2], R.slate[3], R.moss[1]][Math.floor(rnd() * 4)], x, y, 1 + rnd() * 5, 1);
    }
    paintStoneBoat(p, 214, 80, false);
    for (let i = 0; i < 9; i++) {
      const x = 8 + rnd() * 300, y = 104 + rnd() * 26, s = 2 + rnd() * 4;
      if (x > 30 && x < 270) continue;
      p.ball(x, y, s * 1.6, s, R.slate.slice(0, 5));
    }
    return p.c;
  }

  update(dt: number): void {
    this.t += dt;
    this.rain.update(dt);
  }
  back(g: G): void {
    g.drawImage(this.bg, 0, 0);
    drawFog(g, this.far, 48, this.t * 6);
    // Espuma que va y viene.
    const reach = Math.round(Math.sin(this.t * 0.9) * 2);
    for (let x = 0; x < AW; x += 2) {
      const y = Math.round(91 + Math.sin(x * 0.03) * 4 + Math.sin(x * 0.11) * 1.5 + reach + Math.sin(x * 0.3 + this.t) * 0.7);
      g.fillStyle = R.water[4];
      g.fillRect(x, y, 2, 1);
    }
  }
  front(g: G): void {
    drawFog(g, this.near, 108, this.t * 11);
    this.rain.draw(g);
  }
}
