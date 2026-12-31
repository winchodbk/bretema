/** Luz del escenario: noche con color, resplandores, sombras proyectadas, nubes que pasan y viñeta. Todo a la rejilla de 320×180. */
import { AH, AW } from './backdrop';
import { canvas, density, like, rgb } from './pixels';

type G = CanvasRenderingContext2D;
export interface Lamp { x: number; y: number; r: number; color?: string }

const GLOWS = new Map<string, HTMLCanvasElement>();
/** Mancha de luz que se apaga hacia el borde, en escalones finos. */
function glow(r: number, color: string): HTMLCanvasElement {
  const key = `${r}${color}`;
  let c = GLOWS.get(key);
  if (!c) {
    const [made, g] = canvas(r * 2, r * 2), img = g.createImageData(r * 2, r * 2), [cr, cg, cb] = rgb(color);
    for (let y = 0, i = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++, i += 4) {
      const d = Math.hypot(x + 0.5 - r, (y + 0.5 - r) * 1.12) / r;
      if (d >= 1) continue;
      const k = 1 - d * d * (3 - 2 * d);
      img.data.set([cr, cg, cb, Math.round(k * 20) * 12.75], i);
    }
    g.putImageData(img, 0, 0);
    GLOWS.set(key, (c = made));
  }
  return c;
}

/** Oscuridad de un color, con lo que alumbra cada luz. */
export class Darkness {
  private made = canvas(AW, AH);
  constructor(private ambient: string) {}
  draw(g: G, lamps: Lamp[]): void {
    const [c, n] = this.made;
    n.globalCompositeOperation = 'source-over';
    n.fillStyle = this.ambient;
    n.fillRect(0, 0, AW, AH);
    n.globalCompositeOperation = 'lighter';
    for (const l of lamps) if (l.x > -l.r && l.y > -l.r && l.x < AW + l.r && l.y < AH + l.r) n.drawImage(glow(l.r, l.color ?? '#ffd8a4'), Math.round(l.x) - l.r, Math.round(l.y) - l.r);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'source-over';
  }
}
/** Resplandor que suma luz: alrededor del fuego, no sobre él. */
export function bloom(g: G, x: number, y: number, r: number, color: string, k = 0.3): void {
  g.globalAlpha = k;
  g.globalCompositeOperation = 'screen';
  g.drawImage(glow(r, color), Math.round(x) - r, Math.round(y) - r);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}

let frame: HTMLCanvasElement | null = null;
/** Bordes un poco más hondos, para que la vista vaya al centro. */
export function vignette(g: G, h = AH): void {
  if (!frame) {
    const [c, n] = canvas(AW, AH), img = n.createImageData(AW, AH);
    for (let y = 0, i = 0; y < AH; y++) for (let x = 0; x < AW; x++, i += 4) {
      const d = Math.hypot((x - AW / 2) / (AW / 2), (y - AH / 2) / (AH / 2));
      img.data.set([8, 12, 26, Math.round(Math.max(0, Math.min(1, (d - 0.72) / 0.7)) * 14) * 9], i);
    }
    n.putImageData(img, 0, 0);
    frame = c;
  }
  g.drawImage(frame, 0, 0, AW, h);
}

const SHADES = new Map<string, HTMLCanvasElement>();
/** Sombra de contacto: honda bajo los pies y suave alrededor. */
export function contact(g: G, x: number, y: number, rx: number, ry: number, k = 1): void {
  const key = `${rx}x${ry}`;
  let c = SHADES.get(key);
  if (!c) {
    const [made, n] = canvas(rx * 2 + 2, ry * 2 + 2), img = n.createImageData(made.width, made.height);
    for (let v = 0, i = 0; v < made.height; v++) for (let u = 0; u < made.width; u++, i += 4) {
      const d = Math.hypot((u + 0.5 - rx - 1) / rx, (v + 0.5 - ry - 1) / ry);
      if (d < 1) img.data.set([8, 12, 22, d < 0.62 ? 135 : d < 0.84 ? 90 : 45], i);
    }
    n.putImageData(img, 0, 0);
    SHADES.set(key, (c = made));
  }
  g.globalAlpha = k;
  g.drawImage(c, Math.round(x) - rx - 1, Math.round(y) - ry - 1);
  g.globalAlpha = 1;
}

const DARK = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
/** Silueta tendida en el suelo, hacia donde manda la luz. (x, y): los pies; (ax, ay): su sitio en el dibujo. */
export function cast(g: G, img: HTMLCanvasElement, x: number, y: number, ax: number, ay: number, lean = 0.55, tall = 0.34, k = 0.26): void {
  let c = DARK.get(img);
  if (!c) {
    const [made, n] = canvas(img.width, img.height);
    n.drawImage(img, 0, 0);
    n.globalCompositeOperation = 'source-in';
    n.fillStyle = '#080c16';
    n.fillRect(0, 0, made.width, made.height);
    DARK.set(img, (c = like(made, img)));
  }
  const d = density(img);
  g.save();
  g.globalAlpha = k;
  g.translate(Math.round(x), Math.round(y));
  g.transform(1, 0, -lean, tall, 0, 0);
  g.drawImage(c, -ax, -ay, img.width / d, img.height / d);
  g.restore();
}

let sky: HTMLCanvasElement | null = null;
const CLOUD = 512;
/** Sombras de nubes que cruzan el suelo. Son del mundo: van con él al mover la cámara. */
export function clouds(g: G, ox: number, oy: number, t: number, k = 0.2): void {
  if (!sky) {
    const n = CLOUD / 4, [c, p] = canvas(n, n), img = p.createImageData(n, n), S = 6.2832 / n;
    // Senos de periodo entero: el dibujo se repite sin costura.
    const v = (x: number, y: number) => Math.sin(x * S + Math.sin(y * S * 2) * 1.3) + Math.sin(y * S * 2 + Math.sin(x * S * 3) * 0.9 + 1.7) * 0.8 + Math.sin((x + y) * S * 3 + 0.6) * 0.4 + Math.sin((x * 5 - y * 4) * S) * 0.22;
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) img.data.set([14, 24, 44, Math.round(Math.max(0, Math.min(1, (v(x, y) - 0.15) / 0.9)) * 6) * 42], i);
    p.putImageData(img, 0, 0);
    sky = c;
  }
  const sx = -((((ox + t * 9) % CLOUD) + CLOUD) % CLOUD), sy = -((((oy + t * 4) % CLOUD) + CLOUD) % CLOUD), soft = g.imageSmoothingEnabled;
  g.globalAlpha = k;
  g.imageSmoothingEnabled = true;
  for (let y = sy; y < AH; y += CLOUD) for (let x = sx; x < AW; x += CLOUD) g.drawImage(sky, x, y, CLOUD, CLOUD);
  g.imageSmoothingEnabled = soft;
  g.globalAlpha = 1;
}
