const MARGIN = 8;
const GAP = 4;
const FIELD_MIN_WIDTH = 400;
const FIELD_MAX_HEIGHT = 560;
const FLIP_BELOW = 240;
const INLINE_MIN_WIDTH = 320;
const MIN_HEIGHT = 120;
function selectPanelPosition(rect, viewport, inline) {
  const width = Math.min(
    Math.max(rect.width, inline ? INLINE_MIN_WIDTH : FIELD_MIN_WIDTH),
    Math.max(160, viewport.width - MARGIN * 2)
  );
  const left = Math.min(Math.max(MARGIN, rect.left), Math.max(MARGIN, viewport.width - width - MARGIN));
  const below = viewport.height - rect.bottom - GAP - MARGIN;
  const above = rect.top - GAP - MARGIN;
  if (!inline && below < FLIP_BELOW && above > below) {
    return {
      left,
      width,
      bottom: viewport.height - rect.top + GAP,
      maxHeight: Math.min(FIELD_MAX_HEIGHT, Math.max(MIN_HEIGHT, above))
    };
  }
  const top = Math.max(MARGIN, Math.min(rect.bottom + GAP, viewport.height - MIN_HEIGHT));
  const room = Math.max(MIN_HEIGHT, viewport.height - top - MARGIN);
  return { left, width, top, maxHeight: inline ? room : Math.min(FIELD_MAX_HEIGHT, room) };
}
function sameSelectPanelPosition(a, b) {
  return a !== null && a.left === b.left && a.width === b.width && a.maxHeight === b.maxHeight && a.top === b.top && a.bottom === b.bottom;
}
function selectPanelZIndex(trigger, base = 80) {
  let highest = base;
  for (let node = trigger; node; node = node.parentElement) {
    const z = Number.parseInt(window.getComputedStyle(node).zIndex, 10);
    if (z >= highest) highest = z + 1;
  }
  return highest;
}
const SELECT_PANEL_ATTR = "data-sm-select-panel";
function isInSelectPanel(target) {
  return target instanceof Element && target.closest(`[${SELECT_PANEL_ATTR}]`) !== null;
}
export {
  SELECT_PANEL_ATTR,
  isInSelectPanel,
  sameSelectPanelPosition,
  selectPanelPosition,
  selectPanelZIndex
};
//# sourceMappingURL=select-panel-position.js.map