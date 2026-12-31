import { audio } from '../audio/audio';

export type Key = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back';

const MAP: Record<string, Key> = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', KeyZ: 'ok', Escape: 'back', Backspace: 'back', KeyX: 'back',
};

/** Teclado, ratón y mandos de pantalla. Las coordenadas del ratón llegan ya en unidades del juego. */
export class Input {
  keys: Key[] = [];
  /** Se ha pedido enseñar u ocultar el plano. */
  map = false;
  /** Se ha pedido otra calidad gráfica. */
  finer = false;
  /** Teclas pulsadas ahora mismo, para andar. */
  held = new Set<Key>();
  /** Correr: con Mayúsculas apretada, o fijado con R o con su botón. */
  private shift = false;
  hurry = false;
  get run(): boolean { return this.shift !== this.hurry; }
  mouse = { x: -1, y: -1, moved: false, clicked: false, down: false };
  private okSince: number | null = null;

  constructor(canvas: HTMLCanvasElement, toGame: (x: number, y: number) => [number, number]) {
    addEventListener('keydown', (e) => {
      audio.unlock();
      if (e.code === 'KeyM' && !e.repeat) audio.toggle();
      if (e.code === 'KeyG' && !e.repeat) this.finer = true;
      if (e.code === 'Tab') { e.preventDefault(); this.map ||= !e.repeat; }
      this.shift = e.shiftKey;
      if (e.code === 'KeyR' && !e.repeat) this.hurry = !this.hurry;
      const k = MAP[e.code];
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (k === 'ok' && e.repeat) return;
      this.press(k);
    });
    addEventListener('keyup', (e) => { this.shift = e.shiftKey; this.lift(MAP[e.code]); });
    addEventListener('blur', () => this.release());
    const at = (e: PointerEvent) => ([this.mouse.x, this.mouse.y] = toGame(e.clientX, e.clientY));
    canvas.addEventListener('pointermove', (e) => { at(e); this.mouse.moved = true; });
    canvas.addEventListener('pointerdown', (e) => {
      audio.unlock();
      at(e);
      if (e.button === 2) this.keys.push('back');
      else { this.mouse.clicked = this.mouse.down = true; this.okSince = performance.now(); }
    });
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { this.okSince = null; this.mouse.down = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  press(k: Key): void {
    this.held.add(k);
    if (k === 'ok') this.okSince ??= performance.now();
    this.keys.push(k);
  }
  lift(k: Key): void {
    this.held.delete(k);
    if (k === 'ok') this.okSince = null;
  }

  private release(): void {
    this.okSince = null;
    this.shift = false;
    this.held.clear();
    this.mouse.down = false;
  }

  /** Mantener pulsado Enter (o el ratón) acelera la animación. */
  get fast(): boolean {
    return this.okSince !== null && performance.now() - this.okSince > 350;
  }

  endFrame(): void {
    this.keys = [];
    this.map = this.finer = this.mouse.moved = this.mouse.clicked = false;
  }
}
