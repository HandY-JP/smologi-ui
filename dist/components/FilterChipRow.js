"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from "react";
import { computeChipOverflow } from "../lib/topbar-compaction.js";
import { CloseMark } from "./CloseMark.js";
function FilterChipPill({ c, chipRef }) {
  const full = c.field ? `${c.field}: ${c.label}` : c.label;
  return /* @__PURE__ */ jsxs("span", { ref: chipRef, className: "sb-group-chip", title: full, children: [
    c.field && /* @__PURE__ */ jsxs("span", { className: "text-[rgb(var(--ink-muted))]", children: [
      c.field,
      ": "
    ] }),
    /* @__PURE__ */ jsx("span", { className: "text-[rgb(var(--ink))]", children: c.label }),
    c.onRemove && /* @__PURE__ */ jsx("button", { type: "button", onClick: c.onRemove, "aria-label": `${full}\u306E\u6761\u4EF6\u3092\u89E3\u9664`, className: "ml-0.5 inline-flex items-center rounded-full p-0.5 opacity-70 hover:opacity-100", children: /* @__PURE__ */ jsx(CloseMark, {}) })
  ] });
}
function FilterChipRow({ chips }) {
  const containerRef = useRef(null);
  const moreMeasureRef = useRef(null);
  const chipMeasureRefs = useRef(/* @__PURE__ */ new Map());
  const [shownIds, setShownIds] = useState(null);
  const [hiddenCount, setHiddenCount] = useState(0);
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const available = el.clientWidth;
      const items = chips.map((c) => ({
        id: c.id,
        widthPx: (chipMeasureRefs.current.get(c.id)?.getBoundingClientRect().width ?? 0) + 6
      }));
      const moreWidth = (moreMeasureRef.current?.getBoundingClientRect().width ?? 60) + 6;
      const result = computeChipOverflow(items, available, moreWidth);
      setShownIds(result.collapsedToCount ? [] : result.shownIds);
      setHiddenCount(result.hiddenCount);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [chips]);
  if (chips.length === 0) return null;
  const shownSet = new Set(shownIds ?? chips.map((c) => c.id));
  const visibleChips = chips.filter((c) => shownSet.has(c.id));
  return /* @__PURE__ */ jsxs("div", { className: "relative flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden", "aria-label": "\u7D5E\u308A\u8FBC\u307F\u6761\u4EF6", children: [
    /* @__PURE__ */ jsxs("div", { "aria-hidden": true, className: "sb-measure-layer pointer-events-none invisible fixed left-0 top-0 z-[-1] flex gap-1.5", children: [
      chips.map((c) => /* @__PURE__ */ jsx(FilterChipPill, { c, chipRef: (node) => {
        if (node) chipMeasureRefs.current.set(c.id, node);
        else chipMeasureRefs.current.delete(c.id);
      } }, c.id)),
      /* @__PURE__ */ jsx("span", { ref: moreMeasureRef, className: "sb-group-chip sb-group-chip-more", children: "\uFF0B99" })
    ] }),
    /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1", "aria-hidden": true, children: [
      /* @__PURE__ */ jsx("svg", { className: "h-3.5 w-3.5 text-[rgb(var(--ink-muted))]", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3.75 4.5h16.5l-6.6 7.7v4.55l-3.3 1.65v-6.2L3.75 4.5z" }) }),
      /* @__PURE__ */ jsx("span", { className: "text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]", children: "\u7D5E\u308A\u8FBC\u307F" })
    ] }),
    /* @__PURE__ */ jsxs("div", { ref: containerRef, className: "flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-hidden", children: [
      visibleChips.map((c) => /* @__PURE__ */ jsx(FilterChipPill, { c }, c.id)),
      hiddenCount > 0 && /* @__PURE__ */ jsx("span", { className: "sb-group-chip sb-group-chip-more", title: `\u4ED6${hiddenCount}\u4EF6\u306E\u7D5E\u308A\u8FBC\u307F\u6761\u4EF6`, children: visibleChips.length === 0 ? `\u7D5E\u308A\u8FBC\u307F ${hiddenCount}` : `\uFF0B${hiddenCount}` })
    ] }),
    chips.length >= 2 && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: () => {
          for (const c of chips) c.onRemove?.();
        },
        className: "shrink-0 text-[12px] leading-[18px] text-[rgb(var(--ink-muted))] underline-offset-2 hover:text-[rgb(var(--ink))] hover:underline",
        children: "\u3059\u3079\u3066\u89E3\u9664"
      }
    )
  ] });
}
export {
  FilterChipRow
};
//# sourceMappingURL=FilterChipRow.js.map