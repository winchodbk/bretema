/** Dibujo de la aldea: suelo, árboles, muralla y objetos. */
import { seeded } from '../combat/rng';
import { TILE, type MapDef, type PropKind } from '../data/village';
import { bayer, INK, Paint, R } from '../scenes/pixels';
import { cells, fbm, fern, hash, leaves, noise, tone, trunk, tuft } from '../scenes/nature';
import { paintStoneBoat } from '../scenes/stage';

const DIRT = [R.wood[0], R.wood[1], R.wood[1], R.wood[2], R.wood[2], R.wood[3]], SAND = [R.wood[2], R.cloth[0], R.cloth[0], R.cloth[1], R.cloth[1], R.cloth[2]];
const GRASS = [R.moss[0], R.moss[1], R.moss[1], R.moss[1], R.moss[2], R.moss[2]], STONE = [R.slate[0], R.slate[1], R.slate[1], R.slate[2], R.slate[2], R.slate[3]];

export function paintGround({ grid, w: MAP_W, h: MAP_H, waterline: WATERLINE, dark }: MapDef): HTMLCanvasElement {
  const tileAt = (x: number, y: number) => grid[Math.max(0, Math.min(grid.length - 1, Math.floor(y / TILE)))][Math.max(0, Math.min(grid[0].length - 1, Math.floor(x / TILE)))];
  // Se consulta la casilla con un desvío para que los bordes no salgan cuadrados.
  const soft = (x: number, y: number) => tileAt(x + (fbm(x * 0.06, y * 0.06, 3) - 0.5) * 19, y + (fbm(x * 0.06, y * 0.06, 8) - 0.5) * 17);
  const area = MAP_W / 480;
  const p = new Paint(MAP_W, MAP_H), rnd = seeded(5);
  const kind = Array.from({ length: MAP_H }, (_, y) => Array.from({ length: MAP_W }, (_, x) => soft(x, y)));
  const beach = (x: number, y: number) => kind[y]?.[x] === ':' || y > WATERLINE - 24;
  p.fill((x, y) => {
    const c = kind[y][x], n = fbm(x * 0.035, y * 0.045, 1), g = noise(x * 0.3, y * 0.42, 2), v = 0.08 + n * 0.62 + g * 0.24;
    if (tileAt(x, y) === '=') {
      // Tablero del puente: losas claras a matajunta, cada una de su tono.
      const row = Math.floor(y / 8), off = x + (row % 2) * 9, sx = off % 18, sy = y % 8, own = hash(Math.floor(off / 18), row, 4);
      if (sy === 7 || sx === 17) return own > 0.75 && g > 0.5 ? R.moss[1] : R.slate[1];
      return tone(R.slate, (sy === 0 || sx === 0 ? 0.76 : sy === 6 || sx === 16 ? 0.5 : 0.6) + (own - 0.5) * 0.16 + (g - 0.5) * 0.12, x, y);
    }
    if ('%_wmn'.includes(c)) {
      if (c === '%') return dark ? INK : R.slate[2];
      if (c === 'w') return tone([R.water[0], R.water[0], R.water[1], R.water[1]], n * 0.8 + g * 0.2, x, y);
      if (c !== '_') return tone([R.moss[0], R.moss[0], R.moss[1], R.moss[1]], v, x, y);
      // Roca pisada: lajas irregulares. Al pie de la pared, en sombra.
      const s = cells(x, y * 1.35, 23, 2), foot = tileAt(x, y - 9) === '%' ? 0.24 : 0;
      if (s.edge < 1.3) return R.slate[0];
      return tone(STONE, v * 0.8 + 0.13 + (s.id - 0.5) * 0.22 + (s.edge < 2.8 ? (s.lit ? 0.17 : -0.12) : 0) - foot, x, y);
    }
    if (y > WATERLINE - 5 || c === '~') {
      // El mar abierto, por un lado, no tiene orilla que lo aclare.
      const deep = y > WATERLINE - 5 ? (y - WATERLINE) / 58 : 0.45;
      return tone([R.water[2], R.water[1], R.water[1], R.water[0], R.water[0]], deep + (n - 0.5) * 0.5 + (noise(x * 0.09, y * 0.6, 5) - 0.5) * 0.3, x, y, 0.7);
    }
    if (beach(x, y)) {
      // Arena: rizos del viento arriba, mojada y lisa abajo.
      const wet = y > WATERLINE - 13 + n * 8, ripple = Math.sin(y * 0.9 + fbm(x * 0.04, y * 0.05, 6) * 16);
      return wet ? tone([R.wood[1], R.cloth[0], R.cloth[0]], v, x, y) : tone(SAND, v * 0.82 + 0.08 + (ripple > 0.7 ? 0.12 : ripple < -0.8 ? -0.1 : 0), x, y);
    }
    // El prado asoma sobre el camino: un canto oscuro donde se corta.
    if (c === ',') return kind[y - 1]?.[x] === '.' || kind[y - 2]?.[x] === '.' ? R.wood[0] : tone(DIRT, v * 0.92 + 0.02 + (Math.sin(y * 0.8 + n * 9) > 0.8 ? -0.1 : 0), x, y);
    return tone(GRASS, v * 0.95, x, y);
  });
  const scatter = (count: number, on: string, draw: (x: number, y: number) => void) => {
    for (let i = 0; i < count * area * (MAP_H / 400); i++) {
      const x = Math.floor(rnd() * MAP_W), y = Math.floor(rnd() * Math.min(MAP_H, WATERLINE - 10));
      if (kind[y][x] === on && (on === '_' || !'=%'.includes(tileAt(x, y)))) draw(x, y);
    }
  };
  scatter(260, '_', (x, y) => p.px(R.slate[rnd() > 0.5 ? 3 : 0], x, y, 1 + rnd() * 3, 1));
  scatter(120, '_', (x, y) => p.px(R.slate[0], x, y + 1, 5, 2).px(R.slate[3], x, y, 4, 2).px(R.slate[4], x, y, 2, 1));
  scatter(50, '_', (x, y) => { for (let i = 0; i < 9; i++) p.px(R.moss[i % 3 ? 0 : 1], x + rnd() * 9, y + rnd() * 5, 2, 1); });
  // Hierba: briznas sueltas, matas donde el prado es más espeso, trébol.
  scatter(5200, '.', (x, y) => p.px(R.moss[fbm(x * 0.035, y * 0.045, 1) > 0.5 ? 3 : 2], x, y, 1, 2).px(R.moss[0], x + 1, y + 1));
  scatter(2100, '.', (x, y) => { if (fbm(x * 0.035, y * 0.045, 1) + rnd() * 0.25 > 0.6) tuft(p, rnd, x, y, 3 + rnd() * 4, [R.moss[0], R.moss[1], R.moss[2], R.moss[3]]); });
  scatter(240, '.', (x, y) => tuft(p, rnd, x, y, 5 + rnd() * 3, [R.moss[0], R.moss[2], R.moss[3], R.moss[4]]));
  scatter(100, '.', (x, y) => { for (let i = 0; i < 12; i++) p.px(R.moss[i % 4 ? 2 : 3], x + rnd() * 9, y + rnd() * 6, 2, 1); });
  scatter(36, '.', (x, y) => fern(p, rnd, x, y, 6 + rnd() * 3, R.moss));
  // Flores en corros: margaritas, chorimas y breixo.
  scatter(34, '.', (x, y) => {
    const [petal, heart] = [[R.cloth[4], R.bronze[3]], [R.bronze[3], R.bronze[2]], [R.red[3], R.red[2]]][Math.floor(rnd() * 3)];
    for (let i = 0; i < 5 + rnd() * 5; i++) { const fx = x + (rnd() - 0.5) * 22, fy = y + (rnd() - 0.5) * 13; if (kind[Math.round(fy)]?.[Math.round(fx)] === '.') p.px(R.moss[0], fx, fy + 2, 1, 2).px(petal, fx - 1, fy, 3, 1).px(petal, fx, fy - 1, 1, 3).px(heart, fx, fy); }
  });
  scatter(70, '.', (x, y) => p.px(R.moss[0], x, y + 2, 6, 1).px(R.slate[3], x, y, 5, 2).px(R.slate[5], x + 1, y - 1, 3, 1).px(R.slate[4], x, y, 3, 1).px(R.slate[2], x + 3, y + 1, 2, 1));
  // Camino: chinas, terrones y charcos.
  scatter(900, ',', (x, y) => p.px(R.wood[3], x, y, 2, 1).px(R.wood[0], x, y + 1, 2, 1));
  scatter(330, ',', (x, y) => p.px(R.wood[0], x, y + 2, 4, 1).px(R.slate[3], x, y, 3, 2).px(R.slate[5], x, y, 2, 1));
  if (!dark) scatter(16, ',', (x, y) => {
    const rx = 6 + rnd() * 6, ry = 2 + rnd() * 1.5;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -13; dx <= 13; dx++) {
      const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (noise((x + dx) * 0.4, (y + dy) * 0.4, 9) - 0.5) * 0.5;
      if (d < 1.25 && kind[y + dy]?.[x + dx] === ',') p.px(d > 0.95 ? R.wood[0] : dy < 0 && dx < 0 ? R.slate[4] : R.slate[3], x + dx, y + dy);
    }
    p.px(R.slate[5], x - 3, y - 1, 4, 1);
  });
  // El prado se vence sobre los bordes del camino, la arena y la piedra.
  for (let y = 3; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) if (kind[y][x] === '.' && ',:_'.includes(kind[y + 1][x]) && hash(x, y, 6) > 0.45 && y < WATERLINE - 12) {
    const h = 1 + Math.floor(hash(x, y, 7) * 4);
    p.px(R.moss[hash(x, y, 8) > 0.6 ? 3 : 2], x, y - h + 2, 1, h);
  }
  scatter(500, ':', (x, y) => p.px(rnd() > 0.5 ? R.cloth[2] : R.wood[2], x, y, 1 + rnd() * 2, 1));
  scatter(46, ':', (x, y) => p.px(R.wood[1], x, y + 2, 4, 1).px(R.cloth[3], x, y, 3, 2).px(R.cloth[4], x, y, 2, 1).px(R.cloth[1], x + 2, y + 1));
  if (!dark) for (let i = 0; i < 90 * area; i++) {
    // Línea de algas que dejó la marea.
    const x = rnd() * MAP_W, y = WATERLINE - 22 + Math.sin(x * 0.05) * 4 + rnd() * 5;
    p.px(R.moss[rnd() > 0.5 ? 0 : 1], x, y, 3 + rnd() * 6, 1).px(R.moss[2], x + 1, y - 1, 2, 1);
    if (rnd() > 0.7) p.line(R.moss[1], x, y, x + 3, y + 3);
  }
  // Sombra al pie de árboles y muros, hacia donde no da la luz, y hojas caídas.
  grid.forEach((row, ty) => [...row].forEach((c, tx) => {
    const x = tx * TILE, y = (ty + 1) * TILE;
    if (c === 'T') {
      const cx = x + 13, cy = y - 1;
      for (let dy = -9; dy <= 9; dy++) for (let dx = -20; dx <= 22; dx++) if ((dx / 21) ** 2 + (dy / 9) ** 2 < 0.55 + bayer(cx + dx, cy + dy) * 0.5) p.px(kind[cy + dy]?.[cx + dx] === ',' ? R.wood[0] : R.moss[0], cx + dx, cy + dy);
      for (let i = 0; i < 9; i++) p.px([R.wood[3], R.bronze[1], R.moss[2]][i % 3], x + rnd() * 40 - 12, y + rnd() * 18 - 6, 2, 1);
    }
    if (c === '#' && grid[ty + 1]?.[tx] !== '#') for (let dy = 0; dy < 7; dy++) for (let dx = 0; dx < 18; dx++) if (dy < 2 || bayer(x + dx, y + dy) > dy / 8) p.px(kind[y + dy]?.[x + dx] === ',' ? R.wood[0] : R.moss[0], x + dx, y + dy);
  }));
  return p.c;
}

