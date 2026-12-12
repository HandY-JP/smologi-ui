"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { shouldShowStickyTrailing } from "../lib/sticky-trailing-visibility.js";
const BAND_HEIGHT_PX = 32;
function findListBoundsElement(sentinel) {
  const table = sentinel.closest("table") ?? sentinel;
  let node = table.parentElement;
  while (node && node !== document.body) {
    const style = getComputedStyle(node);
    if (style.overflowX !== "visible" || style.overflowY !== "visible") return node;
    node = node.parentElement;
  }
  return table;
}
function findNextSectionCell(sentinel) {
  const ownCell = sentinel.nextElementSibling?.querySelector(".sb-sticky-cell") ?? null;
  if (!ownCell) return null;
  const scope = sentinel.closest("table") ?? document;
  const cells = Array.from(scope.querySelectorAll(".sb-sticky-cell"));
  const index = cells.indexOf(ownCell);
  if (index < 0) return null;
  return cells[index + 1] ?? null;
}
function StickySectionHeader({
  topPx,
  colSpan,
  children,
  className,
  id,
  trailing,
  visuallyActive = true,
  onStuckChange,
  dataTour,
  pushOff = false,
  singleTrailing = false
}) {
  const [stuck, setStuck] = useState(false);
  const [fixedBounds, setFixedBounds] = useState(null);
  const sentinelRef = useRef(null);
  const rowRef = useRef(null);
  const nextCellRef = useRef(null);
  const [pushTopPx, setPushTopPx] = useState(null);
  const pushed = pushTopPx !== null && pushTopPx < topPx;
  const bandTopPx = visuallyActive ? pushTopPx === null ? topPx : Math.min(topPx, pushTopPx) : Math.min(topPx - BAND_HEIGHT_PX, pushTopPx ?? topPx);
  const pushedOut = bandTopPx <= -BAND_HEIGHT_PX;
  const showGlass = stuck && !pushedOut && (visuallyActive || pushed);
  const holdsBand = stuck && visuallyActive;
  const [isFirstRow, setIsFirstRow] = useState(false);
  useLayoutEffect(() => {
    const el = rowRef.current;
    if (!singleTrailing || !el || typeof document === "undefined") return;
    setIsFirstRow(document.querySelector(".sb-sticky-row") === el);
  });
  const [noStuckAnywhere, setNoStuckAnywhere] = useState(true);
  useEffect(() => {
    if (!singleTrailing || !isFirstRow || typeof document === "undefined") return;
    const recompute = () => setNoStuckAnywhere(document.querySelector(".sb-sticky-row.is-stuck") === null);
    recompute();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        recompute();
      });
    };
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [singleTrailing, isFirstRow]);
  const showTrailing = !singleTrailing || shouldShowStickyTrailing({ showGlass: holdsBand, isFirstRow, noStuckAnywhere });
  const measureBounds = useCallback(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const rect = findListBoundsElement(el).getBoundingClientRect();
    setFixedBounds((prev) => {
      const next = {
        left: rect.left + 8,
        width: Math.max(0, rect.width - 16),
        inView: rect.bottom > Math.max(0, topPx) + BAND_HEIGHT_PX
      };
      if (prev && prev.left === next.left && prev.width === next.width && prev.inView === next.inView) return prev;
      return next;
    });
  }, [topPx]);
  const measurePush = useCallback(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    let next = nextCellRef.current;
    if (!next || !next.isConnected) {
      next = findNextSectionCell(sentinel);
      nextCellRef.current = next;
    }
    if (!next) {
      setPushTopPx((prev) => prev === null ? prev : null);
      return;
    }
    const raw = next.getBoundingClientRect().top - BAND_HEIGHT_PX;
    const clamped = raw >= topPx ? topPx : raw <= -BAND_HEIGHT_PX ? -BAND_HEIGHT_PX : raw;
    setPushTopPx((prev) => prev === clamped ? prev : clamped);
  }, [topPx]);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const nowStuck = entry.boundingClientRect.top < Math.max(0, topPx) + 1;
        setStuck(nowStuck);
        if (nowStuck) {
          measureBounds();
          if (pushOff) measurePush();
        } else {
          nextCellRef.current = null;
          setPushTopPx(null);
        }
      },
      { threshold: 0, rootMargin: `-${Math.max(0, topPx) + 1}px 0px 0px 0px` }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [topPx, measureBounds, measurePush, pushOff]);
  useEffect(() => {
    onStuckChange?.(stuck);
    return () => onStuckChange?.(false);
  }, [stuck]);
  useEffect(() => {
    if (!pushOff || !stuck) return;
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        measurePush();
      });
    };
    schedule();
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [pushOff, stuck, measurePush]);
  useEffect(() => {
    if (!showGlass) return;
    measureBounds();
    window.addEventListener("resize", measureBounds);
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        measureBounds();
      });
    };
    window.addEventListener("scroll", onScroll, true);
    let ro;
    if (typeof ResizeObserver !== "undefined" && sentinelRef.current) {
      ro = new ResizeObserver(measureBounds);
      ro.observe(findListBoundsElement(sentinelRef.current));
    }
    return () => {
      window.removeEventListener("resize", measureBounds);
      window.removeEventListener("scroll", onScroll, true);
      if (raf) window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [showGlass, measureBounds]);
  const floating = showGlass && !!fixedBounds && fixedBounds.inView;
  const pushClipStyle = bandTopPx < topPx ? { clipPath: `inset(${Math.min(BAND_HEIGHT_PX, topPx - bandTopPx)}px -40px -40px -40px)` } : void 0;
  const inner = /* @__PURE__ */ jsxs(
    "div",
    {
      className: `sb-sticky-inner${floating ? " sb-sticky-inner-fixed" : ""}`,
      style: floating && fixedBounds ? { top: bandTopPx, left: fixedBounds.left, width: fixedBounds.width, ...pushClipStyle } : void 0,
      children: [
        /* @__PURE__ */ jsx("span", { className: "flex min-w-0 items-center overflow-hidden", children }),
        trailing && showTrailing && /* @__PURE__ */ jsx("span", { className: "ml-auto flex min-w-0 flex-1 items-center justify-end pl-3", children: trailing })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("tr", { ref: sentinelRef, "aria-hidden": true, className: "pointer-events-none", children: /* @__PURE__ */ jsx("td", { colSpan, style: { padding: 0, border: 0, height: 0, lineHeight: 0 } }) }),
    /* @__PURE__ */ jsx("tr", { ref: rowRef, className: `sb-sticky-row${floating ? " is-stuck" : ""}${className ? ` ${className}` : ""}`, children: /* @__PURE__ */ jsx("td", { id, "data-tour": dataTour, colSpan, className: "sb-sticky-cell", style: { height: 32 }, children: floating ? createPortal(inner, document.body) : inner }) })
  ] });
}
export {
  StickySectionHeader
};
//# sourceMappingURL=StickySectionHeader.js.map