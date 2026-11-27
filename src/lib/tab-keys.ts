// タブ・丸い切替で共通の「矢印キーで隣へ」（WAI-ARIA のタブの作法）。Segment / SubTabs が使う。
// 押せない（disabled）ものは飛ばす。端まで行ったら反対の端へ回る。Home / End で先頭・末尾。

export type TabKeyMove = 'next' | 'prev' | 'first' | 'last';

/** キー → 動き。対象外のキーは null。 */
export function tabKeyMove(key: string): TabKeyMove | null {
  if (key === 'ArrowRight') return 'next';
  if (key === 'ArrowLeft') return 'prev';
  if (key === 'Home') return 'first';
  if (key === 'End') return 'last';
  return null;
}

/** 動いた先の番号。押せるものが 1 つも無ければ -1。 */
export function nextTabIndex(items: readonly { disabled?: boolean }[], from: number, move: TabKeyMove): number {
  const n = items.length;
  if (n === 0) return -1;
  const enabled = (i: number) => !items[i]?.disabled;
  if (move === 'first' || move === 'last') {
    const step = move === 'first' ? 1 : -1;
    for (let k = 0, i = move === 'first' ? 0 : n - 1; k < n; k += 1, i += step) if (enabled(i)) return i;
    return -1;
  }
  const step = move === 'next' ? 1 : -1;
  for (let k = 1; k <= n; k += 1) {
    const i = (((from + step * k) % n) + n) % n;
    if (enabled(i)) return i;
  }
  return -1;
}

/** 件数バッジの表示（max を超えたら「max+」。既定 999）。null / undefined は出さない。 */
export function tabBadgeText(badge: number | null | undefined, max = 999): string | null {
  if (badge == null) return null;
  return badge > max ? `${max.toLocaleString('ja-JP')}+` : badge.toLocaleString('ja-JP');
}
