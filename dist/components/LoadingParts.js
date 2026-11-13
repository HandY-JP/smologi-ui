"use client";
import { jsx, jsxs } from "react/jsx-runtime";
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
  return /* @__PURE__ */ jsxs("span", { className: "hp-busy", children: [
    /* @__PURE__ */ jsx(PartsStyle, {}),
    /* @__PURE__ */ jsx("span", { "data-hidden": busy, children }),
    /* @__PURE__ */ jsxs("span", { "data-hidden": !busy, "aria-hidden": !busy, children: [
      /* @__PURE__ */ jsx(LoadingBall, {}),
      busyText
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
  LoadError
};
//# sourceMappingURL=LoadingParts.js.map