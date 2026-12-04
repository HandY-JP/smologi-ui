// 商品ラベルの品目の並び順（納品プランの順 ／ 棚の順）。
// 「棚の順」は倉庫（Smologi）だけの選択肢。棚の歩く順の番号（shelfRank）はアプリが付ける（Seller は付けない＝並びは変わらない）。
// 出荷の区切り・出荷の順はそのまま。並べ替えるのは 1 出荷の中の品目だけ。
import type { PreviewTarget } from './dialog-model';

export type LabelItemOrder = 'plan' | 'shelf';

export const LABEL_ITEM_ORDER_OPTIONS: readonly { value: LabelItemOrder; label: string }[] = [
  { value: 'plan', label: '納品プランの順' },
  { value: 'shelf', label: '棚の順' },
];

export function normalizeLabelItemOrder(raw: unknown): LabelItemOrder {
  return raw === 'shelf' ? 'shelf' : 'plan';
}

/**
 * 品目を棚の歩く順（rank の小さい順）に並べる。rank が無い品目（棚が決まらない）は最後。
 * 同じ rank の中は元の順を保つ（安定）。元の配列は変えない。
 */
export function sortItemsByShelfRank<T>(items: readonly T[], rankOf: (item: T, index: number) => number | null | undefined): T[] {
  const keyed = items.map((item, index) => {
    const r = rankOf(item, index);
    return { item, index, rank: typeof r === 'number' && Number.isFinite(r) ? r : Number.POSITIVE_INFINITY };
  });
  keyed.sort((a, b) => (a.rank === b.rank ? a.index - b.index : a.rank < b.rank ? -1 : 1));
  return keyed.map((k) => k.item);
}

/**
 * 画面に出す順に並べた preview。各品目に元の位置（planIndex）を付ける
 * （見本画像は納品プランの順で作るので、faceRef は planIndex で引く）。'plan' はそのまま返す。
 */
export function orderPreviewTargets(targets: PreviewTarget[], itemOrder: LabelItemOrder): PreviewTarget[] {
  if (itemOrder !== 'shelf') return targets;
  return targets.map((t) => {
    const withIndex = t.items.map((item, planIndex) => ({ ...item, planIndex }));
    return { ...t, items: sortItemsByShelfRank(withIndex, (item) => item.shelfRank) };
  });
}
