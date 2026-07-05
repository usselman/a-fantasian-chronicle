import type { OrnamentSpec } from "../generation/model";
import { createRng } from "../generation/rng";

export function renderPixelArt(
  canvas: HTMLCanvasElement,
  spec: OrnamentSpec,
): void {
  const size = 18;
  const scale = 8;
  canvas.width = size * scale;
  canvas.height = size * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rng = createRng(spec.seed);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#eadfbd";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 1; y < size - 1; y += 1) {
    for (let x = 1; x < size / 2; x += 1) {
      if (rng.chance(0.28)) {
        ctx.fillStyle = rng.pick(spec.palette);
        ctx.fillRect(x * scale, y * scale, scale, scale);
        ctx.fillRect((size - 1 - x) * scale, y * scale, scale, scale);
      }
    }
  }
  ctx.strokeStyle = "#3b2618";
  ctx.lineWidth = scale;
  ctx.strokeRect(
    scale / 2,
    scale / 2,
    canvas.width - scale,
    canvas.height - scale,
  );
}
