/** Mayúsculas de inscripción romana, 11 píxeles de alto, para los rótulos. */
import { canvas, INK, R } from '../scenes/pixels';
import { tr } from './lang';

const x = (row: string, n: number) => Array<string>(n).fill(row);
const GLYPHS: Record<string, string[]> = {
  A: ['.....#.....', '....###....', '....###....', '...#.##....', '...#.##....', '..#...##...', '..#...##...', '..#######..', '.#.....##..', '.#.....##..', '###...#####'],
  B: ['#######..', '.##...##.', '.##...##.', '.##...##.', '.##..##..', '.######..', '.##...##.', '.##....##', '.##....##', '.##...##.', '#######..'],
  C: ['...####.#', '.##....##', '.##.....#', ...x('##.......', 5), '.##.....#', '.##....##', '...####..'],
  D: ['#######...', '.##...##..', '.##....##.', ...x('.##.....##', 5), '.##....##.', '.##...##..', '#######...'],
  E: ['########', '.##....#', '.##.....', '.##..#..', '.#####..', '.##..#..', ...x('.##.....', 3), '.##....#', '########'],
  F: ['########', '.##....#', '.##.....', '.##..#..', '.#####..', '.##..#..', ...x('.##.....', 4), '####....'],
  G: ['...####.#.', '.##....##.', '.##.....#.', ...x('##........', 3), '##....####', '##.....##.', '.##....##.', '.##....##.', '...#####..'],
  H: ['####..####', ...x('.##....##.', 4), '.########.', ...x('.##....##.', 4), '####..####'],
  I: ['####', ...x('.##.', 9), '####'],
  J: ['.####', ...x('..##.', 8), '#.##.', '.##..'],
  K: ['####..###.', '.##...#...', '.##..#....', '.##.#.....', '.####.....', '.##.##....', '.##.##....', '.##..##...', '.##..##...', '.##...##..', '####..####'],
  L: ['####....', ...x('.##.....', 8), '.##....#', '########'],
  M: ['###.......###', '.##.......##.', '.###.....###.', '.###.....###.', '.#.##...#.##.', '.#.##...#.##.', '.#..##.#..##.', '.#..##.#..##.', '.#...##...##.', '.#...#....##.', '###..#...####'],
  N: ['###....###', '.##.....#.', '.###....#.', '.#.##...#.', '.#.##...#.', '.#..##..#.', '.#...##.#.', '.#...##.#.', '.#....###.', '.#.....##.', '###.....#.'],
  O: ['...####...', '.##....##.', '.##....##.', ...x('##......##', 5), '.##....##.', '.##....##.', '...####...'],
  P: ['#######..', '.##...##.', '.##....##', '.##....##', '.##...##.', '.#####...', ...x('.##......', 4), '####.....'],
  Q: ['...####...', '.##....##.', '.##....##.', ...x('##......##', 5), '.##....##.', '.##....##.', '...####...', '.....###..', '.......###'],
  R: ['#######...', '.##...##..', '.##....##.', '.##....##.', '.##...##..', '.#####....', '.##.##....', '.##..##...', '.##...##..', '.##....##.', '####...###'],
  S: ['..####.#', '.##...##', '.##....#', '.##.....', '..###...', '...###..', '.....##.', '#.....##', '#.....##', '##...##.', '#.####..'],
  T: ['##########', '#...##...#', ...x('....##....', 8), '...####...'],
  U: ['####...###', ...x('.##.....#.', 8), '..##...#..', '...####...'],
  V: ['####...####', '.##.....#..', '.##.....#..', '..##...#...', '..##...#...', '..##...#...', '...##.#....', '...##.#....', '...###.....', '....##.....', '....#......'],
  W: ['####..###..###', '.##...##....#.', '.##...##....#.', ...x('..##.#.##..#..', 3), '...###..###...', '...###..###...', '...##...##....', '...##...##....', '....#....#....'],
  X: ['####..####', '.##....#..', '..##..#...', '...###....', '...##.....', '...###....', '..#.##....', '.#...##...', '.#...##...', '#.....##..', '###..#####'],
  Y: ['####...###', '.##.....#.', '..##...#..', '..##...#..', '...##.#...', ...x('....##....', 5), '...####...'],
  Z: ['########', '#....##.', '....##..', '....##..', '...##...', '..##....', '..##....', '.##.....', '.##.....', '##....##', '########'],
  // Las palabras se separan con interpunto, como en las aras.
  ' ': [...x('.......', 4), '...#...', '..###..', '...#...'],
};
const ACUTE: Record<string, string> = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };
const TOP = 4;
const HEIGHT = 11;

