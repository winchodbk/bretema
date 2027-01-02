import { canvas, INK, R } from '../scenes/pixels';
import { tr } from './lang';
import { BASELINE, glyph, measure } from './pixelfont';

type G = CanvasRenderingContext2D;

export const C = {
  text: R.cloth[4], dim: R.slate[5], off: R.slate[3], bronze: R.bronze[2], gold: R.bronze[3], hp: R.moss[3], low: R.red[3], mp: R.blue[2],
  weak: R.fire[3], heal: R.moss[4], hurt: R.iron[3],
};

type Align = 'left' | 'center' | 'right';
interface TextOptions { color?: string; align?: Align; outline?: boolean; /** Ya viene en su idioma: un trozo de frase, por ejemplo. */ raw?: boolean }

const glyphs = new Map<string, HTMLCanvasElement>();
function stamp(ch: string, color: string): HTMLCanvasElement {
  const key = color + ch;
  let c = glyphs.get(key);
  if (!c) {
    const d = glyph(ch);
    const [made, g] = canvas(Math.max(1, d.w), BASELINE + 3);
    g.fillStyle = color;
    for (const [x, y] of d.dots) g.fillRect(x, y, 1, 1);
    glyphs.set(key, (c = made));
  }
  return c;
}

/** Con mandos de pantalla, los avisos hablan de A y B en vez de teclas. */
export const hints = { touch: false };
const KEYS = /\b(Enter|Esc)\b/g;

const start = (x: number, w: number, a: Align = 'left') => Math.round(a === 'left' ? x : a === 'right' ? x - w : x - w / 2);
const AROUND = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];

/** Texto con la letra de píxel; `y` es la línea base. */
export function text(g: G, s: string, x: number, y: number, o: TextOptions = {}): void {
  if (!o.raw) s = tr(s);
  if (hints.touch) s = s.replace(KEYS, (k) => (k === 'Esc' ? 'B' : 'A'));
  const run = (color: string, dx: number, dy: number) => {
    let cx = start(x, measure(s), o.align) + dx;
    for (const ch of s) {
      g.drawImage(stamp(ch, color), cx, Math.round(y) - BASELINE + dy);
      cx += glyph(ch).w + 1;
    }
  };
  if (o.outline) for (const [dx, dy] of AROUND) run(INK, dx, dy);
  else run(INK, 1, 1);
  run(o.color ?? C.text, 0, 0);
}

const big = new Map<string, HTMLCanvasElement>();
/** Rótulos y cifras de daño: fuentes de píxel sin suavizado. */
function display(font: string, s: string, color: string): HTMLCanvasElement {
  const key = `${font}|${s}|${color}`;
  let c = big.get(key);
  if (!c) {
    const [probe, pg] = canvas(1, 1);
    void probe;
    pg.font = font;
    const size = parseInt(font, 10);
    const [made, h] = canvas(Math.ceil(pg.measureText(s).width) + 4, size * 2);
    h.font = font;
    h.fillStyle = color;
    h.fillText(s, 2, Math.round(size * 1.3));
    const img = h.getImageData(0, 0, made.width, made.height);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
    h.putImageData(img, 0, 0);
    // El suavizado también altera el color: se repinta plano.
    h.globalCompositeOperation = 'source-in';
    h.fillRect(0, 0, made.width, made.height);
    if (big.size > 400) big.clear();
    big.set(key, (c = made));
  }
  return c;
}
function displayText(g: G, font: string, s: string, x: number, y: number, color: string, align: Align): void {
  const top = Math.round(y) - Math.round(parseInt(font, 10) * 1.3), body = display(font, s, color), dark = display(font, s, INK);
  const left = start(x, body.width, align);
  for (const [dx, dy] of AROUND) g.drawImage(dark, left + dx, top + dy);
  g.drawImage(body, left, top);
}
export const NUMBER_FONT = '8px "Press Start 2P"';
export const number = (g: G, s: string, x: number, y: number, color: string) => displayText(g, NUMBER_FONT, s, x, y, color, 'center');

const box = (g: G, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

/** Ventana con marco de bronce gastado y remaches en las esquinas. */
export function panel(g: G, x: number, y: number, w: number, h: number, hot = false): void {
  const [a, b, c] = hot ? [R.bronze[1], R.bronze[3], R.bronze[2]] : [R.slate[2], R.slate[5], R.slate[3]];
  box(g, INK, x + 1, y, w - 2, h);
  box(g, INK, x, y + 1, w, h - 2);
  box(g, c, x + 1, y + 1, w - 2, h - 2);
  box(g, b, x + 2, y + 1, w - 4, 1);
  box(g, b, x + 1, y + 2, 1, h - 4);
  box(g, a, x + 2, y + h - 2, w - 4, 1);
  box(g, INK, x + 2, y + 2, w - 4, h - 4);
  box(g, R.slate[0], x + 3, y + 3, w - 6, h - 6);
  for (const [cx, cy] of [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + h - 4], [x + w - 4, y + h - 4]]) {
    box(g, INK, cx, cy, 3, 3);
    box(g, R.bronze[1], cx, cy, 2, 2);
    box(g, R.bronze[3], cx, cy, 1, 1);
  }
}

export function bar(g: G, x: number, y: number, w: number, ratio: number, ramp: readonly string[]): void {
  box(g, INK, x, y, w, 5);
  box(g, R.slate[1], x + 1, y + 1, w - 2, 3);
  const n = ratio > 0 ? Math.max(1, Math.round((w - 2) * Math.min(1, ratio))) : 0;
  if (!n) return;
  box(g, ramp[1], x + 1, y + 1, n, 3);
  box(g, ramp[2], x + 1, y + 1, n, 2);
  box(g, ramp[3], x + 1, y + 1, n, 1);
}

export function cursor(g: G, x: number, y: number): void {
  for (const [c, d] of [[INK, 1], [R.bronze[2], 0]] as const) for (let i = 0; i < 4; i++) box(g, c, x + i + d, y - 3 + i + d, 1, 7 - i * 2);
  box(g, R.bronze[3], x, y - 3, 1, 4);
}

/** Icono descrito con caracteres; '#' es el color principal y 'o' la luz. */
export function icon(g: G, rows: readonly string[], x: number, y: number, ramp: readonly string[]): void {
  box(g, INK, x, y, 9, 9);
  rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') box(g, c === 'o' ? ramp[ramp.length - 1] : ramp[ramp.length - 2], x + 1 + i, y + 1 + j, 1, 1); }));
}

/** Parte en líneas una frase, ya en su idioma: lo que sale se pinta con `raw`. */
export function wrap(s: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}

/** Encargo: exclamación dorada si está por pedir, interrogación azul si está en marcha. Centrado en `x`, `y`. */
const MARKS = { new: ['#', '#', '#', '.', '#'], open: ['##.', '..#', '.#.', '...', '.#.'] };
export function questMark(g: G, x: number, y: number, open: boolean, small = false): void {
  const ramp = open ? [R.blue[1], R.blue[3]] : [R.bronze[2], R.bronze[3]], rows = open ? MARKS.open : MARKS.new, e = small ? 2 : 3;
  box(g, INK, x - e - 1, y - 3, e * 2 + 3, 7);
  box(g, INK, x - e, y - 4, e * 2 + 1, 9);
  box(g, ramp[1], x - e, y - 3, e * 2 + 1, 7);
  box(g, ramp[0], x - e, y + 3, e * 2 + 1, 1);
  rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') box(g, INK, x + i - (r.length >> 1), y - 2 + j, 1, 1); }));
}
