export interface Scene {
  update(dt: number): void;
  draw(g: CanvasRenderingContext2D): void;
  /** Se está andando: en el móvil, palanca. En lo demás, flechas. */
  readonly walking?: boolean;
}
