"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { filterDateRangeError } from "../lib/filter-controls.js";
function FilterSection({
  title,
  first = false,
  active = false,
  columns = 1,
  children
}) {
  return /* @__PURE__ */ jsxs("section", { className: first ? "" : "border-t border-[rgb(var(--line))] pt-3", children: [
    /* @__PURE__ */ jsxs("h3", { className: "mb-2 flex items-center gap-1.5 text-[11px] leading-[16px] font-semibold tracking-wide text-[rgb(var(--ink-muted))]", children: [
      /* @__PURE__ */ jsx("span", { children: title }),
      active && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--search-accent)]",
            "aria-hidden": true
          }
        ),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: "\u9069\u7528\u4E2D\u306E\u6761\u4EF6\u304C\u3042\u308A\u307E\u3059" })
      ] })
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: columns === 2 ? "grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] items-start gap-x-4 gap-y-3" : "space-y-3",
        children
      }
    )
  ] });
}
function FilterChipToggle({
  label,
  pressed,
  onToggle,
  title
}) {
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      onClick: onToggle,
      "aria-pressed": pressed,
      title,
      className: `inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] leading-[18px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--search-accent)] ${pressed ? "border-[var(--search-accent)] bg-[var(--search-accent)] text-white shadow-sm" : "border-[rgb(var(--line))] bg-[rgb(var(--surface))] text-[rgb(var(--ink-muted))] hover:border-[rgb(var(--line-strong))] hover:bg-[rgb(var(--surface-subtle))] hover:text-[rgb(var(--ink))]"}`,
      children: label
    }
  );
}
function FilterChipGroup({
  label,
  children,
  ariaLabel
}) {
  return /* @__PURE__ */ jsxs("div", { children: [
    label && /* @__PURE__ */ jsx("div", { className: "mb-1.5 text-[12px] leading-[18px] font-medium text-[rgb(var(--ink-muted))]", children: label }),
    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5", role: "group", "aria-label": ariaLabel ?? label, children })
  ] });
}
function FilterField({
  label,
  hint,
  children,
  span = 1
}) {
  return /* @__PURE__ */ jsxs("div", { className: span === 2 ? "sm:col-span-2" : void 0, children: [
    /* @__PURE__ */ jsx("span", { className: "mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]", children: label }),
    children,
    hint && /* @__PURE__ */ jsx("p", { className: "mt-1 text-[11px] leading-[16px] text-[rgb(var(--ink-muted))]", children: hint })
  ] });
}
const FILTER_INPUT_CLASS = "sm-touch-text w-full rounded-md border border-[rgb(var(--line-strong))] bg-[rgb(var(--surface))] px-2 py-2 text-[14px] leading-[22px] text-[rgb(var(--ink))] focus:outline-none focus:ring-1 focus:ring-[var(--sb-accent-bg)]";
function FilterSelect({
  label,
  value,
  onChange,
  options
}) {
  return /* @__PURE__ */ jsxs("label", { className: "block", children: [
    /* @__PURE__ */ jsx("span", { className: "mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]", children: label }),
    /* @__PURE__ */ jsx("select", { value, onChange: (event) => onChange(event.target.value), className: FILTER_INPUT_CLASS, children: options.map((option) => /* @__PURE__ */ jsx("option", { value: option.value, children: option.label }, option.value)) })
  ] });
}
function FilterCheckbox({
  label,
  checked,
  onChange,
  tone = "accent"
}) {
  const toneClass = tone === "rose" ? "text-[rgb(var(--danger-ink))] focus:ring-[rgb(var(--danger-solid))]" : tone === "gray" ? "text-[rgb(var(--ink-muted))] focus:ring-gray-500" : "text-[var(--sb-accent-bg)] focus:ring-[var(--sb-accent-bg)]";
  return /* @__PURE__ */ jsxs("label", { className: "flex cursor-pointer items-center gap-2 text-[12px] leading-[18px] text-[rgb(var(--ink))]", children: [
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "checkbox",
        checked,
        onChange: (event) => onChange(event.target.checked),
        className: `h-4 w-4 rounded border-[rgb(var(--line-strong))] ${toneClass}`
      }
    ),
    label
  ] });
}
function FilterDateRange({
  label,
  from,
  to,
  onChangeFrom,
  onChangeTo,
  fromLabel = "\u958B\u59CB\u65E5",
  toLabel = "\u7D42\u4E86\u65E5"
}) {
  const error = filterDateRangeError(from, to);
  return /* @__PURE__ */ jsxs("div", { className: "sm:col-span-2", children: [
    label && /* @__PURE__ */ jsx("p", { className: "mb-1 text-[12px] leading-[18px] font-semibold text-[rgb(var(--ink-muted))]", children: label }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
      /* @__PURE__ */ jsxs("label", { children: [
        /* @__PURE__ */ jsx("span", { className: "mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]", children: fromLabel }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "date",
            value: from,
            onChange: (event) => onChangeFrom(event.target.value),
            "aria-label": label ? `${label}\u306E${fromLabel}` : fromLabel,
            "aria-invalid": error ? true : void 0,
            className: FILTER_INPUT_CLASS
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("label", { children: [
        /* @__PURE__ */ jsx("span", { className: "mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]", children: toLabel }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "date",
            value: to,
            onChange: (event) => onChangeTo(event.target.value),
            "aria-label": label ? `${label}\u306E${toLabel}` : toLabel,
            "aria-invalid": error ? true : void 0,
            className: FILTER_INPUT_CLASS
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ jsx("p", { className: "mt-1 text-[12px] leading-[18px] text-[rgb(var(--danger-ink))]", children: error })
  ] });
}
export {
  FilterCheckbox,
  FilterChipGroup,
  FilterChipToggle,
  FilterDateRange,
  FilterField,
  FilterSection,
  FilterSelect
};
//# sourceMappingURL=filter-fields.js.map