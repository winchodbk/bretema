import { audio } from '../audio/audio';
import { SOUNDS, type SoundId } from '../audio/sounds';
import { AW, GROUND } from './backdrop';
import { bayer, R } from './pixels';
import { some } from './quality';
import { beam, blaze, bolt, chain, crescent, fall, flash, gorse, jaws, orb, star, streak, wave } from './strikes';

type G = CanvasRenderingContext2D;
interface Particle { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; color: string; size: number }
interface Timed { t: number; dur: number; draw: (g: G, k: number) => void; glare?: boolean }

/** Color del filo según el elemento: [borde, medio, cuerpo, luz]. */
const EDGE: Record<string, readonly string[]> = {
  fuego: [R.fire[0], R.fire[1], R.fire[2], R.fire[4]], agua: [R.water[1], R.water[3], R.water[4], R.water[5]], sagrado: [R.bronze[1], R.bronze[2], R.bronze[3], R.fire[4]],
  tierra: [R.wood[0], R.wood[2], R.wood[3], R.cloth[3]], oscuro: [R.slate[0], R.seal[1], R.seal[2], R.seal[4]], trueno: [R.blue[0], R.blue[2], R.blue[3], R.iron[3]],
};
const BLADE = [R.iron[0], R.iron[1], R.iron[2], R.iron[3]] as const;
/** Sonido de los que no se llaman como el suyo. */
const HEARD: Record<string, SoundId> = {
  corte: 'slash', sube: 'slash', estoque: 'slash', cruz: 'slash', xiro: 'slash', tallo: 'slash', fouce: 'slash', fouceSube: 'slash', caida: 'slash', coitelos: 'slash', cadea: 'slash', garra: 'slash',
  golpe: 'hurt', golpazo: 'crumble', toque: 'beat', dentada: 'hurt', onda: 'tierra', toxos: 'tierra', bruar: 'charged', area: 'herba',
  treboada: 'trueno', raio: 'trueno', faisca: 'trueno', lapa: 'fuego', labarada: 'fuego', borralla: 'fuego', sarabia: 'chorro', estrelas: 'sagrado', faro: 'sagrado', lumieira: 'sagrado',
};
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Efectos en el búfer de baja resolución. */
export class Fx {
  private parts: Particle[] = [];
  private timed: Timed[] = [];
  private pending: { t: number; run: () => void }[] = [];
  private shakeT = 0;
  private shakeN = 0;

  update(dt: number): void {
    this.shakeT = Math.max(0, this.shakeT - dt);
    for (const p of this.pending) if ((p.t -= dt) <= 0) p.run();
    this.pending = this.pending.filter((p) => p.t > 0);
    for (const p of this.parts) {
      p.life -= dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const f of this.timed) f.t += dt;
    this.timed = this.timed.filter((f) => f.t < f.dur);
  }

  later(delay: number, run: () => void): void {
    this.pending.push({ t: delay, run });
  }

  get shake(): [number, number] {
    if (this.shakeT <= 0) return [0, 0];
    return [Math.round((Math.random() - 0.5) * this.shakeN), Math.round((Math.random() - 0.5) * this.shakeN)];
  }

  quake(n: number, t: number): void {
    if (calm) return;
    this.shakeN = n;
    this.shakeT = t;
  }

