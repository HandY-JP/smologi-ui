'use client';
// 第2行の絞り込みチップ列（ProcessSegment の trailing に入れる）。v0.30.0 で ProcessSegment.tsx から分けた
// （中身は変えていない。ProcessSegment からも今までどおり import できる）。
import { useLayoutEffect, useRef, useState } from 'react';
import { computeChipOverflow, type OverflowChip } from '../lib/topbar-compaction';
import { CloseMark } from './CloseMark';

export interface FilterChipItem {
  id: string;
  /** 項目名（「入荷予定日」「検索語」など）。値だけでは何の条件か分からないので前に出す。 */
  field?: string;
  label: string;
  onRemove?: () => void;
}

// 「項目名: 値 ×」で出す（2026-09-22 ユーザー決定。値だけだと「2026-09-15〜指定なし」のように
// 何の条件なのか読み取れなかった）。項目名は控えめ（gray-500）、値をはっきり（gray-800）。
function FilterChipPill({ c, chipRef }: { c: FilterChipItem; chipRef?: (node: HTMLSpanElement | null) => void }) {
  const full = c.field ? `${c.field}: ${c.label}` : c.label;
  return (
    <span ref={chipRef} className="sb-group-chip" title={full}>
      {c.field && <span className="text-[rgb(var(--ink-muted))]">{c.field}: </span>}
      <span className="text-[rgb(var(--ink))]">{c.label}</span>
      {c.onRemove && (
        <button type="button" onClick={c.onRemove} aria-label={`${full}の条件を解除`} className="ml-0.5 inline-flex items-center rounded-full p-0.5 opacity-70 hover:opacity-100">
          <CloseMark />
        </button>
      )}
    </span>
  );
}

/**
 * 第2行の絞り込みチップ列。入り切る分だけ表示し、あふれたら「＋n」に畳む（折り返さない）。
 *
 * Opus レビュー指摘: 折り返し（flex-wrap）のままだと、親（ProcessSegment の normal 行）が
 * overflow-hidden・固定高さ（h-8/h-11）なので、2行目にあふれたチップが見切れて消えてしまう。
 * nowrap にして、入り切らない分は「計測専用の非表示コンテナで実寸を測り、
 * 表示側は配列を絞り込む」方式（hidden 属性は使わない＝一度隠れても幅を見失わない）で
 * 「＋n」に畳む。
 */
export function FilterChipRow({ chips }: { chips: FilterChipItem[] }) {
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
        widthPx: (chipMeasureRefs.current.get(c.id)?.getBoundingClientRect().width ?? 0) + 6,
      }));
      const moreWidth = (moreMeasureRef.current?.getBoundingClientRect().width ?? 60) + 6;
      const result = computeChipOverflow(items, available, moreWidth);
      setShownIds(result.collapsedToCount ? [] : result.shownIds);
      setHiddenCount(result.hiddenCount);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [chips]);

  if (chips.length === 0) return null;
  const shownSet = new Set(shownIds ?? chips.map((c) => c.id));
  const visibleChips = chips.filter((c) => shownSet.has(c.id));

  return (
    <div className="relative flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden" aria-label="絞り込み条件">
      {/* 計測専用（画面外・visibility:hidden）。常に全候補ぶんの実寸を持つ。 */}
      <div aria-hidden className="sb-measure-layer pointer-events-none invisible fixed left-0 top-0 z-[-1] flex gap-1.5">
        {chips.map((c) => (
          <FilterChipPill key={c.id} c={c} chipRef={(node) => { if (node) chipMeasureRefs.current.set(c.id, node); else chipMeasureRefs.current.delete(c.id); }} />
        ))}
        <span ref={moreMeasureRef} className="sb-group-chip sb-group-chip-more">＋99</span>
      </div>
      {/* 行頭に「じょうご＋絞り込み」を1回だけ（2026-09-22 ユーザー決定）。何の行なのかを示す。 */}
      <span className="flex shrink-0 items-center gap-1" aria-hidden>
        <svg className="h-3.5 w-3.5 text-[rgb(var(--ink-muted))]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5h16.5l-6.6 7.7v4.55l-3.3 1.65v-6.2L3.75 4.5z" />
        </svg>
        <span className="text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]">絞り込み</span>
      </span>
      {/* 表示側: nowrap（折り返さない）。計測結果で絞り込んだ配列だけを描画する。
          溢れ計算の基準（利用できる幅）は、行頭ラベルと「すべて解除」を除いた**この箱**の幅。 */}
      <div ref={containerRef} className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-hidden">
        {visibleChips.map((c) => <FilterChipPill key={c.id} c={c} />)}
        {hiddenCount > 0 && (
          <span className="sb-group-chip sb-group-chip-more" title={`他${hiddenCount}件の絞り込み条件`}>
            {visibleChips.length === 0 ? `絞り込み ${hiddenCount}` : `＋${hiddenCount}`}
          </span>
        )}
      </div>
      {/* 2件以上のときだけ「すべて解除」。各チップの解除を順に呼ぶので、画面ごとの
          clear 関数を新たに渡さなくても全画面で同じように効く（setState はまとめて反映される）。 */}
      {chips.length >= 2 && (
        <button
          type="button"
          onClick={() => { for (const c of chips) c.onRemove?.(); }}
          className="shrink-0 text-[12px] leading-[18px] text-[rgb(var(--ink-muted))] underline-offset-2 hover:text-[rgb(var(--ink))] hover:underline"
        >
          すべて解除
        </button>
      )}
    </div>
  );
}
