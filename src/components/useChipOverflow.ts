'use client';
// 絞り込みチップ列の「入り切る分だけ出して、あふれたら＋n に畳む」実測フック（内部用・公開しない）。
// ProcessSegment の FilterChipRow（第2行）と FloatingGlassDock の MiniFilterChips（畳み時）で共用。
//
// 画面外の visibility:hidden な計測専用コンテナに全候補を常に描き、その実寸で
// computeChipOverflow を回して、表示側は配列そのものを絞り込む（hidden 属性は使わない＝
// 一度隠れたチップが幅 0 を返して縮み続けるバグを避ける）。
import { useLayoutEffect, useRef, useState } from 'react';
import { computeChipOverflow, type OverflowChip } from '../lib/topbar-compaction';

export function useChipOverflow<T extends { id: string }>(
  chips: T[],
  /** チップ 1 個ぶんの実寸に足す隙間（px）。 */
  gapPx: number,
  /** 「＋n」がまだ測れていないときの仮の幅（px）。 */
  moreFallbackPx: number,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const moreMeasureRef = useRef<HTMLSpanElement | null>(null);
  const chipMeasureRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const [shownIds, setShownIds] = useState<string[] | null>(null);
  const [hiddenCount, setHiddenCount] = useState(0);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const available = el.clientWidth;
      const items: OverflowChip[] = chips.map((c) => ({
        id: c.id,
        widthPx: (chipMeasureRefs.current.get(c.id)?.getBoundingClientRect().width ?? 0) + gapPx,
      }));
      const moreWidth = (moreMeasureRef.current?.getBoundingClientRect().width ?? moreFallbackPx) + gapPx;
      const result = computeChipOverflow(items, available, moreWidth);
      setShownIds(result.collapsedToCount ? [] : result.shownIds);
      setHiddenCount(result.hiddenCount);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // gapPx / moreFallbackPx は呼び出し側の定数なので、今までどおり chips だけで測り直す。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chips]);

  /** 計測専用コンテナのチップに付ける ref。 */
  const chipMeasureRef = (id: string) => (node: HTMLSpanElement | null) => {
    if (node) chipMeasureRefs.current.set(id, node);
    else chipMeasureRefs.current.delete(id);
  };

  const shownSet = new Set(shownIds ?? chips.map((c) => c.id));
  const visibleChips = chips.filter((c) => shownSet.has(c.id));

  return { containerRef, moreMeasureRef, chipMeasureRef, visibleChips, hiddenCount };
}
