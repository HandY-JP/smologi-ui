"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { SwitchKnob } from "./anchored-popover.js";
function ViewTabsAddMenu({
  recommended = [],
  onToggleRecommended,
  saved = [],
  onDeleteSaved,
  onSave,
  nameMaxLength = 8,
  defaultName = "",
  saving = false,
  saveHeading,
  header,
  note,
  onSaved
}) {
  const [name, setName] = useState(defaultName.slice(0, nameMaxLength));
  const submit = async (event) => {
    event.preventDefault();
    if (!onSave || saving) return;
    const result = await onSave(name);
    if (result === false) return;
    setName("");
    onSaved();
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    header,
    recommended.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { className: "sm-viewmenu-heading", children: "\u304A\u3059\u3059\u3081\u306E\u30D3\u30E5\u30FC" }),
      recommended.map((r) => /* @__PURE__ */ jsxs("button", { type: "button", role: "switch", "aria-checked": r.on, onClick: () => onToggleRecommended?.(r.id), className: "sm-viewmenu-row is-button", children: [
        /* @__PURE__ */ jsx("span", { className: "sm-viewmenu-name", children: r.label }),
        /* @__PURE__ */ jsx(SwitchKnob, { on: r.on })
      ] }, r.id))
    ] }),
    saved.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { className: "sm-viewmenu-heading", children: "\u4FDD\u5B58\u3057\u305F\u30D3\u30E5\u30FC" }),
      saved.map((s) => /* @__PURE__ */ jsxs("div", { className: "sm-viewmenu-row", children: [
        /* @__PURE__ */ jsx("span", { className: "sm-viewmenu-name", children: s.label }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onDeleteSaved?.(s.id), "aria-label": `${s.label}\u3092\u524A\u9664`, className: "sm-viewmenu-mini", children: "\u524A\u9664" })
      ] }, s.id))
    ] }),
    onSave && /* @__PURE__ */ jsxs(Fragment, { children: [
      saveHeading && /* @__PURE__ */ jsx("p", { className: "sm-viewmenu-heading", children: saveHeading }),
      /* @__PURE__ */ jsxs("form", { className: `sm-viewmenu-form${header || recommended.length > 0 || saved.length > 0 ? " is-ruled" : ""}`, onSubmit: (e) => {
        void submit(e);
      }, children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            value: name,
            onChange: (e) => setName(e.target.value),
            onFocus: (e) => {
              if (defaultName) e.currentTarget.select();
            },
            autoFocus: !!defaultName,
            maxLength: nameMaxLength,
            disabled: saving,
            placeholder: "\u4ECA\u306E\u7D5E\u308A\u8FBC\u307F\u306B\u540D\u524D\u3092\u4ED8\u3051\u308B",
            "aria-label": `\u30D3\u30E5\u30FC\u306E\u540D\u524D\uFF08${nameMaxLength}\u6587\u5B57\u307E\u3067\uFF09`,
            className: "sm-field sm-field-sm sm-viewmenu-input"
          }
        ),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: saving, className: "sm-btn sm-btn-primary sm-btn-sm sm-viewmenu-submit", children: saving ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58" })
      ] })
    ] }),
    note && /* @__PURE__ */ jsx("p", { className: "sm-viewmenu-note", children: note })
  ] });
}
export {
  ViewTabsAddMenu
};
//# sourceMappingURL=ViewTabsAddMenu.js.map