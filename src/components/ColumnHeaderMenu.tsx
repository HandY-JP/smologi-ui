'use client';
// 一覧の列見出しに置く「⋮」メニュー（並び替え・絞り込み・列ごとの表示切替・列の移動・列を隠す）。
//
// 出どころ: smologi 本体 src/components/layout/ColumnHeaderMenu.tsx（2026-09-23 商品マスタで先行導入）。
// ここでは系列アプリ共通に使えるよう、次を足した（既存の props は名前・形とも同じ＝smologi がそのまま載せ替えられる）。
//   - filters: 列ごとの絞り込み（文字を含む / 数値の範囲 / 選択肢 / はい・いいえ / 日付の範囲）
//   - sortUnavailableReason: 並び替えできない列（画面で計算する値など）に理由を出す
//   - sort.available: 片方の向きしか無い並び（例「30日販売が多い順」だけ）
//   - move: 列を左へ / 右へ
//
// 見出しは 2 段構え:
//   1. 見出しの文字クリック＝並び替えのトグル（1回目→2回目で逆順→3回目で解除）。
//      いまの並びは文字の右の ↑ / ↓（アクセント色）で示す。未選択の列の ↕ はホバー中だけ薄く出す。
//      絞り込みが効いている列は文字の右に小さなじょうごを出す。
//   2. 見出しの右端に「⋮」。ホバー（とキーボードフォーカス）で現れ、押すとポップオーバーが開く。
//
// 言葉づかい: 「昇順 / 降順」は使わない。列ごとに自然な言い方を呼び出し側が sort.labels で渡す。
//
// 状態は一切持たない props 駆動（開閉と、入力途中の下書きだけ自前）。絞り込みの値は
// 画面側の既存 state（上部の絞り込みメニュー・保存ビュー・チップと同じもの）をそのまま渡すこと。
// 色は Tailwind の gray と --sb-accent-bg だけ（ダークは styles/dark-compat.css が受ける）。
import {
  useCallback,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  activeColumnSortLabel,
  anyColumnFilterActive,
  columnFilterSummary,
  nextColumnSortDir,
  type ColumnFilterSpec,
  type ColumnHeaderMoveSpec,
  type ColumnHeaderPreset,
  type ColumnHeaderSortSpec,
  type ColumnHeaderVariantSpec,
  type ColumnSortDir,
} from '../lib/column-header';
import { ColumnHeaderMenuPanel } from './column-header-menu-panel';

export interface ColumnHeaderCellProps {
  /** 見出しの文字（Pro バッジなどを足すときは labelExtra を使う）。 */
  label: ReactNode;
  /** 読み上げ・ツールチップに使う素のテキスト。 */
  labelText: string;
  /** 文字のすぐ右に差し込む要素（Pro バッジなど）。 */
  labelExtra?: ReactNode;
  sort?: ColumnHeaderSortSpec;
  /**
   * 並び替えできない列の理由（例: 「画面で計算する値のため並び替えできません」）。
   * sort を渡さない列でこれを渡すと、メニューに押せない「並び替え」と理由を出す。
   */
  sortUnavailableReason?: string;
  presets?: readonly ColumnHeaderPreset[];
  variant?: ColumnHeaderVariantSpec;
  /** 列ごとの絞り込み。1 列に複数置ける（それぞれ label を付ける）。 */
  filters?: readonly ColumnFilterSpec[];
  /** 列を左へ / 右へ。 */
  move?: ColumnHeaderMoveSpec;
  /** 「この列を隠す」。隠せない列（商品名・コードなど固定列）では渡さない。 */
  onHide?: () => void;
  /** 「表示設定…」（列の ON/OFF・並び順の一括編集）。 */
  onOpenDisplaySettings?: () => void;
  /** 「列幅を元に戻す」（ドラッグで変えた列幅をこの列だけ既定へ）。渡したときだけメニューに出る。 */
  onResetWidth?: () => void;
  align?: 'left' | 'center' | 'right';
  /** 見出しセルのツールチップ（列の説明）。 */
  title?: string;
}

const JUSTIFY: Record<'left' | 'center' | 'right', string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

