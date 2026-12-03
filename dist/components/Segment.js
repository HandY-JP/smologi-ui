"use client";
import { jsx } from "react/jsx-runtime";
import { createElement } from "react";
import { useRef } from "react";
import { nextTabIndex, tabKeyMove } from "../lib/tab-keys.js";
import { TabBadgeView, TabLabel, tabAriaLabel } from "./tab-parts.js";
const SIZE_CLASS = { sm: "sm-segment-sm", md: "sm-segment-md", lg: "sm-segment-lg" };
const TONE_CLASS = { soft: "sm-segment-soft", solid: "sm-segment-solid" };
function segmentClass({
  size = "md",
  tone = "soft",
  fullWidth = false,
  dense = false,
  selectedTone = "accent",
  className
} = {}) {
  return [
    "sm-segment",
    SIZE_CLASS[size],
    TONE_CLASS[tone],
    fullWidth ? "sm-segment-full" : "",
    dense ? "sm-segment-dense" : "",
    tone === "solid" && selectedTone === "ink" ? "sm-segment-ink" : "",
    className ?? ""
  ].filter(Boolean).join(" ");
}
function Segment({
  ariaLabel,
  value,
  options,
  onChange,
  size = "md",
  fullWidth = false,
  tone = "soft",
  asGroup = false,
  disabled = false,
  className,
  id,
  onReselect,
  badgeMax = 999,
  dense = false,
  selectedTone = "accent"
}) {
  const refs = useRef([]);
  const items = options.map((o) => ({ disabled: disabled || o.disabled }));
  const selectedIndex = options.findIndex((o) => o.value === value);
  const entryIndex = selectedIndex >= 0 && !items[selectedIndex]?.disabled ? selectedIndex : nextTabIndex(items, -1, "next");
  const onKeyDown = (event, index) => {
    if (asGroup) return;
    const move = tabKeyMove(event.key);
    if (!move) return;
    const next = nextTabIndex(items, index, move);
    if (next < 0) return;
    event.preventDefault();
    refs.current[next]?.focus();
    const option = options[next];
    if (option && option.value !== value) onChange(option.value);
  };
  return /* @__PURE__ */ jsx(
    "div",
    {
      id,
      role: asGroup ? "group" : "tablist",
      "aria-label": ariaLabel,
      className: segmentClass({ size, tone, fullWidth, dense, selectedTone, className }),
      style: fullWidth ? { gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(max-content, 1fr))` } : void 0,
      children: options.map((option, index) => {
        const on = option.value === value;
        return /* @__PURE__ */ createElement(
          "button",
          {
            ...option.data,
            key: option.value,
            ref: (el) => {
              refs.current[index] = el;
            },
            id: option.id,
            type: "button",
            "aria-label": tabAriaLabel(option.ariaLabel, option.badge, badgeMax),
            "aria-controls": option.panelId,
            role: asGroup ? void 0 : "tab",
            "aria-selected": asGroup ? void 0 : on,
            "aria-pressed": asGroup ? on : void 0,
            tabIndex: asGroup ? void 0 : index === entryIndex ? 0 : -1,
            disabled: disabled || option.disabled,
            title: option.title,
            onClick: () => {
              if (!on) onChange(option.value);
              else onReselect?.(option.value);
            },
            onKeyDown: (event) => onKeyDown(event, index),
            className: `sm-segment-opt${on ? " is-on" : ""}`
          },
          /* @__PURE__ */ jsx(TabLabel, { label: option.label, shortLabel: option.shortLabel, className: "sm-segment-label" }),
          /* @__PURE__ */ jsx(TabBadgeView, { badge: option.badge, max: badgeMax, className: "sm-segment-badge" })
        );
      })
    }
  );
}
export {
  Segment,
  segmentClass
};
//# sourceMappingURL=Segment.js.map