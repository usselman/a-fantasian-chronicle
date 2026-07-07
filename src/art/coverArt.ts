import { createRng } from "../generation/rng";

export interface CoverArtSpec {
  seed: string;
  palette: readonly string[];
}

export const defaultCoverArt: CoverArtSpec = {
  seed: "chronicle-cover:v1",
  palette: ["#2a1710", "#5e3b22", "#9d2f27", "#b58a2a", "#263f7c", "#356846"],
};

export function renderCoverArt(
  canvas: HTMLCanvasElement,
  spec: CoverArtSpec,
): void {
  const width = 360;
  const height = 500;
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rng = createRng(spec.seed);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#21150f";
  ctx.fillRect(0, 0, width, height);
  drawCentralSeal(ctx, rng, spec, width, height);
  drawGlyphBands(ctx, rng, spec, width, height);
}

function drawCentralSeal(
  ctx: CanvasRenderingContext2D,
  rng: ReturnType<typeof createRng>,
  spec: CoverArtSpec,
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.translate(width / 2, height * 0.62);
  ctx.strokeStyle = spec.palette[2];
  ctx.lineWidth = 1;
  for (let radius = 58; radius >= 28; radius -= 15) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = rng.pick([
      spec.palette[2],
      spec.palette[2],
      spec.palette[2],
    ]);
    ctx.fillRect(-3, -72, 2, rng.int(12, 36));
  }
  ctx.restore();
}

function drawGlyphBands(
  ctx: CanvasRenderingContext2D,
  rng: ReturnType<typeof createRng>,
  spec: CoverArtSpec,
  width: number,
  height: number,
): void {
  ctx.strokeStyle = spec.palette[2];
  ctx.lineWidth = 1;
  for (const y of [86, height - 94]) {
    for (let x = 62; x < width - 62; x += 22) {
      ctx.beginPath();
      const variant = rng.int(0, 3);
      if (variant === 0) {
        ctx.moveTo(x, y + 10);
        ctx.lineTo(x + 8, y - 10);
        ctx.lineTo(x + 16, y + 10);
      } else if (variant === 1) {
        ctx.rect(x, y - 8, 14, 16);
      } else if (variant === 2) {
        ctx.arc(x + 7, y, 7, 0, Math.PI * 2);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 16, y);
        ctx.moveTo(x + 8, y - 9);
        ctx.lineTo(x + 8, y + 9);
      }
      ctx.stroke();
    }
  }
}
