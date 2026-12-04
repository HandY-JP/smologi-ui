const LABEL_ITEM_ORDER_OPTIONS = [
  { value: "plan", label: "\u7D0D\u54C1\u30D7\u30E9\u30F3\u306E\u9806" },
  { value: "shelf", label: "\u68DA\u306E\u9806" }
];
function normalizeLabelItemOrder(raw) {
  return raw === "shelf" ? "shelf" : "plan";
}
function sortItemsByShelfRank(items, rankOf) {
  const keyed = items.map((item, index) => {
    const r = rankOf(item, index);
    return { item, index, rank: typeof r === "number" && Number.isFinite(r) ? r : Number.POSITIVE_INFINITY };
  });
  keyed.sort((a, b) => a.rank === b.rank ? a.index - b.index : a.rank < b.rank ? -1 : 1);
  return keyed.map((k) => k.item);
}
function orderPreviewTargets(targets, itemOrder) {
  if (itemOrder !== "shelf") return targets;
  return targets.map((t) => {
    const withIndex = t.items.map((item, planIndex) => ({ ...item, planIndex }));
    return { ...t, items: sortItemsByShelfRank(withIndex, (item) => item.shelfRank) };
  });
}
export {
  LABEL_ITEM_ORDER_OPTIONS,
  normalizeLabelItemOrder,
  orderPreviewTargets,
  sortItemsByShelfRank
};
//# sourceMappingURL=item-order.js.map