function isRowMenuSelectable(item) {
  return item.kind === "action" || item.kind === "link";
}
function isRowMenuFocusable(item) {
  return isRowMenuSelectable(item) && !(item.kind === "action" && item.disabled);
}
function buildRowMenuItems(input) {
  const items = input.filter((item) => Boolean(item));
  const trimmed = [];
  for (const item of items) {
    if (item.kind === "separator") {
      const previous = trimmed[trimmed.length - 1];
      if (!previous || previous.kind === "separator" || previous.kind === "header") continue;
    }
    trimmed.push(item);
  }
  while (trimmed.length > 0) {
    const last = trimmed[trimmed.length - 1];
    if (last.kind === "separator" || last.kind === "header") trimmed.pop();
    else break;
  }
  return trimmed.some(isRowMenuSelectable) ? trimmed : [];
}
function nextRowMenuIndex(items, current, step) {
  const total = items.length;
  if (total === 0) return -1;
  for (let offset = 1; offset <= total; offset += 1) {
    const index = ((current + step * offset) % total + total) % total;
    if (isRowMenuFocusable(items[index])) return index;
  }
  return current;
}
function edgeRowMenuIndex(items, edge) {
  const order = items.map((_, index) => index);
  if (edge === "last") order.reverse();
  for (const index of order) {
    if (isRowMenuFocusable(items[index])) return index;
  }
  return -1;
}
const VIEWPORT_MARGIN = 8;
function computeRowMenuPlacement({
  anchorX,
  anchorY,
  menuWidth,
  menuHeight,
  viewportWidth,
  viewportHeight
}) {
  const maxHeight = Math.max(120, viewportHeight - VIEWPORT_MARGIN * 2);
  const height = Math.min(menuHeight, maxHeight);
  let left = anchorX;
  if (left + menuWidth > viewportWidth - VIEWPORT_MARGIN) left = anchorX - menuWidth;
  left = Math.min(Math.max(left, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, viewportWidth - menuWidth - VIEWPORT_MARGIN));
  let top = anchorY;
  if (top + height > viewportHeight - VIEWPORT_MARGIN) top = anchorY - height;
  top = Math.min(Math.max(top, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, viewportHeight - height - VIEWPORT_MARGIN));
  return { left: Math.round(left), top: Math.round(top), maxHeight };
}
export {
  buildRowMenuItems,
  computeRowMenuPlacement,
  edgeRowMenuIndex,
  isRowMenuSelectable,
  nextRowMenuIndex
};
//# sourceMappingURL=items.js.map