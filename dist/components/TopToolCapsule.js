"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { orderToolItems, overflowedBarItems, selectBarItemKeys } from "../lib/top-tool-placement.js";
import { CaretDownIcon, CheckIcon, ToolMenu, ToolTooltip } from "./top-tool-menu.js";
import { ToolListPanel } from "./top-tool-list-panel.js";
function ToolButton({ item, variant }) {
  const btnClass = variant === "normal" ? "sb-tool-btn" : "sb-glass-btn";
  const dot = item.status === "done" || item.status === "failed";
  const title = item.disabled && item.disabledReason ? item.disabledReason : item.status === "failed" && item.statusMessage ? item.statusMessage : item.label;
  const hasMenu = !!item.menuItems && item.menuItems.length > 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const triggerRef = useRef(null);
  const [showCheck, setShowCheck] = useState(false);
  const prevStatusRef = useRef(item.status);
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = item.status;
    if (item.status !== "done" || prev === "done") return;
    setShowCheck(true);
    const id = window.setTimeout(() => setShowCheck(false), 400);
    return () => window.clearTimeout(id);
  }, [item.status]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "relative flex items-center",
      onPointerEnter: (e) => {
        if (e.pointerType !== "touch") setHovering(true);
      },
      onPointerLeave: () => setHovering(false),
      children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            ref: triggerRef,
            type: "button",
            onClick: hasMenu ? () => setMenuOpen((v) => !v) : item.onClick,
            disabled: item.disabled || item.status === "progress",
            "aria-busy": item.status === "progress" ? true : void 0,
            onFocus: (e) => {
              if (e.currentTarget.matches(":focus-visible")) setKeyboardFocus(true);
            },
            onBlur: () => setKeyboardFocus(false),
            "aria-label": item.label,
            "aria-pressed": item.active != null ? item.active : void 0,
            "aria-haspopup": hasMenu ? "menu" : void 0,
            "aria-expanded": hasMenu ? menuOpen : void 0,
            className: `${btnClass}${item.primary ? " primary" : ""}${item.active ? " is-active" : ""}${item.status === "progress" ? " is-progress" : ""}${item.progressMotion === "paper" ? " paper" : ""}${item.status === "failed" ? " is-failed" : ""}`,
            children: [
              /* @__PURE__ */ jsx("span", { className: `sb-tool-icon${showCheck ? " is-check" : ""}`, children: showCheck ? CheckIcon : item.icon }),
              item.status === "progress" && item.progressPercent != null && /* @__PURE__ */ jsx("span", { className: "sb-tool-progress", "aria-hidden": true, children: /* @__PURE__ */ jsx("i", { style: { width: `${Math.max(0, Math.min(100, item.progressPercent))}%` } }) }),
              dot && /* @__PURE__ */ jsx(
                "span",
                {
                  role: item.onStatusClick ? "button" : void 0,
                  onClick: item.onStatusClick ? (e) => {
                    e.stopPropagation();
                    item.onStatusClick?.();
                  } : void 0,
                  className: `sb-tool-dot ${item.status}`,
                  "aria-label": item.status === "done" ? `\u5B8C\u4E86\uFF08${item.doneCount ?? 0}\u4EF6\uFF09` : "\u5931\u6557\u3057\u307E\u3057\u305F",
                  children: item.status === "done" ? item.doneCount != null ? Math.min(99, item.doneCount) : "" : "!"
                },
                item.status === "done" ? `done-${item.doneCount ?? 0}` : item.status
              ),
              !dot && item.extraDot && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[rgb(var(--success-solid))]" })
            ]
          }
        ),
        (hovering || keyboardFocus) && !menuOpen && /* @__PURE__ */ jsx(ToolTooltip, { text: title, triggerRef }),
        hasMenu && menuOpen && /* @__PURE__ */ jsx(ToolMenu, { items: item.menuItems, onClose: () => setMenuOpen(false), triggerRef })
      ]
    }
  );
}
function ToolListHandle({
  items,
  settingsLinks,
  variant,
  hiddenStatus
}) {
  const btnClass = variant === "normal" ? "sb-tool-btn" : "sb-glass-btn";
  const [open, setOpen] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const triggerRef = useRef(null);
  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  const handleLabel = hiddenStatus?.status === "failed" ? "\u9053\u5177\u306E\u4E00\u89A7\u3092\u958B\u304F\uFF08\u5931\u6557\u3057\u305F\u3082\u306E\u304C\u3042\u308A\u307E\u3059\uFF09" : hiddenStatus?.status === "done" ? `\u9053\u5177\u306E\u4E00\u89A7\u3092\u958B\u304F\uFF08${hiddenStatus.count.toLocaleString()}\u4EF6 \u3067\u304D\u3042\u304C\u308A\uFF09` : "\u9053\u5177\u306E\u4E00\u89A7\u3092\u958B\u304F";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "relative flex items-center",
      onPointerEnter: (e) => {
        if (e.pointerType !== "touch") setHovering(true);
      },
      onPointerLeave: () => setHovering(false),
      children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            ref: triggerRef,
            type: "button",
            onClick: () => setOpen((v) => !v),
            onFocus: (e) => {
              if (e.currentTarget.matches(":focus-visible")) setKeyboardFocus(true);
            },
            onBlur: () => setKeyboardFocus(false),
            "aria-label": handleLabel,
            "aria-haspopup": "menu",
            "aria-expanded": open,
            className: `${btnClass} sb-tool-caret`,
            children: [
              /* @__PURE__ */ jsx("span", { className: "sb-tool-icon", children: CaretDownIcon }),
              hiddenStatus && /* @__PURE__ */ jsx(
                "span",
                {
                  className: `sb-tool-dot ${hiddenStatus.status}`,
                  "aria-hidden": true,
                  children: hiddenStatus.status === "done" ? hiddenStatus.count > 0 ? Math.min(99, hiddenStatus.count) : "" : "!"
                },
                hiddenStatus.status === "done" ? `done-${hiddenStatus.count}` : "failed"
              )
            ]
          }
        ),
        (hovering || keyboardFocus) && !open && /* @__PURE__ */ jsx(ToolTooltip, { text: handleLabel, triggerRef }),
        open && /* @__PURE__ */ jsx(ToolListPanel, { items, settingsLinks, onClose: close, triggerRef })
      ]
    }
  );
}
const DEFAULT_MAX_BAR_ITEMS = 5;
function TopToolCapsule({
  ariaLabel,
  items,
  settingsLinks,
  variant = "normal",
  dataTour,
  listPanel = true,
  maxBarItems = DEFAULT_MAX_BAR_ITEMS
}) {
  const capsuleClass = variant === "normal" ? "sb-tool-capsule" : "sb-glass";
  const railClass = variant === "normal" ? "sb-tool-rail" : "sb-glass-tools";
  const sepClass = variant === "normal" ? "sb-tool-sep" : "sb-glass-sep";
  const showListPanel = listPanel && items.length > 0;
  const orderedItems = orderToolItems(items);
  const barKeys = selectBarItemKeys(orderedItems, showListPanel ? maxBarItems : Number.POSITIVE_INFINITY);
  const barItems = showListPanel ? orderedItems.filter((item) => barKeys.has(item.key)) : orderedItems;
  const hiddenItems = orderedItems.filter((item) => !barKeys.has(item.key));
  const showListHandle = showListPanel && (hiddenItems.length > 0 || (settingsLinks?.length ?? 0) > 0);
  const hiddenFailed = hiddenItems.some((item) => item.status === "failed");
  const hiddenDoneCount = hiddenItems.filter((item) => item.status === "done").reduce((sum, item) => sum + (item.doneCount ?? 0), 0);
  const hiddenDone = hiddenItems.some((item) => item.status === "done");
  const hiddenStatus = hiddenFailed ? { status: "failed", count: 0 } : hiddenDone ? { status: "done", count: hiddenDoneCount } : null;
  const warnedRef = useRef(false);
  useEffect(() => {
    if (typeof process === "undefined" || process.env.NODE_ENV === "production" || warnedRef.current) return;
    const overflow = overflowedBarItems(orderedItems, barKeys);
    if (overflow.length === 0) return;
    warnedRef.current = true;
    console.warn(
      `[TopToolCapsule] ${ariaLabel}: \u5E2F\u306E\u4E0A\u9650\uFF08${maxBarItems}\uFF09\u3092\u8D85\u3048\u305F\u305F\u3081 ${overflow.map((item) => item.key).join(", ")} \u3092\u4E00\u89A7\u306E\u307F\u306B\u3057\u307E\u3057\u305F\u3002placement: 'list' \u3092\u660E\u793A\u3057\u3066\u304F\u3060\u3055\u3044\u3002`
    );
  });
  return /* @__PURE__ */ jsx("nav", { "aria-label": ariaLabel, "data-tour": dataTour, role: "toolbar", className: capsuleClass, children: /* @__PURE__ */ jsxs("div", { className: railClass, children: [
    barItems.map((item, i) => /* @__PURE__ */ jsxs("span", { className: "flex items-center", children: [
      item.separatorBefore && i > 0 && /* @__PURE__ */ jsx("span", { className: sepClass, "aria-hidden": true }),
      /* @__PURE__ */ jsx(ToolButton, { item, variant })
    ] }, item.key)),
    showListHandle && /* @__PURE__ */ jsxs(Fragment, { children: [
      barItems.length > 0 && /* @__PURE__ */ jsx("span", { className: sepClass, "aria-hidden": true }),
      /* @__PURE__ */ jsx(
        ToolListHandle,
        {
          items: hiddenItems,
          settingsLinks,
          variant,
          hiddenStatus
        }
      )
    ] })
  ] }) });
}
export {
  TopToolCapsule
};
//# sourceMappingURL=TopToolCapsule.js.map