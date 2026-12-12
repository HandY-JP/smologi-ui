"use client";
import { useCallback, useEffect, useRef } from "react";
import { useSuzyPaneActive } from "../lib/suzy-pane.js";
import { closeSupportChat } from "./events.js";
function useSuzyPaneHandoff(closeDetail, shouldClose = true) {
  const active = useSuzyPaneActive();
  const prevActive = useRef(active);
  const closeRef = useRef(closeDetail);
  const shouldCloseRef = useRef(shouldClose);
  useEffect(() => {
    closeRef.current = closeDetail;
    shouldCloseRef.current = shouldClose;
  }, [closeDetail, shouldClose]);
  useEffect(() => {
    if (active && !prevActive.current && shouldCloseRef.current) closeRef.current();
    prevActive.current = active;
  }, [active]);
  const beforeOpenDetail = useCallback(() => {
    if (active && shouldClose) closeSupportChat();
  }, [active, shouldClose]);
  return { beforeOpenDetail };
}
export {
  useSuzyPaneHandoff
};
//# sourceMappingURL=use-suzy-pane-handoff.js.map