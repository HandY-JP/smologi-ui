"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import {
  columnDateRangeError,
  columnNumberRangeError,
  isColumnFilterActive,
  normalizeColumnNumberInput
} from "../lib/column-header.js";
const MENU_ITEM_CLASS = "flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] leading-5 text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent";
const MENU_SECTION_CLASS = "px-3 pb-0.5 pt-1.5 text-[11px] leading-[16px] font-semibold text-gray-400";
const MENU_SEPARATOR_CLASS = "my-1 border-t border-gray-100";
const FIELD_CLASS = "h-8 w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 text-[13px] leading-[20px] text-gray-700 placeholder:text-gray-400 focus:border-[var(--sb-accent-bg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";
const APPLY_BUTTON_CLASS = "inline-flex h-7 items-center rounded-md bg-[var(--sb-accent-bg)] px-2.5 text-[12px] leading-[18px] font-semibold text-[var(--accent-on)] hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-40";
function MenuCheck({ checked }) {
  return /* @__PURE__ */ jsx("span", { className: `w-3 shrink-0 text-center text-[11px] leading-[16px] ${checked ? "text-[var(--sb-accent-bg)]" : "text-transparent"}`, "aria-hidden": true, children: "\u2713" });
}
function ColumnFilterSection({ filter, heading, onClose }) {
  const active = isColumnFilterActive(filter);
  return /* @__PURE__ */ jsxs("div", { className: "pb-1", children: [
    /* @__PURE__ */ jsxs("div", { className: `${MENU_SECTION_CLASS} flex items-center gap-1`, children: [
      /* @__PURE__ */ jsx("span", { className: "truncate", children: heading }),
      active && /* @__PURE__ */ jsx("span", { className: "text-[var(--sb-accent-bg)]", "aria-label": "\u9069\u7528\u4E2D", children: "\u25CF" })
    ] }),
    filter.disabledReason ? /* @__PURE__ */ jsx("p", { className: "px-3 pb-1 text-[12px] leading-5 text-gray-400", children: filter.disabledReason }) : filter.kind === "text" ? /* @__PURE__ */ jsx(TextFilterField, { filter, onClose }) : filter.kind === "numberRange" ? /* @__PURE__ */ jsx(NumberRangeFilterField, { filter, onClose }) : filter.kind === "dateRange" ? /* @__PURE__ */ jsx(DateRangeFilterField, { filter, onClose }) : filter.kind === "enum" ? /* @__PURE__ */ jsx(EnumFilterField, { filter, onClose }) : /* @__PURE__ */ jsx(BooleanFilterField, { filter, onClose }),
    filter.hint && !filter.disabledReason && /* @__PURE__ */ jsx("p", { className: "px-3 pt-0.5 text-[11px] leading-4 text-gray-400", children: filter.hint })
  ] });
}
function TextFilterField({ filter, onClose }) {
  const [draft, setDraft] = useState(filter.value);
  const submit = (event) => {
    event.preventDefault();
    filter.onChange(draft.trim());
    onClose();
  };
  return /* @__PURE__ */ jsxs("form", { onSubmit: submit, className: "flex items-center gap-1.5 px-3 py-1", children: [
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "text",
        value: draft,
        onChange: (event) => setDraft(event.target.value),
        placeholder: filter.placeholder ?? "\u542B\u3080\u6587\u5B57",
        "aria-label": filter.label ?? "\u542B\u3080\u6587\u5B57",
        className: FIELD_CLASS
      }
    ),
    /* @__PURE__ */ jsx("button", { type: "submit", className: APPLY_BUTTON_CLASS, disabled: draft.trim() === filter.value.trim(), children: "\u9069\u7528" })
  ] });
}
function NumberRangeFilterField({ filter, onClose }) {
  const [min, setMin] = useState(filter.min);
  const [max, setMax] = useState(filter.max);
  const error = columnNumberRangeError(min, max);
  const unit = filter.unit ?? "";
  const prefix = (filter.unitPosition ?? (unit === "\xA5" ? "prefix" : "suffix")) === "prefix";
  const unchanged = min === filter.min && max === filter.max;
  const submit = (event) => {
    event.preventDefault();
    if (error) return;
    filter.onChange({ min, max });
    onClose();
  };
  const field = (value, set, placeholder) => /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-1", children: [
    unit && prefix && /* @__PURE__ */ jsx("span", { className: "text-[12px] leading-[18px] text-gray-500", children: unit }),
    /* @__PURE__ */ jsx(
      "input",
      {
        inputMode: filter.allowDecimal ? "decimal" : "numeric",
        value,
        onChange: (event) => set(normalizeColumnNumberInput(event.target.value, filter.allowDecimal)),
        placeholder,
        "aria-label": `${filter.label ?? ""}${placeholder}`,
        className: `${FIELD_CLASS} text-right tabular-nums`
      }
    ),
    unit && !prefix && /* @__PURE__ */ jsx("span", { className: "text-[12px] leading-[18px] text-gray-500", children: unit })
  ] });
  return /* @__PURE__ */ jsxs("form", { onSubmit: submit, className: "px-3 py-1", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
      field(min, setMin, "\u4E0B\u9650"),
      /* @__PURE__ */ jsx("span", { className: "text-[11px] leading-[16px] text-gray-400", children: "\u301C" }),
      field(max, setMax, "\u4E0A\u9650")
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-1.5 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "text-[11px] leading-[16px] text-red-600", role: error ? "alert" : void 0, children: error ?? "" }),
      /* @__PURE__ */ jsx("button", { type: "submit", className: APPLY_BUTTON_CLASS, disabled: Boolean(error) || unchanged, children: "\u9069\u7528" })
    ] })
  ] });
}
function DateRangeFilterField({ filter, onClose }) {
  const [from, setFrom] = useState(filter.from);
  const [to, setTo] = useState(filter.to);
  const error = columnDateRangeError(from, to);
  const unchanged = from === filter.from && to === filter.to;
  const submit = (event) => {
    event.preventDefault();
    if (error) return;
    filter.onChange({ from, to });
    onClose();
  };
  return /* @__PURE__ */ jsxs("form", { onSubmit: submit, className: "px-3 py-1", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("input", { type: "date", value: from, max: to || void 0, onChange: (event) => setFrom(event.target.value), "aria-label": `${filter.label ?? ""}\u958B\u59CB\u65E5`, className: FIELD_CLASS }),
      /* @__PURE__ */ jsx("span", { className: "text-[11px] leading-[16px] text-gray-400", children: "\u301C" }),
      /* @__PURE__ */ jsx("input", { type: "date", value: to, min: from || void 0, onChange: (event) => setTo(event.target.value), "aria-label": `${filter.label ?? ""}\u7D42\u4E86\u65E5`, className: FIELD_CLASS })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-1.5 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "text-[11px] leading-[16px] text-red-600", role: error ? "alert" : void 0, children: error ?? "" }),
      /* @__PURE__ */ jsx("button", { type: "submit", className: APPLY_BUTTON_CLASS, disabled: Boolean(error) || unchanged, children: "\u9069\u7528" })
    ] })
  ] });
}
function EnumFilterField({ filter, onClose }) {
  const multiple = filter.multiple !== false;
  const selected = new Set(filter.value);
  if (!multiple) {
    return /* @__PURE__ */ jsxs("div", { role: "group", "aria-label": filter.label ?? "\u3053\u306E\u5217\u3067\u7D5E\u308A\u8FBC\u307F", children: [
      /* @__PURE__ */ jsxs("button", { type: "button", role: "menuitemradio", "aria-checked": selected.size === 0, className: MENU_ITEM_CLASS, onClick: () => {
        filter.onChange([]);
        onClose();
      }, children: [
        /* @__PURE__ */ jsx(MenuCheck, { checked: selected.size === 0 }),
        /* @__PURE__ */ jsx("span", { className: "truncate", children: "\u3059\u3079\u3066" })
      ] }),
      filter.options.map((option) => /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          role: "menuitemradio",
          "aria-checked": selected.has(option.value),
          className: MENU_ITEM_CLASS,
          title: option.hint,
          onClick: () => {
            filter.onChange([option.value]);
            onClose();
          },
          children: [
            /* @__PURE__ */ jsx(MenuCheck, { checked: selected.has(option.value) }),
            /* @__PURE__ */ jsx("span", { className: "truncate", children: option.label })
          ]
        },
        option.value
      ))
    ] });
  }
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": filter.label ?? "\u3053\u306E\u5217\u3067\u7D5E\u308A\u8FBC\u307F", children: filter.options.map((option) => {
    const checked = selected.has(option.value);
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        role: "menuitemcheckbox",
        "aria-checked": checked,
        className: MENU_ITEM_CLASS,
        title: option.hint,
        onClick: () => {
          filter.onChange(checked ? filter.value.filter((v) => v !== option.value) : [...filter.value, option.value]);
        },
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: `flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border text-[11px] leading-none ${checked ? "border-[var(--sb-accent-bg)] bg-[var(--sb-accent-bg)] text-[var(--accent-on)]" : "border-gray-300 text-transparent"}`,
              "aria-hidden": true,
              children: "\u2713"
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "truncate", children: option.label })
        ]
      },
      option.value
    );
  }) });
}
function BooleanFilterField({ filter, onClose }) {
  const choices = [
    { value: null, label: "\u3059\u3079\u3066" },
    { value: true, label: filter.trueLabel },
    ...filter.falseLabel ? [{ value: false, label: filter.falseLabel }] : []
  ];
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": filter.label ?? "\u3053\u306E\u5217\u3067\u7D5E\u308A\u8FBC\u307F", children: choices.map((choice) => /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      role: "menuitemradio",
      "aria-checked": filter.value === choice.value,
      className: MENU_ITEM_CLASS,
      onClick: () => {
        filter.onChange(choice.value);
        onClose();
      },
      children: [
        /* @__PURE__ */ jsx(MenuCheck, { checked: filter.value === choice.value }),
        /* @__PURE__ */ jsx("span", { className: "truncate", children: choice.label })
      ]
    },
    String(choice.value)
  )) });
}
export {
  APPLY_BUTTON_CLASS,
  ColumnFilterSection,
  FIELD_CLASS,
  MENU_ITEM_CLASS,
  MENU_SECTION_CLASS,
  MENU_SEPARATOR_CLASS,
  MenuCheck
};
//# sourceMappingURL=column-header-menu-parts.js.map