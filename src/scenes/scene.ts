export interface Scene {
  update(dt: number): void;
  draw(g: CanvasRenderingContext2D): void;
}
