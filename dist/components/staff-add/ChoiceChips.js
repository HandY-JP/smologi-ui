"use client";
import { jsx } from "react/jsx-runtime";
import { TEXT } from "../../lib/typography.js";
function ChoiceChips({
  ariaLabel,
  value,
  options,
  onChange,
  disabled = false
}) {
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": ariaLabel, className: "flex flex-wrap gap-1.5 sm:gap-2", children: options.map((option) => {
    const on = option.value === value;
    return /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-pressed": on,
        disabled,
        onClick: () => onChange(option.value),
        className: `inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-full border px-2.5 ${TEXT.label} font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-[14px] ${on ? "border-[var(--sb-accent-bg)] bg-[var(--accent-subtle)] text-[var(--sb-accent-bg)]" : "border-[rgb(var(--line))] bg-[rgb(var(--surface))] text-[rgb(var(--ink-muted))] hover:bg-[rgb(var(--surface-subtle))]"}`,
        children: option.label
      },
      option.value
    );
  }) });
}
export {
  ChoiceChips
};
//# sourceMappingURL=ChoiceChips.js.map