"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { topbarDockSlotIds } from "../lib/topbar-slots.js";
function useTopbarSearchDock(value, { alwaysDocked = false, slotOverrideId } = {}) {
  const hasValue = value.length > 0;
  const [manualOpen, setManualOpen] = useState(false);
  const [pastTop, setPastTop] = useState(false);
  const [focused, setFocused] = useState(false);
  const focusedRef = useRef(false);
  const [dockNode, setDockNode] = useState(null);
  const [inputNode, setInputNode] = useState(null);
  const observerRef = useRef(null);
  const [slot, setSlot] = useState(null);
  const focusRequestRef = useRef(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const docked = alwaysDocked ? true : manualOpen || pastTop || hasValue || focused;
  const observeSentinel = useCallback((node) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node || typeof IntersectionObserver === "undefined") {
      setPastTop(false);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setPastTop(!(entries[entries.length - 1]?.isIntersecting ?? true)),
      // 高さ64pxのトップバーに隠れている分は「見えていない」と扱う（バーが本文に重なるため）。
      { rootMargin: "-64px 0px 0px 0px", threshold: 0 }
    );
    observer.observe(node);
    observerRef.current = observer;
  }, []);
  useEffect(() => () => observerRef.current?.disconnect(), []);
  useLayoutEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const resolve = () => {
      if (cancelled) return;
      const found = (slotOverrideId ? document.getElementById(slotOverrideId) : null) ?? topbarDockSlotIds().map((id) => document.getElementById(id)).find((el) => el != null) ?? null;
      setSlot(found);
      if (!found && attempts < 30) {
        attempts += 1;
        window.setTimeout(resolve, 50);
      }
    };
    resolve();
    return () => {
      cancelled = true;
    };
  }, [slotOverrideId]);
  useEffect(() => {
    if (pastTop || hasValue || focusedRef.current) return;
    setManualOpen(false);
  }, [pastTop, hasValue]);
  useLayoutEffect(() => {
    if (!focusRequestRef.current || !inputNode) return;
    focusRequestRef.current = false;
    inputNode.focus();
  }, [focusRequest, inputNode]);
  const blurDock = useCallback(() => {
    const active = typeof document === "undefined" ? null : document.activeElement;
    if (active instanceof HTMLElement && dockNode?.contains(active)) active.blur();
    focusRequestRef.current = false;
    focusedRef.current = false;
    setFocused(false);
  }, [dockNode]);
  const requestFocus = useCallback(() => {
    focusRequestRef.current = true;
    setFocusRequest((n) => n + 1);
  }, []);
  const toggleFromHeader = useCallback(() => {
    if (!docked) {
      setManualOpen(true);
      requestFocus();
      return;
    }
    if (hasValue || pastTop) {
      requestFocus();
      return;
    }
    blurDock();
    setManualOpen(false);
  }, [docked, hasValue, pastTop, blurDock, requestFocus]);
  const onFocus = useCallback(() => {
    focusedRef.current = true;
    setFocused(true);
  }, []);
  const onBlur = useCallback((event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    focusedRef.current = false;
    setFocused(false);
    if (!hasValue) setManualOpen(false);
  }, [hasValue]);
  const onEscape = useCallback(() => {
    if (hasValue) return;
    blurDock();
    setManualOpen(false);
  }, [hasValue, blurDock]);
  return {
    docked,
    toggleFromHeader,
    observeSentinel,
    internal: { slot, setDockNode, setInputNode, onFocus, onBlur, handlesEscape: !alwaysDocked, onEscape }
  };
}
export {
  useTopbarSearchDock
};
//# sourceMappingURL=use-topbar-search-dock.js.map