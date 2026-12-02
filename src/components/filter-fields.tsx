'use client';
// 絞り込みパネル内の共通フィールド（FilterPopover.tsx から機械的に切り出した。中身は同じ）。
// 公開する名前は FilterPopover.tsx から `export *` で出している。
import type { ReactNode } from 'react';
import { filterDateRangeError } from '../lib/filter-controls';

// ------------------------------------------------------------
// パネル内の共通フィールド
// ------------------------------------------------------------

/**
 * パネル内の見出し付きグループ（「基本」「在庫・保管」など）。
 *
 * 既定は従来どおり「見出し＋縦積み」。条件が多い画面（商品マスタ）だけが
 * active（見出し横の「適用中」ドット）と columns={2}（区画の中を2列に）を使う。
 * 既定値は変えないこと＝入荷・出荷・NE商品登録の見た目は据え置き。
 */
export function FilterSection({
  title,
  first = false,
  active = false,
  columns = 1,
  children,
}: {
  title: string;
  /** 先頭セクションは上罫線を引かない */
  first?: boolean;
  /** この区画に適用中の条件があるとき true。見出しの右に小さな青い点を出す。 */
  active?: boolean;
  /**
   * 区画の中身のレイアウト。1（既定）は従来どおり縦積み。
   * 2 は「入るだけ2列・狭ければ1列」の自動折返しグリッド（auto-fit）。
   * ビューポートの sm: ではなく**パネルの実寸**で折り返すので、
   * サイドバーで狭くなった管理画面でも中身が潰れない。全幅にしたい項目は
   * 子側に col-span-full を付ける。
   */
  columns?: 1 | 2;
  children: ReactNode;
}) {
  return (
    <section className={first ? '' : 'border-t border-[rgb(var(--line))] pt-3'}>
      <h3 className="mb-2 flex items-center gap-1.5 text-[11px] leading-[16px] font-semibold tracking-wide text-[rgb(var(--ink-muted))]">
        <span>{title}</span>
        {active && (
          <>
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--search-accent)]"
              aria-hidden
            />
            <span className="sr-only">適用中の条件があります</span>
          </>
        )}
      </h3>
      <div
        className={
          columns === 2
            ? 'grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] items-start gap-x-4 gap-y-3'
            : 'space-y-3'
        }
      >
        {children}
      </div>
    </section>
  );
}

/**
 * ON/OFF のチップ（押すと塗り）。複数同時に押せる条件（「バーコードあり」「画像なし」など）を
 * 1行に並べて、ラベル＋セレクトの縦積みより縦を詰めるための部品。
 * 排他の2〜3択は従来どおりセグメント（ピル）を使うこと。
 */
export function FilterChipToggle({
  label,
  pressed,
  onToggle,
  title,
}: {
  label: string;
  pressed: boolean;
  onToggle: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={pressed}
      title={title}
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] leading-[18px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--search-accent)] ${
        pressed
          ? 'border-[var(--search-accent)] bg-[var(--search-accent)] text-white shadow-sm'
          : 'border-[rgb(var(--line))] bg-[rgb(var(--surface))] text-[rgb(var(--ink-muted))] hover:border-[rgb(var(--line-strong))] hover:bg-[rgb(var(--surface-subtle))] hover:text-[rgb(var(--ink))]'
      }`}
    >
      {label}
    </button>
  );
}

/** FilterChipToggle を並べる行（任意の見出し付き）。 */
export function FilterChipGroup({
  label,
  children,
  ariaLabel,
}: {
  label?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <div>
      {label && <div className="mb-1.5 text-[12px] leading-[18px] font-medium text-[rgb(var(--ink-muted))]">{label}</div>}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={ariaLabel ?? label}>
        {children}
      </div>
    </div>
  );
}

/** ラベル＋任意のコントロール（SearchableSelect などを差し込む）。 */
export function FilterField({
  label,
  hint,
  children,
  span = 1,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  /** パネルが2列のとき、幅の要る項目（チェックボックス群・検索欄など）は 2 を指定して全幅にする。 */
  span?: 1 | 2;
}) {
  return (
    <div className={span === 2 ? 'sm:col-span-2' : undefined}>
      <span className="mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]">{label}</span>
      {children}
      {hint && <p className="mt-1 text-[11px] leading-[16px] text-[rgb(var(--ink-muted))]">{hint}</p>}
    </div>
  );
}

const FILTER_INPUT_CLASS =
  'sm-touch-text w-full rounded-md border border-[rgb(var(--line-strong))] bg-[rgb(var(--surface))] px-2 py-2 text-[14px] leading-[22px] text-[rgb(var(--ink))] focus:outline-none focus:ring-1 focus:ring-[var(--sb-accent-bg)]';

/** パネル内の共通 <select>（ラベル付き）。 */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={FILTER_INPUT_CLASS}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

/** パネル内の共通チェックボックス（「CSV未出力のみ」など）。 */
export function FilterCheckbox({
  label,
  checked,
  onChange,
  tone = 'accent',
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  tone?: 'accent' | 'rose' | 'gray';
}) {
  const toneClass =
    tone === 'rose'
      ? 'text-[rgb(var(--danger-ink))] focus:ring-[rgb(var(--danger-solid))]'
      : tone === 'gray'
        ? 'text-[rgb(var(--ink-muted))] focus:ring-gray-500'
        : 'text-[var(--sb-accent-bg)] focus:ring-[var(--sb-accent-bg)]';
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12px] leading-[18px] text-[rgb(var(--ink))]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={`h-4 w-4 rounded border-[rgb(var(--line-strong))] ${toneClass}`}
      />
      {label}
    </label>
  );
}

/**
 * 期間フィルタ（開始日／終了日）。from > to のときはその場でエラーを出す
 * （商品マスタだけが持っていた検証を全画面へ引き上げたもの）。
 */
export function FilterDateRange({
  label,
  from,
  to,
  onChangeFrom,
  onChangeTo,
  fromLabel = '開始日',
  toLabel = '終了日',
}: {
  /** 「入荷予定日の期間」など。省略時は見出しなし */
  label?: string;
  from: string;
  to: string;
  onChangeFrom: (value: string) => void;
  onChangeTo: (value: string) => void;
  fromLabel?: string;
  toLabel?: string;
}) {
  const error = filterDateRangeError(from, to);
  return (
    <div className="sm:col-span-2">
      {label && <p className="mb-1 text-[12px] leading-[18px] font-semibold text-[rgb(var(--ink-muted))]">{label}</p>}
      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className="mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]">{fromLabel}</span>
          <input
            type="date"
            value={from}
            onChange={(event) => onChangeFrom(event.target.value)}
            aria-label={label ? `${label}の${fromLabel}` : fromLabel}
            aria-invalid={error ? true : undefined}
            className={FILTER_INPUT_CLASS}
          />
        </label>
        <label>
          <span className="mb-1 block text-[12px] leading-[18px] text-[rgb(var(--ink-muted))]">{toLabel}</span>
          <input
            type="date"
            value={to}
            onChange={(event) => onChangeTo(event.target.value)}
            aria-label={label ? `${label}の${toLabel}` : toLabel}
            aria-invalid={error ? true : undefined}
            className={FILTER_INPUT_CLASS}
          />
        </label>
      </div>
      {error && <p className="mt-1 text-[12px] leading-[18px] text-[rgb(var(--danger-ink))]">{error}</p>}
    </div>
  );
}
