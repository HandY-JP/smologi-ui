"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DEFAULT_TOP_BAR_FIT, STAGES_BELOW_TOP_BAR_FIT } from "./app-chrome.js";
const PILL_MIN_PX = 360;
const PILL_MIN_PHONE_PX = 44;
const PHONE_MEDIA_QUERY = "(max-width: 767px)";
const isPhoneWidth = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(PHONE_MEDIA_QUERY).matches;
const PILL_MAX_PX = 520;
const ROW_GAP_PX = 12;
const TOOLS_TO_RIGHT_GAP_PX = 24;
const ROW1_HYSTERESIS_PX = 40;
function useTopBarFit(setTopBarFit, options = {}) {
  const opts = typeof options === "boolean" ? { noProcess: options } : options;
  const stagesInBar = opts.stagesInBar === true;
  const noProcess = opts.noProcess === true;
  const rowRef = useRef(null);
  const toolsSlotRef = useRef(null);
  const centerSlotRef = useRef(null);
  const [rowContentWidth, setRowContentWidth] = useState(0);
  const [toolsWidth, setToolsWidth] = useState(0);
  const [centerWidth, setCenterWidth] = useState(0);
  const [toolsLeftExtraOffset, setToolsLeftExtraOffset] = useState(0);
  const lastKnownCenterWidthRef = useRef(0);
  const [processInRow2, setProcessInRow2] = useState(false);
  const measureContentWidth = (el) => {
    const cs = getComputedStyle(el);
    return el.clientWidth - parseFloat(cs.paddingLeft || "0") - parseFloat(cs.paddingRight || "0");
  };
  function useSlotWidth(ref, setWidth) {
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const measure = () => setWidth(measureContentWidth(el));
      measure();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
      ro?.observe(el);
      const mo = typeof MutationObserver !== "undefined" ? new MutationObserver(measure) : null;
      mo?.observe(el, { childList: true, subtree: true, characterData: true });
      const intervalId = window.setInterval(measure, 400);
      return () => {
        ro?.disconnect();
        mo?.disconnect();
        window.clearInterval(intervalId);
      };
    }, []);
  }
  useSlotWidth(rowRef, setRowContentWidth);
  useSlotWidth(toolsSlotRef, setToolsWidth);
  useSlotWidth(centerSlotRef, setCenterWidth);
  useEffect(() => {
    const measureOffset = () => {
      const rowEl = rowRef.current;
      const toolsEl = toolsSlotRef.current;
      if (!rowEl || !toolsEl) return;
      const rowPaddingLeft = parseFloat(getComputedStyle(rowEl).paddingLeft || "0");
      const contentLeft = rowEl.getBoundingClientRect().left + rowPaddingLeft;
      const extra = Math.max(0, toolsEl.getBoundingClientRect().left - contentLeft);
      setToolsLeftExtraOffset(extra);
    };
    measureOffset();
    const intervalId = window.setInterval(measureOffset, 400);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureOffset) : null;
    if (rowRef.current) ro?.observe(rowRef.current);
    return () => {
      window.clearInterval(intervalId);
      ro?.disconnect();
    };
  }, []);
  const [hasMeasuredCenter, setHasMeasuredCenter] = useState(false);
  useEffect(() => {
    if (centerWidth > 0) {
      lastKnownCenterWidthRef.current = centerWidth;
      setHasMeasuredCenter(true);
    }
  }, [centerWidth]);
  const canDecide = rowContentWidth > 0 && toolsWidth > 0 && (!stagesInBar || noProcess || hasMeasuredCenter || processInRow2);
  useEffect(() => {
    if (!canDecide || !stagesInBar) return;
    const processWidth = noProcess ? 0 : centerWidth > 0 ? centerWidth : lastKnownCenterWidthRef.current;
    const availableForRight = rowContentWidth - toolsLeftExtraOffset - toolsWidth - TOOLS_TO_RIGHT_GAP_PX;
    const fitsWithMinPill = availableForRight >= processWidth + ROW_GAP_PX + PILL_MIN_PX;
    const fitsWithMaxPillPlusMargin = availableForRight >= processWidth + ROW_GAP_PX + PILL_MAX_PX + ROW1_HYSTERESIS_PX;
    setProcessInRow2((prev) => {
      if (!prev && !fitsWithMinPill) return true;
      if (prev && fitsWithMaxPillPlusMargin) return false;
      return prev;
    });
  }, [canDecide, rowContentWidth, toolsWidth, toolsLeftExtraOffset, centerWidth]);
  const hasDecidedOnceRef = useRef(false);
  useLayoutEffect(() => {
    if (!canDecide) {
      if (!hasDecidedOnceRef.current) setTopBarFit(stagesInBar ? DEFAULT_TOP_BAR_FIT : STAGES_BELOW_TOP_BAR_FIT);
      return;
    }
    hasDecidedOnceRef.current = true;
    setTopBarFit(resolveTopBarFit({
      rowContentWidth,
      toolsLeftExtraOffset,
      toolsWidth,
      centerWidth: noProcess ? 0 : centerWidth,
      lastKnownCenterWidth: noProcess ? 0 : lastKnownCenterWidthRef.current,
      stagesInBar,
      processInRow2,
      phone: isPhoneWidth()
    }));
  }, [canDecide, rowContentWidth, toolsWidth, toolsLeftExtraOffset, centerWidth, processInRow2, stagesInBar, noProcess, setTopBarFit]);
  return { rowRef, toolsSlotRef, centerSlotRef };
}
function resolveTopBarFit(m) {
  const availableForRight = m.rowContentWidth - m.toolsLeftExtraOffset - m.toolsWidth - TOOLS_TO_RIGHT_GAP_PX;
  let pillBudget;
  if (!m.stagesInBar) {
    pillBudget = m.centerWidth > 0 ? availableForRight - m.centerWidth - ROW_GAP_PX : availableForRight;
  } else {
    const processWidth = m.centerWidth > 0 ? m.centerWidth : m.lastKnownCenterWidth;
    pillBudget = m.processInRow2 ? availableForRight : availableForRight - processWidth - ROW_GAP_PX;
  }
  const pillMinPx = m.phone ? PILL_MIN_PHONE_PX : PILL_MIN_PX;
  const pillWidthPx = Math.round(Math.max(pillMinPx, Math.min(PILL_MAX_PX, pillBudget)));
  return { pillWidthPx, processInRow2: m.stagesInBar ? m.processInRow2 : true };
}
export {
  resolveTopBarFit,
  useTopBarFit
};
//# sourceMappingURL=useTopBarFit.js.map