import { jsx, jsxs } from "react/jsx-runtime";
function WidgetPreviewArt({ kind }) {
  return /* @__PURE__ */ jsxs("div", { "aria-hidden": true, className: "relative mb-2 flex h-14 items-end overflow-hidden rounded-lg p-2", children: [
    /* @__PURE__ */ jsx("span", { className: "absolute inset-0 bg-current opacity-5" }),
    kind === "chart" ? /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 32", preserveAspectRatio: "none", className: "relative h-full w-full", children: /* @__PURE__ */ jsx("polyline", { points: "0,26 16,20 32,23 48,12 64,15 80,6 100,9", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke", opacity: "0.6" }) }) : kind === "bars" ? /* @__PURE__ */ jsx("div", { className: "relative flex h-full w-full items-end gap-1.5", children: [40, 65, 50, 85, 60, 95].map((h, i) => /* @__PURE__ */ jsx("span", { className: "flex-1 rounded-sm bg-current opacity-40", style: { height: `${h}%` } }, i)) }) : kind === "list" ? /* @__PURE__ */ jsx("div", { className: "relative flex h-full w-full flex-col justify-between", children: [90, 70, 80].map((w, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-current opacity-40" }),
      /* @__PURE__ */ jsx("span", { className: "h-1.5 rounded-full bg-current opacity-30", style: { width: `${w}%` } })
    ] }, i)) }) : /* @__PURE__ */ jsxs("div", { className: "relative flex w-full flex-col gap-1.5 self-center", children: [
      /* @__PURE__ */ jsx("span", { className: "h-3 w-2/5 rounded-sm bg-current opacity-50" }),
      /* @__PURE__ */ jsx("span", { className: "h-1.5 w-3/5 rounded-full bg-current opacity-25" })
    ] })
  ] });
}
export {
  WidgetPreviewArt
};
//# sourceMappingURL=WidgetPreviewArt.js.map