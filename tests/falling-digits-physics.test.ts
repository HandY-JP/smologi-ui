// 数字のブロックが落ちて崩れる計算: 枠の中に収まり、いつかは落ち着く。
import { describe, expect, it } from 'vitest';
import { advanceFrame, SETTLE_AFTER_SECONDS } from '../src/components/error-screen/falling-digits-physics';
import { buildScene, digitMetrics, dropBall, layStill, type Glyph, type Scene } from '../src/components/error-screen/falling-digits-scene';

/** 毎回同じ並びの乱数（結果をぶれさせない）。 */
function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

const W = 600;
const H = 300;
function scene(): Scene {
  const { cell } = digitMetrics(W, H);
  // 「0」に近い、中が空いた 12×20 マスの字。
  const cells: [number, number][] = [];
  for (let row = 0; row < 20; row++) for (let col = 0; col < 12; col++) if (row < 4 || row > 15 || col < 4 || col > 7) cells.push([col, row]);
  const glyph: Glyph = { width: 12 * cell, cells };
  return buildScene(W, H, [glyph, glyph, glyph], seeded());
}

/** 止まるまで進める。15 秒ぶん回しても止まらなければ失敗。 */
function runUntilCalm(s: Scene): void {
  let frames = 0;
  while (advanceFrame(s)) if (++frames > 900) throw new Error('落ち着かない');
}

function expectInside(s: Scene): void {
  for (const p of [...s.pieces, ...s.balls]) {
    expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.x).toBeLessThanOrEqual(W);
    expect(p.y).toBeLessThanOrEqual(s.floorY + 1);
  }
}

describe('falling-digits-physics', () => {
  it('真ん中の数字だけアプリの色、置き場所は床の上', () => {
    const s = scene();
    expect(new Set(s.pieces.filter((p) => p.role === 'accent').map((p) => p.digit))).toEqual(new Set([s.digits[1]]));
    expect(Math.max(...s.pieces.map((p) => p.homeY))).toBeCloseTo(s.floorY - s.cell / 2);
  });
  it('全部の数字が崩れて、枠の中で止まる', () => {
    const s = scene();
    runUntilCalm(s);
    expect(s.time).toBeGreaterThan(SETTLE_AFTER_SECONDS);
    expect(s.pieces.every((p) => p.free)).toBe(true);
    expectInside(s);
  });
  it('止まったあとにボールを落としても、また止まる。ボールは 12 個まで', () => {
    const s = scene();
    runUntilCalm(s);
    for (let i = 0; i < 20; i++) dropBall(s, 50 + i * 25, s.cell * 3, 'soft');
    expect(s.balls).toHaveLength(12);
    s.calmFrames = 0;
    runUntilCalm(s);
    expectInside(s);
  });
  it('マウスを当てると数字が崩れ、置いたままでも止まる', () => {
    const s = scene();
    while (s.time < 1) advanceFrame(s);
    s.pointer = { x: s.pieces[0].x + 1, y: s.pieces[0].y };
    advanceFrame(s);
    expect(s.digits[0].state).toBe('free');
    runUntilCalm(s);
  });
  it('止まった絵は、崩れていない数字と 3 つのボール', () => {
    const s = scene();
    layStill(s);
    expect(s.pieces.some((p) => p.free)).toBe(false);
    expect(s.digits.every((d) => d.dy === 0)).toBe(true);
    expect(s.balls).toHaveLength(3);
    expectInside(s);
  });
  it('文字が読めなくても（ブロック 0 個でも）落ちない', () => {
    const s = buildScene(W, H, [], seeded());
    runUntilCalm(s);
    expect(s.pieces).toHaveLength(0);
  });
});
