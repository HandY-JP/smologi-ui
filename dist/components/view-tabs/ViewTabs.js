"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDismiss } from "../Modal.js";
import { POPOVER_CLASS, POPOVER_HIDDEN_STYLE, useAnchorPosition } from "./anchored-popover.js";
import { ViewTabButton } from "./ViewTabButton.js";
import { ViewTabMenu } from "./ViewTabMenu.js";
import { ViewTabsAddMenu } from "./ViewTabsAddMenu.js";
import { useViewTabsDrag } from "./use-view-tabs-drag.js";
const MENU_WIDTH = 220;
const RENAME_ITEM = { key: "__rename", label: "\u540D\u524D\u3092\u5909\u3048\u308B", rename: true };
const FOLLOW_NEW_MS = 1e4;
function ViewTabs({
  ariaLabel,
  tabs,
  currentId,
  dirty = false,
  onSelect,
  showViewMenu = true,
  recommended = [],
  onToggleRecommended,
  saved = [],
  onDeleteSaved,
  onSave,
  nameMaxLength = 8,
  trailing,
  dataTour,
  variant = "row",
  divider = true,
  tabMenu,
  onRename,
  onReorder,
  defaultId,
  defaultName,
  saving,
  saveHeading,
  addMenuHeader,
  addMenuNote,
  renderAddMenu,
  addLabel = "\u30D3\u30E5\u30FC\u3092\u9078\u3076\u30FB\u4FDD\u5B58\u3059\u308B",
  menuWidth = 280,
  scrollToId
}) {
  const [popup, setPopup] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const addRef = useRef(null);
  const moreRef = useRef(null);
  const panelRef = useRef(null);
  const scrollRef = useRef(null);
  const popupRef = useRef(null);
  popupRef.current = popup;
  const followUntilRef = useRef(0);
  const close = useCallback(() => {
    if (popupRef.current === "add") followUntilRef.current = Date.now() + FOLLOW_NEW_MS;
    setPopup(null);
  }, []);
  const scrollToTab = useCallback((id) => {
    const cells = scrollRef.current?.querySelectorAll("[data-view-tab-id]") ?? [];
    const cell = Array.from(cells).find((el) => el.dataset.viewTabId === id);
    cell?.querySelector(".sm-viewtab")?.scrollIntoView?.({ inline: "nearest", block: "nearest" });
  }, []);
  const prevIdsRef = useRef(null);
  const idsKey = tabs.map((t) => t.id).join("\0");
  useEffect(() => {
    const ids = tabs.map((t) => t.id);
    const prev = prevIdsRef.current;
    prevIdsRef.current = new Set(ids);
    if (!prev || popupRef.current !== "add" && Date.now() > followUntilRef.current) return;
    const added = ids.filter((id) => !prev.has(id));
    if (added.length === 0) return;
    followUntilRef.current = 0;
    scrollToTab(added[added.length - 1]);
  }, [idsKey, scrollToTab]);
  useEffect(() => {
    if (scrollToId) scrollToTab(scrollToId);
  }, [scrollToId, scrollToTab]);
  const anchorRef = popup === "menu" ? moreRef : addRef;
  useDismiss(panelRef, close, { enabled: popup !== null, ignore: anchorRef });
  const pos = useAnchorPosition(anchorRef, popup !== null, popup === "menu" ? MENU_WIDTH : menuWidth);
  const drag = useViewTabsDrag(tabs, onReorder, renamingId);
  const menuItems = tabMenu || onRename ? [...onRename && !tabMenu?.some((i) => i.rename) ? [RENAME_ITEM] : [], ...tabMenu ?? []] : [];
  const current = tabs.find((t) => t.id === currentId) ?? null;
  const inline = variant === "inline";
  const pick = (item) => {
    close();
    if (item.rename && current) setRenamingId(current.id);
    else item.onSelect?.();
  };
  const endRename = (tab, name) => {
    setRenamingId(null);
    const next = name?.trim();
    if (next && next !== tab.label) void onRename?.(tab.id, next);
  };
  const afterSave = () => {
    close();
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollLeft = el.scrollWidth;
    });
  };
  const tabEls = tabs.map((t) => {
    const on = t.id === currentId;
    const editable = t.editable !== false;
    return /* @__PURE__ */ jsxs("span", { className: "sm-viewtabs-cell", "data-view-tab-id": t.id, children: [
      t.dividerBefore && /* @__PURE__ */ jsx("span", { className: "sm-viewtabs-div", "aria-hidden": true }),
      /* @__PURE__ */ jsx(
        ViewTabButton,
        {
          tab: t,
          on,
          dirty,
          small: !inline,
          isDefault: defaultId != null && defaultId === t.id,
          menu: on && editable && menuItems.length > 0 ? { open: popup === "menu", onToggle: () => setPopup(popup === "menu" ? null : "menu"), anchorRef: moreRef } : void 0,
          renaming: renamingId === t.id,
          nameMaxLength,
          onSelect: () => {
            close();
            onSelect(t.id);
          },
          onRenameEnd: (name) => endRename(t, name),
          drag: editable ? drag(t.id) : void 0
        }
      )
    ] }, t.id);
  });
  const addButton = showViewMenu ? /* @__PURE__ */ jsx(
    "button",
    {
      ref: addRef,
      type: "button",
      "aria-label": addLabel,
      title: addLabel,
      "aria-haspopup": "dialog",
      "aria-expanded": popup === "add",
      onClick: () => setPopup(popup === "add" ? null : "add"),
      className: inline ? `sb-stage-tab sm-viewtabs-add${popup === "add" ? " is-open" : ""}` : `sm-viewtabs-add-sm${popup === "add" ? " is-open" : ""}`,
      children: inline ? /* @__PURE__ */ jsx("svg", { className: "sm-viewtab-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", d: "M12 5v14M5 12h14" }) }) : "\uFF0B"
    }
  ) : null;
  const style = pos ?? POPOVER_HIDDEN_STYLE;
  const panel = popup === "add" && showViewMenu ? /* @__PURE__ */ jsx("div", { ref: panelRef, role: "dialog", "aria-label": "\u30D3\u30E5\u30FC", className: `${POPOVER_CLASS} sm-viewmenu`, style: { ...style, width: menuWidth }, children: renderAddMenu ? renderAddMenu({ close }) : /* @__PURE__ */ jsx(
    ViewTabsAddMenu,
    {
      recommended,
      onToggleRecommended,
      saved,
      onDeleteSaved,
      onSave,
      nameMaxLength,
      defaultName,
      saving,
      saveHeading,
      header: addMenuHeader,
      note: addMenuNote,
      onSaved: afterSave
    }
  ) }) : popup === "menu" && current ? /* @__PURE__ */ jsx(ViewTabMenu, { label: `\u30D3\u30E5\u30FC\u300C${current.label}\u300D\u306E\u64CD\u4F5C`, items: menuItems, onPick: pick, panelRef, style, width: MENU_WIDTH }) : null;
  const portal = panel && typeof document !== "undefined" ? createPortal(panel, document.body) : null;
  const list = /* @__PURE__ */ jsxs("div", { ref: scrollRef, role: "group", "aria-label": ariaLabel, "data-tour": inline ? dataTour : void 0, className: inline ? "sm-viewtabs-scroll is-inline" : "sm-viewtabs-scroll", children: [
    tabEls,
    !inline && addButton
  ] });
  if (inline) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      divider && /* @__PURE__ */ jsx("span", { className: "sm-viewtabs-div", "aria-hidden": true }),
      tabs.length > 0 && list,
      addButton,
      portal
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: "sm-viewtabs-row", "data-tour": dataTour, children: [
    list,
    trailing && /* @__PURE__ */ jsx("div", { className: "sm-viewtabs-trailing", children: trailing }),
    portal
  ] });
}
const ViewTabsRow = ViewTabs;
export {
  ViewTabs,
  ViewTabsRow
};
//# sourceMappingURL=ViewTabs.js.map