"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { getSmoothDisplayedProgress, getSmoothLoadingProgress } from "../lib/loading-progress.js";
import { HP_BALL_CSS } from "./handy-portal-loader-css.js";
const LOADING_TEXT = "loading...";
function DualRingLoader({
  size = "md",
  className = "",
  label
}) {
  const accessibilityProps = label ? { role: "status", "aria-label": label } : { "aria-hidden": true };
  return /* @__PURE__ */ jsxs("span", { className: `hp-dual-ring hp-dual-ring--${size} ${className}`, ...accessibilityProps, children: [
    /* @__PURE__ */ jsx("span", { className: "hp-dual-ring-orbit hp-dual-ring-orbit--outer" }),
    /* @__PURE__ */ jsx("span", { className: "hp-dual-ring-orbit hp-dual-ring-orbit--inner" })
  ] });
}
function LoadingIndicator({
  size = "md",
  className = "",
  label,
  mark
}) {
  const accessibilityProps = label ? { role: "status", "aria-label": label } : { "aria-hidden": true };
  const ringSize = size === "sm" ? "md" : "lg";
  return /* @__PURE__ */ jsxs("span", { className: `hp-loading-indicator hp-loading-indicator--${size} ${className}`, ...accessibilityProps, children: [
    mark ?? /* @__PURE__ */ jsx(DualRingLoader, { size: ringSize }),
    /* @__PURE__ */ jsx("span", { className: "hp-loading-text", children: Array.from(LOADING_TEXT).map((char, index) => /* @__PURE__ */ jsx("span", { className: "hp-loading-letter", style: { animationDelay: `${index * 70}ms` }, children: char }, `loading-letter-${index}`)) })
  ] });
}
function BallStyle() {
  return /* @__PURE__ */ jsx("style", { href: "hp-ball-loader", precedence: "hp-ball-loader", children: HP_BALL_CSS });
}
function LoadingBall({ className = "", size = "sm" }) {
  return /* @__PURE__ */ jsxs("span", { className: `hp-ball-hop${size === "sm" ? "" : ` hp-ball-hop--${size}`} ${className}`.trim(), "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx(BallStyle, {}),
    /* @__PURE__ */ jsx("i", {})
  ] });
}
const TEXTS = {
  prep: "\u753B\u9762\u3092\u6E96\u5099\u3057\u3066\u3044\u307E\u3059",
  load: "\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3093\u3067\u3044\u307E\u3059",
  soon: "\u3082\u3046\u5C11\u3057\u3067\u8868\u793A\u3057\u307E\u3059"
};
const NOTES = {
  none: "",
  slow: "\u3044\u3064\u3082\u3088\u308A\u6642\u9593\u304C\u304B\u304B\u3063\u3066\u3044\u307E\u3059",
  busy: "\u901A\u4FE1\u304C\u6DF7\u307F\u5408\u3063\u3066\u3044\u307E\u3059\u3002\u3053\u306E\u307E\u307E\u304A\u5F85\u3061\u304F\u3060\u3055\u3044"
};
const FAILED_TEXT = "\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F";
const STORAGE_PREFIX = "handy-loading-progress:";
function useLoaderEngine(input) {
  const ballRef = useRef(null);
  const fillRef = useRef(null);
  const [stage, setStage] = useState({ text: "prep", note: "none", shown: false });
  const latest = useRef(input);
  const kick = useRef(() => {
  });
  const resetRequested = useRef(false);
  useEffect(() => {
    latest.current = input;
    kick.current();
  });
  useEffect(() => {
    const key = `${STORAGE_PREFIX}${window.location.pathname}`;
    const mountedAtInit = Date.now();
    let mountedAt = mountedAtInit;
    let startedAt = mountedAtInit;
    try {
      const saved = window.sessionStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.startedAt === "number" && typeof parsed.savedAt === "number" && mountedAtInit - parsed.savedAt < 1500) {
          startedAt = parsed.startedAt;
        }
      }
    } catch {
    }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let cur = startedAt === mountedAtInit ? 1 : getSmoothDisplayedProgress(getSmoothLoadingProgress(mountedAtInit - startedAt));
    let last = performance.now();
    let wasFailed = false;
    let finished = false;
    let running = false;
    let raf = 0;
    let timer = 0;
    let trackWidth = 0;
    let ballSize = 0;
    const measure = () => {
      const ball = ballRef.current;
      trackWidth = ball?.parentElement?.clientWidth ?? 0;
      ballSize = ball?.offsetWidth ?? 0;
    };
    measure();
    const track = ballRef.current?.parentElement;
    const observer = typeof ResizeObserver === "undefined" || !track ? null : new ResizeObserver(measure);
    if (track) observer?.observe(track);
    const schedule = () => {
      if (reduce) timer = window.setTimeout(() => frame(performance.now()), 250);
      else raf = window.requestAnimationFrame(frame);
    };
    const frame = (t) => {
      const { actualProgress, failed, done } = latest.current;
      const dt = Math.min(100, t - last);
      last = t;
      if (failed) {
        wasFailed = true;
        running = false;
        return;
      }
      if (wasFailed || resetRequested.current) {
        wasFailed = false;
        resetRequested.current = false;
        finished = false;
        mountedAt = Date.now();
        startedAt = mountedAt;
        cur = 1;
      }
      const now = Date.now();
      const progressElapsed = now - startedAt;
      const target = done ? 100 : getSmoothDisplayedProgress(getSmoothLoadingProgress(progressElapsed), actualProgress);
      cur = Math.max(cur, cur + (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 70)));
      if (target >= 100 && cur > 99.8) cur = 100;
      if (cur >= 100 && !finished) {
        finished = true;
        try {
          window.sessionStorage.removeItem(key);
        } catch {
        }
      }
      const ball = ballRef.current;
      if (ball && !reduce && ballSize > 0) {
        const holding = !done && cur > 84;
        const rock = holding ? Math.sin(progressElapsed / 420) * 0.6 * Math.min(1, (cur - 84) / 3) : 0;
        const x = (cur + rock) / 100 * (trackWidth - ballSize) + ballSize / 2;
        ball.style.transform = `translateX(${x.toFixed(1)}px) rotate(${(x / (ballSize / 2) * 57.3).toFixed(0)}deg)`;
      }
      if (fillRef.current) fillRef.current.style.width = `${cur.toFixed(1)}%`;
      const mountedElapsed = now - mountedAt;
      const text = cur < 60 ? "prep" : cur < 75 ? "load" : "soon";
      const note = done ? "none" : mountedElapsed > 3e4 ? "busy" : mountedElapsed > 1e4 ? "slow" : "none";
      const shown = progressElapsed >= 300;
      setStage((prev) => prev.text === text && prev.note === note && prev.shown === shown ? prev : { text, note, shown });
      if (done && cur >= 100 && finished) {
        running = false;
        return;
      }
      schedule();
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      schedule();
    };
    kick.current = start;
    start();
    return () => {
      kick.current = () => {
      };
      observer?.disconnect();
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      if (finished || wasFailed) return;
      try {
        window.sessionStorage.setItem(key, JSON.stringify({ startedAt, savedAt: Date.now() }));
      } catch {
      }
    };
  }, []);
  const reset = () => {
    resetRequested.current = true;
    setStage({ text: "prep", note: "none", shown: false });
    kick.current();
  };
  return { ballRef, fillRef, stage, reset };
}
function FadeText({ text }) {
  const [shownText, setShownText] = useState(text);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (text === shownText) return void 0;
    setOut(true);
    const timer = window.setTimeout(() => {
      setShownText(text);
      setOut(false);
    }, 110);
    return () => window.clearTimeout(timer);
  }, [text, shownText]);
  return /* @__PURE__ */ jsx("span", { className: out ? "is-out" : void 0, children: shownText });
}
function HandyPortalLoader({
  label = "\u8AAD\u307F\u8FBC\u3093\u3067\u3044\u307E\u3059",
  variant = "page",
  actualProgress,
  onRetry,
  error,
  done = false
}) {
  const failed = Boolean(error);
  const { ballRef, fillRef, stage, reset } = useLoaderEngine({ actualProgress, failed, done });
  const inline = variant === "inline";
  const main = failed ? typeof error === "string" ? error : FAILED_TEXT : TEXTS[stage.text];
  const note = failed ? "" : NOTES[stage.note];
  const retryLabel = failed ? "\u3082\u3046\u4E00\u5EA6\u8AAD\u307F\u8FBC\u3080" : stage.note === "busy" ? "\u3084\u308A\u76F4\u3059" : "";
  const classes = ["hp-ball", `hp-ball--${variant}`, !stage.shown && !failed && "is-waiting", failed && "is-failed", done && "is-done"].filter(Boolean).join(" ");
  return /* @__PURE__ */ jsxs("div", { role: "status", "aria-live": "polite", "aria-busy": !failed && !done, className: classes, children: [
    /* @__PURE__ */ jsx(BallStyle, {}),
    /* @__PURE__ */ jsx("span", { className: "hp-ball__sr", children: label }),
    /* @__PURE__ */ jsxs("div", { className: "hp-ball__stack hp-ball__late", children: [
      /* @__PURE__ */ jsxs("div", { className: inline ? "hp-ball__roll hp-ball__roll--card" : "hp-ball__roll", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsx("i", { className: "hp-ball__dot", ref: ballRef }),
        /* @__PURE__ */ jsx("i", { className: "hp-ball__fill", ref: fillRef })
      ] }),
      inline && !failed ? null : /* @__PURE__ */ jsxs("div", { className: "hp-ball__status", children: [
        /* @__PURE__ */ jsx(FadeText, { text: main }),
        /* @__PURE__ */ jsx("span", { children: note }),
        onRetry && retryLabel ? /* @__PURE__ */ jsx("button", { type: "button", className: "hp-ball__retry", onClick: () => {
          reset();
          onRetry();
        }, children: retryLabel }) : null
      ] })
    ] })
  ] });
}
export {
  DualRingLoader,
  HandyPortalLoader,
  LoadingBall,
  LoadingIndicator
};
//# sourceMappingURL=HandyPortalLoader.js.map