const ROW_MENU_SURFACE_ATTR = "data-row-menu-surface";
const FIELD_SELECTOR = 'input, textarea, select, option, button, [contenteditable=""], [contenteditable="true"]';
const LINK_SELECTOR = "a, img";
function isNativeContextMenuTarget(target, { allowOnLinks = false } = {}) {
  if (typeof Element === "undefined" || !(target instanceof Element)) return false;
  const selector = allowOnLinks ? FIELD_SELECTOR : `${FIELD_SELECTOR}, ${LINK_SELECTOR}`;
  const hit = target.closest(selector);
  if (!hit) return false;
  return !hit.hasAttribute(ROW_MENU_SURFACE_ATTR);
}
function hasActiveTextSelection() {
  if (typeof window === "undefined" || typeof window.getSelection !== "function") return false;
  const selection = window.getSelection();
  return Boolean(selection && !selection.isCollapsed && selection.toString().trim().length > 0);
}
function supportsFinePointer() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia("(pointer: fine)").matches;
  } catch {
    return false;
  }
}
export {
  ROW_MENU_SURFACE_ATTR,
  hasActiveTextSelection,
  isNativeContextMenuTarget,
  supportsFinePointer
};
//# sourceMappingURL=guards.js.map