/** Enemigos de combate, a la misma escala que los héroes: el mismo muñeco, visto desde el otro lado. Solo los sellos y lo que guardan son enormes. */
import { bat, boulder, crab, crow, fox, giant, hound, lizard, rootling, snake, sunset, toad, vakner, werewolf, wisp } from './beasts';
import { Figure } from './figure';
import { battler, SIZE, type PoseId } from './people';
import { H, INK, mirror, Paint, R, tint, type Ramp } from './pixels';
import { WOLF, wolfSheet } from './wolf';

export type FoeId = 'respondeu' | 'lobo' | 'loba' | 'afogado' | 'vixia' | 'caturo' | 'estaca' | 'trasno' | 'sombra' | 'lavandeira' | 'tardo' | 'xabarin' | 'lexionario' | 'sagitario'
  | 'decurion' | 'cobra' | 'ollaparo' | 'serpe' | 'lupa' | 'fio' | 'raigame' | 'esquecido' | 'ente' | 'urco' | 'urco_mar' | 'raposo' | 'fogo' | 'morcego' | 'penedo' | 'sapo' | 'fundeiro' | 'chuchona' | 'nubeiro' | 'sedento' | 'vella' | 'amaro' | 'lobishome' | 'raqueiro' | 'corvo' | 'centola' | 'vakner' | 'sapovello' | 'urco_porta' | 'solpor';
export type FoePose = 'idle0' | 'idle1' | 'crouch' | 'leap' | 'hurt';
export interface FoeSheet {
  pose: Record<FoePose, HTMLCanvasElement>;
  white: HTMLCanvasElement;
  /** Punto entre los pies, altura del centro y centro de la cabeza en el sprite. */
  x: number; y: number; mid: number; head: [number, number];
  /** Medio ancho de la sombra. */
  foot: number;
  /** No se mueve de donde está. */
  still?: boolean;
}

const POSE: Record<FoePose, PoseId> = { idle0: 'idle0', idle1: 'idle1', crouch: 'windup', leap: 'strike', hurt: 'hurt' };
const NAMES = Object.keys(POSE) as FoePose[];
const X = SIZE.x, Y = SIZE.y;

function stake(pose: FoePose): HTMLCanvasElement {
  const f = new Figure(SIZE.w, SIZE.h, 2), wet = pose === 'idle1' ? 1 : 0;
  f.add(R.slate[0], (p) => { for (const d of [-6, -2, 3, 6]) p.strand([[X + d, Y - 1], [X + d + 1, Y]], 5, 4, H.slate); });
  f.add(H.root[0], (p) => p.strand([[X, Y - 2], [X + (pose === 'hurt' ? 2 : 0), Y - 28]], 6, 5, H.root).strand([[X, Y - 27], [X - 1, Y - 33]], 4, 0.8, H.root));
  f.add(null, (p) => {
    for (let i = 0; i < 18; i++) { const a = i * 0.5, r = 0.4 + i * 0.11; p.rect(R.seal[i % 9 === wet * 4 ? 4 : 3], X + Math.cos(a) * r, Y - 21 + Math.sin(a) * r * 1.4, 1, 1); }
    for (const y of [8, 11]) p.line(H.cream[1], X - 3, Y - y, X + 2, Y - y - 1).line(H.cream[2], X - 3, Y - y - 1, X + 2, Y - y - 2);
    p.rect(R.seal[2], X, Y - 5 + wet, 1, 3).rect(R.seal[2], X - 1, Y - 15 + wet, 1, 2);
  });
  return f.outline(INK).render();
}