  burst(x: number, y: number, colors: string[], n: number, o: { speed?: number; g?: number; life?: number; up?: number; spread?: number } = {}): void {
    for (let i = 0, m = some(n); i < m; i++) {
      const a = Math.random() * Math.PI * 2, v = (o.speed ?? 40) * (0.3 + Math.random());
      const life = (o.life ?? 0.6) * (0.6 + Math.random() * 0.6), s = o.spread ?? 4;
      this.parts.push({
        x: x + (Math.random() - 0.5) * s, y: y + (Math.random() - 0.5) * s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 0),
        g: o.g ?? 60, life, max: life, color: pick(colors), size: Math.random() > 0.6 ? 2 : 1,
      });
    }
  }

  /** Fogonazo. Nunca dos encima, y ninguno si se ha pedido menos movimiento. */
  private glare(dur: number, c: string, most: number): void {
    if (calm || this.timed.some((f) => f.glare)) return;
    this.timed.push({ t: 0, dur, draw: flash(c, most), glare: true });
  }

  private add(dur: number, draw: Timed['draw']): void {
    this.timed.push({ t: 0, dur, draw });
  }

  /** Efecto de una habilidad sobre un objetivo, según elemento o tipo. */
  play(kind: string, x: number, y: number, element?: string, all: [number, number][] = [[x, y]]): void {
    if (HEARD[kind]) audio.sfx(HEARD[kind]);
    if (this.strike(kind, x, y, (element && EDGE[element]) || BLADE, all)) return;
    // Los efectos sin sonido propio ya lo piden aparte.
    if (kind in SOUNDS) audio.sfx(kind as SoundId);
    switch (kind) {
      case 'trueno': {
        const bolts = Array.from({ length: 3 }, () => {
          const pts: [number, number][] = [];
          let bx = x + (Math.random() - 0.5) * 50;
          for (let by = 0; by < y; by += 7) {
            pts.push([bx, by]);
            bx += (x - bx) * 0.22 + (Math.random() - 0.5) * 15;
          }
          return [...pts, [x, y] as [number, number]];
        });
        this.add(0.45, (g, k) => {
          const pts = bolts[Math.min(2, Math.floor(k * 3))];
          if (Math.floor(k * 12) % 3 === 2) return;
          for (const [color, w] of [[R.blue[3], 3], [R.iron[3], 1]] as const) {
            g.fillStyle = color;
            for (let i = 1; i < pts.length; i++) {
              const [ax, ay] = pts[i - 1], [cx, cy] = pts[i];
              for (let j = 0; j < 7; j++) g.fillRect(Math.round(ax + ((cx - ax) * j) / 7 - w / 2), Math.round(ay + ((cy - ay) * j) / 7), w, 2);
            }
          }
        });
        this.burst(x, y, [R.iron[3], R.blue[3]], 22, { speed: 80 });
        this.quake(4, 0.25);
        break;
      }
      case 'fuego':
        for (let i = 0; i < 5; i++) this.burst(x + (Math.random() - 0.5) * 30, y + 8, [R.fire[3], R.fire[2], R.fire[1], R.fire[0]], 13, { speed: 24, g: -70, life: 0.8, up: 20, spread: 12 });
        break;
      case 'sagrado':
        this.add(0.6, (g, k) => {
          const w = Math.round(20 * Math.sin(Math.PI * k)), core = Math.round(w / 3);
          for (let py = 0; py < y + 14; py++) {
            for (let px = Math.round(x) - w; px < x + w; px++) {
              const d = Math.abs(px - x);
              if (d > core && (1 - d / w) * 0.8 < bayer(px, py)) continue;
              g.fillStyle = d <= core ? R.fire[4] : R.bronze[3];
              g.fillRect(px, py, 1, 1);
            }
          }
        });
        this.burst(x, y, [R.fire[4], R.bronze[3]], 24, { speed: 30, g: -40, life: 0.9, spread: 26 });
        break;
      case 'agua':
        this.add(1.3, (g, k) => {
          // Frente empinado y cola larga: el río entero, no una joroba.
          const front = k * (AW * 2.1);
          for (let cx = Math.max(0, Math.floor(front - AW)); cx < Math.min(AW, front); cx++) {
            const d = (front - cx) / AW;
            const h = Math.round(Math.min(1, d * 14 + 0.15) * (1 - d) ** 1.3 * 62 + Math.sin(cx * 0.13 + k * 26) * 3 + Math.sin(cx * 0.4 - k * 40) * 1.5);
            if (h <= 0) continue;
            const top = GROUND + 4 - h;
            for (let j = 0; j < h; j++) {
              // Cresta de espuma, cuerpo opaco y cola tramada que deja ver detrás.
              if (d > 0.3 && 1.5 - d * 1.6 < bayer(cx, j)) continue;
              const foam = d < 0.05 ? 8 : 2;
              g.fillStyle = j < foam ? R.water[j < foam / 2 ? 5 : 4] : j < h * 0.4 ? R.water[3] : R.water[(cx + j * 3) % 11 === 0 ? 3 : 2];
              g.fillRect(cx, top + j, 1, 1);
            }
          }
        });
        this.quake(5, 0.9);
        break;
      case 'parada':
        this.add(0.3, (g, k) => {
          const r0 = 3 + k * 12, r1 = r0 + 7 * (1 - k);
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + 0.2;
            g.fillStyle = i % 2 ? R.iron[3] : R.fire[4];
            for (let d = r0; d < r1; d++) g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), i % 2 ? 1 : 2, i % 2 ? 1 : 2);
          }
        });
        this.burst(x, y, [R.iron[3], R.fire[4], R.bronze[3]], 16, { speed: 90, life: 0.35 });
        this.quake(4, 0.12);
        break;
      case 'chorro':
        for (let i = 0; i < 4; i++) this.burst(x + (i - 1.5) * 9, y + 14, [R.water[5], R.water[4], R.water[3]], 14, { speed: 34, g: 190, life: 0.8, up: 85, spread: 10 });
        this.quake(3, 0.25);
        break;
      case 'tierra':
        // Raíces y pizarra que revientan el suelo.
        this.add(0.7, (g, k) => {
          const up = Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5) * (k > 0.75 ? (1 - k) * 4 : 1);
          for (let i = -3; i <= 3; i++) {
            const h = Math.round((34 - Math.abs(i) * 6) * up);
            for (let j = 0; j < h; j++) {
              const w = Math.max(1, Math.round((1 - j / h) * 5)), px = Math.round(x + i * 8 + Math.sin(j * 0.35 + i) * 2 + i * j * 0.12 - w / 2);
              g.fillStyle = R.wood[0];
              g.fillRect(px - 1, Math.round(y + 24 - j), w + 2, 1);
              g.fillStyle = R.wood[j % 7 === 0 ? 1 : 2];
              g.fillRect(px, Math.round(y + 24 - j), w, 1);
            }
          }
        });
        this.burst(x, y + 20, [R.slate[4], R.wood[2], R.moss[3]], 26, { speed: 50, g: 170, up: 60, spread: 40 });
        this.quake(5, 0.4);
        break;
      case 'oscuro':
        // Se cierra sobre el blanco y luego estalla.
        this.add(0.55, (g, k) => {
          const rad = k < 0.6 ? 30 * (1 - k) : 12 + (k - 0.6) * 60;
          for (let dy = -34; dy <= 34; dy++) for (let dx = -34; dx <= 34; dx++) {
            const d = Math.hypot(dx, dy * 1.15);
            if (d > rad || (d / rad) * (0.4 + k) > bayer(Math.round(x) + dx, Math.round(y) + dy) + 0.35) continue;
            g.fillStyle = d > rad - 2 ? R.seal[3] : R.slate[0];
            g.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1);
          }
        });
        this.burst(x, y, [R.seal[3], R.seal[2], R.cloth[4]], 20, { speed: 45, g: 20, life: 0.9 });
        break;
      case 'heal':
        this.burst(x, y + 8, [R.moss[4], R.moss[3], R.cloth[4]], 20, { speed: 9, g: -55, life: 0.9, spread: 22 });
        break;
      case 'status':
        this.add(0.45, (g, k) => {
          g.fillStyle = R.bronze[3];
          for (let i = 0; i < 22; i++) {
            const a = (i / 22) * Math.PI * 2;
            g.fillRect(Math.round(x + Math.cos(a) * 17 * k), Math.round(y + 10 + Math.sin(a) * 6 * k - k * 14), 1, 2);
          }
        });
        break;
      default:
        this.add(0.24, (g, k) => {
          for (let i = 0; i < 28; i++) {
            const q = i / 28;
            if (q > k * 2 || q < k * 2 - 1.1) continue;
            const w = Math.round(3 * Math.sin(Math.PI * q)) + 1;
            g.fillStyle = R.iron[3];
            g.fillRect(Math.round(x + 16 - q * 32), Math.round(y - 15 + q * 28 + Math.sin(Math.PI * q) * 5), w, w);
          }
        });
        this.burst(x, y, [R.iron[2], R.slate[4]], 9, { speed: 55 });
    }
  }

  /** Golpes con arma y magias con dibujo propio. Devuelve si lo era. */
  private strike(kind: string, x: number, y: number, c: readonly string[], all: [number, number][]): boolean {
    const chips = (n: number, speed = 60) => this.burst(x, y, [c[3], c[2]], n, { speed, life: 0.4 });
    switch (kind) {
      case 'corte': this.add(0.3, crescent(x + 14, y - 4, 26, -100, -235, 6, c)); chips(9); break;
      case 'sube': this.add(0.3, crescent(x + 12, y + 2, 25, 105, 250, 5.5, c)); chips(9); break;
      case 'estoque': this.add(0.26, streak(x + 30, y + 1, x - 26, y - 2, 2.6, c)); this.later(0.04, () => this.add(0.24, star(x - 4, y - 1, 13, c, 7))); chips(8, 80); break;
      case 'cruz': this.add(0.28, streak(x + 22, y - 20, x - 22, y + 18, 3, c)); this.later(0.07, () => this.add(0.28, streak(x - 22, y - 20, x + 22, y + 18, 3, c))); chips(14, 75); this.quake(2, 0.1); break;
      case 'xiro': {
        // Un solo giro que abarca a todos.
        const xs = all.map((p) => p[0]), wide = (Math.max(...xs) - Math.min(...xs)) / 2 + 34;
        this.add(0.36, crescent(x, y + 6, wide, 25, -205, wide > 45 ? 8 : 6, c, 0.42));
        for (const [ax, ay] of all) this.burst(ax, ay, [c[3], c[2]], 8, { speed: 60, life: 0.4 });
        break;
      }
      case 'tallo': this.add(0.42, streak(x + 52, y - 12, x - 52, y + 10, 5, c)); this.glare(0.18, c[3], 0.28); chips(20, 95); this.quake(4, 0.2); break;
      case 'caida': this.add(0.36, crescent(x + 22, y + 10, 42, -65, -190, 8, c)); chips(14, 80); this.burst(x, y + 16, [R.slate[4], R.wood[3]], 12, { speed: 45, g: 150, up: 40, spread: 26 }); this.quake(3, 0.16); break;
      case 'fouce': this.add(0.38, crescent(x + 2, y, 27, -40, -260, 8, c, 0.86)); chips(8); break;
      case 'fouceSube': this.add(0.36, crescent(x, y - 3, 24, 60, 280, 7, c)); chips(8); break;
      case 'golpe': this.add(0.34, star(x, y, 19, c === BLADE ? [R.bronze[1], R.bronze[2], R.bronze[3], R.fire[4]] : c)); chips(10, 70); this.quake(3, 0.12); break;
      case 'golpazo': this.add(0.42, star(x, y, 32, c === BLADE ? [R.bronze[1], R.bronze[2], R.bronze[3], R.fire[4]] : c, 11)); this.burst(x, y + 14, [R.slate[4], R.wood[3], R.slate[5]], 20, { speed: 65, g: 170, up: 50, spread: 24 }); this.quake(6, 0.22); break;
      case 'toque': this.add(0.26, star(x, y, 11, c, 6)); chips(6, 45); break;
      case 'garra': for (let i = 0; i < 3; i++) this.later(0.001 + i * 0.03, () => this.add(0.3, crescent(x - 16 + i * 8, y + 2, 25, -80, 45, 2.6, [R.red[1], R.red[2], R.red[3], R.cloth[4]]))); chips(8); break;
      case 'dentada': this.add(0.36, jaws(x, y)); this.quake(2, 0.1); break;
      case 'cadea': this.add(0.36, chain(x, y)); this.later(0.1, () => this.add(0.24, star(x + 6, y, 13, BLADE, 7))); break;
      case 'onda': for (const [ax, ay] of [[x, Math.min(GROUND - 2, y + 20)]]) { this.add(0.6, wave(ax, ay)); this.burst(ax, ay, [R.slate[4], R.wood[2], R.wood[3]], 30, { speed: 60, g: 180, up: 75, spread: 60 }); } this.quake(7, 0.4); break;
      case 'coitelos': this.add(0.75, fall('coitelo', all, 7)); break;
      case 'bruar': for (let i = 0; i < 3; i++) this.later(0.001 + i * 0.1, () => this.add(0.4, star(x - 8, y - 8, 20 + i * 6, [R.red[1], R.red[2], R.red[3], R.fire[3]], 0))); this.quake(4, 0.35); break;
      case 'area': this.burst(x + 8, y - 4, [R.cloth[3], R.cloth[2], R.bronze[3]], 34, { speed: 42, g: 60, life: 0.8, up: 14, spread: 20 }); break;
      case 'raio': this.add(0.5, bolt(x, y + 8, 5)); this.glare(0.3, R.blue[3], 0.34); this.add(0.4, star(x, y, 26, EDGE.trueno, 9)); this.burst(x, y, [R.iron[3], R.blue[3]], 30, { speed: 100 }); this.quake(7, 0.35); break;
      case 'faisca': this.add(0.36, bolt(x, y, 2)); this.add(0.3, star(x, y, 14, EDGE.trueno, 7)); this.burst(x, y, [R.iron[3], R.blue[3]], 12, { speed: 80 }); break;
      case 'treboada':
        this.add(1, (g, k) => { g.fillStyle = R.slate[0]; g.globalAlpha = 0.5 * Math.sin(Math.PI * k); g.fillRect(0, 0, AW, GROUND); g.globalAlpha = 1; });
        all.forEach(([ax, ay], i) => { for (let j = 0; j < 2; j++) this.later(0.12 + i * 0.09 + j * 0.24, () => { this.add(0.34, bolt(ax + (j ? 9 : -4), ay + 4, 3)); this.glare(0.16, R.blue[3], 0.2); this.burst(ax, ay, [R.iron[3], R.blue[3]], 14, { speed: 85 }); }); });
        this.quake(5, 0.7);
        break;
      case 'lapa':
        for (let i = 0; i < 6; i++) this.later(0.001 + i * 0.05, () => { const a = i * 1.05, r = 24 - i * 3.4; this.burst(x + Math.cos(a) * r, y + 6 + Math.sin(a) * r * 0.5, [R.fire[3], R.fire[2], R.fire[1]], 9, { speed: 16, g: -60, life: 0.6, up: 14 }); });
        this.later(0.3, () => { this.add(0.4, orb(x, y, [R.fire[0], R.fire[1], R.fire[2], R.fire[4]], 21)); this.burst(x, y + 6, [R.fire[4], R.fire[3], R.fire[2]], 34, { speed: 50, g: -80, life: 0.9, up: 24, spread: 16 }); this.quake(3, 0.2); });
        break;
      case 'labarada': this.add(1, blaze(all)); for (const [ax, ay] of all) this.later(0.35, () => this.burst(ax, ay + 10, [R.fire[3], R.fire[2]], 18, { speed: 26, g: -70, life: 0.9, up: 26, spread: 26 })); this.quake(3, 0.5); break;
      case 'borralla': this.add(1.2, fall('brasa', all, 12)); this.glare(0.9, R.fire[0], 0.3); for (const [ax, ay] of all) this.later(0.55, () => this.burst(ax, ay + 8, [R.fire[3], R.fire[1], R.slate[4]], 26, { speed: 34, g: -40, life: 1.1, up: 20, spread: 30 })); this.quake(4, 0.8); break;
      case 'sarabia': this.add(1, fall('xeo', all, 13)); this.quake(2, 0.7); break;
      case 'estrelas': this.add(1.5, fall('estrela', all, 6)); for (const [ax, ay] of all) this.later(0.7, () => { this.add(0.4, star(ax, ay, 22, EDGE.sagrado)); this.burst(ax, ay, [R.fire[4], R.bronze[3]], 16, { speed: 40, g: -20, life: 0.9 }); }); break;
      case 'faro': this.add(1, beam(AW - 50, 40)); for (const [ax, ay] of all) this.later(0.42, () => this.burst(ax, ay, [R.fire[4], R.bronze[3]], 18, { speed: 34, g: -30, life: 0.8, spread: 22 })); break;
      case 'lumieira': this.add(0.95, orb(x, y, EDGE.sagrado, 36)); this.later(0.48, () => { this.glare(0.3, R.fire[4], 0.4); this.burst(x, y, [R.fire[4], R.bronze[3]], 44, { speed: 75, g: -20, life: 1 }); this.quake(4, 0.3); }); break;
      case 'toxos': this.add(0.8, gorse(x, Math.min(GROUND, y + 24))); this.burst(x, y + 18, [R.bronze[3], R.moss[3], R.wood[2]], 24, { speed: 50, g: 150, up: 60, spread: 44 }); this.quake(4, 0.3); break;
      default: return false;
    }
    return true;
  }

  draw(g: G): void {
    for (const f of this.timed) f.draw(g, f.t / f.dur);
    for (const p of this.parts) {
      const size = p.life / p.max < 0.4 ? 1 : p.size;
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x), Math.round(p.y), size, size);
    }
  }
}
