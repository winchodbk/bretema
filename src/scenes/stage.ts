import { seeded } from '../combat/rng';
import { Ambient } from './ambient';
import { AW, GROUND, makeBoss, makeCrackedPillar, makeFog, makeGlow, SEAL, SPIRAL, type BossPose } from './backdrop';
import type { Fx } from './fx';
import { fbm, noise, ridge, sky, tone, tuft } from './nature';
import { bayer, blit, crop, density, dissolve, INK, Paint, R } from './pixels';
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
  reach?: { x: number; y: number; k: number; /** Altura del salto en ese punto. */ up?: number };
}

/** Lugar del combate: fondo, enemigos y sus reacciones. */
export interface Stage {
  /** Pies de los cuatro puestos. Con un solo personaje se usa el segundo. */
  readonly slots: readonly (readonly [number, number])[];
  readonly bench: readonly [number, number];
  readonly fadeSpeed: number;
  /** Suelo mojado: devuelve reflejos. */
  readonly wet?: boolean;
  update(dt: number): void;
  back(g: G): void;
  front(g: G): void;
  enemies(g: G, looks: (EnemyLook | undefined)[], time: number): void;
  /** Centro de un enemigo, para efectos y cifras. */
  spot(index: number): [number, number];
  /** Dónde se planta quien va a pegarle de cerca. */
  before(index: number): [number, number];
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
  readonly wet = true;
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
  /** El jefe está en el río: no se pasa de la orilla. */
  before(): [number, number] { return [196, 114]; }
  portrait(g: G, x: number, y: number, n: number): void { crop(g, this.boss.pose.idle, 80, 13 + n / 2, n, x, y); }

  fall(fx: Fx): number {
    fx.quake(8, 1.6);
    for (let i = 0; i < 6; i++) fx.burst(BOSS.x + 40 + i * 16, BOSS.y + 30 + (i % 3) * 25, [R.flesh[3], R.slate[3], R.flesh[4]], 24, { speed: 45, life: 1.5, g: 40 });
    return 1.4;
  }

  enemies(g: G, [v]: (EnemyLook | undefined)[], time: number): void {
    const fade = v?.fade ?? 1;
    if (fade < 1) blit(g, this.pillar, BOSS.x, BOSS.y);
    if (fade > 0) {
      let pose: BossPose = 'idle';
      if (v?.anim === 'strike' && v.animT < 0.7) pose = v.animT < IMPACT ? 'raise' : 'slam';
      if (v?.anim === 'cast' && v.animT < 1) pose = 'raise';
      const img = v && v.flash > 0.6 ? this.boss.white : this.boss.pose[pose];
      if (fade < 1) dissolve(g, img, BOSS.x, BOSS.y, fade);
      else {
        // Vaivén por franjas, en saltos de un píxel.
        const step = Math.floor(time * 8) / 8, k = density(img);
        for (let y = 0; y < img.height / k; y += 2) {
          g.drawImage(img, 0, y * k, img.width, 2 * k, BOSS.x + Math.round(Math.sin(step * 1.3 + y * 0.05) * 1.2), BOSS.y + y, img.width / k, 2);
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
    const p = new Paint(AW, 180), rnd = seeded(60);
    sky(p, 0, 64, [R.slate[1], R.slate[1], R.slate[2], R.slate[3], R.slate[4], R.slate[5]], 6);
    // Un claro sobre el horizonte, por donde se va el día.
    p.fill((x, y) => ((1 - Math.hypot((x - 96) / 90, (y - 57) / 9)) * 0.8 > bayer(x, y) + noise(x * 0.05, y * 0.5, 2) * 0.45 ? (y > 53 ? R.cloth[2] : R.slate[6]) : null), 46, 66);
    ridge(p, 58, 8, 66, [R.slate[3], R.slate[4], R.slate[5]], 4, 0.3);
    ridge(p, 63, 6, 67, [R.slate[1], R.slate[2], R.slate[3]], 9, 0.8);
    p.fill((x, y) => tone([R.water[4], R.water[3], R.water[2], R.water[2], R.water[1], R.water[1]], (y - 64) / 30 + (noise(x * 0.05, y * 0.8, 4) - 0.5) * 0.6 + Math.abs(x - 96) / 1100, x, y, 0.6), 64, 100);
    for (let i = 0; i < 34; i++) { const y = 66 + rnd() * 20; p.px(R.water[i % 3 ? 4 : 5], 96 + (rnd() - 0.5) * (50 + (y - 64) * 3), y, 3 + rnd() * 10, 1); }
    // Arena mojada, conchas y algas.
    p.fill((x, y) => {
      const v = y - 90 - Math.sin(x * 0.03) * 4 - Math.sin(x * 0.11) * 1.5;
      if (v < 0) return null;
      if (v < 1) return R.water[5];
      const s = 1 / (0.5 + v / 45), n = fbm((x - 160) * 0.045 * s, y * 0.14 * s, 7), wave = Math.sin(v * 1.1 * s + n * 11), wet = v < 7 + n * 9;
      if (wet) return tone([R.wood[1], R.cloth[0], R.cloth[0], R.slate[4]], n * 0.9 + (v < 3 ? 0.35 : 0), x, y);
      return tone([R.wood[2], R.cloth[0], R.cloth[0], R.cloth[1], R.cloth[1], R.cloth[2]], 0.1 + n * 0.62 + (x / AW) * 0.12 + (wave > 0.75 ? 0.13 : wave < -0.8 ? -0.12 : 0), x, y);
    }, 84);
    for (let i = 0; i < 130; i++) p.px([R.wood[1], R.cloth[3], R.slate[3], R.moss[1]][Math.floor(rnd() * 4)], rnd() * AW, 100 + rnd() * 78, 1 + rnd() * 3, 1);
    for (let i = 0; i < 9; i++) {
      const x = rnd() * AW, y = 101 + rnd() * 6;
      for (let k = 0; k < 5; k++) p.line(R.moss[k % 3], x + k * 3, y + rnd() * 2, x + k * 3 + 5, y + rnd() * 3 - 1);
    }
    for (let i = 0; i < 12; i++) { const x = rnd() * AW, y = 104 + rnd() * 26; p.px(R.wood[1], x, y + 2, 4, 1).px(R.cloth[3], x, y, 3, 2).px(R.cloth[4], x, y, 2, 1); }
    paintStoneBoat(p, 214, 80, false);
    for (let i = 0; i < 16; i++) {
      const x = rnd() * 320, y = 102 + rnd() * 30, s = 2 + rnd() * 5;
      if (x > 34 && x < 280) continue;
      p.ball(x + 2, y + s * 0.6, s * 1.7, s * 0.5, [R.wood[1], R.wood[1]]).ball(x, y, s * 1.6, s, R.slate.slice(0, 6)).px(R.moss[2], x - s, y - s * 0.4, s, 1);
    }
    // Junco marino en primer plano.
    for (let i = 0; i < 40; i++) { const e = rnd() ** 1.7 * 46; tuft(p, rnd, i % 2 ? e : AW - e, GROUND + 3, 7 + rnd() * 9, [INK, R.moss[0], R.moss[1], R.moss[2]]); }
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
