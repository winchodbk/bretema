/** Mandos de pantalla para móvil y tableta: a la izquierda, palanca al andar y flechas en los menús; a la derecha, A, B y correr. */
import { audio } from '../audio/audio';
import { hints } from './draw';
import type { Input, Key } from './input';

const DEAD = 0.3;

export function attachPad(input: Input, resize: () => void): (walking: boolean) => void {
  const pad = document.querySelector<HTMLElement>('#pad')!, stick = pad.querySelector<HTMLElement>('.stick')!, knob = stick.querySelector<HTMLElement>('i')!;
  const show = () => {
    if (hints.touch) return;
    hints.touch = true;
    document.body.classList.add('touch');
    resize();
  };
  if (matchMedia('(pointer: coarse)').matches) show();
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') show(); });
  // Con un teclado delante, los botones sobran.
  addEventListener('keydown', () => { if (hints.touch) { hints.touch = false; document.body.classList.remove('touch'); resize(); } });

  let finger = -1, now = new Set<Key>(), timer = 0;
  const aim = (keys: Set<Key>) => {
    const fresh = [...keys].filter((k) => !now.has(k));
    for (const k of now) if (!keys.has(k)) input.lift(k);
    for (const k of fresh) input.press(k);
    if (fresh.length || !keys.size) {
      // En los menús, dejar la palanca apretada sigue pasando opciones.
      clearInterval(timer);
      if (keys.size) timer = window.setTimeout(() => { timer = window.setInterval(() => input.keys.push(...now), 130); }, 320);
    }
    now = keys;
  };
  const move = (e: PointerEvent) => {
    const r = stick.getBoundingClientRect(), half = r.width / 2;
    let x = (e.clientX - r.left - half) / half, y = (e.clientY - r.top - half) / half;
    const d = Math.hypot(x, y), to = new Set<Key>();
    if (d > 1) { x /= d; y /= d; }
    knob.style.transform = `translate(${x * half * 0.55}px, ${y * half * 0.55}px)`;
    if (d > DEAD) {
      if (Math.abs(x) > Math.abs(y) * 0.42) to.add(x < 0 ? 'left' : 'right');
      if (Math.abs(y) > Math.abs(x) * 0.42) to.add(y < 0 ? 'up' : 'down');
    }
    aim(to);
  };
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== finger) return;
    finger = -1;
    knob.style.transform = '';
    aim(new Set());
  };
  stick.addEventListener('pointerdown', (e) => { audio.unlock(); finger = e.pointerId; stick.setPointerCapture(finger); move(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === finger) move(e); });
  stick.addEventListener('pointerup', drop);
  stick.addEventListener('pointercancel', drop);

  // Flechas: una sola dirección cada vez, la del brazo donde cae el dedo.
  const cross = pad.querySelector<HTMLElement>('.cross')!, arms = [...cross.querySelectorAll<HTMLElement>('b')];
  const point = (to: Set<Key>) => { for (const a of arms) a.classList.toggle('on', to.has(a.className.split(' ')[0] as Key)); aim(to); };
  const press = (e: PointerEvent) => {
    const r = cross.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    // En el centro no hay nada: se queda la que estuviera.
    if (Math.max(Math.abs(x), Math.abs(y)) < 0.13) return;
    const k: Key = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
    if (!now.has(k)) point(new Set([k]));
  };
  const leave = (e: PointerEvent) => { if (e.pointerId === finger) { finger = -1; point(new Set()); } };
  cross.addEventListener('pointerdown', (e) => { audio.unlock(); finger = e.pointerId; cross.setPointerCapture(finger); press(e); });
  cross.addEventListener('pointermove', (e) => { if (e.pointerId === finger) press(e); });
  cross.addEventListener('pointerup', leave);
  cross.addEventListener('pointercancel', leave);

  const run = pad.querySelector<HTMLElement>('.run')!;
  run.addEventListener('pointerdown', () => { input.hurry = !input.hurry; });

  for (const b of pad.querySelectorAll<HTMLElement>('[data-key]')) {
    const k = b.dataset.key as Key;
    b.addEventListener('pointerdown', (e) => { audio.unlock(); b.setPointerCapture(e.pointerId); b.classList.add('on'); input.press(k); });
    for (const type of ['pointerup', 'pointercancel']) b.addEventListener(type, () => { b.classList.remove('on'); input.lift(k); });
  }
  const full = pad.querySelector<HTMLElement>('.full')!;
  if (!document.fullscreenEnabled) full.remove();
  else full.addEventListener('click', () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
  pad.addEventListener('contextmenu', (e) => e.preventDefault());

  let mode = false;
  return (walking) => {
    run.classList.toggle('on', input.hurry);
    if (walking === mode) return;
    mode = walking;
    pad.classList.toggle('walk', walking);
    // El dedo que estaba en un mando no pasa al otro.
    finger = -1;
    knob.style.transform = '';
    point(new Set());
  };
}
