"use client";
import { useLayoutEffect } from "react";
const DOCK_BOTTOM_VAR = "--sb-dock-bottom";
const DOCK_BOTTOM_DEFAULT_PX = 56;
function stickyTopBelowDock(gapPx = 8) {
  return `calc(var(${DOCK_BOTTOM_VAR}, ${DOCK_BOTTOM_DEFAULT_PX}px) + ${gapPx}px)`;
}
function useDockBottomVar(ref, active) {
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    const rootStyle = document.documentElement.style;
    const el = ref.current;
    if (!active || !el) {
      rootStyle.removeProperty(DOCK_BOTTOM_VAR);
      return;
    }
    const write = () => {
      const layer = el.offsetParent;
      const layerTop = layer ? layer.getBoundingClientRect().top : 0;
      const bottom = Math.round(layerTop + el.offsetTop + el.offsetHeight);
      if (bottom > 0) rootStyle.setProperty(DOCK_BOTTOM_VAR, `${bottom}px`);
    };
    write();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(write);
    ro?.observe(el);
    window.addEventListener("resize", write);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", write);
      rootStyle.removeProperty(DOCK_BOTTOM_VAR);
    };
  }, [ref, active]);
}
export {
  DOCK_BOTTOM_DEFAULT_PX,
  DOCK_BOTTOM_VAR,
  stickyTopBelowDock,
  useDockBottomVar
};
//# sourceMappingURL=dock-bottom.js.map