/** Hilo negro que baja del techo y late. */
function thread(pose: FoePose): HTMLCanvasElement {
  const f = new Figure(SIZE.w, SIZE.h, 2), k = pose === 'idle1' ? 1 : pose === 'hurt' ? 3 : 0, N: Ramp = [INK, INK, '#1a343e', R.seal[1]];
  f.add(R.seal[0], (p) => p.strand([[X, 0], [X + 4 - k, Y / 2], [X, Y - 1]], 4, 3, N).strand([[X - 2, 1], [X - 7 + k, Y / 2], [X, Y - 2]], 2, 2, N));
  f.add(R.seal[0], (p) => { for (const [dx, dy] of [[-6, 0], [-3, 1], [4, 0], [7, 1]]) p.strand([[X, Y - 5], [X + dx, Y - 1 + dy]], 3, 1, N); });
  f.add(null, (p) => { for (let i = 0; i < 6; i++) p.rect(R.seal[i % 2 ? 3 : 4], X + Math.sin(i + k) * 1.5, 3 + i * 5 + k, 1, 2); });
  return f.render();
}

/** Los animales, mirando a la izquierda sobre el lienzo de un héroe: sirven también para el mapa. */
export const BEASTS: Record<string, (pose: FoePose) => HTMLCanvasElement> = {
  raposo: (p) => fox(p, SIZE), fogo: (p) => wisp(p, SIZE), morcego: (p) => bat(p, SIZE), penedo: (p) => boulder(p, SIZE), sapo: (p) => toad(p, SIZE), lobo: (p) => fox(p, SIZE, true),
  cobra: (p) => snake(p, SIZE), vella: (p) => snake(p, SIZE, true), lobishome: (p) => werewolf(p, SIZE), ollaparo: (p) => giant(p, SIZE), raigame: (p) => rootling(p, SIZE), urco: (p) => hound(p, SIZE), urco_mar: (p) => hound(p, SIZE), urco_porta: (p) => hound(p, SIZE),
  corvo: (p) => crow(p, SIZE), centola: (p) => crab(p, SIZE), vakner: (p) => vakner(p, SIZE), solpor: (p) => sunset(p, SIZE), lagarto: (p) => lizard(p, SIZE),
  sapovello: (p) => toad(p, SIZE, 1.5, ['#142018', '#33513a', '#6b8a52', '#bccb84']), sapino: (p) => toad(p, SIZE, 0.5),
};

// ───────────── Los enormes ─────────────

/** La sierpe del Pico: tres vueltas de cuerpo sobre la roca y la cabeza en alto. Mira a la derecha. */
function serpent(pose: FoePose): HTMLCanvasElement {
  const p = new Paint(150, 112, 2), G: Ramp = [R.moss[0], R.moss[1], R.moss[2], R.moss[3], R.moss[4]], B: Ramp = [R.wood[1], R.cloth[0], R.cloth[1], R.cloth[2], R.cloth[3]];
  const k = pose === 'idle1' ? 1 : 0, out = pose === 'leap', up = pose === 'crouch';
  p.limb([[24, 98], [10, 92], [6, 80], [14, 72]], 8, 1.5, G, -0.1);
  p.limb([[20, 98], [60, 106], [104, 100], [118, 90]], 12, 11, G, -0.12);
  p.limb([[118, 90], [96, 76], [52, 80], [32, 78]], 11, 11, G, -0.05);
  p.limb([[32, 78], [40, 64], [70, 66], [88, 62]], 11, 10, G);
  const head: [number, number] = out ? [124, 58] : up ? [66, 16] : pose === 'hurt' ? [72, 26] : [86, 24 + k];
  const neck: [number, number][] = [[88, 62], [out ? 92 : 76, 50], [out ? 104 : up ? 58 : 66, out ? 50 : 36], head];
  p.limb(neck, 10, 8, G);
  // Vientre claro en escalones, y escamas en el lomo.
  neck.slice(0, 3).forEach(([ax, ay], i) => { const [bx, by] = neck[i + 1]; for (let j = 0; j < 5; j++) p.px(B[3 - (j % 2)], ax + ((bx - ax) * j) / 5 + 3, ay + ((by - ay) * j) / 5, 5, 2); });
  for (let i = 0; i < 46; i++) { const t = i / 46, x = 24 + t * 88, y = 99 + Math.sin(t * 3) * 5; p.px(G[i % 2 ? 0 : 3], x, y - 5 + (i % 3) * 4, 2, 1); p.px(G[i % 2 ? 0 : 3], 36 + t * 72, 74 + (i % 3) * 3, 2, 1); }
  for (let i = 0; i < 9; i++) p.px(R.slate[4], 40 + i * 6, 57 + Math.abs(i - 4), 2, 3);
  // Cabeza: cuernos cortos, ojo de brasa y mandíbula.
  const [hx, hy] = head, open = out || up ? 7 : 2;
  p.tube(hx - 8, hy - 6, hx - 16, hy - 15, 2.6, 0.8, R.cloth).tube(hx - 3, hy - 7, hx - 8, hy - 17, 2.6, 0.8, R.cloth);
  p.tube(hx, hy + 4 + open / 2, hx + 18, hy + 5 + open, 5, 2.4, G, -0.15);
  if (open > 3) p.px(R.red[1], hx + 4, hy + 4, 14, open - 1).px(R.fire[2], hx + 5, hy + 5, 6, open - 4);
  p.ball(hx, hy, 12, 9, G).tube(hx + 4, hy, hx + 20, hy + 2, 6.5, 3.4, G);
  p.px(INK, hx + 3, hy - 4, 6, 4).px(R.fire[3], hx + 4, hy - 3, 4, 2).px(INK, hx + 6, hy - 3, 1, 2).px(INK, hx + 19, hy, 2, 1);
  for (const d of [9, 13, 17]) p.px(R.iron[3], hx + d, hy + 5, 1, 3);
  return p.detail(0.22).finish(0.35);
}

