function tabKeyMove(key) {
  if (key === "ArrowRight") return "next";
  if (key === "ArrowLeft") return "prev";
  if (key === "Home") return "first";
  if (key === "End") return "last";
  return null;
}
function nextTabIndex(items, from, move) {
  const n = items.length;
  if (n === 0) return -1;
  const enabled = (i) => !items[i]?.disabled;
  if (move === "first" || move === "last") {
    const step2 = move === "first" ? 1 : -1;
    for (let k = 0, i = move === "first" ? 0 : n - 1; k < n; k += 1, i += step2) if (enabled(i)) return i;
    return -1;
  }
  const step = move === "next" ? 1 : -1;
  for (let k = 1; k <= n; k += 1) {
    const i = ((from + step * k) % n + n) % n;
    if (enabled(i)) return i;
  }
  return -1;
}
function tabBadgeText(badge, max = 999) {
  if (badge == null) return null;
  return badge > max ? `${max.toLocaleString("ja-JP")}+` : badge.toLocaleString("ja-JP");
}
export {
  nextTabIndex,
  tabBadgeText,
  tabKeyMove
};
//# sourceMappingURL=tab-keys.js.map