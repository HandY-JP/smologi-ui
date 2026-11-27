import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { tabBadgeText } from "../lib/tab-keys.js";
function TabLabel({ label, shortLabel, className }) {
  if (shortLabel == null) return /* @__PURE__ */ jsx("span", { className, children: label });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: `${className} sm-tab-full`, children: label }),
    /* @__PURE__ */ jsx("span", { className: `${className} sm-tab-short`, "aria-hidden": "true", children: shortLabel })
  ] });
}
function TabBadgeView({ badge, max, className }) {
  if (badge == null) return null;
  if (typeof badge === "number") {
    const text = tabBadgeText(badge, max);
    return text ? /* @__PURE__ */ jsx("span", { className, children: text }) : null;
  }
  return /* @__PURE__ */ jsx("span", { className: `${className}${badge.tone === "danger" ? " is-danger" : ""}`, children: badge.text });
}
function tabAriaLabel(ariaLabel, badge, max) {
  if (!ariaLabel) return void 0;
  const extra = typeof badge === "number" ? tabBadgeText(badge, max) : badge && typeof badge.text === "string" ? badge.text : null;
  return extra ? `${ariaLabel} ${extra}` : ariaLabel;
}
export {
  TabBadgeView,
  TabLabel,
  tabAriaLabel
};
//# sourceMappingURL=tab-parts.js.map