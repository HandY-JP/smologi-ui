"use client";
import { useEffect } from "react";
import { isInSelectPanel } from "../lib/select-panel-position.js";
const DEFAULT_EVENTS = ["mousedown"];
function useOutsideDismiss(open, close, refs, { events = DEFAULT_EVENTS, escape = true, whenFirstRefEmpty = "close" } = {}) {
  const eventsKey = events.join(",");
  useEffect(() => {
    if (!open) return;
    const list = isRefList(refs) ? refs : [refs];
    const types = eventsKey ? eventsKey.split(",") : [];
    const onPress = (event) => {
      const target = event.target;
      if (whenFirstRefEmpty === "ignore" && !list[0]?.current) return;
      if (list.some((r) => r.current?.contains(target))) return;
      if (isInSelectPanel(target)) return;
      close();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    for (const type of types) document.addEventListener(type, onPress);
    if (escape) document.addEventListener("keydown", onKeyDown);
    return () => {
      for (const type of types) document.removeEventListener(type, onPress);
      if (escape) document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close, eventsKey, escape, whenFirstRefEmpty]);
}
function isRefList(refs) {
  return Array.isArray(refs);
}
export {
  useOutsideDismiss
};
//# sourceMappingURL=useOutsideDismiss.js.map