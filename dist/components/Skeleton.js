"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { HP_BONE_CSS } from "./skeleton-css.js";
const TONE_CLASS = {
  muted: "bg-[rgb(var(--surface-muted))]",
  subtle: "bg-[rgb(var(--surface-subtle))]",
  surface: "bg-[rgb(var(--surface))]",
  accent: "bg-[var(--accent-subtle)]"
};
function BoneStyle() {
  return /* @__PURE__ */ jsx("style", { href: "hp-bone", precedence: "hp-ball-loader", children: HP_BONE_CSS });
}
function SkeletonBox({
  className = "",
  tone = "muted",
  style
}) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(BoneStyle, {}),
    /* @__PURE__ */ jsx("div", { className: `hp-bone ${className}`.trim(), "data-tone": tone, style, "aria-hidden": "true" })
  ] });
}
function Skeleton({ className = "", tone = "muted" }) {
  return /* @__PURE__ */ jsx(SkeletonBox, { className: `${TONE_CLASS[tone]} ${className}`.trim(), tone });
}
const BAR_WIDTHS = ["88%", "62%", "76%", "50%", "70%"];
function ListSkeleton({
  rows = 5,
  columns = 3,
  showHeader = false,
  thumb = false,
  className = ""
}) {
  const tracks = typeof columns === "number" ? Array.from({ length: Math.max(1, columns) }, () => "minmax(0, 1fr)") : columns;
  const template = `${thumb ? "22px " : ""}${tracks.map((w) => w.includes("(") ? w : `minmax(0, ${w})`).join(" ")}`;
  const rowStyle = { gridTemplateColumns: template };
  return /* @__PURE__ */ jsxs("div", { className: `hp-bone-list ${className}`.trim(), role: "presentation", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx(BoneStyle, {}),
    showHeader ? /* @__PURE__ */ jsx("div", { className: "hp-bone-head" }) : null,
    Array.from({ length: Math.max(0, rows) }).map((_, r) => /* @__PURE__ */ jsxs("div", { className: "hp-bone-row", style: rowStyle, children: [
      thumb ? /* @__PURE__ */ jsx("span", { className: "hp-bone", "data-thumb": "" }) : null,
      tracks.map((_t, c) => /* @__PURE__ */ jsx("span", { className: "hp-bone", style: { width: BAR_WIDTHS[(r + c) % BAR_WIDTHS.length] } }, c))
    ] }, r))
  ] });
}
function CardSkeleton({ lines = 3, className = "" }) {
  const widths = ["78%", "56%", "66%"];
  return /* @__PURE__ */ jsxs("div", { className: `hp-bone-card ${className}`.trim(), "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx(BoneStyle, {}),
    Array.from({ length: Math.max(1, lines) }).map((_, i) => /* @__PURE__ */ jsx("span", { className: "hp-bone", style: { width: widths[i % widths.length] } }, i))
  ] });
}
export {
  CardSkeleton,
  ListSkeleton,
  Skeleton,
  SkeletonBox
};
//# sourceMappingURL=Skeleton.js.map