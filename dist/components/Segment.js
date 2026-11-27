"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { nextTabIndex, tabBadgeText, tabKeyMove } from "../lib/tab-keys.js";
const SIZE_CLASS = { sm: "sm-segment-sm", md: "sm-segment-md", lg: "sm-segment-lg" };
const TONE_CLASS = { soft: "sm-segment-soft", solid: "sm-segment-solid" };
function segmentClass({
  size = "md",
  tone = "soft",
  fullWidth = false,
  className
} = {}) {
  return ["sm-segment", SIZE_CLASS[size], TONE_CLASS[tone], fullWidth ? "sm-segment-full" : "", className ?? ""].filter(Boolean).join(" ");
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
  id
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
      className: segmentClass({ size, tone, fullWidth, className }),
      style: fullWidth ? { gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))` } : void 0,
      children: options.map((option, index) => {
        const on = option.value === value;
        const badge = tabBadgeText(option.badge);
        return /* @__PURE__ */ jsxs(
          "button",
          {
            ref: (el) => {
              refs.current[index] = el;
            },
            type: "button",
            role: asGroup ? void 0 : "tab",
            "aria-selected": asGroup ? void 0 : on,
            "aria-pressed": asGroup ? on : void 0,
            tabIndex: asGroup ? void 0 : index === entryIndex ? 0 : -1,
            disabled: disabled || option.disabled,
            title: option.title,
            onClick: () => {
              if (!on) onChange(option.value);
            },
            onKeyDown: (event) => onKeyDown(event, index),
            className: `sm-segment-opt${on ? " is-on" : ""}`,
            children: [
              /* @__PURE__ */ jsx("span", { className: "sm-segment-label", children: option.label }),
              badge && /* @__PURE__ */ jsx("span", { className: "sm-segment-badge", children: badge })
            ]
          },
          option.value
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