/** Dibujo de la aldea: suelo, árboles, muralla y objetos. */
import { seeded } from '../combat/rng';
import { TILE, type MapDef, type PropKind } from '../data/village';
import { bayer, INK, Paint, R } from '../scenes/pixels';
import { paintStoneBoat } from '../scenes/stage';

/** Ruido suave en [-1, 1]. */
const wobble = (x: number, y: number) => Math.sin(x * 0.21 + y * 0.13) * 0.5 + Math.sin(x * 0.09 - y * 0.27 + 2) * 0.5;

export function paintGround({ grid, w: MAP_W, h: MAP_H, waterline: WATERLINE, dark }: MapDef): HTMLCanvasElement {
  const tileAt = (x: number, y: number) => grid[Math.max(0, Math.min(grid.length - 1, Math.floor(y / TILE)))][Math.max(0, Math.min(grid[0].length - 1, Math.floor(x / TILE)))];
  const area = MAP_W / 480;
  const p = new Paint(MAP_W, MAP_H), rnd = seeded(5);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      // Se consulta la casilla con un desvío para que los bordes no salgan cuadrados.
      const jx = x + wobble(x, y) * 6, jy = y + wobble(y + 40, x) * 5, c = tileAt(jx, jy), n = wobble(x * 0.6, y * 0.6) * 0.5 + 0.5, d = bayer(x, y);
      if (tileAt(x, y) === '=') {
        // Tablero del puente: losas claras a matajunta.
        const row = Math.floor(y / 8), sx = (x + (row % 2) * 9) % 18, seam = y % 8 === 7 || sx === 17;
        p.px(R.slate[seam ? 1 : y % 8 === 0 || sx === 0 ? 5 : n > 0.3 + d * 0.5 ? 4 : 3], x, y);
      } else if ('%_wmn'.includes(c)) {
        // Piedra: el borde de la roca deja el suelo en sombra.
        const near = tileAt(x, y - 9) === '%' ? 0.35 : 0;
        if (c === '%') p.px(dark ? INK : R.slate[2], x, y);
        else if (c === 'w') p.px(R.water[n > 0.4 + d * 0.4 ? 1 : 0], x, y);
        else if (c !== '_') p.px(R.moss[n > 0.5 + d * 0.4 ? 1 : 0], x, y);
        else p.px(R.slate[n - near > 0.25 + d * 0.5 ? 2 : 1], x, y);
      } else if (y > WATERLINE - 5) {
        const deep = (y - WATERLINE) / 42;
        p.px(R.water[deep > 1 + d * 0.8 ? 0 : deep > d ? 1 : 2], x, y);
      } else if (c === ':' || y > WATERLINE - 24) p.px(y > WATERLINE - 14 + d * 6 ? R.cloth[0] : n > 0.35 + d * 0.5 ? R.cloth[1] : R.cloth[0], x, y);
      else if (c === ',') p.px(n > 0.3 + d * 0.6 ? R.wood[2] : R.wood[1], x, y);
      else p.px(n > 0.45 + d * 0.5 ? R.moss[2] : R.moss[1], x, y);
    }
  }
  const scatter = (count: number, on: string, draw: (x: number, y: number) => void) => {
    for (let i = 0; i < count * area; i++) {
      const x = Math.floor(rnd() * MAP_W), y = Math.floor(rnd() * (WATERLINE - 10));
      if (tileAt(x, y) === on) draw(x, y);
    }
  };
  scatter(1500, '_', (x, y) => p.px(R.slate[rnd() > 0.6 ? 3 : 0], x, y, 1 + rnd() * 3, 1));
  scatter(160, '_', (x, y) => p.px(R.slate[3], x, y, 4, 2).px(R.slate[4], x, y, 3, 1).px(R.slate[0], x, y + 2, 4, 1));
  scatter(2600, '.', (x, y) => p.px(R.moss[rnd() > 0.5 ? 3 : 0], x, y, 1, 2).px(R.moss[2], x + 1, y + 1));
  scatter(260, '.', (x, y) => p.px(R.moss[3], x, y, 1, 3).px(R.moss[3], x + 2, y + 1, 1, 2).px(R.moss[4], x + 1, y - 1, 1, 3));
  scatter(90, '.', (x, y) => p.px(R.cloth[4], x, y).px(R.bronze[3], x, y + 1));
  scatter(900, ',', (x, y) => p.px(R.wood[3], x, y, 2, 1).px(R.wood[0], x, y + 1, 2, 1));
  scatter(260, ',', (x, y) => p.px(R.slate[4], x, y, 3, 1).px(R.slate[3], x, y + 1, 3, 1).px(R.wood[0], x, y + 2, 3, 1));
  scatter(1500, ':', (x, y) => p.px(rnd() > 0.5 ? R.cloth[2] : R.wood[1], x, y, 1 + rnd() * 2, 1));
  if (!dark) for (let i = 0; i < 90 * area; i++) {
    // Línea de algas que dejó la marea.
    const x = rnd() * MAP_W, y = WATERLINE - 22 + Math.sin(x * 0.05) * 4 + rnd() * 5;
    p.px(R.moss[rnd() > 0.5 ? 0 : 1], x, y, 3 + rnd() * 6, 1).px(R.moss[2], x + 1, y - 1, 2, 1);
  }
  return p.c;
}

