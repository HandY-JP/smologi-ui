'use client';
// ColumnHeaderMenu の部品（内部用・index からは出さない）。
// メニューの見た目のクラス・✓ 枠と、絞り込みの区画（文字 / 数値の範囲 / 日付の範囲 / 選択肢 / はい・いいえ）。
// ColumnHeaderMenu.tsx が 300 行を大きく超えていたので、そこから機械的に切り出した（中身は同じ）。
import { useState, type FormEvent } from 'react';
import {
  columnDateRangeError,
  columnNumberRangeError,
  isColumnFilterActive,
  normalizeColumnNumberInput,
  type ColumnBooleanFilterSpec,
  type ColumnDateRangeFilterSpec,
  type ColumnEnumFilterSpec,
  type ColumnFilterSpec,
  type ColumnNumberRangeFilterSpec,
  type ColumnTextFilterSpec,
} from '../lib/column-header';

export const MENU_ITEM_CLASS =
  'flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] leading-5 text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent';
export const MENU_SECTION_CLASS = 'px-3 pb-0.5 pt-1.5 text-[11px] leading-[16px] font-semibold text-gray-400';
export const MENU_SEPARATOR_CLASS = 'my-1 border-t border-gray-100';
export const FIELD_CLASS =
  'h-8 w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 text-[13px] leading-[20px] text-gray-700 placeholder:text-gray-400 focus:border-[var(--sb-accent-bg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400';
export const APPLY_BUTTON_CLASS =
  'inline-flex h-7 items-center rounded-md bg-[var(--sb-accent-bg)] px-2.5 text-[12px] leading-[18px] font-semibold text-[var(--accent-on)] hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-40';

/** チェック位置を揃えるための ✓ 枠（未選択でも幅を取る）。 */
export function MenuCheck({ checked }: { checked: boolean }) {
  return (
    <span className={`w-3 shrink-0 text-center text-[11px] leading-[16px] ${checked ? 'text-[var(--sb-accent-bg)]' : 'text-transparent'}`} aria-hidden>
      ✓
    </span>
  );
}

// ---------------------------------------------------------------------------
// 絞り込みの区画（種類ごと）
// ---------------------------------------------------------------------------

export function ColumnFilterSection({ filter, heading, onClose }: { filter: ColumnFilterSpec; heading: string; onClose: () => void }) {
  const active = isColumnFilterActive(filter);
  return (
    <div className="pb-1">
      <div className={`${MENU_SECTION_CLASS} flex items-center gap-1`}>
        <span className="truncate">{heading}</span>
        {active && <span className="text-[var(--sb-accent-bg)]" aria-label="適用中">●</span>}
      </div>
      {filter.disabledReason ? (
        <p className="px-3 pb-1 text-[12px] leading-5 text-gray-400">{filter.disabledReason}</p>
      ) : filter.kind === 'text' ? (
        <TextFilterField filter={filter} onClose={onClose} />
      ) : filter.kind === 'numberRange' ? (
        <NumberRangeFilterField filter={filter} onClose={onClose} />
      ) : filter.kind === 'dateRange' ? (
        <DateRangeFilterField filter={filter} onClose={onClose} />
      ) : filter.kind === 'enum' ? (
        <EnumFilterField filter={filter} onClose={onClose} />
      ) : (
        <BooleanFilterField filter={filter} onClose={onClose} />
      )}
      {filter.hint && !filter.disabledReason && (
        <p className="px-3 pt-0.5 text-[11px] leading-4 text-gray-400">{filter.hint}</p>
      )}
    </div>
  );
}

/** 入力系（文字・数値・日付）は下書きを持ち、Enter か「適用」で確定する（打つたびに再取得しない）。 */
function TextFilterField({ filter, onClose }: { filter: ColumnTextFilterSpec; onClose: () => void }) {
  const [draft, setDraft] = useState(filter.value);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    filter.onChange(draft.trim());
    onClose();
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-1.5 px-3 py-1">
      <input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={filter.placeholder ?? '含む文字'}
        aria-label={filter.label ?? '含む文字'}
        className={FIELD_CLASS}
      />
      <button type="submit" className={APPLY_BUTTON_CLASS} disabled={draft.trim() === filter.value.trim()}>適用</button>
    </form>
  );
}

