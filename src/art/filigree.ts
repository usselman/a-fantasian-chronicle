import type { FiligreeSpec } from "../generation/model";
import { createRng } from "../generation/rng";

export function renderFiligree(
  canvas: HTMLCanvasElement,
  spec: FiligreeSpec,
): void {
  const scale = 4;
  const width = spec.logicalWidth;
  const height = spec.logicalHeight;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const rng = createRng(spec.seed);
  const colors = spec.palette;

  const pixel = (x: number, y: number, color = colors[0], size = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), size, size);
  };
  const line = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color = colors[0],
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
    ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
    ctx.stroke();
  };

  // Small marks sit in the text or the gutter without enclosing the words.
  if (!spec.scope.startsWith("page")) {
    const unit = Math.min(width, height) / 12;
    ctx.translate(width / 2, height / 2);
    ctx.scale(unit, unit);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      pixel(-1, 2, colors[0], 2);
      if (spec.motif === "vine" || spec.motif === "leaf") pixel(1, 3, colors[0]);
      if (spec.complexity !== "simple") pixel(2, 2, colors[1], 2);
      if (spec.complexity === "ornate") pixel(-1, 5, colors[2], 2);
    }
    pixel(-1, -1, colors[2], 2);
    return;
  }

  const inset = 4;
  const corner = Math.max(7, Math.min(24, Math.floor(Math.min(width, height) / 5)));
  const layers = spec.complexity === "ornate" ? 2 : 1;
  const cornersOnly = spec.scope.endsWith("corners");

  for (let layer = 0; layer < layers; layer += 1) {
    const offset = inset + layer * 2;
    const color = colors[layer % colors.length];
    if (!cornersOnly) {
      for (let x = offset + corner; x < width - offset - corner; x += 3) {
        const rise = spec.motif === "wave" || spec.motif === "vine" ? (x + layer) % 6 < 3 ? 0 : 1 : 0;
        if ((x + layer) % (spec.complexity === "simple" ? 7 : 5) !== 0)
          pixel(x, offset + rise, color);
        if (spec.symmetry !== "asymmetric" || rng.chance(0.84))
          pixel(x, height - 1 - offset - rise, color);
      }
      for (let y = offset + corner; y < height - offset - corner; y += 3) {
        const bend = spec.motif === "thorn" ? y % 6 === 0 ? 1 : 0 : 0;
        pixel(offset + bend, y, color);
        if (spec.symmetry !== "asymmetric" || rng.chance(0.84))
          pixel(width - 1 - offset - bend, y, color);
      }
    }
  }

  const drawCorner = (
    originX: number,
    originY: number,
    flipX: number,
    flipY: number,
  ) => {
    for (let layer = 0; layer < layers; layer += 1) {
      const step = layer * 3;
      const length = corner - step;
      const color = colors[layer % colors.length];
      const x = originX + flipX * step;
      const y = originY + flipY * step;
      line(x, y, x + flipX * length, y, color);
      line(x, y, x, y + flipY * length, color);
    }
    const centerX = originX + flipX * Math.floor(corner / 3);
    const centerY = originY + flipY * Math.floor(corner / 3);
    const accent = colors[2] ?? colors[1] ?? colors[0];
    pixel(centerX, centerY, accent, 2);
    line(centerX - flipX * 3, centerY, centerX + flipX * 4, centerY, accent);
    line(centerX, centerY - flipY * 3, centerX, centerY + flipY * 4, accent);
    if (spec.motif === "leaf" || spec.motif === "vine") {
      pixel(centerX + flipX * 5, centerY, colors[1] ?? accent, 2);
      pixel(centerX, centerY + flipY * 5, colors[1] ?? accent, 2);
    }
  };

  drawCorner(inset, inset, 1, 1);
  drawCorner(width - 1 - inset, inset, -1, 1);
  drawCorner(inset, height - 1 - inset, 1, -1);
  drawCorner(width - 1 - inset, height - 1 - inset, -1, -1);

  if (spec.complexity === "ornate") {
    const step = Math.max(12, Math.floor(22 - spec.density * 8));
    for (let x = corner; x < width - corner; x += step) {
      pixel(x, inset + 2, colors[2] ?? colors[0], 2);
      if (!cornersOnly) pixel(width - x, height - inset - 3, colors[2] ?? colors[0], 2);
    }
  }
}