/** Punto del suelo dentro del lienzo del árbol. */
export const TREE = { x: 26, y: 61 };
export function paintTree(seed: number): HTMLCanvasElement {
  const p = new Paint(52, 64), rnd = seeded(seed), ramp = R.moss.slice(0, seed % 2 ? 4 : 5);
  trunk(p, 26, 60, 36, 8, (rnd() - 0.5) * 3, seed);
  p.line(R.wood[1], 25, 49, 14, 40, 2).line(R.wood[0], 28, 49, 38, 41, 2);
  const at: [number, number, number, number][] = [[15, 33, 11, -0.16], [37, 34, 11, -0.18], [26, 37, 11, -0.2], [11, 25, 9, -0.08], [41, 25, 9, -0.12], [18, 20, 11, -0.02], [33, 20, 11, -0.06], [26, 13, 11, 0.04], [24, 26, 10, 0]];
  at.forEach(([x, y, r, b], i) => leaves(p, x + rnd() * 3 - 1.5, 6 + y * 0.88 + rnd() * 3 - 1.5, r, r * 0.72, ramp, seed * 20 + i, b));
  // Alguna hoja ya seca. El contorno, del verde más hondo: en la espesura las copas se funden.
  for (let i = 0; i < seed * 5; i++) p.px(R.bronze[i % 3 ? 1 : 2], 8 + rnd() * 34, 10 + rnd() * 26, 2, 1);
  return p.finish(0, R.moss[0]);
}

