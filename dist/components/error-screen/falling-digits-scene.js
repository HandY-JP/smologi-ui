const MAX_BALLS = 12;
function digitMetrics(width, height) {
  const fontSize = Math.min(height * 0.52, width / 3.3);
  return { fontSize, cell: Math.max(4, Math.round(fontSize / 22)) };
}
function buildScene(width, height, glyphs, random = Math.random) {
  const { fontSize, cell } = digitMetrics(width, height);
  const floorY = height - 14;
  const gap = cell * 2;
  const scene = {
    width,
    height,
    cell,
    floorY,
    pieces: [],
    balls: [],
    digits: [],
    queue: [],
    time: 0,
    calmFrames: 0,
    pointer: null,
    random
  };
  let left = (width - glyphs.reduce((sum, g) => sum + g.width, 0) - gap * (glyphs.length - 1)) / 2;
  glyphs.forEach((glyph, i) => {
    const digit = { dy: -(height + fontSize + i * 40), v: 0, state: "wait", delay: 0.15 + i * 0.16, centerX: left + glyph.width / 2 };
    scene.digits.push(digit);
    const bottomRow = glyph.cells.reduce((max, [, row]) => Math.max(max, row), 0);
    for (const [column, row] of glyph.cells) {
      const homeX = left + column * cell + cell / 2;
      const homeY = floorY - (bottomRow - row) * cell - cell / 2;
      scene.pieces.push({
        homeX,
        homeY,
        x: homeX,
        y: homeY,
        prevX: homeX,
        prevY: homeY,
        angle: 0,
        free: false,
        digit,
        role: i === 1 ? "accent" : "ink"
      });
    }
    left += glyph.width + gap;
  });
  if (scene.digits.length > 0) {
    [1, 0, 2, 1].forEach((target, i) => {
      const digit = scene.digits[target % scene.digits.length];
      scene.queue.push({
        at: 1.15 + i * 0.42,
        x: digit.centerX + (i % 2 ? 1 : -1) * cell * (1 + i),
        r: cell * (2 + i * 7 % 3 * 0.6),
        role: i % 2 ? "soft" : "accent"
      });
    });
  }
  return scene;
}
function layStill(scene) {
  for (const digit of scene.digits) {
    digit.dy = 0;
    digit.state = "rest";
  }
  scene.queue = [];
  scene.balls = [[0.12, 2.8, "accent"], [0.19, 1.8, "soft"], [0.86, 2.3, "accent"]].map(([ratio, size, role]) => {
    const x = scene.width * ratio;
    const r = scene.cell * size;
    const y = scene.floorY - r;
    return { x, y, prevX: x, prevY: y, r, role };
  });
}
function dropBall(scene, x, r, role) {
  if (scene.balls.length >= MAX_BALLS) scene.balls.shift();
  scene.balls.push({ x, y: -r, prevX: x - (scene.random() - 0.5) * 0.8, prevY: -r - 2, r, role });
}
function release(scene, digit, pushX = 0, pushY = 0) {
  if (digit.state === "free") return;
  digit.state = "free";
  for (const p of scene.pieces) {
    if (p.digit !== digit) continue;
    p.free = true;
    p.x = p.homeX;
    p.y = p.homeY + digit.dy;
    p.prevX = p.x - (scene.random() - 0.5) * 0.7 - pushX;
    p.prevY = p.y - (scene.random() - 0.5) * 0.4 - pushY;
  }
}
export {
  buildScene,
  digitMetrics,
  dropBall,
  layStill,
  release
};
//# sourceMappingURL=falling-digits-scene.js.map