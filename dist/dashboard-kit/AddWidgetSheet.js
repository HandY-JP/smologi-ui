"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { confirmedSelection, toggleSelected } from "./selection.js";
import { WidgetPreviewArt } from "./WidgetPreviewArt.js";
import { isConfirmDialogOpen } from "../components/ConfirmDialog.js";
import { TEXT } from "../lib/typography.js";
const DEFAULT_CHECK = /* @__PURE__ */ jsx("svg", { viewBox: "0 0 12 12", width: "11", height: "11", "aria-hidden": true, className: "relative", children: /* @__PURE__ */ jsx("path", { d: "M2.5 6.5l2.5 2.5 4.5-5.5", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }) });
const WIDE_QUERY = "(min-width: 640px)";
function subscribeWide(cb) {
  const mq = window.matchMedia(WIDE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useIsWide() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false);
}
function AddWidgetSheet({
  open,
  candidates,
  onPick,
  onClose,
  sheetClassName,
  modalClassName = "rounded-2xl bg-white shadow-2xl",
  candidateClassName,
  scrimClassName = "bg-black/35",
  multiple = false,
  onPickMany,
  title,
  hint,
  confirmLabel = "\u8FFD\u52A0\u3059\u308B",
  cancelLabel = "\u3084\u3081\u308B",
  footerButtonClassName = `rounded-full border border-current px-4 py-2 ${TEXT.body} font-medium`,
  footerPrimaryClassName = `rounded-full bg-current px-4 py-2 ${TEXT.body} font-medium`,
  selectedClassName = "ring-2 ring-current",
  footerClassName = "",
  closeStyle = "x",
  addedIcon = DEFAULT_CHECK
}) {
  const isWide = useIsWide();
  const [selected, setSelected] = useState([]);
  useEffect(() => {
    if (open) setSelected([]);
  }, [open]);
  const confirm = () => {
    const ids = confirmedSelection(selected, candidates);
    if (ids.length === 0) return;
    onPickMany?.(ids);
  };
  const dialogRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (isConfirmDialogOpen()) return;
      if (e.key === "Tab") {
        const root = dialogRef.current;
        if (!root) return;
        const items = Array.from(root.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
        if (items.length === 0) {
          e.preventDefault();
          root.focus();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === root || !root.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !root.contains(active))) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  const heading = title ?? (multiple ? "\u30A6\u30A3\u30B8\u30A7\u30C3\u30C8\u3092\u9078\u3076" : "\u30A6\u30A3\u30B8\u30A7\u30C3\u30C8\u3092\u8FFD\u52A0");
  const allAdded = candidates.every((c) => c.added);
  const body = allAdded ? /* @__PURE__ */ jsx("p", { className: `mb-3 ${TEXT.label} opacity-60`, children: "\u3059\u3079\u3066\u306E\u30A6\u30A3\u30B8\u30A7\u30C3\u30C8\u3092\u8868\u793A\u4E2D\u3067\u3059\u3002" }) : null;
  const grid = candidates.length === 0 ? body : /* @__PURE__ */ jsxs(Fragment, { children: [
    allAdded ? body : null,
    /* @__PURE__ */ jsx("div", { className: `grid gap-2.5 ${isWide ? "grid-cols-3" : "grid-cols-[repeat(auto-fill,minmax(150px,1fr))]"}`, children: candidates.map((c) => {
      const locked = c.disabled || c.added;
      const dim = !!c.disabled && !c.added;
      const isSel = multiple && !locked && selected.includes(c.id);
      return /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          disabled: locked,
          "aria-disabled": locked || void 0,
          "aria-pressed": multiple && !locked ? isSel : void 0,
          onClick: () => {
            if (locked) return;
            if (multiple) setSelected((cur) => toggleSelected(cur, candidates, c.id));
            else onPick(c.id);
          },
          className: `relative flex flex-col items-stretch justify-start text-left ${c.added ? "cursor-default" : c.disabled ? "cursor-not-allowed" : ""} ${isSel ? selectedClassName : ""} ${candidateClassName}`,
          children: [
            /* @__PURE__ */ jsx("div", { className: dim ? "opacity-50" : void 0, children: /* @__PURE__ */ jsx(WidgetPreviewArt, { kind: c.preview ?? "stats" }) }),
            /* @__PURE__ */ jsxs("div", { className: dim ? "opacity-50" : void 0, children: [
              /* @__PURE__ */ jsxs("b", { className: `mb-1 flex items-start justify-between gap-2 ${TEXT.body}`, children: [
                /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1", children: [
                  /* @__PURE__ */ jsxs("span", { className: "min-w-0 break-words", children: [
                    locked || multiple ? "" : "\uFF0B ",
                    c.title
                  ] }),
                  c.badge ? /* @__PURE__ */ jsx("span", { className: `rounded-full border border-current px-1.5 py-px ${TEXT.meta} font-semibold opacity-70`, children: c.badge }) : null,
                  c.recommended && !c.disabled && !c.added ? /* @__PURE__ */ jsx("span", { className: `rounded-full border border-current px-1.5 py-px ${TEXT.meta} font-semibold opacity-70`, children: "\u304A\u3059\u3059\u3081" }) : null
                ] }),
                c.added ? /* @__PURE__ */ jsxs("span", { className: `relative inline-flex shrink-0 items-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-2 py-0.5 ${TEXT.meta} font-semibold`, children: [
                  /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute inset-0 bg-current opacity-10" }),
                  addedIcon,
                  "\u8FFD\u52A0\u6E08\u307F"
                ] }) : null
              ] }),
              c.description ? /* @__PURE__ */ jsx("small", { className: `${TEXT.note} opacity-60`, children: c.description }) : null
            ] })
          ]
        },
        c.id
      );
    }) })
  ] });
  const hintEl = multiple ? /* @__PURE__ */ jsx("p", { className: `mb-3 ${TEXT.label} opacity-60`, children: hint ?? "\u62BC\u3057\u3066\u9078\u3073\u3001\u300C\u8FFD\u52A0\u3059\u308B\u300D\u3067\u4E26\u3079\u307E\u3059\u3002\u3042\u3068\u304B\u3089\u300C\u7DE8\u96C6\u300D\u3067\u3044\u3064\u3067\u3082\u5909\u3048\u3089\u308C\u307E\u3059\u3002" }) : null;
  const confirmDisabled = confirmedSelection(selected, candidates).length === 0;
  const later = closeStyle === "later";
  const footerButtons = later || multiple ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: footerButtonClassName, children: cancelLabel }),
    multiple ? /* @__PURE__ */ jsx("button", { type: "button", onClick: confirm, disabled: confirmDisabled, className: `${footerPrimaryClassName} disabled:opacity-50`, children: confirmLabel }) : null
  ] }) : null;
  if (isWide) {
    return createPortal(
      /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: `fixed inset-0 z-40 ${scrimClassName}`, onClick: onClose, "aria-hidden": true }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: dialogRef,
            role: "dialog",
            "aria-modal": "true",
            "aria-label": heading,
            tabIndex: -1,
            className: `fixed left-1/2 top-1/2 z-[41] flex h-[min(640px,80vh)] w-[min(768px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden outline-none ${modalClassName}`,
            children: [
              /* @__PURE__ */ jsxs("div", { className: `flex shrink-0 ${later ? "items-start" : "items-center"} justify-between gap-3 px-5 pb-2 pt-4`, children: [
                /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("h4", { className: `${TEXT.item} font-semibold`, children: heading }) }),
                later ? null : /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, "aria-label": "\u9589\u3058\u308B", className: "rounded-full p-1.5 opacity-60 hover:opacity-100", children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { d: "M3.5 3.5l9 9m0-9l-9 9", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }) }) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "min-h-0 flex-1 overflow-auto px-5 pb-4", children: [
                hintEl,
                grid
              ] }),
              footerButtons ? /* @__PURE__ */ jsx("div", { className: `flex shrink-0 justify-end gap-2 px-5 py-3 ${footerClassName}`, children: footerButtons }) : null
            ]
          }
        )
      ] }),
      document.body
    );
  }
  return createPortal(
    /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: `fixed inset-0 z-40 ${scrimClassName}`, onClick: onClose, "aria-hidden": true }),
      /* @__PURE__ */ jsxs(
        "div",
        {
          ref: dialogRef,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": heading,
          tabIndex: -1,
          className: `fixed bottom-0 left-1/2 z-[41] max-h-[70vh] w-[min(560px,100%)] -translate-x-1/2 overflow-auto outline-none px-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] pt-2.5 ${sheetClassName}`,
          children: [
            /* @__PURE__ */ jsx("div", { className: "mx-auto mb-2.5 mt-1 h-[5px] w-10 rounded-[3px] bg-current opacity-20" }),
            /* @__PURE__ */ jsx("h4", { className: `${multiple ? "mb-1" : "mb-2.5"} ${TEXT.item} font-semibold`, children: heading }),
            hintEl,
            grid,
            footerButtons ? /* @__PURE__ */ jsx("div", { className: `sticky bottom-0 -mx-4 mt-3.5 flex justify-end gap-2 px-4 py-2 ${footerClassName}`, children: footerButtons }) : null
          ]
        }
      )
    ] }),
    document.body
  );
}
export {
  AddWidgetSheet
};
//# sourceMappingURL=AddWidgetSheet.js.map