/** Piedra de mampostería: canto claro, umbría y alguna mella. */
function stone(p: Paint, rnd: () => number, x: number, y: number, w: number, h: number, k: number): void {
  const t = Math.max(1, Math.min(5, k + (rnd() > 0.75 ? 1 : rnd() > 0.75 ? -1 : 0)));
  p.px(R.slate[t], x, y, w, h).px(R.slate[t + 1], x, y, w - 1, 1).px(R.slate[t - 1], x + w - 1, y + 1, 1, h - 1).px(R.slate[t - 1], x + 1, y + h - 1, w - 1, 1);
  if (w > 4 && rnd() > 0.5) p.px(R.slate[t + 1], x + 1 + rnd() * (w - 4), y + 1, 2, 1);
  if (rnd() > 0.6) p.px(R.slate[Math.max(0, k - 2)], x, y + h - 1);
}

export function paintWall(seed: number, faced: boolean): HTMLCanvasElement {
  const p = new Paint(TILE, 26), rnd = seeded(seed);
  p.px(R.slate[1], 0, 0, 16, 26);
  for (let y = 0; y < 14; y += 5) for (let x = -Math.floor(rnd() * 4); x < 16;) {
    const w = 4 + Math.floor(rnd() * 5);
    stone(p, rnd, x, y, w - 1, 4, 4);
    x += w;
  }
  for (let i = 0; i < 9; i++) p.px(R.moss[1 + Math.floor(rnd() * 3)], rnd() * 14, rnd() * 12, 2, 1);
  if (faced) {
    p.px(INK, 0, 13, 16, 1);
    for (let y = 14; y < 26; y += 4) for (let x = -Math.floor(rnd() * 5); x < 16;) {
      const w = 5 + Math.floor(rnd() * 5);
      stone(p, rnd, x, y, w - 1, 3, y < 18 ? 2 : 3);
      x += w;
    }
    // Hiedra que cuelga y hierba al pie.
    if (seed % 3 === 0) for (let i = 0; i < 26; i++) p.px(R.moss[i % 5 === 0 ? 3 : i % 2 ? 2 : 1], 3 + rnd() * 8, 9 + rnd() * rnd() * 15, 2, 1);
    for (let x = 0; x < 16; x++) if (rnd() > 0.35) p.px(R.moss[rnd() > 0.6 ? 2 : 1], x, 25 - Math.floor(rnd() * 3), 1, 3);
  }
  return p.c;
}

