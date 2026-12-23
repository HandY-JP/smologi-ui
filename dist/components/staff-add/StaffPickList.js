"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { TEXT } from "../../lib/typography.js";
import { Button, FIELD_CLASS } from "../Button.js";
import { TonePill } from "../TonePill.js";
import { filterStaffCandidates } from "./model.js";
const STATE_PILL = { joined: "\u767B\u9332\u6E08\u307F", stopped: "\u505C\u6B62\u4E2D" };
const NOTE_CLASS = `px-3 py-4 ${TEXT.body} text-[rgb(var(--ink-muted))]`;
function StaffPickList({
  candidates,
  loadError,
  onRetry,
  picked,
  onToggle,
  canInvite,
  disabled
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const shown = filterStaffCandidates(candidates ?? [], query);
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("label", { htmlFor: searchId, className: `mb-1 block ${TEXT.label} font-medium text-[rgb(var(--ink))]`, children: "\u30DD\u30FC\u30BF\u30EB\u306E\u30B9\u30BF\u30C3\u30D5" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        id: searchId,
        type: "search",
        className: `${FIELD_CLASS} w-full`,
        placeholder: "\u540D\u524D\u30FB\u30E1\u30FC\u30EB\u3067\u3055\u304C\u3059",
        value: query,
        onChange: (event) => setQuery(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter") event.preventDefault();
        }
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "mt-2 h-[204px] overflow-y-auto overscroll-contain rounded-[10px] border border-[rgb(var(--line))]", "aria-busy": candidates === null && !loadError, children: loadError ? /* @__PURE__ */ jsxs("div", { className: NOTE_CLASS, children: [
      /* @__PURE__ */ jsx("p", { role: "alert", children: loadError }),
      onRetry && /* @__PURE__ */ jsx(Button, { size: "sm", className: "mt-2", onClick: onRetry, children: "\u3082\u3046\u4E00\u5EA6\u8AAD\u307F\u8FBC\u3080" })
    ] }) : candidates === null ? /* @__PURE__ */ jsx("p", { className: NOTE_CLASS, children: "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026" }) : shown.length === 0 ? /* @__PURE__ */ jsx("p", { className: NOTE_CLASS, children: canInvite ? "\u30DD\u30FC\u30BF\u30EB\u306B\u3044\u307E\u305B\u3093\u3002\u300C\u30E1\u30FC\u30EB\u3067\u62DB\u5F85\u300D\u304B\u3089\u547C\u3079\u307E\u3059\u3002" : "\u30DD\u30FC\u30BF\u30EB\u306B\u3044\u307E\u305B\u3093\u3002\u4F1A\u793E\u7BA1\u7406\u8005\u306B\u8FFD\u52A0\u3092\u983C\u3093\u3067\u304F\u3060\u3055\u3044\u3002" }) : /* @__PURE__ */ jsx("ul", { className: "divide-y divide-[rgb(var(--line))]", children: shown.map((person) => {
      const open = person.state === "available";
      const checked = picked.has(person.id);
      return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", { className: `flex min-h-14 items-center gap-3 px-3 py-1.5 ${open ? "cursor-pointer" : ""} ${checked ? "bg-[var(--accent-subtle)]" : ""}`, children: [
        /* @__PURE__ */ jsx("input", { type: "checkbox", className: "h-5 w-5 shrink-0", checked, disabled: !open || disabled, onChange: () => onToggle(person.id) }),
        /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("span", { className: `block truncate ${TEXT.body} font-medium ${open ? "text-[rgb(var(--ink))]" : "text-[rgb(var(--ink-muted))]"}`, children: person.name || person.email }),
          person.name && /* @__PURE__ */ jsx("span", { className: `block truncate ${TEXT.note} text-[rgb(var(--ink-muted))]`, children: person.email })
        ] }),
        person.state !== "available" && /* @__PURE__ */ jsx(TonePill, { children: STATE_PILL[person.state] })
      ] }) }, person.id);
    }) }) })
  ] });
}
export {
  StaffPickList
};
//# sourceMappingURL=StaffPickList.js.map