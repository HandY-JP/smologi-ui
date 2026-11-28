"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
const DOTS = /* @__PURE__ */ jsxs("svg", { className: "sm-viewtab-icon", viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true, children: [
  /* @__PURE__ */ jsx("circle", { cx: "5", cy: "12", r: "1.8" }),
  /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "1.8" }),
  /* @__PURE__ */ jsx("circle", { cx: "19", cy: "12", r: "1.8" })
] });
function ViewTabButton({
  tab,
  on,
  dirty,
  small,
  isDefault,
  menu,
  renaming,
  nameMaxLength,
  onSelect,
  onRenameEnd,
  drag
}) {
  const [text, setText] = useState(tab.label.slice(0, nameMaxLength));
  useEffect(() => {
    if (renaming) setText(tab.label.slice(0, nameMaxLength));
  }, [renaming, tab.label, nameMaxLength]);
  const cls = `sb-stage-tab sm-viewtab${small ? " sm-viewtab-sm" : ""}${on ? " current" : ""}`;
  const title = isDefault ? `${tab.title ?? tab.label}\uFF08\u6700\u521D\u306B\u958B\u304F\u8868\u793A\uFF09` : tab.title ?? tab.label;
  if (renaming) {
    return /* @__PURE__ */ jsx("span", { className: `${cls} current`, children: /* @__PURE__ */ jsx(
      "input",
      {
        type: "text",
        value: text,
        maxLength: nameMaxLength,
        autoFocus: true,
        onFocus: (event) => event.currentTarget.select(),
        onChange: (event) => setText(event.target.value),
        onBlur: () => onRenameEnd(text),
        onKeyDown: (event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.blur();
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onRenameEnd(null);
          }
        },
        "aria-label": "\u65B0\u3057\u3044\u30D3\u30E5\u30FC\u540D",
        className: "sm-viewtab-rename"
      }
    ) });
  }
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    tab.dotClass && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: `sm-viewtab-dot ${tab.dotClass}` }),
    tab.label,
    tab.count != null && /* @__PURE__ */ jsx("span", { className: "sm-viewtab-count", children: tab.count > 999 ? "999+" : tab.count.toLocaleString() }),
    isDefault && /* @__PURE__ */ jsx("svg", { className: "sm-viewtab-default", viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { d: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" }) }),
    on && dirty && /* @__PURE__ */ jsx("span", { title: "\u7D5E\u308A\u8FBC\u307F\u3092\u5909\u3048\u3066\u3044\u307E\u3059", className: "sm-viewtab-dirty", children: /* @__PURE__ */ jsx("span", { className: "sm-sr-only", children: "\uFF08\u7D5E\u308A\u8FBC\u307F\u3092\u5909\u3048\u3066\u3044\u307E\u3059\uFF09" }) })
  ] });
  if (on && menu) {
    return /* @__PURE__ */ jsxs("span", { className: `${cls} sm-viewtab-hasmenu`, title, ...drag, children: [
      /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": true, onClick: onSelect, className: "sm-viewtab-label", children: inner }),
      /* @__PURE__ */ jsx(
        "button",
        {
          ref: menu.anchorRef,
          type: "button",
          "aria-label": `\u30D3\u30E5\u30FC\u300C${tab.label}\u300D\u306E\u64CD\u4F5C`,
          "aria-haspopup": "menu",
          "aria-expanded": menu.open,
          onClick: menu.onToggle,
          className: `sm-viewtab-more${menu.open ? " is-open" : ""}`,
          children: DOTS
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      "aria-pressed": on,
      title,
      onClick: onSelect,
      onMouseEnter: tab.onPrefetch,
      onFocus: tab.onPrefetch,
      className: cls,
      ...drag,
      children: inner
    }
  );
}
export {
  ViewTabButton
};
//# sourceMappingURL=ViewTabButton.js.map