/** O Que Bebe: un pozo en pie, hecho de raíces, con los que se bebió asomados por dentro. */
function drinker(pose: FoePose): HTMLCanvasElement {
  const W = 156, T = 124, p = new Paint(W, T, 2), D: Ramp = [INK, '#0f1f27', R.seal[0], R.seal[1], R.seal[2]], k = pose === 'idle1' ? 2 : 0, out = pose === 'leap', up = pose === 'crouch', cx = 74 + (pose === 'hurt' ? -3 : 0), cy = 56;
  // Raíces que bajan del techo y otras que buscan el suelo.
  for (const [x, w, bend] of [[14, 5, 10], [36, 7, -6], [58, 9, 4], [92, 9, -4], [116, 7, 6], [140, 5, -10]]) p.limb([[x, 0], [x + bend, 18], [cx + (x - cx) * 0.6, 34]], w * 0.5, w, D, -0.1);
  for (const [x, e] of [[-34, 4], [-20, 7], [-6, 9], [10, 9], [26, 6]]) p.limb([[cx + x * 0.7, cy + 26], [cx + x * 1.2 + k, cy + 48], [cx + x * 1.7, T - 2]], e * 0.8, e * 0.35, D, -0.08);
  // Brazos: cuatro raíces con dedos.
  const arm = (pts: [number, number][]) => { p.limb(pts, 6, 3, D); const [x, y] = pts[pts.length - 1]; for (const a of [-0.7, -0.2, 0.3, 0.8]) p.tube(x, y, x + Math.cos(a) * 10, y + Math.sin(a) * 10, 1.8, 0.6, D, 0.1); };
  arm(out ? [[cx + 28, cy], [cx + 52, cy + 14], [W - 14, cy + 34]] : up ? [[cx + 28, cy - 4], [cx + 48, cy - 18], [cx + 56, cy - 38]] : [[cx + 28, cy], [cx + 46, cy + 6 + k], [cx + 54, cy + 24 + k]]);
  arm([[cx + 24, cy + 18], [cx + 42, cy + 34], [cx + 48, cy + 50 - k]]);
  p.limb([[cx - 28, cy], [cx - 48, cy + 8], [cx - 56, cy + 30 + k]], 6, 2, D).limb([[cx - 24, cy + 18], [cx - 38, cy + 36], [cx - 42, cy + 54]], 5, 2, D);
  // Cuerpo: trenza de raíces alrededor de la boca.
  p.ball(cx, cy, 36, 34, D, -0.02);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, a2 = a + 0.9; p.tube(cx + Math.cos(a) * 34, cy + Math.sin(a) * 32, cx + Math.cos(a2) * 22, cy + Math.sin(a2) * 21, 3, 2, D, i % 2 ? 0.12 : -0.08); }
  const r = up ? 23 : out ? 22 : 19 + k * 0.5;
  p.ball(cx, cy, r, r, [INK, INK]);
  // Caras dentro, y la espiral del sello girando hacia el fondo.
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + (pose === 'idle1' ? 0.12 : 0), d = r * (0.78 - (i % 3) * 0.22), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    p.ball(x, y, 3.4, 4.2, [R.seal[0], R.seal[1], R.seal[2]]).px(INK, x - 2, y - 1, 1, 2).px(INK, x + 1, y - 1, 1, 2).px(INK, x - 1, y + 2, 2, up || out ? 2 : 1);
  }
  for (let i = 0; i < 90; i++) { const a = i * 0.2 + k * 0.4, d = i * (r / 92); p.px(i % 11 < 2 ? R.seal[4] : R.seal[3], cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
  return p.detail(0.22).finish(0);
}

const HUGE: Partial<Record<FoeId, { draw: (p: FoePose) => HTMLCanvasElement } & Omit<FoeSheet, 'pose' | 'white'>>> = {
  serpe: { draw: serpent, x: 70, y: 106, mid: 46, head: [90, 25], foot: 56, still: true },
  ente: { draw: drinker, x: 74, y: 120, mid: 64, head: [74, 56], foot: 52, still: true },
};
export const isHuge = (id: string): boolean => id in HUGE;

export function foeSheet(id: FoeId): FoeSheet {
  if (id === 'lobo' || id === 'loba') return { ...wolfSheet(), x: WOLF.x, y: WOLF.y, mid: 10, head: [WOLF.head[0], WOLF.head[1]], foot: 9 };
  const all = (draw: (k: FoePose) => HTMLCanvasElement) => Object.fromEntries(NAMES.map((k) => [k, draw(k)])) as FoeSheet['pose'];
  const huge = HUGE[id];
  if (huge) {
    const { draw, ...at } = huge, pose = all(draw);
    return { ...at, pose, white: tint(pose.hurt, R.iron[3]) };
  }
  if (id === 'estaca' || id === 'fio') {
    const pose = all(id === 'fio' ? thread : stake);
    return { pose, white: tint(pose.hurt, R.iron[3]), x: X, y: Y, mid: 16, head: [X, 16], foot: 9, still: true };
  }
  const pose = all((k) => mirror(BEASTS[id]?.(k) ?? battler(id, POSE[k])));
  // Centro de la cabeza respecto a los pies, ya mirando a la derecha.
  const [dx, up] = ({ cobra: [8, 21], vella: [8, 21], raposo: [10, 13], fogo: [0, 16], morcego: [0, 21], penedo: [2, 14], sapo: [6, 9], lobishome: [15, 21], ollaparo: [4, 29], urco: [15, 21], urco_mar: [15, 21], urco_porta: [15, 21], vakner: [16, 24], corvo: [5, 21], centola: [2, 13], sapovello: [9, 14], solpor: [0, 19], raigame: [6, 27], xabarin: [4, 22] } as Record<string, [number, number]>)[id] ?? [1, 22];
  const head: [number, number] = [SIZE.w - X + dx, Y - up];
  return { pose, white: tint(pose.hurt, R.iron[3]), x: SIZE.w - X, y: Y, mid: id === 'ollaparo' ? 18 : 15, head, foot: id === 'ollaparo' ? 14 : id.startsWith('urco') || ['lobishome', 'vakner', 'sapovello', 'centola'].includes(id) ? 17 : 9 };
}