/** Roca viva: por arriba se pierde en lo oscuro; de frente, cantos y grietas. */
export function paintRock(seed: number, faced: boolean, dark: boolean, plain = dark): HTMLCanvasElement {
  const p = new Paint(TILE, 26), rnd = seeded(seed), k = dark ? 0 : 2;
  p.px(dark ? INK : R.slate[2], 0, 0, 16, 26);
  // A la luz, el lomo de la peña: bultos, musgo y liquen.
  if (!plain) p.fill((x, y) => { const c = cells(x + seed * 40, y, 9, seed); return c.edge < 0.9 ? R.slate[1] : c.edge < 2.2 && c.lit ? R.slate[4] : noise(x * 0.3, y * 0.3, seed) > 0.72 ? R.moss[1] : R.slate[c.id > 0.55 ? 3 : 2]; });
  else for (let i = 0; i < (dark ? 5 : 14); i++) p.px(R.slate[k + (rnd() > 0.6 ? 1 : 0)], rnd() * 14, rnd() * 24, 2 + rnd() * 4, 1 + rnd() * 2);
  if (!faced) return p.c;
  for (let x = 0; x < 16; x++) {
    const top = 8 + Math.round(noise(x * 0.4, seed, 1) * 4);
    for (let y = top; y < 26; y++) {
      const c = cells(x + seed * 40, y * 0.75, 8, seed), v = (y - top) / 20;
      p.px(y <= top + 1 ? R.slate[k + 3 - (y - top)] : c.edge < 0.9 ? R.slate[Math.max(0, k - 1)] : R.slate[k + (c.edge < 2 && c.lit ? 3 : v + c.id * 0.5 + bayer(x, y) * 0.3 > 1 ? 0 : v + c.id * 0.7 > 0.65 ? 1 : 2)], x, y);
    }
  }
  if (!dark || seed % 2) for (let i = 0; i < 6; i++) p.px(R.moss[i % 2], rnd() * 14, 10 + rnd() * 6, 2, 1);
  return p.c;
}

