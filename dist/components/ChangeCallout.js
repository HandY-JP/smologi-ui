"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { placeAnchoredCard, useAnchorRect } from "./anchored-card.js";
import { Button } from "./Button.js";
import { useEscapeDismiss } from "./Modal.js";
const DEFAULT_DAYS = 30;
const DAY_MS = 864e5;
function isRecentUiChange(change, now) {
  const end = new Date(change.changedAt).getTime() + (change.days ?? DEFAULT_DAYS) * DAY_MS;
  return now.getTime() < end;
}
function shouldShowChangeCallout(change, state, now) {
  if (!state?.createdAt || !isRecentUiChange(change, now)) return false;
  const created = new Date(state.createdAt).getTime();
  if (!(created < new Date(change.changedAt).getTime())) return false;
  return !state.seen.includes(change.id);
}
const replayRequested = /* @__PURE__ */ new Set();
const replayListeners = /* @__PURE__ */ new Set();
let openId = null;
function requestChangeCallout(id) {
  replayRequested.add(id);
  replayListeners.forEach((l) => l());
}
const CARD_W = 300;
const PAD = 4;
const DIM = "0 0 0 2px #fff, 0 0 0 9999px rgba(15, 23, 42, 0.55)";
function ChangeCallout({ change, seenState, onSeen, active = true }) {
  const { id, target } = change;
  const [now] = useState(() => /* @__PURE__ */ new Date());
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [tick, setTick] = useState(0);
  const cardRef = useRef(null);
  const [cardH, setCardH] = useState(0);
  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    replayListeners.add(bump);
    return () => {
      replayListeners.delete(bump);
    };
  }, []);
  const wanted = active && (open || replayRequested.has(id) || !shown && shouldShowChangeCallout(change, seenState, now));
  const rect = useAnchorRect(target, wanted, "nearest");
  const ready = wanted && rect !== null;
  const onSeenRef = useRef(onSeen);
  useEffect(() => {
    onSeenRef.current = onSeen;
  }, [onSeen]);
  useEffect(() => {
    if (ready && !open && openId === null) {
      openId = id;
      replayRequested.delete(id);
      setOpen(true);
      setShown(true);
      onSeenRef.current(id);
    } else if (!ready && open) {
      setOpen(false);
    }
  }, [ready, open, id, tick]);
  useEffect(() => {
    if (!open) return;
    return () => {
      if (openId === id) openId = null;
      replayListeners.forEach((l) => l());
    };
  }, [open, id]);
  const close = () => setOpen(false);
  useEscapeDismiss(open, close);
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (e.target instanceof Element && e.target.closest(target)) setOpen(false);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [open, target]);
  useLayoutEffect(() => {
    if (open) setCardH(cardRef.current?.offsetHeight ?? 0);
  }, [open, rect, change]);
  if (!open || !rect) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(CARD_W, vw - 24);
  const pos = placeAnchoredCard(rect, { width, height: cardH || 140 }, { width: vw, height: vh }, 14);
  const arrowLeft = Math.min(Math.max(rect.left + Math.min(rect.width / 2, 60) - pos.left - 6, 14), width - 26);
  const hole = { left: rect.left - PAD, top: rect.top - PAD, right: rect.right + PAD, bottom: rect.bottom + PAD };
  const holeH = hole.bottom - hole.top;
  const shields = [
    { left: 0, top: 0, right: 0, height: Math.max(0, hole.top) },
    { left: 0, top: hole.bottom, right: 0, bottom: 0 },
    { left: 0, top: hole.top, width: Math.max(0, hole.left), height: holeH },
    { left: hole.right, top: hole.top, right: 0, height: holeH }
  ];
  return createPortal(
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "print:hidden",
        "data-change-callout": id,
        onClick: (e) => e.stopPropagation(),
        onMouseDown: (e) => e.stopPropagation(),
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              "aria-hidden": true,
              className: "pointer-events-none fixed z-[1101] rounded-[10px]",
              style: { left: hole.left, top: hole.top, width: hole.right - hole.left, height: holeH, boxShadow: DIM }
            }
          ),
          shields.map((style, i) => /* @__PURE__ */ jsx("div", { "aria-hidden": true, "data-change-callout-shield": "", className: "fixed z-[1101]", style, onClick: close }, i)),
          /* @__PURE__ */ jsxs(
            "div",
            {
              ref: cardRef,
              role: "dialog",
              "aria-label": change.title,
              "aria-live": "polite",
              className: "fixed z-[1102] rounded-xl bg-[rgb(var(--surface))] p-4 text-[rgb(var(--ink))] shadow-xl",
              style: { left: pos.left, top: pos.top, width },
              children: [
                pos.side !== "over" && /* @__PURE__ */ jsx(
                  "span",
                  {
                    "aria-hidden": true,
                    className: "absolute h-3 w-3 rotate-45 bg-[rgb(var(--surface))]",
                    style: { left: arrowLeft, ...pos.side === "below" ? { top: -6 } : { bottom: -6 } }
                  }
                ),
                /* @__PURE__ */ jsx("p", { className: "text-[14px] font-semibold leading-[22px]", children: change.title }),
                /* @__PURE__ */ jsx("div", { className: "mt-1 text-[13px] leading-5 text-[rgb(var(--ink-muted))]", children: change.body }),
                /* @__PURE__ */ jsx("div", { className: "mt-2.5 flex justify-end", children: /* @__PURE__ */ jsx(Button, { variant: "primary", size: "sm", onClick: close, children: "\u308F\u304B\u308A\u307E\u3057\u305F" }) })
              ]
            }
          )
        ]
      }
    ),
    document.body
  );
}
export {
  ChangeCallout,
  isRecentUiChange,
  requestChangeCallout,
  shouldShowChangeCallout
};
//# sourceMappingURL=ChangeCallout.js.map