export function paintTree(seed: number): HTMLCanvasElement {
  const p = new Paint(40, 52), rnd = seeded(seed);
  p.tube(20, 48, 20, 28, 3.4, 2.4, R.wood).line(R.wood[1], 16, 49, 24, 49);
  for (const [x, y, r] of [[13, 25, 9], [27, 26, 9], [20, 15, 11], [20, 27, 9]]) p.ball(x + rnd() * 2 - 1, y + rnd() * 2 - 1, r, r * 0.85, R.moss.slice(0, 4), -0.04);
  for (let i = 0; i < 80; i++) {
    const a = rnd() * 6.28, d = rnd() * 14, x = 20 + Math.cos(a) * d, y = 20 + Math.sin(a) * d * 0.85;
    p.px(R.moss[y < 17 && x < 24 ? 3 : y < 25 ? 2 : 0], x, y, 2, 1);
  }
  return p.finish(0);
}

export function paintWall(seed: number, faced: boolean): HTMLCanvasElement {
  const p = new Paint(TILE, 26), rnd = seeded(seed);
  p.px(R.slate[1], 0, 0, 16, 26);
  for (let y = 0; y < 14; y += 5) for (let x = -Math.floor(rnd() * 4); x < 16;) {
    const w = 4 + Math.floor(rnd() * 5);
    p.px(R.slate[4], x, y, w - 1, 4).px(R.slate[5], x, y, w - 1, 1);
    x += w;
  }
  if (rnd() > 0.5) p.px(R.moss[2], rnd() * 10, 3 + rnd() * 8, 5, 2).px(R.moss[3], rnd() * 10, 3, 3, 1);
  if (faced) {
    p.px(INK, 0, 13, 16, 1);
    for (let y = 14; y < 26; y += 4) for (let x = -Math.floor(rnd() * 5); x < 16;) {
      const w = 5 + Math.floor(rnd() * 5);
      p.px(R.slate[2], x, y, w - 1, 3).px(R.slate[3], x, y, w - 1, 1);
      x += w;
    }
    p.px(R.moss[1], 0, 25, 16, 1);
  }
  return p.c;
}

/** Roca viva: por arriba se pierde en lo oscuro; de frente, cantos y grietas. */
export function paintRock(seed: number, faced: boolean, dark: boolean): HTMLCanvasElement {
  const p = new Paint(TILE, 26), rnd = seeded(seed), k = dark ? 0 : 2;
  p.px(dark ? INK : R.slate[2], 0, 0, 16, 26);
  for (let i = 0; i < (dark ? 5 : 14); i++) p.px(R.slate[k + (rnd() > 0.6 ? 1 : 0)], rnd() * 14, rnd() * 24, 2 + rnd() * 4, 1 + rnd() * 2);
  if (!faced) return p.c;
  for (let x = 0; x < 16; x++) {
    const top = 9 + Math.round(Math.sin(x * 0.8 + seed) * 1.5 + rnd());
    for (let y = top; y < 26; y++) p.px(R.slate[k + (y === top ? 3 : (x + seed) % 5 === 0 ? 0 : bayer(x, y) < (y - top) / 22 ? 1 : 2)], x, y);
  }
  for (let i = 0; i < 4; i++) { const x = rnd() * 13, y = 12 + rnd() * 10; p.px(R.slate[k + 3], x, y, 3, 1).px(R.slate[k], x, y + 1, 4, 1); }
  return p.c;
}