interface Art { img: HTMLCanvasElement; ox: number; oy: number }
const art = (p: Paint, ox: number, oy: number, outline = true): Art => ({ img: outline ? p.detail().finish(0) : p.c, ox, oy });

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
      // Sogas que atan la paja, con piedras de contrapeso.
      for (const u of [-0.72, -0.3, 0.3, 0.72]) { p.line(R.cloth[0], 38 + u * 4, 9, 38 + u * 33, 53 + Math.sqrt(1 - u * u) * 2); p.px(R.slate[1], 37 + u * 33, 56, 3, 3).px(R.slate[4], 37 + u * 33, 55, 3, 2); }
      for (const [x, y] of [[14, 62], [57, 60]]) p.px(INK, x, y, 5, 6).px(R.fire[1], x + 1, y + 1, 3, 4).px(R.fire[2], x + 1, y + 3, 3, 1).px(R.wood[1], x + 2, y, 1, 6);
      p.tube(38, 6, 38, 1, 2, 1.2, R.wood);
      return art(p, 38, 72);
    }
    case 'blaze': {
      // Suelo quemado con ramas; las llamas van encima, animadas.
      const p = new Paint(50, 20), rnd = seeded(5);
      p.ball(25, 10, 24, 8, [INK, R.wood[0]]);
      for (let i = 0; i < 9; i++) { const x = 5 + rnd() * 38, y = 5 + rnd() * 10; p.tube(x, y, x + 6 - rnd() * 12, y + 3, 1.4, 1, [INK, R.wood[0], R.wood[1]]); }
      for (let i = 0; i < 16; i++) p.px(R.fire[i % 2], 4 + rnd() * 42, 5 + rnd() * 10, 2, 1);
      return art(p, 25, 14, false);
    }
    case 'sapling': {
      const p = new Paint(18, 24);
      p.ball(9, 19, 7, 3, R.wood.slice(0, 3)).tube(9, 18, 9, 9, 1.1, 0.8, R.wood);
      for (const [x, y] of [[4, 10], [14, 9], [9, 5], [6, 14], [13, 14]]) p.ball(x, y, 3.2, 2, R.moss.slice(1, 5));
      return art(p, 9, 20);
    }
    case 'pile': {
      const p = new Paint(40, 26), rnd = seeded(8);
      p.ball(20, 17, 17, 9, R.bronze);
      for (let i = 0; i < 70; i++) { const u = rnd() * 2 - 1, v = rnd(); p.px(R.bronze[rnd() > 0.5 ? 3 : 1], 20 + u * 15 * (0.5 + v / 2), 10 + v * 13, 2, 1); }
      for (const [x, y] of [[12, 12], [25, 10], [30, 17], [17, 18]]) p.px('#fff6c8', x, y);
      p.px(R.slate[3], 21, 6, 5, 6).px(R.slate[5], 21, 6, 2, 6).px(R.bronze[3], 20, 5, 7, 1);
      return art(p, 20, 23);
    }
    case 'strut': {
      // Entibado: dos pies derechos y un dintel.
      const p = new Paint(46, 46);
      p.px(R.wood[1], 4, 8, 6, 36).px(R.wood[3], 4, 8, 2, 36).px(R.wood[1], 36, 8, 6, 36).px(R.wood[3], 36, 8, 2, 36);
      p.px(R.wood[2], 1, 3, 44, 7).px(R.wood[3], 1, 3, 44, 2).px(R.wood[0], 1, 9, 44, 1);
      for (const x of [9, 20, 31]) p.px(R.wood[1], x, 6, 6, 1);
      return art(p, 23, 43);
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
    case 'stall': {
      // Carro del Afiador: toldo a rayas, rueda de afilar, farol y género colgado.
      const p = new Paint(84, 74), red = [R.red[0], R.red[1], R.red[2], R.red[3]], white = [R.cloth[1], R.cloth[2], R.cloth[3], R.cloth[4]];
      for (const x of [10, 70]) p.line(R.wood[3], x, 20, x, 64, 2).line(R.wood[1], x + 2, 20, x + 2, 64);
      p.px(R.wood[1], 8, 44, 66, 16).px(R.wood[3], 6, 42, 70, 3).px(R.wood[3], 6, 42, 70, 1);
      for (let x = 12; x < 72; x += 10) p.px(R.wood[0], x, 46, 1, 14);
      p.px(R.wood[0], 12, 22, 58, 20);
      for (let i = 0; i < 6; i++) {
        const x = 7 + i * 12, c = i % 2 ? white : red;
        for (let y = 4; y < 24; y++) p.px(c[y < 7 ? 3 : y < 16 ? 2 : 1], x - (y > 20 ? 1 : 0) + Math.round((10 - y) * (2.5 - i) * -0.05), y, 12, 1);
        p.ball(x + 6, 24, 6, 3.4, c);
      }
      p.px(R.bronze[3], 8, 3, 70, 1).px(R.bronze[1], 8, 24, 0, 0);
      // Género: cuchillos, una tela, una olla.
      for (const [x, h] of [[18, 9], [23, 7], [28, 10]]) p.px(R.slate[6], x, 28, 2, h).px(R.wood[3], x, 27, 2, 2);
      p.px(R.blue[2], 36, 28, 9, 12).px(R.blue[3], 36, 28, 3, 12).ball(54, 36, 5, 5, R.bronze).px(R.bronze[3], 50, 31, 8, 1);
      p.ball(18, 40, 3, 3, R.moss.slice(1, 5)).ball(25, 40, 3, 3, red);
      // Rueda de afilar, delante y bien grande.
      p.ball(66, 54, 11, 11, R.slate.slice(2, 7)).ball(66, 54, 7.5, 7.5, R.slate.slice(1, 5)).ball(66, 54, 2, 2, R.bronze);
      p.line(R.wood[2], 58, 68, 66, 54, 2).line(R.wood[2], 74, 68, 66, 54, 2);
      p.ball(20, 62, 7, 7, R.wood).ball(20, 62, 4.5, 4.5, [R.wood[0], R.wood[1]]).ball(20, 62, 1.6, 1.6, R.bronze);
      // Farol
      p.line(R.wood[3], 78, 18, 78, 26).px(R.bronze[1], 75, 26, 7, 9).px(R.fire[3], 76, 27, 5, 7).px(R.fire[4], 78, 28, 2, 4).px(R.bronze[3], 75, 25, 7, 1);
      return art(p, 42, 70);
    }
    case 'table': {
      // Mesa larga con comida para todos.
      const p = new Paint(150, 40);
      p.px(R.wood[0], 4, 22, 142, 5).px(R.wood[2], 2, 10, 146, 13).px(R.wood[3], 2, 10, 146, 2).px(R.wood[1], 2, 21, 146, 2);
      for (const x of [10, 74, 136]) p.px(R.wood[1], x, 27, 4, 10);
      p.px(R.cloth[2], 14, 10, 122, 11).px(R.cloth[3], 14, 10, 122, 3).px(R.red[2], 14, 19, 122, 1);
      for (let i = 0; i < 9; i++) {
        const x = 20 + i * 14, k = i % 4;
        if (k === 0) p.ball(x, 13, 6, 4, [R.wood[1], R.bronze[1], R.bronze[2], R.bronze[3]]).px(R.wood[1], x - 2, 11, 4, 1);
        if (k === 1) p.ball(x, 14, 5, 3, R.slate.slice(3, 7)).px(R.red[2], x - 3, 12, 6, 2).px(R.red[3], x - 2, 12, 2, 1);
        if (k === 2) p.px(R.bronze[1], x - 2, 6, 5, 9).px(R.bronze[3], x - 2, 6, 1, 9).px(R.bronze[2], x - 3, 5, 7, 2);
        if (k === 3) p.ball(x, 14, 6, 3, R.cloth.slice(1, 5)).px(R.moss[3], x - 3, 12, 3, 2).px(R.slate[5], x, 12, 4, 2);
      }
      return art(p, 75, 37);
    }
    case 'chestnut': {
      // Castaño viejo: tronco ancho y retorcido, copa enorme y erizos entre la hoja.
      const p = new Paint(150, 132), rnd = seeded(9), ramp = R.moss;
      trunk(p, 75, 126, 66, 22, 3, 9);
      p.line(R.wood[1], 72, 86, 42, 60, 5).line(R.wood[0], 80, 86, 112, 58, 5).line(R.wood[2], 72, 84, 44, 59, 2).line(R.wood[1], 76, 80, 76, 48, 4);
      const at: [number, number, number, number][] = [[28, 62, 20, -0.18], [122, 62, 20, -0.2], [52, 72, 18, -0.2], [98, 72, 18, -0.22], [75, 66, 20, -0.16], [20, 44, 18, -0.08], [130, 44, 18, -0.12], [46, 44, 22, -0.04], [104, 44, 22, -0.08], [75, 40, 22, 0], [40, 24, 20, 0.02], [110, 24, 20, -0.02], [75, 18, 22, 0.05]];
      at.forEach(([x, y, r, b], i) => leaves(p, x, y, r, r * 0.74, ramp, 300 + i, b));
      for (let i = 0; i < 34; i++) { const x = 16 + rnd() * 118, y = 14 + rnd() * 62; p.px(R.bronze[i % 3 ? 2 : 3], x, y, 2, 2).px(R.bronze[1], x + 1, y + 2, 1, 1); }
      return { img: p.finish(0, R.moss[0]), ox: 75, oy: 124 };
    }
    case 'milladoiro': {
      // El montón de los caminantes: cada uno deja una piedra al pasar.
      const p = new Paint(36, 46);
      for (const [x, y, w] of [[7, 37, 6], [15, 39, 7], [24, 39, 7], [30, 37, 5], [11, 32, 6], [20, 33, 7], [27, 32, 5], [15, 26, 6], [23, 26, 5], [19, 20, 5], [18, 14.5, 4], [19, 10, 3]]) p.ball(x, y, w, w * 0.6, R.slate.slice(2, 7), ((x * 5) % 7) * 0.02 + 0.04);
      p.px(R.moss[2], 8, 34, 5, 1).px(R.moss[3], 22, 36, 4, 1).px(R.moss[2], 14, 23, 4, 1);
      // Una cinta que alguien ató, para que se vea de lejos.
      p.line(R.wood[2], 19, 9, 23, 0).px(R.red[2], 23, 1, 7, 3).px(R.red[3], 23, 1, 6, 1).px(R.red[1], 28, 4, 4, 2);
      return art(p, 18, 42);
    }
    case 'boots': {
      // Tres pares, en fila, mirando a casa.
      const p = new Paint(34, 20);
      for (const [x, y] of [[4, 5], [13, 8], [23, 6]]) for (const d of [0, 4]) p.px(R.wood[1], x + d, y, 3, 7).px(R.wood[2], x + d, y, 2, 6).px(R.wood[3], x + d, y, 2, 1).px(R.wood[1], x + d, y + 6, 5, 3).px(R.wood[2], x + d, y + 6, 4, 1);
      return art(p, 17, 16);
    }
    case 'menhir': {
      // Piedra hincada, con liquen y un surco.
      const p = new Paint(24, 44);
      p.limb([[12, 38], [12, 24], [13, 9]], 8.5, 5, R.slate.slice(1, 7), -0.02).px(R.slate[6], 9, 6, 4, 1).px(R.moss[2], 6, 22, 3, 5).px(R.moss[3], 6, 22, 2, 2).px(R.bronze[2], 15, 16, 2, 2).px(R.bronze[1], 14, 29, 3, 1);
      for (let i = 0; i < 18; i++) { const a = i * 0.5, r = 0.4 + i * 0.16; p.px(R.slate[1], 12 + Math.cos(a) * r, 20 + Math.sin(a) * r); }
      p.px(R.moss[2], 3, 38, 6, 2).px(R.moss[3], 15, 38, 5, 1);
      return art(p, 12, 39);
    }
    case 'yoke': {
      // Un carro ladeado, con el yugo en el suelo y la carga entera.
      const p = new Paint(56, 40);
      p.px(R.wood[1], 12, 14, 32, 12).px(R.wood[2], 12, 12, 32, 9).px(R.wood[3], 12, 12, 32, 1).line(R.wood[1], 12, 24, 1, 34, 2).line(R.wood[3], 12, 23, 1, 33);
      p.ball(20, 9, 7, 5, R.cloth.slice(0, 5)).ball(31, 8, 6, 5, R.cloth.slice(1, 5)).px(R.red[2], 34, 6, 8, 6).px(R.red[3], 34, 6, 7, 1);
      for (const [x, y] of [[20, 29], [39, 29]]) p.ball(x, y, 7, 7, R.wood.slice(0, 3)).ball(x, y, 5, 5, [R.wood[2], R.wood[3]]).px(INK, x - 1, y - 1, 2, 2).px(R.wood[0], x, y - 5, 1, 10).px(R.wood[0], x - 5, y, 10, 1);
      return art(p, 28, 36);
    }
    case 'arch': {
      // El arco del cabo: dos jambas y un dintel curvo, sin hoja.
      const p = new Paint(68, 78), rnd = seeded(61);
      for (const x of [4, 50]) for (let y = 30; y < 72; y += 7) stone(p, rnd, x + (y % 2), y, 14, 7, 4);
      for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, x = 34 + Math.cos(a) * 23, y = 32 + Math.sin(a) * 24; p.ball(x, y, 6.5, 5.5, R.slate.slice(2, 7), ((i * 7) % 5) * 0.03); }
      p.ball(34, 8, 7, 6, R.slate.slice(3, 7)).ball(34, 9, 3.4, 3, [INK, R.slate[1]]);
      for (let i = 0; i < 22; i++) p.px(R.moss[1 + (i % 3)], (i % 2 ? 5 : 51) + rnd() * 10, 34 + rnd() * 36, 3, 1);
      return art(p, 34, 72);
    }
    case 'disc': case 'discb': {
      // Disco de bronce de canto, girado a un lado o al otro.
      const p = new Paint(30, 38), k = kind === 'disc' ? -1 : 1;
      p.tube(15, 34, 15, 22, 3, 2, R.slate.slice(1)).px(R.slate[4], 9, 32, 12, 3).px(R.slate[5], 9, 32, 12, 1);
      for (let i = -9; i <= 9; i++) p.px(R.bronze[1], 15 + i, 13 + k * i * 0.9 - 4, 2, 9).px(R.bronze[2], 15 + i, 13 + k * i * 0.9 - 3, 1, 7).px(R.bronze[3], 15 + i, 13 + k * i * 0.9 - 3, 1, 3);
      p.px('#fff6c8', 14, 11, 3, 2);
      return art(p, 15, 35);
    }
    case 'lantern': {
      // Un farol entre dos cuernos secos, sobre una vara.
      const p = new Paint(26, 42);
      p.line(R.wood[1], 13, 38, 13, 16, 2).line(R.wood[3], 13, 38, 13, 16).limb([[13, 17], [5, 14], [3, 5]], 2.4, 0.8, R.cloth.slice(0, 5)).limb([[13, 17], [21, 14], [23, 5]], 2.4, 0.8, R.cloth.slice(0, 5));
      p.px(R.iron[0], 9, 16, 9, 11).px(R.bronze[1], 10, 18, 7, 7).px(R.bronze[2], 11, 19, 4, 5).px(R.iron[2], 9, 16, 9, 1).px(R.iron[1], 9, 26, 9, 1);
      return art(p, 13, 39);
    }
    case 'horn': {
      // Cuerno de buey metido en una piedra hueca.
      const p = new Paint(34, 40);
      p.ball(16, 32, 11, 6, R.slate.slice(1, 6)).px(R.slate[2], 8, 19, 16, 14).px(R.slate[4], 8, 19, 16, 2).px(R.slate[3], 9, 21, 5, 11).px(INK, 13, 22, 6, 5);
      p.limb([[16, 22], [21, 16], [22, 9], [17, 4]], 4.6, 1.2, R.cloth.slice(0, 5)).px(R.bronze[2], 18, 19, 6, 2).px(R.bronze[3], 18, 19, 4, 1);
      p.px(R.seal[3], 10, 28, 2, 1).px(R.seal[2], 13, 29, 3, 1).px(R.moss[2], 7, 31, 5, 1);
      return art(p, 16, 36);
    }
    case 'cairn': {
      // La tumba de Cernu: piedras de río y un brote.
      const p = new Paint(44, 40);
      for (const [x, y, w] of [[8, 30, 7], [18, 32, 8], [30, 32, 8], [37, 29, 6], [13, 25, 7], [24, 26, 8], [33, 25, 6], [19, 20, 6], [27, 20, 6], [23, 15, 5]]) p.ball(x, y, w, w * 0.62, R.slate.slice(1, 7), ((x * 7) % 5) * 0.03);
      p.px(R.moss[2], 10, 26, 6, 1).px(R.moss[3], 28, 29, 5, 1).line(R.moss[2], 23, 13, 23, 6).ball(20, 6, 3, 1.8, R.moss.slice(1, 5)).ball(26, 5, 3, 1.8, R.moss.slice(2, 6));
      return art(p, 22, 36);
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
