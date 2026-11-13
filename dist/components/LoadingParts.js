"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from "react";
import { LoadingBall } from "./HandyPortalLoader.js";
import { HP_PARTS_CSS } from "./loading-parts-css.js";
const LOADING_TEXT = "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026";
function PartsStyle() {
  return /* @__PURE__ */ jsx("style", { href: "hp-loading-parts", precedence: "hp-ball-loader", children: HP_PARTS_CSS });
}
function InlineLoading({
  label = LOADING_TEXT,
  size = "sm",
  className = ""
}) {
  return /* @__PURE__ */ jsxs("span", { role: "status", className: `hp-inline-loading ${className}`.trim(), children: [
    /* @__PURE__ */ jsx(PartsStyle, {}),
    /* @__PURE__ */ jsx(LoadingBall, { size }),
    /* @__PURE__ */ jsx("span", { children: label })
  ] });
}
function BusyLabel({
  busy,
  busyText,
  children
}) {
  if (!busy) return /* @__PURE__ */ jsx(Fragment, { children });
  return /* @__PURE__ */ jsx(BusyOverlay, { busyText, children });
}
function getBusyAvailableWidth(wrapWidth, leftSpace, rightSpace) {
  const l = Math.max(0, leftSpace);
  const r = Math.max(0, rightSpace);
  const centered = Math.abs(l - r) <= 1.5;
  return wrapWidth + (centered ? 2 * Math.min(l, r) : 0);
}
function measureAvailableWidth(wrap) {
  const wrapRect = wrap.getBoundingClientRect();
  const parent = wrap.parentElement;
  if (!parent) return wrapRect.width;
  const cs = window.getComputedStyle(parent);
  const pr = parent.getBoundingClientRect();
  const innerLeft = pr.left + parent.clientLeft + (parseFloat(cs.paddingLeft) || 0);
  const innerRight = pr.left + parent.clientLeft + parent.clientWidth - (parseFloat(cs.paddingRight) || 0);
  if (parent.clientWidth === 0) return wrapRect.width;
  return getBusyAvailableWidth(wrapRect.width, wrapRect.left - innerLeft, innerRight - wrapRect.right);
}
function BusyOverlay({ busyText, children }) {
  const wrapRef = useRef(null);
  const runRef = useRef(null);
  const hasText = busyText !== void 0 && busyText !== null && busyText !== false;
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    if (!hasText) return;
    const wrap = wrapRef.current ? measureAvailableWidth(wrapRef.current) : 0;
    const run = runRef.current?.getBoundingClientRect().width ?? 0;
    if (run > wrap + 0.5) setFits(false);
  }, [hasText]);
  const showText = hasText && fits;
  return /* @__PURE__ */ jsxs("span", { className: "hp-busy", ref: wrapRef, children: [
    /* @__PURE__ */ jsx(PartsStyle, {}),
    /* @__PURE__ */ jsx("span", { className: "hp-busy__hold", "data-hold": hasText ? "hidden" : "clear", "aria-hidden": hasText ? true : void 0, children }),
    /* @__PURE__ */ jsxs("span", { className: "hp-busy__layer", children: [
      /* @__PURE__ */ jsxs("span", { className: "hp-busy__run", ref: runRef, children: [
        /* @__PURE__ */ jsx(LoadingBall, {}),
        showText ? /* @__PURE__ */ jsx("span", { children: busyText }) : null
      ] }),
      hasText && !showText ? /* @__PURE__ */ jsx("span", { className: "hp-busy__sr", children: busyText }) : null
    ] })
  ] });
}
function LoadError({
  message = "\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F",
  onRetry,
  className = ""
}) {
  return /* @__PURE__ */ jsxs("div", { role: "alert", className: `hp-load-error ${className}`.trim(), children: [
    /* @__PURE__ */ jsx(PartsStyle, {}),
    /* @__PURE__ */ jsx("span", { children: message }),
    onRetry ? /* @__PURE__ */ jsx("button", { type: "button", className: "hp-load-error__retry", onClick: onRetry, children: "\u3082\u3046\u4E00\u5EA6\u8AAD\u307F\u8FBC\u3080" }) : null
  ] });
}
export {
  BusyLabel,
  InlineLoading,
  LOADING_TEXT,
  LoadError,
  getBusyAvailableWidth
};
//# sourceMappingURL=LoadingParts.js.map