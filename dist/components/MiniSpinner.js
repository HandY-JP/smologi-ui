import { jsx, jsxs } from "react/jsx-runtime";
function MiniSpinner({
  size = "h-3.5 w-3.5",
  tone = "border-line-strong border-t-ink-muted",
  thickness = "border-2",
  layout = "inline-block shrink-0",
  className = "",
  label
}) {
  const a11y = label ? { role: "status", "aria-label": label } : { "aria-hidden": true };
  const cls = [layout, size, "animate-spin rounded-full", thickness, tone, className].filter(Boolean).join(" ");
  return /* @__PURE__ */ jsx("span", { className: cls, ...a11y });
}
function ArcSpinner({ className = "h-3.5 w-3.5" }) {
  return /* @__PURE__ */ jsxs("svg", { className: `animate-spin ${className}`, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }),
    /* @__PURE__ */ jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" })
  ] });
}
export {
  ArcSpinner,
  MiniSpinner
};
//# sourceMappingURL=MiniSpinner.js.map