"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
const ROW_MENU_COLORS = {
  bg: "var(--sb-row-menu-bg, var(--sb-popover-bg, rgb(var(--surface, 255 255 255))))",
  line: "var(--sb-row-menu-line, var(--sb-popover-line, rgb(var(--line, 229 231 235))))",
  ink: "var(--sb-row-menu-ink, var(--sb-popover-ink, rgb(var(--ink, 31 41 55))))",
  muted: "var(--sb-row-menu-muted, var(--sb-popover-muted, rgb(var(--ink-muted, 107 114 128))))",
  faint: "var(--sb-row-menu-faint, rgb(var(--ink-faint, 156 163 175)))",
  hover: "var(--sb-row-menu-hover, var(--sb-popover-hover, rgb(var(--surface-subtle, 243 244 246))))",
  danger: "var(--sb-row-menu-danger, rgb(var(--danger-ink, 185 28 28)))",
  dangerBg: "var(--sb-row-menu-danger-bg, rgb(var(--danger-soft, 254 236 236)))",
  shadow: "var(--sb-row-menu-shadow, 0 22px 50px -14px rgba(15, 23, 42, 0.35), 0 4px 12px -4px rgba(15, 23, 42, 0.12))"
};
const ITEM_CLASS = "grid w-full grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[13px] leading-[20px] transition-colors focus:outline-none";
function RowContextMenuRow({
  item,
  active,
  onHover,
  onActivate,
  onLinkClick,
  registerRef
}) {
  if (item.kind === "separator") {
    return /* @__PURE__ */ jsx("div", { role: "separator", className: "mx-1 my-[5px] border-t", style: { borderColor: ROW_MENU_COLORS.line } });
  }
  if (item.kind === "header") {
    return /* @__PURE__ */ jsx(
      "div",
      {
        role: "presentation",
        className: "truncate px-2.5 py-1.5 text-[11px] leading-[16px] font-semibold",
        style: { color: ROW_MENU_COLORS.muted },
        children: item.label
      }
    );
  }
  const disabled = item.kind === "action" && Boolean(item.disabled);
  const reason = item.kind === "action" && disabled ? item.disabledReason : void 0;
  const danger = item.kind === "action" && Boolean(item.danger) && !disabled;
  const style = {
    color: disabled ? ROW_MENU_COLORS.faint : danger ? ROW_MENU_COLORS.danger : ROW_MENU_COLORS.ink,
    backgroundColor: active && !disabled ? danger ? ROW_MENU_COLORS.dangerBg : ROW_MENU_COLORS.hover : void 0,
    cursor: disabled ? "not-allowed" : void 0
  };
  const iconColor = disabled ? ROW_MENU_COLORS.faint : danger ? ROW_MENU_COLORS.danger : ROW_MENU_COLORS.muted;
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "flex h-4 w-4 items-center justify-center", style: { color: iconColor }, "aria-hidden": "true", children: item.icon ?? null }),
    /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("span", { className: `block truncate ${item.emphasis ? "font-semibold" : "font-medium"}`, children: item.label }),
      reason ? /* @__PURE__ */ jsx("span", { className: "block whitespace-normal text-[11px] leading-[15px] font-normal", style: { color: ROW_MENU_COLORS.faint }, children: reason }) : null
    ] }),
    /* @__PURE__ */ jsx("span", { className: "text-[11px] leading-[16px]", style: { color: ROW_MENU_COLORS.faint }, "aria-hidden": "true", children: item.kind === "link" && item.newTab ? "\u2197" : null })
  ] });
  const shared = {
    role: "menuitem",
    tabIndex: active ? 0 : -1,
    title: reason,
    "aria-disabled": disabled || void 0,
    className: ITEM_CLASS,
    style,
    onMouseEnter: onHover
  };
  if (item.kind === "link") {
    return /* @__PURE__ */ jsx(
      "a",
      {
        ...shared,
        ref: registerRef,
        href: item.href,
        target: item.newTab ? "_blank" : void 0,
        rel: item.newTab ? "noopener noreferrer" : void 0,
        download: item.download ? "" : void 0,
        onClick: onLinkClick,
        children: body
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "button",
    {
      ...shared,
      ref: registerRef,
      type: "button",
      onClick: () => {
        if (!disabled) onActivate();
      },
      children: body
    }
  );
}
export {
  ROW_MENU_COLORS,
  RowContextMenuRow
};
//# sourceMappingURL=RowContextMenuRow.js.map