function ColumnSortArrow({ dir, label }: { dir: ColumnSortDir | null; label: string | null }) {
  if (!dir) {
    return (
      <span
        className="text-[11px] leading-none text-gray-300 opacity-0 transition-opacity group-hover/ch:opacity-100"
        aria-hidden
      >
        ↕
      </span>
    );
  }
  return (
    <span className="text-[11px] font-semibold leading-none text-[var(--sb-accent-bg)]" title={label ?? undefined} aria-hidden>
      {dir === 'asc' ? '↑' : '↓'}
    </span>
  );
}

function FunnelMark({ title }: { title: string }) {
  return (
    <span className="inline-flex shrink-0 text-[var(--sb-accent-bg)]" title={title} aria-hidden>
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .78 1.63L14 14.1V19a1 1 0 0 1-.55.9l-3 1.5A1 1 0 0 1 9 20.5v-6.4L3.22 5.63A1 1 0 0 1 3 5z" />
      </svg>
    </span>
  );
}

export function ColumnHeaderCell({
  label,
  labelText,
  labelExtra,
  sort,
  sortUnavailableReason,
  presets,
  variant,
  filters,
  move,
  onHide,
  onOpenDisplaySettings,
  onResetWidth,
  align = 'center',
  title,
}: ColumnHeaderCellProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();
  const hasFilters = Boolean(filters && filters.length > 0);
  const hasMenu = Boolean(
    sort || sortUnavailableReason || variant || hasFilters || move || onHide || onOpenDisplaySettings || onResetWidth
    || (presets && presets.length > 0),
  );
  const activeLabel = activeColumnSortLabel(sort);
  const filterActive = anyColumnFilterActive(filters);
  const filterSummary = filterActive
    ? (filters ?? []).map(columnFilterSummary).filter((s): s is string => Boolean(s)).join(' / ')
    : '';

  const toggleSort = useCallback(() => {
    if (!sort) return;
    const next = nextColumnSortDir(sort);
    if (next) sort.onSort(next);
    else sort.onClear();
  }, [sort]);

  const labelNode = (
    <>
      <span className="truncate">{label}</span>
      {labelExtra}
    </>
  );
  const firstLabel = sort ? sort.labels[nextColumnSortDir({ ...sort, dir: null }) ?? 'asc'] : '';

  return (
    <span className={`group/ch flex w-full min-w-0 items-center gap-0.5 ${JUSTIFY[align]}`}>
      {sort ? (
        <button
          type="button"
          onClick={toggleSort}
          className="inline-flex min-w-0 items-center gap-1 hover:text-gray-700"
          title={activeLabel ? `${labelText}: ${activeLabel}（クリックで切り替え）` : `${title ?? labelText}（クリックで${firstLabel}）`}
          aria-label={activeLabel ? `${labelText}、現在 ${activeLabel}` : `${labelText}で並び替え`}
        >
          {labelNode}
          <ColumnSortArrow dir={sort.dir} label={activeLabel} />
        </button>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1" title={title}>{labelNode}</span>
      )}
      {filterActive && <FunnelMark title={`絞り込み中: ${filterSummary}`} />}

      {hasMenu && (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-haspopup={hasFilters ? 'dialog' : 'menu'}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={`${labelText}列のメニュー`}
          title={`${labelText}列のメニュー（並び替え・絞り込み・表示）`}
          // ホバー・フォーカス・展開中・絞り込み中は出す。キーボードでは Tab で到達でき、
          // focus-visible で見えるようになる（opacity 0 のままでは押しどころが分からないため）。
          className={`inline-flex h-5 w-4 shrink-0 items-center justify-center rounded text-gray-400 transition-opacity hover:bg-gray-100 hover:text-gray-700 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--sb-accent-bg)] group-hover/ch:opacity-100 ${
            open ? 'bg-gray-100 text-gray-700 opacity-100' : 'opacity-0'
          }`}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <circle cx="12" cy="5" r="1.6" />
            <circle cx="12" cy="12" r="1.6" />
            <circle cx="12" cy="19" r="1.6" />
          </svg>
        </button>
      )}

      {open && (
        <ColumnHeaderMenuPanel
          id={panelId}
          anchorRef={triggerRef}
          labelText={labelText}
          sort={sort}
          sortUnavailableReason={sortUnavailableReason}
          presets={presets}
          variant={variant}
          filters={filters}
          move={move}
          onHide={onHide}
          onOpenDisplaySettings={onOpenDisplaySettings}
          onResetWidth={onResetWidth}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </span>
  );
}
