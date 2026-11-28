"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment } from "react";
import { POPOVER_CLASS } from "./anchored-popover.js";
function ViewTabMenu({
  label,
  items,
  onPick,
  panelRef,
  style,
  width
}) {
  return /* @__PURE__ */ jsx("div", { ref: panelRef, role: "menu", "aria-label": label, className: `${POPOVER_CLASS} sm-viewmenu sm-viewmenu-actions`, style: { ...style, width }, children: items.map((item) => /* @__PURE__ */ jsxs(Fragment, { children: [
    item.separatorBefore && /* @__PURE__ */ jsx("hr", { className: "sm-viewmenu-rule" }),
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        role: "menuitem",
        disabled: item.disabled,
        onClick: () => onPick(item),
        className: `sm-viewmenu-item${item.emphasized ? " is-emphasized" : ""}${item.danger ? " is-danger" : ""}`,
        children: item.label
      }
    )
  ] }, item.key)) });
}
export {
  ViewTabMenu
};
//# sourceMappingURL=ViewTabMenu.js.map