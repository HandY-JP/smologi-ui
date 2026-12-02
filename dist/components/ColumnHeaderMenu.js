"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import {
  useCallback,
  useId,
  useRef,
  useState
} from "react";
import {
  activeColumnSortLabel,
  anyColumnFilterActive,
  columnFilterSummary,
  nextColumnSortDir
} from "../lib/column-header.js";
import { ColumnHeaderMenuPanel } from "./column-header-menu-panel.js";
const JUSTIFY = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end"
};
function ColumnSortArrow({ dir, label }) {
  if (!dir) {
    return /* @__PURE__ */ jsx(
      "span",
      {
        className: "text-[11px] leading-none text-gray-300 opacity-0 transition-opacity group-hover/ch:opacity-100",
        "aria-hidden": true,
        children: "\u2195"
      }
    );
  }
  return /* @__PURE__ */ jsx("span", { className: "text-[11px] font-semibold leading-none text-[var(--sb-accent-bg)]", title: label ?? void 0, "aria-hidden": true, children: dir === "asc" ? "\u2191" : "\u2193" });
}
function FunnelMark({ title }) {
  return /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 text-[var(--sb-accent-bg)]", title, "aria-hidden": true, children: /* @__PURE__ */ jsx("svg", { className: "h-3 w-3", viewBox: "0 0 24 24", fill: "currentColor", children: /* @__PURE__ */ jsx("path", { d: "M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .78 1.63L14 14.1V19a1 1 0 0 1-.55.9l-3 1.5A1 1 0 0 1 9 20.5v-6.4L3.22 5.63A1 1 0 0 1 3 5z" }) }) });
}
function ColumnHeaderCell({
  label,
  labelText,
  labelExtra,
  sort,
  sortUnavailableReason,
  presets,
  variant,
  filters,
  move,
  onHide,
  onOpenDisplaySettings,
  onResetWidth,
  align = "center",
  title
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelId = useId();
  const hasFilters = Boolean(filters && filters.length > 0);
  const hasMenu = Boolean(
    sort || sortUnavailableReason || variant || hasFilters || move || onHide || onOpenDisplaySettings || onResetWidth || presets && presets.length > 0
  );
  const activeLabel = activeColumnSortLabel(sort);
  const filterActive = anyColumnFilterActive(filters);
  const filterSummary = filterActive ? (filters ?? []).map(columnFilterSummary).filter((s) => Boolean(s)).join(" / ") : "";
  const toggleSort = useCallback(() => {
    if (!sort) return;
    const next = nextColumnSortDir(sort);
    if (next) sort.onSort(next);
    else sort.onClear();
  }, [sort]);
  const labelNode = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "truncate", children: label }),
    labelExtra
  ] });
  const firstLabel = sort ? sort.labels[nextColumnSortDir({ ...sort, dir: null }) ?? "asc"] : "";
  return /* @__PURE__ */ jsxs("span", { className: `group/ch flex w-full min-w-0 items-center gap-0.5 ${JUSTIFY[align]}`, children: [
    sort ? /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: toggleSort,
        className: "inline-flex min-w-0 items-center gap-1 hover:text-gray-700",
        title: activeLabel ? `${labelText}: ${activeLabel}\uFF08\u30AF\u30EA\u30C3\u30AF\u3067\u5207\u308A\u66FF\u3048\uFF09` : `${title ?? labelText}\uFF08\u30AF\u30EA\u30C3\u30AF\u3067${firstLabel}\uFF09`,
        "aria-label": activeLabel ? `${labelText}\u3001\u73FE\u5728 ${activeLabel}` : `${labelText}\u3067\u4E26\u3073\u66FF\u3048`,
        children: [
          labelNode,
          /* @__PURE__ */ jsx(ColumnSortArrow, { dir: sort.dir, label: activeLabel })
        ]
      }
    ) : /* @__PURE__ */ jsx("span", { className: "inline-flex min-w-0 items-center gap-1", title, children: labelNode }),
    filterActive && /* @__PURE__ */ jsx(FunnelMark, { title: `\u7D5E\u308A\u8FBC\u307F\u4E2D: ${filterSummary}` }),
    hasMenu && /* @__PURE__ */ jsx(
      "button",
      {
        ref: triggerRef,
        type: "button",
        onClick: () => setOpen((value) => !value),
        "aria-haspopup": hasFilters ? "dialog" : "menu",
        "aria-expanded": open,
        "aria-controls": open ? panelId : void 0,
        "aria-label": `${labelText}\u5217\u306E\u30E1\u30CB\u30E5\u30FC`,
        title: `${labelText}\u5217\u306E\u30E1\u30CB\u30E5\u30FC\uFF08\u4E26\u3073\u66FF\u3048\u30FB\u7D5E\u308A\u8FBC\u307F\u30FB\u8868\u793A\uFF09`,
        className: `inline-flex h-5 w-4 shrink-0 items-center justify-center rounded text-gray-400 transition-opacity hover:bg-gray-100 hover:text-gray-700 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--sb-accent-bg)] group-hover/ch:opacity-100 ${open ? "bg-gray-100 text-gray-700 opacity-100" : "opacity-0"}`,
        children: /* @__PURE__ */ jsxs("svg", { className: "h-3.5 w-3.5", viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true, children: [
          /* @__PURE__ */ jsx("circle", { cx: "12", cy: "5", r: "1.6" }),
          /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "1.6" }),
          /* @__PURE__ */ jsx("circle", { cx: "12", cy: "19", r: "1.6" })
        ] })
      }
    ),
    open && /* @__PURE__ */ jsx(
      ColumnHeaderMenuPanel,
      {
        id: panelId,
        anchorRef: triggerRef,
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
        onClose: () => {
          setOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }
      }
    )
  ] });
}
export {
  ColumnHeaderCell
};
//# sourceMappingURL=ColumnHeaderMenu.js.map