function NumberRangeFilterField({ filter, onClose }: { filter: ColumnNumberRangeFilterSpec; onClose: () => void }) {
  const [min, setMin] = useState(filter.min);
  const [max, setMax] = useState(filter.max);
  const error = columnNumberRangeError(min, max);
  const unit = filter.unit ?? '';
  const prefix = (filter.unitPosition ?? (unit === '¥' ? 'prefix' : 'suffix')) === 'prefix';
  const unchanged = min === filter.min && max === filter.max;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (error) return;
    filter.onChange({ min, max });
    onClose();
  };
  const field = (value: string, set: (v: string) => void, placeholder: string) => (
    <span className="flex min-w-0 flex-1 items-center gap-1">
      {unit && prefix && <span className="text-[12px] leading-[18px] text-gray-500">{unit}</span>}
      <input
        inputMode={filter.allowDecimal ? 'decimal' : 'numeric'}
        value={value}
        onChange={(event) => set(normalizeColumnNumberInput(event.target.value, filter.allowDecimal))}
        placeholder={placeholder}
        aria-label={`${filter.label ?? ''}${placeholder}`}
        className={`${FIELD_CLASS} text-right tabular-nums`}
      />
      {unit && !prefix && <span className="text-[12px] leading-[18px] text-gray-500">{unit}</span>}
    </span>
  );
  return (
    <form onSubmit={submit} className="px-3 py-1">
      <div className="flex items-center gap-1.5">
        {field(min, setMin, '下限')}
        <span className="text-[11px] leading-[16px] text-gray-400">〜</span>
        {field(max, setMax, '上限')}
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] leading-[16px] text-red-600" role={error ? 'alert' : undefined}>{error ?? ''}</span>
        <button type="submit" className={APPLY_BUTTON_CLASS} disabled={Boolean(error) || unchanged}>適用</button>
      </div>
    </form>
  );
}

function DateRangeFilterField({ filter, onClose }: { filter: ColumnDateRangeFilterSpec; onClose: () => void }) {
  const [from, setFrom] = useState(filter.from);
  const [to, setTo] = useState(filter.to);
  const error = columnDateRangeError(from, to);
  const unchanged = from === filter.from && to === filter.to;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (error) return;
    filter.onChange({ from, to });
    onClose();
  };
  return (
    <form onSubmit={submit} className="px-3 py-1">
      <div className="flex items-center gap-1.5">
        <input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} aria-label={`${filter.label ?? ''}開始日`} className={FIELD_CLASS} />
        <span className="text-[11px] leading-[16px] text-gray-400">〜</span>
        <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} aria-label={`${filter.label ?? ''}終了日`} className={FIELD_CLASS} />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] leading-[16px] text-red-600" role={error ? 'alert' : undefined}>{error ?? ''}</span>
        <button type="submit" className={APPLY_BUTTON_CLASS} disabled={Boolean(error) || unchanged}>適用</button>
      </div>
    </form>
  );
}

/** 選択肢はその場で反映。複数選択はメニューを開いたまま、単一選択は閉じる。 */
function EnumFilterField({ filter, onClose }: { filter: ColumnEnumFilterSpec; onClose: () => void }) {
  const multiple = filter.multiple !== false;
  const selected = new Set(filter.value);
  if (!multiple) {
    return (
      <div role="group" aria-label={filter.label ?? 'この列で絞り込み'}>
        <button type="button" role="menuitemradio" aria-checked={selected.size === 0} className={MENU_ITEM_CLASS} onClick={() => { filter.onChange([]); onClose(); }}>
          <MenuCheck checked={selected.size === 0} />
          <span className="truncate">すべて</span>
        </button>
        {filter.options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            aria-checked={selected.has(option.value)}
            className={MENU_ITEM_CLASS}
            title={option.hint}
            onClick={() => { filter.onChange([option.value]); onClose(); }}
          >
            <MenuCheck checked={selected.has(option.value)} />
            <span className="truncate">{option.label}</span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <div role="group" aria-label={filter.label ?? 'この列で絞り込み'}>
      {filter.options.map((option) => {
        const checked = selected.has(option.value);
        return (
          <button
            key={option.value}
            type="button"
            role="menuitemcheckbox"
            aria-checked={checked}
            className={MENU_ITEM_CLASS}
            title={option.hint}
            onClick={() => {
              filter.onChange(checked
                ? filter.value.filter((v) => v !== option.value)
                : [...filter.value, option.value]);
            }}
          >
            <span
              className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border text-[11px] leading-none ${
                checked ? 'border-[var(--sb-accent-bg)] bg-[var(--sb-accent-bg)] text-[var(--accent-on)]' : 'border-gray-300 text-transparent'
              }`}
              aria-hidden
            >
              ✓
            </span>
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function BooleanFilterField({ filter, onClose }: { filter: ColumnBooleanFilterSpec; onClose: () => void }) {
  const choices: { value: boolean | null; label: string }[] = [
    { value: null, label: 'すべて' },
    { value: true, label: filter.trueLabel },
    ...(filter.falseLabel ? [{ value: false as boolean | null, label: filter.falseLabel }] : []),
  ];
  return (
    <div role="group" aria-label={filter.label ?? 'この列で絞り込み'}>
      {choices.map((choice) => (
        <button
          key={String(choice.value)}
          type="button"
          role="menuitemradio"
          aria-checked={filter.value === choice.value}
          className={MENU_ITEM_CLASS}
          onClick={() => { filter.onChange(choice.value); onClose(); }}
        >
          <MenuCheck checked={filter.value === choice.value} />
          <span className="truncate">{choice.label}</span>
        </button>
      ))}
    </div>
  );
}
