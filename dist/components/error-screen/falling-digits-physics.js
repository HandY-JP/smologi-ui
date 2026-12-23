import { dropBall, release } from "./falling-digits-scene.js";
const GRAVITY = 0.11;
const FRAME_SECONDS = 1 / 60;
const COLLISION_PASSES = 3;
const SETTLE_AFTER_SECONDS = 4.5;
function moveDigits(scene) {
  scene.digits.forEach((digit, i) => {
    if (digit.state === "wait") {
      if (scene.time >= digit.delay) digit.state = "fall";
    } else if (digit.state === "fall") {
      digit.v += GRAVITY * 4;
      digit.dy += digit.v;
      if (digit.dy >= 0) {
        digit.dy = 0;
        digit.v = -digit.v * 0.28;
        if (Math.abs(digit.v) < 1.2) {
          digit.v = 0;
          digit.state = "rest";
        }
      }
    }
    if (scene.time > 3.6 + i * 0.25) release(scene, digit);
  });
  while (scene.queue.length > 0 && scene.time >= scene.queue[0].at) {
    const next = scene.queue.shift();
    dropBall(scene, next.x, next.r, next.role);
  }
}
function movePieces(scene) {
  for (const p of scene.pieces) {
    if (!p.free) {
      p.x = p.homeX;
      p.y = p.homeY + p.digit.dy;
      continue;
    }
    const vx = (p.x - p.prevX) * 0.995;
    const vy = (p.y - p.prevY) * 0.995;
    p.prevX = p.x;
    p.prevY = p.y;
    p.x += vx;
    p.y += vy + GRAVITY;
    p.angle += vx * 0.1;
  }
  for (const b of scene.balls) {
    const vx = (b.x - b.prevX) * 0.998;
    const vy = (b.y - b.prevY) * 0.998;
    b.prevX = b.x;
    b.prevY = b.y;
    b.x += vx;
    b.y += vy + GRAVITY;
  }
}
function collidePieces(scene) {
  const { pieces, cell } = scene;
  const min = cell * 0.98;
  const cellOf = (v) => Math.floor(v / cell);
  const grid = /* @__PURE__ */ new Map();
  pieces.forEach((p, i) => {
    if (p.y < -cell * 2) return;
    const key = cellOf(p.x) + cellOf(p.y) * 4096;
    const list = grid.get(key);
    if (list) list.push(i);
    else grid.set(key, [i]);
  });
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    if (!p.free) continue;
    const column = cellOf(p.x);
    const row = cellOf(p.y);
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      for (const k of grid.get(column + ox + (row + oy) * 4096) ?? []) {
        const q = pieces[k];
        if (k === i || q.free && k < i) continue;
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const m = (min - d) / d * (q.free ? 0.5 : 1);
        const speed = Math.abs(p.x - p.prevX) + Math.abs(p.y - p.prevY);
        p.x -= dx * m;
        p.y -= dy * m;
        if (q.free) {
          q.x += dx * m;
          q.y += dy * m;
          q.prevX += (q.x - q.prevX) * 0.06;
          q.prevY += (q.y - q.prevY) * 0.06;
        } else if (speed > 2.2 && q.digit.state === "rest") release(scene, q.digit);
        p.prevX += (p.x - p.prevX) * 0.06;
        p.prevY += (p.y - p.prevY) * 0.06;
      }
    }
  }
}
function collideBalls(scene) {
  const { balls, pieces, cell, floorY, width } = scene;
  balls.forEach((b, i) => {
    const reach = b.r + cell / 2;
    for (const p of pieces) {
      const dx = p.x - b.x;
      const dy = p.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= reach * reach || d2 === 0) continue;
      if (!p.free) release(scene, p.digit, (b.x - b.prevX) * -0.25, (b.y - b.prevY) * -0.12);
      const m = (reach - Math.sqrt(d2)) / Math.sqrt(d2);
      p.x += dx * m * 0.85;
      p.y += dy * m * 0.85;
      b.x -= dx * m * 0.15;
      b.y -= dy * m * 0.15;
    }
    for (const c of balls.slice(i + 1)) {
      const dx = c.x - b.x;
      const dy = c.y - b.y;
      const d2 = dx * dx + dy * dy;
      const both = b.r + c.r;
      if (d2 >= both * both || d2 === 0) continue;
      const m = (both - Math.sqrt(d2)) / Math.sqrt(d2) * 0.5;
      b.x -= dx * m;
      b.y -= dy * m;
      c.x += dx * m;
      c.y += dy * m;
    }
    if (b.y > floorY - b.r) {
      const vy = b.y - b.prevY;
      b.y = floorY - b.r;
      b.prevY = b.y + vy * 0.42;
      b.prevX += (b.x - b.prevX) * 0.03;
    }
    if (b.x < b.r) {
      b.prevX = b.x;
      b.x = b.r;
    } else if (b.x > width - b.r) {
      b.prevX = b.x;
      b.x = width - b.r;
    }
  });
}
function pushByPointer(scene) {
  if (!scene.pointer) return;
  const reach = scene.cell * 3.2;
  for (const p of scene.pieces) {
    const dx = p.x - scene.pointer.x;
    const dy = p.y - scene.pointer.y;
    const d2 = dx * dx + dy * dy;
    if (d2 >= reach * reach || d2 === 0) continue;
    release(scene, p.digit);
    const m = (reach - Math.sqrt(d2)) / Math.sqrt(d2);
    p.x += dx * m;
    p.y += dy * m;
  }
}
function keepInside({ pieces, cell, floorY, width }) {
  const half = cell / 2;
  for (const p of pieces) {
    if (!p.free) continue;
    if (p.y > floorY - half) {
      p.y = floorY - half;
      p.prevX += (p.x - p.prevX) * 0.3;
    }
    p.x = Math.min(width - half, Math.max(half, p.x));
  }
}
function step(scene) {
  moveDigits(scene);
  movePieces(scene);
  for (let pass = 0; pass < COLLISION_PASSES; pass++) {
    collidePieces(scene);
    collideBalls(scene);
    pushByPointer(scene);
    keepInside(scene);
  }
}
const speedOf = (o) => Math.abs(o.x - o.prevX) + Math.abs(o.y - o.prevY);
function isCalm({ pieces, balls }) {
  const pieceSpeed = pieces.reduce((sum, p) => sum + (p.free ? speedOf(p) : 0), 0);
  const ballSpeed = balls.reduce((sum, b) => sum + speedOf(b), 0);
  return pieceSpeed <= pieces.length * 0.09 && ballSpeed < 0.6;
}
function advanceFrame(scene) {
  step(scene);
  step(scene);
  scene.time += FRAME_SECONDS;
  if (scene.time <= SETTLE_AFTER_SECONDS || scene.queue.length > 0) return true;
  scene.calmFrames = isCalm(scene) ? scene.calmFrames + 1 : 0;
  return scene.calmFrames <= 50;
}
export {
  SETTLE_AFTER_SECONDS,
  advanceFrame
};
//# sourceMappingURL=falling-digits-physics.js.map