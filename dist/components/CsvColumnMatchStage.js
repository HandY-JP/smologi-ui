"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { duplicateFieldKeys } from "../lib/csv-import/column-plan.js";
import { TEXT, WEIGHT } from "../lib/typography.js";
import { SearchableSelect } from "./SearchableSelect.js";
function missingRequiredFieldKeys(fields, plan) {
  const assigned = new Set(plan.map((entry) => entry.fieldKey).filter(Boolean));
  return fields.filter((field) => field.required && !assigned.has(field.key)).map((field) => field.key);
}
function isCsvColumnPlanReady(fields, plan) {
  return missingRequiredFieldKeys(fields, plan).length === 0 && duplicateFieldKeys([...plan]).length === 0;
}
function CsvColumnMatchStage({ fields, plan, onChange, className = "" }) {
  const options = useMemo(
    () => fields.map((field) => ({ value: field.key, label: field.label, keywords: (field.aliases ?? []).join(" ") })),
    [fields]
  );
  const fieldByKey = useMemo(() => new Map(fields.map((field) => [field.key, field])), [fields]);
  const duplicates = new Set(duplicateFieldKeys([...plan]));
  const missing = missingRequiredFieldKeys(fields, plan);
  const assigned = plan.filter((entry) => entry.fieldKey);
  const unassigned = plan.filter((entry) => !entry.fieldKey);
  const renderRow = (entry) => {
    const field = entry.fieldKey ? fieldByKey.get(entry.fieldKey) : void 0;
    const duplicated = Boolean(entry.fieldKey && duplicates.has(entry.fieldKey));
    return /* @__PURE__ */ jsxs(
      "li",
      {
        className: `grid grid-cols-[minmax(0,1fr)_16px_minmax(0,240px)] items-center gap-3 border-b border-[var(--sb-border)] px-4 py-2.5 ${duplicated ? "bg-[rgb(var(--danger-soft))]" : ""}`,
        children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("p", { className: `truncate ${TEXT.body} ${WEIGHT.medium} text-[var(--sb-heading)]`, children: entry.header || `${entry.index + 1}\u5217\u76EE` }),
            /* @__PURE__ */ jsx("p", { className: `truncate ${TEXT.note} text-[var(--sb-label)]`, children: entry.samples.length > 0 ? entry.samples.join(", ") : "\uFF08\u30C7\u30FC\u30BF\u306A\u3057\uFF09" })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "text-center text-[var(--sb-label)]", "aria-hidden": true, children: "\u2192" }),
          /* @__PURE__ */ jsx(
            SearchableSelect,
            {
              options,
              value: entry.fieldKey,
              onChange: (value) => onChange(entry.index, value),
              placeholder: "\u53D6\u308A\u8FBC\u307E\u306A\u3044",
              searchPlaceholder: "\u9805\u76EE\u3092\u63A2\u3059",
              leadingOptions: [{ value: "", label: "\u53D6\u308A\u8FBC\u307E\u306A\u3044" }],
              ariaLabel: `${entry.header || `${entry.index + 1}\u5217\u76EE`} \u306E\u53D6\u308A\u8FBC\u307F\u5148`,
              className: "w-full"
            }
          ),
          duplicated ? /* @__PURE__ */ jsxs("p", { className: `col-span-full ${TEXT.note} ${WEIGHT.strong} text-[rgb(var(--danger-ink))]`, children: [
            "\u307B\u304B\u306E\u5217\u3082\u300C",
            field?.label ?? entry.fieldKey,
            "\u300D\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u3059\u3002\u3069\u3061\u3089\u304B\u3092\u300C\u53D6\u308A\u8FBC\u307E\u306A\u3044\u300D\u306B\u3057\u3066\u304F\u3060\u3055\u3044"
          ] }) : field?.hint ? /* @__PURE__ */ jsx("p", { className: `col-span-full ${TEXT.note} text-[var(--sb-label)]`, children: field.hint }) : null
        ]
      },
      entry.index
    );
  };
  return /* @__PURE__ */ jsxs("div", { className, children: [
    /* @__PURE__ */ jsx("p", { className: `px-4 pb-1 pt-2 ${TEXT.meta} ${WEIGHT.strong} text-[var(--sb-label)]`, children: "CSV\u306E\u5217 \u2192 \u53D6\u308A\u8FBC\u307F\u5148" }),
    /* @__PURE__ */ jsx("ul", { children: assigned.map(renderRow) }),
    missing.length > 0 ? /* @__PURE__ */ jsx("ul", { className: "px-4 py-2", children: missing.map((key) => /* @__PURE__ */ jsxs("li", { className: `${TEXT.note} ${WEIGHT.strong} text-[rgb(var(--danger-ink))]`, children: [
      "\u300C",
      fieldByKey.get(key)?.label ?? key,
      "\u300D\u306B\u5BFE\u5FDC\u3059\u308B\u5217\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044"
    ] }, key)) }) : null,
    unassigned.length > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("p", { className: `px-4 pb-1 pt-5 ${TEXT.meta} ${WEIGHT.strong} text-[var(--sb-label)]`, children: [
        "\u53D6\u308A\u8FBC\u307E\u306A\u3044\u5217\uFF08",
        unassigned.length,
        "\uFF09"
      ] }),
      /* @__PURE__ */ jsx("ul", { children: unassigned.map(renderRow) })
    ] }) : null
  ] });
}
export {
  CsvColumnMatchStage,
  isCsvColumnPlanReady,
  missingRequiredFieldKeys
};
//# sourceMappingURL=CsvColumnMatchStage.js.map
