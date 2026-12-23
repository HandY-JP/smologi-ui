import { digitMetrics } from "./falling-digits-scene.js";
const DIGIT_FONT = '"Arial Black","Helvetica Neue","Hiragino Sans","Noto Sans JP",sans-serif';
function readPalette(canvas) {
  const style = getComputedStyle(canvas);
  return { ink: style.color, accent: style.borderTopColor, soft: style.borderRightColor, line: style.borderBottomColor };
}
function sampleGlyphs(text, width, height) {
  const { fontSize, cell } = digitMetrics(width, height);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const font = `900 ${fontSize}px ${DIGIT_FONT}`;
  return Array.from(text, (letter) => {
    ctx.font = font;
    const glyphWidth = Math.ceil(ctx.measureText(letter).width);
    canvas.width = glyphWidth + 4;
    canvas.height = Math.ceil(fontSize * 1.25);
    ctx.font = font;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#000";
    ctx.fillText(letter, 2, fontSize);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const cells = [];
    for (let row = 0; row * cell < canvas.height; row++) for (let column = 0; column * cell < canvas.width; column++) {
      const x = Math.min(canvas.width - 1, Math.floor(column * cell + cell / 2));
      const y = Math.min(canvas.height - 1, Math.floor(row * cell + cell / 2));
      if (data[(y * canvas.width + x) * 4 + 3] > 110) cells.push([column, row]);
    }
    return { width: glyphWidth, cells };
  });
}
function drawScene(ctx, scene, palette) {
  const { width, height, cell, floorY } = scene;
  const half = cell * 0.46;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.line;
  ctx.fillRect(0, floorY, width, 1);
  for (const p of scene.pieces) {
    ctx.fillStyle = palette[p.role];
    if (p.free) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillRect(-half, -half, half * 2, half * 2);
      ctx.restore();
    } else {
      ctx.fillRect(p.homeX - cell / 2, p.homeY + p.digit.dy - cell / 2, cell + 0.5, cell + 0.5);
    }
  }
  for (const b of scene.balls) {
    ctx.fillStyle = palette[b.role];
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
export {
  drawScene,
  readPalette,
  sampleGlyphs
};
//# sourceMappingURL=falling-digits-canvas.js.map