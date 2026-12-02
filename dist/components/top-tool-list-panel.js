"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Fragment as Fragment2, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CaretDownIcon, SettingsGearIcon } from "./top-tool-menu.js";
const TOOL_LIST_WIDTH_PX = 312;
const TOOL_LIST_MARGIN_PX = 8;
const TOOL_LIST_GAP_PX = 6;
function buildToolListRows(items, expandedKey) {
  const rows = [];
  items.forEach((item, i) => {
    rows.push({ kind: "item", key: item.key, item, separator: !!item.separatorBefore && i > 0 });
    if (expandedKey !== item.key) return;
    for (const sub of item.menuItems ?? []) {
      rows.push({ kind: "sub", key: `${item.key}/${sub.key}`, parent: item, sub });
    }
  });
  return rows;
}
function ToolListRowStatus({ item }) {
  if (item.status === "progress") {
    return /* @__PURE__ */ jsx("span", { className: "flex-shrink-0 text-[11px] leading-[16px] font-medium text-[rgb(var(--ink-muted))]", children: "\u51E6\u7406\u4E2D" });
  }
  if (item.status === "done") {
    return /* @__PURE__ */ jsx("span", { className: "flex-shrink-0 rounded-full bg-[rgb(var(--accent-soft))] px-2 py-0.5 text-[11px] leading-[16px] font-semibold text-[rgb(var(--accent-ink))]", children: item.doneCount != null ? `${item.doneCount.toLocaleString()}\u4EF6 \u3067\u304D\u3042\u304C\u308A` : "\u3067\u304D\u3042\u304C\u308A" });
  }
  if (item.status === "failed") {
    return /* @__PURE__ */ jsx("span", { className: "flex-shrink-0 text-[11px] leading-[16px] font-medium text-[rgb(var(--danger-ink))]", children: item.statusMessage ?? "\u5931\u6557\u3057\u307E\u3057\u305F" });
  }
  return null;
}
function ToolListPanel({
  items,
  settingsLinks,
  onClose,
  triggerRef
}) {
  const panelRef = useRef(null);
  const [position, setPosition] = useState(null);
  const [expandedKey, setExpandedKey] = useState(null);
  const rows = buildToolListRows(items, expandedKey);
  const rowButtons = () => Array.from(panelRef.current?.querySelectorAll('[role="menuitem"]') ?? []);
  const focusRow = (index) => {
    const buttons = rowButtons();
    if (buttons.length === 0) return;
    buttons[(index % buttons.length + buttons.length) % buttons.length]?.focus();
  };
  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const maxLeft = window.innerWidth - TOOL_LIST_WIDTH_PX - TOOL_LIST_MARGIN_PX;
      const left = Math.max(TOOL_LIST_MARGIN_PX, Math.min(rect.left, maxLeft));
      setPosition({ top: rect.bottom + TOOL_LIST_GAP_PX, left });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [triggerRef]);
  useEffect(() => {
    const onMouseDown = (e) => {
      const target = e.target;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, triggerRef]);
  const positioned = position != null;
  useEffect(() => {
    if (!positioned) return;
    panelRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [positioned]);
  if (typeof document === "undefined" || !position) return null;
  return createPortal(
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: panelRef,
        role: "menu",
        "aria-label": "\u9053\u5177\u306E\u4E00\u89A7",
        style: { top: position.top, left: position.left, width: TOOL_LIST_WIDTH_PX },
        className: "fixed z-[60] flex max-h-[min(70vh,560px)] flex-col overflow-y-auto rounded-xl border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-1.5 shadow-xl",
        onKeyDown: (e) => {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
          e.preventDefault();
          const buttons = rowButtons();
          const index = buttons.indexOf(e.target);
          if (e.key === "ArrowDown") focusRow(index < 0 ? 0 : index + 1);
          else if (e.key === "ArrowUp") focusRow(index < 0 ? -1 : index - 1);
          else if (e.key === "Home") focusRow(0);
          else focusRow(buttons.length - 1);
        },
        children: [
          rows.map((row) => {
            if (row.kind === "sub") {
              const { parent, sub: sub2 } = row;
              return /* @__PURE__ */ jsxs(Fragment2, { children: [
                sub2.separatorBefore && /* @__PURE__ */ jsx("span", { className: "my-1 block h-px bg-[rgb(var(--surface-subtle))]", "aria-hidden": true }),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    tabIndex: -1,
                    "aria-disabled": sub2.disabled || void 0,
                    onClick: () => {
                      if (sub2.disabled) return;
                      sub2.onClick();
                      onClose();
                    },
                    className: `flex w-full items-center gap-2.5 rounded-lg py-1.5 pl-9 pr-2.5 text-left transition-colors ${sub2.disabled ? "cursor-not-allowed opacity-40" : "hover:bg-[rgb(var(--surface-subtle))] focus:bg-[rgb(var(--surface-subtle))] focus:outline-none"}`,
                    children: [
                      /* @__PURE__ */ jsx("span", { className: "flex h-4 w-4 flex-shrink-0 items-center justify-center text-[rgb(var(--ink-faint))] [&_svg]:h-4 [&_svg]:w-4", "aria-hidden": true, children: parent.icon }),
                      /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                        /* @__PURE__ */ jsx("span", { className: "block truncate text-[13px] leading-[20px] font-medium text-[rgb(var(--ink))]", children: sub2.label }),
                        sub2.description && /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[11px] leading-snug text-[rgb(var(--ink-muted))]", children: sub2.description })
                      ] })
                    ]
                  }
                )
              ] }, row.key);
            }
            const { item } = row;
            const hasMenu = !!item.menuItems && item.menuItems.length > 0;
            const expanded = expandedKey === item.key;
            const inert = !!item.disabled || item.status === "progress";
            const sub = inert && item.disabled && item.disabledReason ? item.disabledReason : item.description;
            return /* @__PURE__ */ jsxs(Fragment2, { children: [
              row.separator && /* @__PURE__ */ jsx("span", { className: "my-1 block h-px bg-[rgb(var(--surface-subtle))]", "aria-hidden": true }),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  role: "menuitem",
                  tabIndex: -1,
                  "aria-disabled": inert || void 0,
                  "aria-expanded": hasMenu ? expanded : void 0,
                  onClick: () => {
                    if (inert) return;
                    if (hasMenu) {
                      setExpandedKey((cur) => cur === item.key ? null : item.key);
                      return;
                    }
                    item.onClick?.();
                    onClose();
                  },
                  className: `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${inert ? "cursor-not-allowed opacity-45" : "hover:bg-[rgb(var(--surface-subtle))] focus:bg-[rgb(var(--surface-subtle))] focus:outline-none"}`,
                  children: [
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: `flex h-5 w-5 flex-shrink-0 items-center justify-center [&_svg]:h-5 [&_svg]:w-5 ${item.primary ? "text-[rgb(var(--accent-ink))]" : item.active ? "text-[rgb(var(--warning-ink))]" : "text-[rgb(var(--ink-muted))]"}`,
                        "aria-hidden": true,
                        children: item.icon
                      }
                    ),
                    /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                      /* @__PURE__ */ jsx("span", { className: "block truncate text-[14px] leading-[22px] font-semibold text-[rgb(var(--ink))]", children: item.label }),
                      sub && /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[12px] leading-snug text-[rgb(var(--ink-muted))]", children: sub })
                    ] }),
                    /* @__PURE__ */ jsx(ToolListRowStatus, { item }),
                    hasMenu && /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: `flex-shrink-0 text-[rgb(var(--ink-muted))] transition-transform [&_svg]:h-4 [&_svg]:w-4 ${expanded ? "rotate-180" : "-rotate-90"}`,
                        "aria-hidden": true,
                        children: CaretDownIcon
                      }
                    )
                  ]
                }
              )
            ] }, row.key);
          }),
          settingsLinks && settingsLinks.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { className: "my-1 block h-px bg-[rgb(var(--surface-subtle))]", "aria-hidden": true }),
            /* @__PURE__ */ jsx("div", { className: "px-2.5 pb-1 pt-1.5 text-[11px] leading-[16px] font-semibold uppercase tracking-wide text-[rgb(var(--ink-muted))]", children: "\u95A2\u9023\u3059\u308B\u8A2D\u5B9A" }),
            settingsLinks.map((link) => /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                tabIndex: -1,
                onClick: () => {
                  if (link.onClick) link.onClick();
                  else if (link.href) window.location.assign(link.href);
                  onClose();
                },
                className: "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[rgb(var(--surface-subtle))] focus:bg-[rgb(var(--surface-subtle))] focus:outline-none",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "flex h-5 w-5 flex-shrink-0 items-center justify-center text-[rgb(var(--ink-muted))] [&_svg]:h-5 [&_svg]:w-5", "aria-hidden": true, children: SettingsGearIcon }),
                  /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
                    /* @__PURE__ */ jsx("span", { className: "block truncate text-[14px] leading-[22px] font-semibold text-[rgb(var(--ink))]", children: link.label }),
                    link.description && /* @__PURE__ */ jsx("span", { className: "mt-0.5 block text-[12px] leading-snug text-[rgb(var(--ink-muted))]", children: link.description })
                  ] })
                ]
              },
              link.label
            ))
          ] })
        ]
      }
    ),
    document.body
  );
}
export {
  ToolListPanel
};
//# sourceMappingURL=top-tool-list-panel.js.map