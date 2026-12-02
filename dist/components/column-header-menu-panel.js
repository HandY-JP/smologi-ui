"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import {
  useEffect,
  useLayoutEffect,
  useState
} from "react";
import { createPortal } from "react-dom";
import {
  anyColumnFilterActive,
  availableColumnSortDirs,
  clearColumnFilter
} from "../lib/column-header.js";
import {
  ColumnFilterSection,
  MENU_ITEM_CLASS,
  MENU_SECTION_CLASS,
  MENU_SEPARATOR_CLASS,
  MenuCheck
} from "./column-header-menu-parts.js";
function ColumnHeaderMenuPanel({
  id,
  anchorRef,
  labelText,
  sort,
  sortUnavailableReason,
  presets,
  variant,
  filters,
  move,
  onHide,
  onOpenDisplaySettings,
  onResetWidth,
  onClose
}) {
  const [panel, setPanel] = useState(null);
  const [position, setPosition] = useState(null);
  const hasFilters = Boolean(filters && filters.length > 0);
  useLayoutEffect(() => {
    const MARGIN = 8;
    const update = () => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
      const top = Math.max(MARGIN, Math.min(rect.bottom + 4, viewportHeight - 120));
      const maxHeight = Math.max(120, viewportHeight - top - MARGIN);
      const width = panel?.offsetWidth ?? 0;
      const preferred = width > 0 ? rect.right - width : rect.left;
      const left = width > 0 ? Math.min(Math.max(MARGIN, preferred), Math.max(MARGIN, viewportWidth - width - MARGIN)) : Math.max(MARGIN, preferred);
      setPosition((prev) => prev && prev.top === top && prev.left === left && prev.maxHeight === maxHeight ? prev : { top, left, maxHeight });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorRef, panel]);
  useEffect(() => {
    const onPointerDown = (event) => {
      const target = event.target;
      if (panel?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anchorRef, onClose, panel]);
  useEffect(() => {
    if (!panel) return;
    panel.querySelector("button:not(:disabled), input:not(:disabled)")?.focus({ preventScroll: true });
  }, [panel]);
  const onPanelKeyDown = (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (event.target.tagName === "INPUT") return;
    event.preventDefault();
    const items = Array.from(panel?.querySelectorAll("button:not(:disabled)") ?? []);
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement);
    const next = event.key === "ArrowDown" ? (current + 1 + items.length) % items.length : (current - 1 + items.length) % items.length;
    items[next]?.focus({ preventScroll: true });
  };
  const run = (action) => () => {
    action();
    onClose();
  };
  if (typeof document === "undefined") return null;
  const sortDirs = sort ? availableColumnSortDirs(sort) : [];
  const anyFilterActive = anyColumnFilterActive(filters);
  let sectionCount = 0;
  const separator = () => sectionCount++ > 0 ? /* @__PURE__ */ jsx("div", { role: "separator", className: MENU_SEPARATOR_CLASS }) : null;
  return createPortal(
    /* @__PURE__ */ jsxs(
      "div",
      {
        id,
        ref: setPanel,
        role: hasFilters ? "dialog" : "menu",
        "aria-label": `${labelText}\u5217\u306E\u30E1\u30CB\u30E5\u30FC`,
        onKeyDown: onPanelKeyDown,
        className: "themed-popover-panel fixed z-[90] min-w-[13rem] max-w-[20rem] overflow-y-auto overscroll-contain rounded-lg border border-gray-200 bg-white py-1 shadow-xl",
        style: {
          top: position?.top ?? -9999,
          left: position?.left ?? -9999,
          maxHeight: position?.maxHeight,
          opacity: position ? void 0 : 0
        },
        children: [
          presets && presets.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            /* @__PURE__ */ jsx("div", { className: MENU_SECTION_CLASS, children: "\u4E00\u89A7\u5168\u4F53\u306E\u4E26\u3073" }),
            presets.map((preset) => /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitemradio", "aria-checked": preset.active, className: MENU_ITEM_CLASS, onClick: run(preset.onSelect), children: [
              /* @__PURE__ */ jsx(MenuCheck, { checked: preset.active }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: preset.label })
            ] }, preset.key))
          ] }),
          sort && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            /* @__PURE__ */ jsx("div", { className: MENU_SECTION_CLASS, children: "\u3053\u306E\u5217\u3067\u4E26\u3073\u66FF\u3048" }),
            sortDirs.map((dir) => /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitemradio", "aria-checked": sort.dir === dir, className: MENU_ITEM_CLASS, onClick: run(() => sort.onSort(dir)), children: [
              /* @__PURE__ */ jsx(MenuCheck, { checked: sort.dir === dir }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: sort.labels[dir] })
            ] }, dir)),
            /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitem", className: MENU_ITEM_CLASS, disabled: !sort.dir, onClick: run(sort.onClear), children: [
              /* @__PURE__ */ jsx(MenuCheck, { checked: false }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u3053\u306E\u5217\u306E\u4E26\u3073\u66FF\u3048\u3092\u3084\u3081\u308B" })
            ] })
          ] }),
          !sort && sortUnavailableReason && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            /* @__PURE__ */ jsx("div", { className: MENU_SECTION_CLASS, children: "\u3053\u306E\u5217\u3067\u4E26\u3073\u66FF\u3048" }),
            /* @__PURE__ */ jsx("p", { className: "px-3 pb-1 text-[12px] leading-5 text-gray-400", children: sortUnavailableReason })
          ] }),
          hasFilters && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            (filters ?? []).map((filter, index) => /* @__PURE__ */ jsx(
              ColumnFilterSection,
              {
                filter,
                heading: filter.label ?? "\u3053\u306E\u5217\u3067\u7D5E\u308A\u8FBC\u307F",
                onClose
              },
              `${filter.kind}:${filter.label ?? index}`
            )),
            anyFilterActive && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                className: MENU_ITEM_CLASS,
                onClick: run(() => (filters ?? []).forEach(clearColumnFilter)),
                children: [
                  /* @__PURE__ */ jsx(MenuCheck, { checked: false }),
                  /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u3053\u306E\u5217\u306E\u7D5E\u308A\u8FBC\u307F\u3092\u89E3\u9664" })
                ]
              }
            )
          ] }),
          variant && variant.options.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            /* @__PURE__ */ jsx("div", { className: MENU_SECTION_CLASS, children: variant.label }),
            variant.options.map((option) => /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "menuitemradio",
                "aria-checked": variant.value === option.value,
                className: MENU_ITEM_CLASS,
                title: option.hint,
                onClick: run(() => variant.onChange(option.value)),
                children: [
                  /* @__PURE__ */ jsx(MenuCheck, { checked: variant.value === option.value }),
                  /* @__PURE__ */ jsx("span", { className: "truncate", children: option.label })
                ]
              },
              option.value
            ))
          ] }),
          move && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitem", className: MENU_ITEM_CLASS, disabled: !move.onMoveLeft, onClick: move.onMoveLeft ? run(move.onMoveLeft) : void 0, children: [
              /* @__PURE__ */ jsx("span", { className: "w-3 shrink-0 text-center text-[11px] leading-[16px] text-gray-400", "aria-hidden": true, children: "\u2190" }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u5DE6\u3078\u79FB\u52D5" })
            ] }),
            /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitem", className: MENU_ITEM_CLASS, disabled: !move.onMoveRight, onClick: move.onMoveRight ? run(move.onMoveRight) : void 0, children: [
              /* @__PURE__ */ jsx("span", { className: "w-3 shrink-0 text-center text-[11px] leading-[16px] text-gray-400", "aria-hidden": true, children: "\u2192" }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u53F3\u3078\u79FB\u52D5" })
            ] })
          ] }),
          (onHide || onOpenDisplaySettings || onResetWidth) && /* @__PURE__ */ jsxs(Fragment, { children: [
            separator(),
            onHide && /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitem", className: MENU_ITEM_CLASS, onClick: run(onHide), children: [
              /* @__PURE__ */ jsx(MenuCheck, { checked: false }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u3053\u306E\u5217\u3092\u96A0\u3059" })
            ] }),
            onOpenDisplaySettings && /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitem", className: MENU_ITEM_CLASS, onClick: run(onOpenDisplaySettings), children: [
              /* @__PURE__ */ jsx(MenuCheck, { checked: false }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u8868\u793A\u8A2D\u5B9A\u2026" })
            ] }),
            onResetWidth && /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitem", className: MENU_ITEM_CLASS, onClick: run(onResetWidth), children: [
              /* @__PURE__ */ jsx(MenuCheck, { checked: false }),
              /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u5217\u5E45\u3092\u5143\u306B\u623B\u3059" })
            ] })
          ] })
        ]
      }
    ),
    document.body
  );
}
export {
  ColumnHeaderMenuPanel
};
//# sourceMappingURL=column-header-menu-panel.js.map