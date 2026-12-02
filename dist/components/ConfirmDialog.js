"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
import { Modal } from "./Modal.js";
const TONE_ICON = {
  danger: "bg-[rgb(var(--danger-soft))] text-[rgb(var(--danger-ink))]",
  primary: "bg-[rgb(var(--accent-soft))] text-[rgb(var(--accent-ink))]"
};
const TONE_CONFIRM_BUTTON = {
  danger: "bg-[rgb(var(--danger-solid))] hover:bg-[rgb(var(--danger-solid)/0.9)]",
  primary: "bg-[var(--sb-accent-bg)] hover:bg-[var(--accent-hover)]"
};
let openCount = 0;
function isConfirmDialogOpen() {
  return openCount > 0;
}
function ConfirmDialog({
  open,
  title,
  lines = [],
  confirmLabel = "\u5B9F\u884C\u3059\u308B",
  cancelLabel,
  tone = "danger",
  busy = false,
  layer = "base",
  closeOnBackdrop,
  hideCancel = false,
  overlayClassName,
  panelClassName,
  children,
  confirmDisabled = false,
  onConfirm,
  onClose
}) {
  useEffect(() => {
    if (!open) return;
    openCount += 1;
    return () => {
      openCount -= 1;
    };
  }, [open]);
  const focusConfirm = !children && (hideCancel || tone !== "danger");
  const cancelText = cancelLabel ?? (tone === "danger" ? "\u3084\u3081\u308B" : "\u3042\u3068\u3067");
  return /* @__PURE__ */ jsx(
    Modal,
    {
      open,
      onClose,
      ariaLabel: title,
      role: "alertdialog",
      layer,
      size: "md",
      dismissable: !busy,
      closeOnBackdrop,
      bodyClassName: "p-5",
      overlayClassName,
      panelClassName,
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        !hideCancel && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "data-autofocus": children || focusConfirm ? void 0 : true,
            onClick: onClose,
            disabled: busy,
            className: "rounded-lg border border-[rgb(var(--line-strong))] bg-[rgb(var(--surface))] px-3.5 py-2 text-[14px] leading-[22px] font-medium text-[rgb(var(--ink))] transition-colors hover:bg-[rgb(var(--surface-subtle))] disabled:opacity-50",
            children: cancelText
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            "data-autofocus": focusConfirm ? true : void 0,
            onClick: onConfirm,
            disabled: busy || confirmDisabled,
            className: `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[14px] leading-[22px] font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${TONE_CONFIRM_BUTTON[tone]}`,
            children: [
              busy && /* @__PURE__ */ jsx("span", { className: "h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white", "aria-hidden": "true" }),
              confirmLabel
            ]
          }
        )
      ] }),
      children: /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
        /* @__PURE__ */ jsx("span", { className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TONE_ICON[tone]}`, children: /* @__PURE__ */ jsx("svg", { className: "h-5 w-5", fill: "none", stroke: "currentColor", strokeWidth: 1.8, viewBox: "0 0 24 24", "aria-hidden": "true", children: tone === "danger" ? /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 9v4m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z" }) : /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M11.25 11.25h1.5v5.25m-.75-9h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" }) }) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("h2", { className: "text-[14px] leading-[22px] font-semibold text-[rgb(var(--ink))]", children: title }),
          lines.length > 0 && /* @__PURE__ */ jsx("ul", { className: "mt-2 space-y-1.5", children: lines.map((line) => /* @__PURE__ */ jsx("li", { className: "text-[12px] leading-5 text-[rgb(var(--ink-muted))]", children: line }, line)) }),
          children
        ] })
      ] })
    }
  );
}
export {
  ConfirmDialog,
  isConfirmDialogOpen
};
//# sourceMappingURL=ConfirmDialog.js.map