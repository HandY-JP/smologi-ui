'use client';

// 数字のブロックとボールが落ちて崩れる絵（v0.47.0）。エラーの画面（ErrorScreen）の上に置く。
// - 触るとブロックが動き、押すとボールが 1 つ落ちる。落ち着いたらコマ送りを止める（電池を使わない）。触るとまた動く。
// - 動きを減らす設定（prefers-reduced-motion: reduce）の人には、崩れていない数字の止まった絵を出す。
// - 色はアプリのトークンから（styles/error-screen.css）。明るい・暗いの切り替えにも付いていく。

import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { Button } from '../Button';
import { RefreshIcon } from '../Icons';
import { drawScene, readPalette, sampleGlyphs } from './falling-digits-canvas';
import { advanceFrame, SETTLE_AFTER_SECONDS } from './falling-digits-physics';
import { buildScene, dropBall, layStill, type Scene } from './falling-digits-scene';

/** 画面の更新が 60 回/秒より速いモニターでも、動きの速さを同じにする（これより短い間隔のコマは飛ばす）。 */
const MIN_FRAME_MS = 13;
const RESIZE_WAIT_MS = 120;

interface Player {
  restart: () => void;
  movePointer: (at: { x: number; y: number } | null) => void;
  drop: (x: number) => void;
  dispose: () => void;
}

function createPlayer(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, text: string): Player {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let palette = readPalette(canvas);
  let scene: Scene | null = null;
  let raf = 0;
  let lastFrameAt = 0;
  let lastWidth = 0;
  let resizeTimer = 0;

  const frame = (now: number) => {
    if (!scene) return;
    if (now - lastFrameAt < MIN_FRAME_MS) { raf = requestAnimationFrame(frame); return; }
    lastFrameAt = now;
    const moving = advanceFrame(scene);
    drawScene(ctx, scene, palette);
    raf = moving ? requestAnimationFrame(frame) : 0;
  };
  const wake = () => {
    if (!scene) return;
    scene.calmFrames = 0;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const restart = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    palette = readPalette(canvas);
    scene = buildScene(width, height, sampleGlyphs(text, width, height));
    if (reducedMotion.matches) {
      layStill(scene);
      drawScene(ctx, scene, palette);
    } else wake();
  };
  const recolor = () => {
    palette = readPalette(canvas);
    if (scene && !raf) drawScene(ctx, scene, palette);
  };

  // 最初の 1 回も ResizeObserver が呼ぶ（置かれた幅が決まってから始める）。
  const sizes = new ResizeObserver(() => {
    const { width } = canvas.getBoundingClientRect();
    if (Math.abs(width - lastWidth) < 2) return;
    lastWidth = width;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(restart, RESIZE_WAIT_MS);
  });
  sizes.observe(canvas);
  const theme = new MutationObserver(recolor);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
  reducedMotion.addEventListener('change', restart);

  return {
    restart,
    movePointer: (at) => {
      if (!scene || reducedMotion.matches) return;
      scene.pointer = at;
      if (at) wake();
    },
    drop: (x) => {
      if (!scene || reducedMotion.matches) return;
      dropBall(scene, x, scene.cell * (2 + Math.random() * 1.4), Math.random() < 0.5 ? 'accent' : 'soft');
      scene.time = Math.max(scene.time, SETTLE_AFTER_SECONDS);
      wake();
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      sizes.disconnect();
      theme.disconnect();
      reducedMotion.removeEventListener('change', restart);
      scene = null;
    },
  };
}

export interface FallingDigitsProps {
  /** 落とす数字（例 "404"）。真ん中の 1 文字だけアプリの色になる。 */
  text: string;
  /** 読み上げ用の説明。 */
  label?: string;
}

export function FallingDigits({ text, label = '数字のブロックとボールが落ちて崩れる絵' }: FallingDigitsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<Player | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const player = createPlayer(canvas, ctx, text);
    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
  }, [text]);

  const pointOf = (e: { clientX: number; clientY: number; currentTarget: HTMLCanvasElement }) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  return (
    <div className="sm-error-stage">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        onPointerMove={(e: PointerEvent<HTMLCanvasElement>) => playerRef.current?.movePointer(pointOf(e))}
        onPointerLeave={() => playerRef.current?.movePointer(null)}
        onClick={(e) => playerRef.current?.drop(pointOf(e).x)}
      />
      <Button size="sm" className="sm-error-replay" onClick={() => playerRef.current?.restart()}>
        <RefreshIcon className="h-3.5 w-3.5" />
        もう一度
      </Button>
    </div>
  );
}