interface Art { img: HTMLCanvasElement; ox: number; oy: number }
const art = (p: Paint, ox: number, oy: number, outline = true): Art => ({ img: outline ? p.finish(0) : p.c, ox, oy });

export function paintProp(kind: PropKind): Art {
  switch (kind) {
    case 'hut': {
      // Casa redonda de castro: muro de piedra y techo de paja.
      const p = new Paint(76, 76), rnd = seeded(31);
      for (let y = 46; y < 72; y++) {
        const half = 26 - Math.max(0, y - 66) * 1.3;
        for (let x = Math.ceil(38 - half); x < 38 + half; x++) {
          const u = (x - 38) / half, row = Math.floor((y - 46) / 4), joint = (x + row * 5 + Math.floor(Math.sin(row * 9) * 3)) % 8 === 0 || (y - 46) % 4 === 3;
          p.px(R.slate[joint ? 1 : u < -0.35 ? 4 : u < 0.45 ? 3 : 2], x, y);
        }
      }
      p.px(INK, 31, 54, 14, 18).px(R.wood[0], 32, 55, 12, 17).px(R.wood[2], 30, 52, 16, 3).px(R.wood[3], 30, 52, 16, 1).px(R.wood[1], 30, 55, 2, 17).px(R.wood[1], 44, 55, 2, 17).px(R.fire[0], 35, 66, 6, 5).px(R.fire[1], 36, 68, 4, 3);
      for (let y = 4; y < 54; y++) {
        const t = (y - 4) / 50, half = 2 + t ** 0.86 * 33;
        for (let x = Math.ceil(38 - half); x < 38 + half; x++) {
          const u = (x - 38) / half, curve = y - (1 - u * u) * 4 * t;
          const band = Math.floor(curve) % 11 === 0, k = u < -0.4 ? 3 : u < 0.2 ? 2 : u < 0.65 ? 1 : 0;
          p.px(band ? R.wood[0] : R.wood[Math.max(0, Math.min(3, k + (rnd() > 0.78 ? 1 : rnd() > 0.8 ? -1 : 0)))], x, y);
        }
      }
      for (let i = 0; i < 44; i++) {
        const u = rnd() * 2 - 1, y = 53 + Math.sqrt(1 - u * u) * 2;
        p.line(R.wood[rnd() > 0.5 ? 2 : 1], 38 + u * 34, y - 3, 38 + u * 35, y + 1 + rnd() * 2);
      }
      for (let i = 0; i < 16; i++) p.px(R.moss[1 + Math.floor(rnd() * 2)], 18 + rnd() * 34, 22 + rnd() * 26, 4, 2);
      p.tube(38, 6, 38, 1, 2, 1.2, R.wood);
      return art(p, 38, 72);
    }
    case 'hearth': {
      const p = new Paint(34, 26);
      p.ball(17, 17, 13, 7, R.slate.slice(1, 4), -0.2).ball(17, 17, 9, 4.5, [INK, R.wood[0]]);
      for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.28; p.ball(17 + Math.cos(a) * 12, 17 + Math.sin(a) * 6, 3, 2.5, R.slate.slice(1, 6)); }
      p.tube(11, 19, 22, 15, 1.5, 1.5, R.wood).tube(12, 15, 23, 19, 1.5, 1.5, R.wood);
      return art(p, 17, 23);
    }
    case 'altar': {
      const p = new Paint(26, 38);
      p.robe(6, 20, 8, 5, 21, 34, R.slate.slice(1, 6), 0).px(R.slate[5], 4, 6, 18, 2).px(R.slate[3], 4, 8, 18, 2).px(R.slate[4], 4, 32, 18, 3);
      for (let i = 0; i < 26; i++) { const a = i * 0.45, r = 0.6 + i * 0.19; p.px(R.slate[1], 13 + Math.cos(a) * r, 20 + Math.sin(a) * r); }
      p.px(R.cloth[1], 8, 5, 3, 1).px(R.cloth[2], 12, 4, 2, 2).px(R.cloth[1], 16, 5, 2, 1).px(R.moss[2], 5, 27, 3, 5).px(R.moss[3], 5, 27, 2, 1);
      return art(p, 13, 35);
    }
    case 'rack': {
      const p = new Paint(54, 34);
      for (const x of [6, 48]) p.line(R.wood[2], x - 4, 31, x, 5, 2).line(R.wood[1], x + 4, 31, x, 5, 2);
      p.line(R.wood[3], 3, 6, 51, 6, 2);
      for (let x = 11; x < 46; x += 6) p.line(R.cloth[1], x, 8, x, 12).px(R.iron[1], x, 13, 2, 1);
      return art(p, 27, 32);
    }
    case 'woodpile': {
      const p = new Paint(34, 26);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) p.ball(5 + r * 3 + i * 6, 20 - r * 5, 3.2, 3.2, R.wood).px(R.cloth[2], 4 + r * 3 + i * 6, 19 - r * 5, 2, 2);
      return art(p, 17, 24);
    }
    case 'currach': {
      const p = new Paint(56, 30);
      p.ball(28, 15, 26, 11, R.wood).ball(28, 13, 22, 7.5, [INK, R.wood[0], R.wood[1]]);
      for (let x = 12; x < 46; x += 7) p.line(R.wood[2], x, 8, x + 1, 19);
      p.line(R.wood[3], 7, 13, 49, 13).px(R.cloth[2], 25, 11, 7, 5);
      return art(p, 28, 26);
    }
    case 'net': {
      const p = new Paint(40, 20);
      for (let y = 2; y < 17; y++) for (let x = 2; x < 38; x++) if (((x - 20) / 18) ** 2 + ((y - 9) / 7.5) ** 2 < 1 && ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0)) p.px(R.cloth[y < 9 ? 3 : 2], x, y);
      for (const [x, y] of [[4, 8], [12, 3], [25, 2], [35, 8], [28, 15], [11, 15]]) p.ball(x, y, 1.6, 1.6, R.wood);
      return art(p, 20, 14, false);
    }
    case 'rock': {
      const p = new Paint(28, 24);
      p.ball(14, 14, 12, 8, R.slate.slice(1, 6)).ball(9, 11, 6, 5, R.slate.slice(1, 6), 0.05).px(R.moss[2], 8, 8, 6, 1).px(R.moss[1], 15, 17, 5, 2);
      return art(p, 14, 21);
    }
    case 'vat': {
      // Pío de salar, tallado en la roca.
      const p = new Paint(44, 34);
      p.px(R.slate[2], 2, 8, 40, 22).px(R.slate[4], 2, 4, 40, 16).px(R.slate[5], 2, 4, 40, 1).px(INK, 6, 7, 32, 10).px(R.water[1], 7, 9, 30, 8).px(R.water[3], 11, 11, 12, 1).px(R.water[2], 22, 14, 10, 1);
      for (const [x, y] of [[8, 23], [20, 26], [32, 22]]) p.px(R.slate[1], x, y, 6, 1);
      return art(p, 22, 30);
    }
    case 'salt': {
      const p = new Paint(36, 24), salt = [R.slate[4], R.slate[5], R.slate[6], R.cloth[4]];
      p.ball(18, 16, 15, 7, salt).ball(16, 11, 9, 6, salt, 0.06).px(R.slate[4], 10, 17, 3, 1).px(R.slate[4], 22, 14, 2, 1);
      return art(p, 18, 21);
    }
    case 'stake': {
      const p = new Paint(14, 44);
      p.tube(7, 41, 7, 7, 3.4, 2.6, R.wood).tube(7, 7, 6, 2, 2, 0.6, R.wood).px(R.cloth[2], 3, 24, 8, 1).px(R.cloth[1], 3, 26, 8, 1);
      for (let i = 0; i < 16; i++) { const a = i * 0.5, r = 0.4 + i * 0.13; p.px(R.seal[3], 7 + Math.cos(a) * r, 14 + Math.sin(a) * r * 1.4); }
      return art(p, 7, 41);
    }
    case 'grave': {
      const p = new Paint(30, 20);
      p.ball(15, 11, 13, 6.5, R.wood.slice(1)).ball(15, 11, 10, 4.4, [INK, INK, R.wood[0]]).px(R.slate[4], 2, 4, 4, 3).px(R.slate[5], 2, 4, 4, 1).px(R.slate[3], 24, 5, 4, 3);
      return art(p, 15, 17);
    }
    case 'chest': {
      const p = new Paint(24, 20);
      p.px(R.wood[1], 2, 8, 20, 10).px(R.wood[2], 2, 8, 20, 4).px(R.wood[3], 2, 3, 20, 5).px(R.wood[2], 3, 2, 18, 1).px(R.wood[3], 3, 2, 14, 1).px(INK, 2, 8, 20, 1);
      for (const x of [4, 18]) p.px(R.bronze[2], x, 2, 2, 16).px(R.bronze[3], x, 2, 1, 6);
      p.px(R.bronze[3], 10, 7, 4, 4).px(INK, 11, 9, 2, 1);
      return art(p, 12, 18);
    }
    case 'lamp': {
      const p = new Paint(16, 26);
      p.tube(8, 23, 8, 12, 3, 2.4, R.slate.slice(1)).px(R.slate[4], 3, 10, 10, 3).px(R.slate[5], 3, 10, 10, 1).px(R.bronze[1], 4, 7, 8, 3).px(R.bronze[2], 4, 7, 8, 1);
      return art(p, 8, 24);
    }
    case 'slab': {
      const p = new Paint(20, 66), rnd = seeded(12);
      for (let y = 2; y < 62; y++) for (let x = 2; x < 18; x++) p.px(R.slate[y < 14 ? 4 : x < 4 ? 4 : bayer(x, y) < 0.3 ? 2 : 3], x, y);
      for (let i = 0; i < 40; i++) { const a = i * 0.42, r = 0.5 + i * 0.16; p.px(R.seal[2], 10 + Math.cos(a) * r, 36 + Math.sin(a) * r); }
      for (let i = 0; i < 8; i++) p.px(R.moss[1], 2 + rnd() * 12, 14 + rnd() * 44, 4, 1);
      return art(p, 10, 62);
    }
    case 'light': {
      // Luz del día que entra por la boca.
      const p = new Paint(48, 20);
      for (let y = 0; y < 20; y++) for (let x = 0; x < 48; x++) if (1 - ((x - 24) / 24) ** 2 - ((y - 10) / 10) ** 2 > bayer(x, y)) p.px(R.slate[5], x, y);
      return art(p, 24, 10, false);
    }
    case 'sluice': {
      // Comporta de madera con su rueda.
      const p = new Paint(24, 30);
      p.px(R.wood[1], 3, 4, 3, 24).px(R.wood[2], 3, 4, 1, 24).px(R.wood[1], 18, 4, 3, 24).px(R.wood[2], 18, 4, 1, 24).px(R.wood[2], 2, 3, 20, 3).px(R.wood[3], 2, 3, 20, 1);
      for (let y = 14; y < 27; y += 3) p.px(R.wood[2], 6, y, 12, 2).px(R.wood[3], 6, y, 12, 1);
      for (let i = 0; i < 20; i++) p.px(R.bronze[i % 5 ? 2 : 3], 12 + Math.cos(i * 0.314) * 4, 9 + Math.sin(i * 0.314) * 4);
      p.px(R.bronze[1], 9, 9, 7, 1).px(R.bronze[1], 12, 6, 1, 7);
      return art(p, 12, 28);
    }
    case 'dolmen': {
      // Mámoa: túmulo de tierra con el corredor de piedra al frente.
      const p = new Paint(84, 58);
      for (let y = 6; y < 54; y++) for (let x = 0; x < 84; x++) {
        const u = (x - 42) / 41, v = (y - 54) / 47;
        if (u * u + v * v > 1) continue;
        const k = 0.35 - u * 0.4 - v * 0.35 + bayer(x, y) * 0.4;
        p.px(R.moss[k > 0.95 ? 3 : k > 0.55 ? 2 : k > 0.2 ? 1 : 0], x, y);
      }
      p.px(INK, 34, 32, 16, 22).px(R.slate[4], 28, 30, 6, 24).px(R.slate[5], 28, 30, 2, 24).px(R.slate[3], 50, 30, 6, 24).px(R.slate[4], 50, 30, 2, 24);
      p.px(R.slate[4], 24, 23, 36, 8).px(R.slate[5], 24, 23, 36, 2).px(R.slate[2], 24, 30, 36, 1).px(R.moss[2], 30, 22, 9, 2);
      for (let i = 0; i < 16; i++) { const a = i * 0.5, r = 0.4 + i * 0.16; p.px(R.slate[2], 42 + Math.cos(a) * r, 27 + Math.sin(a) * r * 0.9); }
      return art(p, 42, 54);
    }
    case 'cave': {
      const p = new Paint(52, 42);
      p.ball(26, 24, 24, 18, R.slate.slice(1, 6)).ball(13, 26, 11, 12, R.slate.slice(1, 6), 0.05).ball(26, 30, 12, 11, [INK, INK]).px(INK, 15, 30, 23, 10).px(R.water[2], 17, 38, 18, 1).px(R.moss[2], 14, 10, 10, 2);
      return art(p, 26, 39);
    }
    case 'gate': {
      const p = new Paint(20, 92);
      for (let y = 4; y < 88; y++) p.px(R.wood[y % 14 < 2 ? 0 : 2], 3, y, 14, 1).px(R.wood[3], 3, y, 2, 1).px(R.wood[1], 12, y, 5, 1);
      for (const y of [16, 44, 72]) p.px(R.bronze[1], 2, y, 16, 3).px(R.bronze[2], 2, y, 16, 1);
      return art(p, 10, 88);
    }
    case 'stump': {
      const p = new Paint(34, 26);
      for (const [x, y] of [[4, 21], [30, 21], [12, 23], [23, 23]]) p.tube(17, 16, x, y, 3, 1, R.wood);
      p.tube(17, 19, 17, 10, 10, 9, R.wood).ball(17, 9, 9, 4.5, [R.cloth[1], R.cloth[2], R.cloth[3]]);
      for (const r of [3, 6]) for (let i = 0; i < 22; i++) p.px(R.wood[2], 17 + Math.cos(i * 0.29) * r, 9 + Math.sin(i * 0.29) * r * 0.5);
      return art(p, 17, 23);
    }
    case 'oak': {
      // Carballo sagrado, talado: un tocón ancho como una casa.
      const p = new Paint(104, 66), rnd = seeded(77);
      for (const [x, y, w] of [[2, 56, 5], [16, 62, 6], [36, 64, 6], [66, 64, 6], [88, 62, 6], [102, 54, 5]]) p.limb([[52 + (x - 52) * 0.5, 40], [52 + (x - 52) * 0.8, 50], [x, y]], w * 1.5, 2, R.wood);
      p.tube(52, 46, 52, 26, 38, 35, R.wood);
      for (let i = 0; i < 60; i++) { const x = 16 + rnd() * 72, y = 30 + rnd() * 26; p.px(R.wood[rnd() > 0.5 ? 0 : 1], x, y, 1, 4 + rnd() * 6); }
      p.ball(52, 20, 36, 15, [R.cloth[0], R.cloth[1], R.cloth[2], R.cloth[3]], 0.1);
      for (const r of [6, 12, 18, 24, 30]) for (let i = 0; i < 90; i++) p.px(i % 7 ? R.wood[3] : R.wood[2], 52 + Math.cos(i * 0.07) * r, 20 + Math.sin(i * 0.07) * r * 0.42);
      p.line(R.wood[0], 52, 20, 80, 14).line(R.wood[0], 52, 20, 36, 30);
      for (let i = 0; i < 22; i++) p.px(R.moss[1 + (i % 3)], 14 + rnd() * 70, 32 + rnd() * 10, 5, 2);
      return art(p, 52, 60);
    }
    case 'tent': {
      const p = new Paint(68, 48);
      for (let y = 4; y < 44; y++) { const h = ((y - 4) / 40) * 31; for (let x = Math.ceil(34 - h); x < 34 + h; x++) p.px(R.cloth[x < 34 ? (bayer(x, y) < 0.3 ? 2 : 3) : bayer(x, y) < 0.4 ? 0 : 1], x, y); }
      p.line(R.cloth[4], 34, 4, 3, 43).line(R.wood[1], 34, 1, 34, 6, 2);
      for (let y = 20; y < 44; y++) p.px(INK, 34 - (y - 20) * 0.28, y, Math.max(1, (y - 20) * 0.56), 1);
      p.px(R.red[2], 4, 40, 24, 2).px(R.red[1], 42, 40, 22, 2);
      return art(p, 34, 44);
    }
    case 'pen': {
      const p = new Paint(92, 60);
      p.px(R.wood[0], 4, 10, 84, 3).px(R.wood[3], 4, 10, 84, 1);
      for (let x = 4; x < 88; x += 8) p.px(R.wood[1], x, 6, 4, 24).px(R.wood[3], x, 6, 1, 24);
      for (let x = 4; x < 88; x += 8) { if (x > 36 && x < 54) continue; p.px(R.wood[1], x, 30, 4, 26).px(R.wood[2], x, 30, 2, 26).px(R.wood[3], x, 30, 1, 26); }
      p.px(R.wood[2], 4, 36, 33, 3).px(R.wood[2], 55, 36, 33, 3).px(R.wood[3], 4, 36, 33, 1).px(R.wood[3], 55, 36, 33, 1);
      return art(p, 46, 56);
    }
    case 'pennon': {
      const p = new Paint(22, 52);
      p.px(R.wood[2], 10, 4, 2, 46).px(R.wood[3], 10, 4, 1, 46).px(R.bronze[2], 4, 8, 14, 2).px(R.bronze[3], 9, 1, 4, 4).px(R.red[2], 5, 10, 12, 16).px(R.red[3], 5, 10, 2, 16).px(R.red[1], 14, 10, 3, 16).px(R.bronze[2], 5, 26, 12, 1).px(R.bronze[3], 9, 15, 4, 1).px(R.bronze[3], 9, 18, 4, 1);
      return art(p, 11, 49);
    }
    case 'rocker': {
      // Pedra de abalar: una peña en equilibrio sobre otra.
      const p = new Paint(52, 60);
      p.ball(26, 48, 15, 9, R.slate.slice(0, 5)).ball(26, 25, 23, 19, R.slate.slice(1, 6)).ball(18, 19, 12, 9, R.slate.slice(1, 6), 0.05);
      p.px(R.moss[2], 12, 12, 14, 2).px(R.moss[1], 30, 34, 9, 2).px(INK, 14, 41, 24, 2);
      for (let i = 0; i < 24; i++) { const a = i * 0.45, r = 0.6 + i * 0.22; p.px(R.slate[2], 31 + Math.cos(a) * r, 25 + Math.sin(a) * r); }
      return art(p, 26, 56);
    }
    case 'bull': {
      const p = new Paint(58, 42), B = [R.wood[0], R.wood[1], R.wood[2], R.fur[3]];
      for (const x of [16, 22, 38, 44]) p.tube(x, 26, x, 37, 3, 2, B, x % 4 ? -0.2 : 0).px(INK, x - 2, 37, 4, 2);
      p.ball(30, 19, 20, 11, B).ball(17, 16, 11, 11, B, 0.05).tube(49, 14, 53, 30, 1.4, 1, B);
      p.ball(9, 20, 7, 6.5, B, 0.08).tube(6, 14, 1, 7, 1.8, 0.8, R.cloth.slice(1)).tube(13, 13, 14, 5, 1.8, 0.8, R.cloth.slice(1));
      p.px(INK, 6, 19, 2, 2).px(R.cloth[1], 2, 23, 5, 3).px(INK, 3, 24, 1, 1);
      return art(p, 28, 38);
    }
    case 'cart': {
      const p = new Paint(62, 40);
      p.px(R.wood[1], 6, 16, 48, 9).px(R.wood[2], 6, 16, 48, 5).px(R.wood[3], 6, 16, 48, 1).line(R.wood[2], 0, 24, 10, 21, 2);
      for (let x = 10; x < 54; x += 7) p.px(R.wood[0], x, 17, 1, 8);
      p.tube(16, 12, 44, 12, 4, 3.2, R.cloth.slice(1), 0.1);
      for (const x of [18, 44]) { p.ball(x, 28, 9, 9, R.wood).ball(x, 28, 6, 6, [INK, R.wood[0]]).px(R.wood[3], x - 1, 20, 2, 16).px(R.wood[3], x - 8, 27, 16, 2).px(R.bronze[1], x - 1, 27, 2, 2); }
      return art(p, 30, 36);
    }
    case 'crack': {
      const p = new Paint(56, 30);
      for (let x = 2; x < 54; x++) { const u = (x - 28) / 26, h = (1 - u * u) * 9 + Math.sin(x * 1.3) * 1.5, m = 15 + Math.sin(x * 0.35) * 3; if (h > 0) p.px(R.seal[0], x, m - h * 0.6 - 1, 1, h + 2).px(INK, x, m - h * 0.6, 1, h); }
      for (let i = 0; i < 10; i++) p.px(R.seal[i % 3 ? 2 : 3], 12 + i * 3.4, 14 + Math.sin(i * 2) * 3);
      return art(p, 28, 18, false);
    }
    case 'tomb': {
      const p = new Paint(54, 34);
      p.ball(27, 20, 25, 11, R.wood.slice(0, 3)).px(R.slate[2], 9, 14, 36, 12).px(R.slate[4], 9, 9, 36, 10).px(R.slate[5], 9, 9, 36, 2).px(R.slate[3], 9, 18, 36, 1);
      for (const x of [15, 27, 38]) p.px(R.slate[3], x, 13, 2, 2);
      return art(p, 27, 28);
    }
    case 'web': {
      // Hilos cruzados que cierran un paso.
      const p = new Paint(44, 48);
      for (let i = 0; i < 9; i++) p.line(i % 3 ? INK : R.seal[0], 1 + i * 5, 0, 41 - i * 4, 46, 2).line(R.seal[i % 2 ? 1 : 0], 1 + i * 5, 0, 5 + ((i * 17) % 34), 46);
      for (let i = 0; i < 14; i++) p.px(R.seal[i % 4 ? 2 : 4], 4 + ((i * 13) % 36), 3 + ((i * 11) % 40), 1, 2);
      return art(p, 22, 46, false);
    }
    case 'thread': {
      const p = new Paint(26, 60);
      for (let y = 0; y < 56; y++) { const x = 13 + Math.sin(y * 0.16) * 3; p.px(INK, x - 1, y, 4, 1).px(R.seal[1], x, y).px(R.seal[0], 13 - Math.sin(y * 0.13) * 5, y, 1, 1); if (y % 9 === 0) p.px(R.seal[4], x + 1, y, 1, 2); }
      p.ball(13, 55, 11, 3.5, [INK, R.seal[0]]);
      return art(p, 13, 56, false);
    }
    case 'seal': {
      // Altar del Pico: una losa baja con el nudo grabado.
      const p = new Paint(48, 34);
      p.px(R.slate[1], 3, 14, 42, 16).px(R.slate[3], 3, 14, 42, 9).px(R.slate[4], 1, 7, 46, 8).px(R.slate[5], 1, 7, 46, 2).px(R.slate[2], 3, 22, 42, 1);
      for (let i = 0; i < 60; i++) { const a = i * 0.3, r = 0.4 + i * 0.12; p.px(R.seal[i % 5 ? 2 : 4], 24 + Math.cos(a) * r * 1.6, 19 + Math.sin(a) * r); }
      return art(p, 24, 30);
    }
    case 'stoneboat': {
      const p = new Paint(76, 30);
      paintStoneBoat(p, 3, 12, false);
      return art(p, 38, 22);
    }
  }
}

/** La barca con el cuerpo dentro, y las angarillas para llevarlo. */
export function paintLadenBoat(): HTMLCanvasElement {
  const p = new Paint(76, 30);
  paintStoneBoat(p, 3, 12, true);
  return p.finish(0);
}
export function paintLitter(): HTMLCanvasElement {
  const p = new Paint(20, 34);
  p.line(R.wood[2], 4, 1, 4, 32, 2).line(R.wood[2], 14, 1, 14, 32, 2);
  p.robe(6, 14, 4, 6, 14, 30, R.cloth.slice(1), 1, 0.1).ball(10, 6, 3.6, 3.6, R.cloth.slice(1), 0.1);
  for (const y of [12, 18, 24]) p.px(R.cloth[0], 6, y, 8, 1);
  return p.finish(0);
}
