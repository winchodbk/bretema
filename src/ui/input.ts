import { audio } from '../audio/audio';

export type Key = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back';

const MAP: Record<string, Key> = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', KeyZ: 'ok', Escape: 'back', Backspace: 'back', KeyX: 'back',
};

/** Teclado y ratón. Las coordenadas del ratón llegan ya en unidades del juego. */
export class Input {
  keys: Key[] = [];
  /** Teclas pulsadas ahora mismo, para andar. */
  held = new Set<Key>();
  mouse = { x: -1, y: -1, moved: false, clicked: false, down: false };
  private okSince: number | null = null;

  constructor(canvas: HTMLCanvasElement, toGame: (x: number, y: number) => [number, number]) {
    addEventListener('keydown', (e) => {
      audio.unlock();
      if (e.code === 'KeyM' && !e.repeat) audio.toggle();
      const k = MAP[e.code];
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      this.held.add(k);
      if (k === 'ok') {
        if (e.repeat) return;
        this.okSince ??= performance.now();
      }
      this.keys.push(k);
    });
    addEventListener('keyup', (e) => {
      this.held.delete(MAP[e.code]);
      if (MAP[e.code] === 'ok') this.okSince = null;
    });
    addEventListener('blur', () => this.release());
    const at = (e: PointerEvent) => ([this.mouse.x, this.mouse.y] = toGame(e.clientX, e.clientY));
    canvas.addEventListener('pointermove', (e) => { at(e); this.mouse.moved = true; });
    canvas.addEventListener('pointerdown', (e) => {
      audio.unlock();
      at(e);
      if (e.button === 2) this.keys.push('back');
      else { this.mouse.clicked = this.mouse.down = true; this.okSince = performance.now(); }
    });
    addEventListener('pointerup', () => { this.okSince = null; this.mouse.down = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private release(): void {
    this.okSince = null;
    this.held.clear();
    this.mouse.down = false;
  }

  /** Mantener pulsado Enter (o el ratón) acelera la animación. */
  get fast(): boolean {
    return this.okSince !== null && performance.now() - this.okSince > 350;
  }

  endFrame(): void {
    this.keys = [];
    this.mouse.moved = this.mouse.clicked = false;
  }
}
