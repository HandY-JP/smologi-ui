"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createElement } from "react";
import { useEffect, useRef } from "react";
import { nextTabIndex, tabKeyMove } from "../lib/tab-keys.js";
import { TabBadgeView, TabLabel, tabAriaLabel } from "./tab-parts.js";
function subTabId(prefix, value) {
  return `${prefix}-tab-${value}`;
}
const SIZE_CLASS = { sm: "sm-subtabs-sm", md: "sm-subtabs-md", lg: "sm-subtabs-lg" };
function defaultRenderLink({ children, ...props }) {
  return /* @__PURE__ */ jsx("a", { ...props, children });
}
function SubTabs({
  ariaLabel,
  value,
  tabs,
  onChange,
  renderLink = defaultRenderLink,
  size = "md",
  scrollIntoViewOnChange = false,
  trailing,
  bordered = true,
  panelId,
  idPrefix,
  selectedTone = "accent",
  underline = "full",
  className,
  underlineOffset = "edge",
  weight = "medium",
  badgeMax = 999,
  onReselect
}) {
  const refs = useRef([]);
  const isNav = tabs.some((t) => t.href);
  const prefix = idPrefix ?? panelId;
  const selectedIndex = tabs.findIndex((t) => t.value === value);
  const entryIndex = selectedIndex >= 0 && !tabs[selectedIndex]?.disabled ? selectedIndex : nextTabIndex(tabs, -1, "next");
  useEffect(() => {
    if (!scrollIntoViewOnChange || selectedIndex < 0) return;
    refs.current[selectedIndex]?.scrollIntoView?.({ inline: "nearest", block: "nearest" });
  }, [scrollIntoViewOnChange, selectedIndex]);
  const onKeyDown = (event, index) => {
    if (isNav) return;
    const move = tabKeyMove(event.key);
    if (!move) return;
    const next = nextTabIndex(tabs, index, move);
    if (next < 0) return;
    event.preventDefault();
    refs.current[next]?.focus();
    const tab = tabs[next];
    if (tab && tab.value !== value) onChange?.(tab.value);
  };
  const rootClass = [
    "sm-subtabs",
    SIZE_CLASS[size],
    bordered ? "sm-subtabs-bordered" : "",
    selectedTone === "ink" ? "sm-subtabs-ink" : "",
    underline === "inset" ? "sm-subtabs-inset" : "",
    underlineOffset === "raised" ? "sm-subtabs-raised" : "",
    weight === "semibold" ? "sm-subtabs-semibold" : "",
    className ?? ""
  ].filter(Boolean).join(" ");
  const items = tabs.map((tab, index) => {
    const on = tab.value === value;
    const content = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(TabLabel, { label: tab.label, shortLabel: tab.shortLabel, className: "sm-subtabs-label" }),
      /* @__PURE__ */ jsx(TabBadgeView, { badge: tab.badge, max: badgeMax, className: "sm-subtabs-badge" }),
      tab.attention && /* @__PURE__ */ jsx("span", { className: "sm-subtabs-dot", role: "img", "aria-label": "\u8981\u5BFE\u5FDC", title: "\u8981\u5BFE\u5FDC" })
    ] });
    const cls = `sm-subtabs-tab${on ? " is-on" : ""}${tab.disabled ? " is-disabled" : ""}${tab.dimmed ? " is-dimmed" : ""}`;
    const ariaName = tabAriaLabel(tab.ariaLabel, tab.badge, badgeMax);
    if (tab.href && !tab.disabled) {
      const linkProps = {
        ...tab.data,
        href: tab.href,
        className: cls,
        children: content,
        "aria-current": on ? "page" : void 0,
        title: tab.title
      };
      if (tab.id) linkProps.id = tab.id;
      if (ariaName) linkProps["aria-label"] = ariaName;
      return /* @__PURE__ */ jsx("span", { ref: (el) => {
        refs.current[index] = el;
      }, className: "sm-subtabs-item", children: renderLink(linkProps) }, tab.value);
    }
    return /* @__PURE__ */ createElement(
      "button",
      {
        ...tab.data,
        key: tab.value,
        ref: (el) => {
          refs.current[index] = el;
        },
        id: tab.id ?? (!isNav && prefix ? subTabId(prefix, tab.value) : void 0),
        type: "button",
        "aria-label": ariaName,
        role: isNav ? void 0 : "tab",
        "aria-selected": isNav ? void 0 : on,
        "aria-pressed": isNav ? on : void 0,
        "aria-controls": !isNav ? tab.panelId ?? panelId : void 0,
        tabIndex: isNav ? void 0 : index === entryIndex ? 0 : -1,
        disabled: tab.disabled,
        title: tab.title,
        onClick: () => {
          if (!on) onChange?.(tab.value);
          else onReselect?.(tab.value);
        },
        onKeyDown: (event) => onKeyDown(event, index),
        className: cls
      },
      content
    );
  });
  return /* @__PURE__ */ jsxs("div", { className: rootClass, children: [
    isNav ? /* @__PURE__ */ jsx("nav", { "aria-label": ariaLabel, className: "sm-subtabs-list", children: items }) : /* @__PURE__ */ jsx("div", { role: "tablist", "aria-label": ariaLabel, className: "sm-subtabs-list", children: items }),
    trailing && /* @__PURE__ */ jsx("div", { className: "sm-subtabs-trailing", children: trailing })
  ] });
}
export {
  SubTabs,
  subTabId
};
//# sourceMappingURL=SubTabs.js.map