export const canCarve = (s: string): boolean => [...s.toUpperCase()].every((c) => c in GLYPHS || c in ACUTE || c === 'Ñ');

type Mask = boolean[][];
function mask(s: string): Mask {
  const chars = [...s.toUpperCase()].map((c) => ({ rows: GLYPHS[ACUTE[c] ?? (c === 'Ñ' ? 'N' : c)], c }));
  const width = chars.reduce((n, { rows }) => n + rows[0].length + 1, 0);
  const m: Mask = Array.from({ length: TOP + HEIGHT + 3 }, () => Array<boolean>(width).fill(false));
  let cx = 0;
  for (const { rows, c } of chars) {
    rows.forEach((r, y) => [...r].forEach((p, i) => { if (p === '#') m[y + TOP][cx + i] = true; }));
    const mid = cx + Math.floor(rows[0].length / 2);
    if (c in ACUTE) for (const [dx, dy] of [[2, 0], [1, 0], [1, 1], [0, 1], [0, 2]]) m[dy][mid + dx] = true;
    if (c === 'Ñ') for (const [dx, dy] of [[-3, 2], [-2, 1], [-1, 1], [0, 2], [1, 2], [2, 1]]) m[dy][mid + dx] = true;
    cx += rows[0].length + 1;
  }
  return m;
}

/** Dobla el tamaño suavizando las diagonales (EPX): sigue siendo píxel de 1×1. */
function double(m: Mask): Mask {
  const at = (y: number, c: number) => m[y]?.[c] ?? false;
  const out: Mask = Array.from({ length: m.length * 2 }, () => Array<boolean>(m[0].length * 2).fill(false));
  m.forEach((row, y) => row.forEach((p, c) => {
    const a = at(y - 1, c), b = at(y, c + 1), l = at(y, c - 1), d = at(y + 1, c);
    out[y * 2][c * 2] = l === a && l !== d && a !== b ? a : p;
    out[y * 2][c * 2 + 1] = a === b && a !== l && b !== d ? b : p;
    out[y * 2 + 1][c * 2] = d === l && d !== b && l !== a ? l : p;
    out[y * 2 + 1][c * 2 + 1] = b === d && b !== a && d !== l ? d : p;
  }));
  return out;
}

const cache = new Map<string, HTMLCanvasElement>();
function carve(s: string, ramp: readonly string[], large: boolean): HTMLCanvasElement {
  const key = `${s}|${ramp.join()}|${large}`;
  let c = cache.get(key);
  if (c) return c;
  const m = large ? double(mask(s)) : mask(s), k = large ? 2 : 1;
  const [made, g] = canvas(m[0].length + 4, m.length + 4);
  const dot = (color: string, px: number, py: number) => { g.fillStyle = color; g.fillRect(px + 2, py + 2, 1, 1); };
  const each = (fn: (px: number, py: number) => void) => m.forEach((r, py) => r.forEach((p, px) => p && fn(px, py)));
  each((px, py) => { for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) dot(INK, px + dx, py + dy); });
  const n = ramp.length;
  each((px, py) => {
    // Bisel: canto superior en luz, canto inferior en sombra, cara que se oscurece hacia abajo.
    const t = (py - TOP * k) / (HEIGHT * k);
    dot(!m[py - 1]?.[px] ? ramp[n - 1] : !m[py + 1]?.[px] ? ramp[n - 3] : t < 0.55 ? ramp[n - 1] : ramp[n - 2], px, py);
  });
  cache.set(key, (c = made));
  return c;
}

export function title(g: CanvasRenderingContext2D, s: string, x0: number, baseline: number, o: { ramp?: readonly string[]; large?: boolean } = {}): void {
  const img = carve(tr(s), o.ramp ?? R.cloth, o.large ?? false);
  g.drawImage(img, Math.round(x0 - img.width / 2), Math.round(baseline) - (TOP + HEIGHT) * (o.large ? 2 : 1) - 2);
}
