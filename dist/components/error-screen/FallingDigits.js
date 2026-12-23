"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Button } from "../Button.js";
import { RefreshIcon } from "../Icons.js";
import { drawScene, readPalette, sampleGlyphs } from "./falling-digits-canvas.js";
import { advanceFrame, SETTLE_AFTER_SECONDS } from "./falling-digits-physics.js";
import { buildScene, dropBall, layStill } from "./falling-digits-scene.js";
const MIN_FRAME_MS = 13;
const RESIZE_WAIT_MS = 120;
function createPlayer(canvas, ctx, text) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let palette = readPalette(canvas);
  let scene = null;
  let raf = 0;
  let lastFrameAt = 0;
  let lastWidth = 0;
  let resizeTimer = 0;
  const frame = (now) => {
    if (!scene) return;
    if (now - lastFrameAt < MIN_FRAME_MS) {
      raf = requestAnimationFrame(frame);
      return;
    }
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
  const sizes = new ResizeObserver(() => {
    const { width } = canvas.getBoundingClientRect();
    if (Math.abs(width - lastWidth) < 2) return;
    lastWidth = width;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(restart, RESIZE_WAIT_MS);
  });
  sizes.observe(canvas);
  const theme = new MutationObserver(recolor);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  reducedMotion.addEventListener("change", restart);
  return {
    restart,
    movePointer: (at) => {
      if (!scene || reducedMotion.matches) return;
      scene.pointer = at;
      if (at) wake();
    },
    drop: (x) => {
      if (!scene || reducedMotion.matches) return;
      dropBall(scene, x, scene.cell * (2 + Math.random() * 1.4), Math.random() < 0.5 ? "accent" : "soft");
      scene.time = Math.max(scene.time, SETTLE_AFTER_SECONDS);
      wake();
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      sizes.disconnect();
      theme.disconnect();
      reducedMotion.removeEventListener("change", restart);
      scene = null;
    }
  };
}
function FallingDigits({ text, label = "\u6570\u5B57\u306E\u30D6\u30ED\u30C3\u30AF\u3068\u30DC\u30FC\u30EB\u304C\u843D\u3061\u3066\u5D29\u308C\u308B\u7D75" }) {
  const canvasRef = useRef(null);
  const playerRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const player = createPlayer(canvas, ctx, text);
    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
  }, [text]);
  const pointOf = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  return /* @__PURE__ */ jsxs("div", { className: "sm-error-stage", children: [
    /* @__PURE__ */ jsx(
      "canvas",
      {
        ref: canvasRef,
        role: "img",
        "aria-label": label,
        onPointerMove: (e) => playerRef.current?.movePointer(pointOf(e)),
        onPointerLeave: () => playerRef.current?.movePointer(null),
        onClick: (e) => playerRef.current?.drop(pointOf(e).x)
      }
    ),
    /* @__PURE__ */ jsxs(Button, { size: "sm", className: "sm-error-replay", onClick: () => playerRef.current?.restart(), children: [
      /* @__PURE__ */ jsx(RefreshIcon, { className: "h-3.5 w-3.5" }),
      "\u3082\u3046\u4E00\u5EA6"
    ] })
  ] });
}
export {
  FallingDigits
};
//# sourceMappingURL=FallingDigits.js.map