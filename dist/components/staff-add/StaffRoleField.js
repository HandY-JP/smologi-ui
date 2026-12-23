"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { TEXT } from "../../lib/typography.js";
import { ChoiceChips } from "./ChoiceChips.js";
function StaffRoleField({
  roles,
  value,
  onChange,
  disabled,
  label = "\u6A29\u9650"
}) {
  const hint = roles.find((role) => role.value === value)?.hint;
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("p", { className: `mb-1 ${TEXT.label} font-medium text-[rgb(var(--ink))]`, children: label }),
    /* @__PURE__ */ jsx(ChoiceChips, { ariaLabel: label, value, options: roles, onChange, disabled }),
    hint && /* @__PURE__ */ jsx("p", { className: `mt-1 ${TEXT.note} text-[rgb(var(--ink-muted))]`, children: hint })
  ] });
}
export {
  StaffRoleField
};
//# sourceMappingURL=StaffRoleField.js.map