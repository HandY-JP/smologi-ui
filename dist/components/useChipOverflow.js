"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { computeChipOverflow } from "../lib/topbar-compaction.js";
function useChipOverflow(chips, gapPx, moreFallbackPx) {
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
        widthPx: (chipMeasureRefs.current.get(c.id)?.getBoundingClientRect().width ?? 0) + gapPx
      }));
      const moreWidth = (moreMeasureRef.current?.getBoundingClientRect().width ?? moreFallbackPx) + gapPx;
      const result = computeChipOverflow(items, available, moreWidth);
      setShownIds(result.collapsedToCount ? [] : result.shownIds);
      setHiddenCount(result.hiddenCount);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [chips]);
  const chipMeasureRef = (id) => (node) => {
    if (node) chipMeasureRefs.current.set(id, node);
    else chipMeasureRefs.current.delete(id);
  };
  const shownSet = new Set(shownIds ?? chips.map((c) => c.id));
  const visibleChips = chips.filter((c) => shownSet.has(c.id));
  return { containerRef, moreMeasureRef, chipMeasureRef, visibleChips, hiddenCount };
}
export {
  useChipOverflow
};
//# sourceMappingURL=useChipOverflow.js.map