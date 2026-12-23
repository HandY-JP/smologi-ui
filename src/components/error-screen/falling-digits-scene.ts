// 「数字のブロックとボールが落ちて崩れる」絵の登場物と置き方（v0.47.0）。DOM も canvas も触らない。
// 数字は四角いブロック（Piece）の集まり。動かす計算は falling-digits-physics.ts。

type PieceRole = 'ink' | 'accent';
export type BallRole = 'accent' | 'soft';

/** 1 文字ぶんの形。cells は [列, 行]（1 マス = Scene.cell px）。 */
export interface Glyph {
  width: number;
  cells: readonly (readonly [column: number, row: number])[];
}

interface Digit {
  /** 置き場所からの高さのずれ（0 で着地）。 */
  dy: number;
  v: number;
  state: 'wait' | 'fall' | 'rest' | 'free';
  delay: number;
  centerX: number;
}

interface Piece {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  angle: number;
  /** 数字から外れて、ばらばらに動いているか。 */
  free: boolean;
  digit: Digit;
  role: PieceRole;
}

interface Ball {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  r: number;
  role: BallRole;
}

export interface Scene {
  width: number;
  height: number;
  /** ブロック 1 つの辺（px）。 */
  cell: number;
  floorY: number;
  pieces: Piece[];
  balls: Ball[];
  digits: Digit[];
  queue: { at: number; x: number; r: number; role: BallRole }[];
  /** 始まってからの秒。 */
  time: number;
  /** 落ち着いてからのコマ数。 */
  calmFrames: number;
  pointer: { x: number; y: number } | null;
  random: () => number;
}

const MAX_BALLS = 12;

/** 絵の大きさから、文字の大きさとブロックの辺を決める。 */
export function digitMetrics(width: number, height: number): { fontSize: number; cell: number } {
  const fontSize = Math.min(height * 0.52, width / 3.3);
  return { fontSize, cell: Math.max(4, Math.round(fontSize / 22)) };
}

export function buildScene(width: number, height: number, glyphs: readonly Glyph[], random: () => number = Math.random): Scene {
  const { fontSize, cell } = digitMetrics(width, height);
  const floorY = height - 14;
  const gap = cell * 2;
  const scene: Scene = {
    width, height, cell, floorY, pieces: [], balls: [], digits: [], queue: [], time: 0, calmFrames: 0, pointer: null, random,
  };
  let left = (width - glyphs.reduce((sum, g) => sum + g.width, 0) - gap * (glyphs.length - 1)) / 2;
  glyphs.forEach((glyph, i) => {
    const digit: Digit = { dy: -(height + fontSize + i * 40), v: 0, state: 'wait', delay: 0.15 + i * 0.16, centerX: left + glyph.width / 2 };
    scene.digits.push(digit);
    const bottomRow = glyph.cells.reduce((max, [, row]) => Math.max(max, row), 0);
    for (const [column, row] of glyph.cells) {
      const homeX = left + column * cell + cell / 2;
      const homeY = floorY - (bottomRow - row) * cell - cell / 2;
      scene.pieces.push({
        homeX, homeY, x: homeX, y: homeY, prevX: homeX, prevY: homeY, angle: 0, free: false, digit, role: i === 1 ? 'accent' : 'ink',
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
        r: cell * (2 + ((i * 7) % 3) * 0.6),
        role: i % 2 ? 'soft' : 'accent',
      });
    });
  }
  return scene;
}

/** 動きを減らす設定の人に見せる、崩れていない数字と転がったボール。 */
export function layStill(scene: Scene): void {
  for (const digit of scene.digits) { digit.dy = 0; digit.state = 'rest'; }
  scene.queue = [];
  scene.balls = ([[0.12, 2.8, 'accent'], [0.19, 1.8, 'soft'], [0.86, 2.3, 'accent']] as const).map(([ratio, size, role]) => {
    const x = scene.width * ratio;
    const r = scene.cell * size;
    const y = scene.floorY - r;
    return { x, y, prevX: x, prevY: y, r, role };
  });
}

export function dropBall(scene: Scene, x: number, r: number, role: BallRole): void {
  if (scene.balls.length >= MAX_BALLS) scene.balls.shift();
  scene.balls.push({ x, y: -r, prevX: x - (scene.random() - 0.5) * 0.8, prevY: -r - 2, r, role });
}

/** 数字 1 つをばらばらにする。push はぶつかった向きの勢い。 */
export function release(scene: Scene, digit: Digit, pushX = 0, pushY = 0): void {
  if (digit.state === 'free') return;
  digit.state = 'free';
  for (const p of scene.pieces) {
    if (p.digit !== digit) continue;
    p.free = true;
    p.x = p.homeX;
    p.y = p.homeY + digit.dy;
    p.prevX = p.x - (scene.random() - 0.5) * 0.7 - pushX;
    p.prevY = p.y - (scene.random() - 0.5) * 0.4 - pushY;
  }
}
