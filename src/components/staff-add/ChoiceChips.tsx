'use client';
// 1 つを選ぶ丸いボタンの並び（追加のしかた・権限）。スマホでも指で押せる高さ 44。
import { TEXT } from '../../lib/typography';

export function ChoiceChips<T extends string>({
  ariaLabel, value, options, onChange, disabled = false,
}: {
  ariaLabel: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5 sm:gap-2">
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-full border px-2.5 ${TEXT.label} font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-[14px] ${
              on
                ? 'border-[var(--sb-accent-bg)] bg-[var(--accent-subtle)] text-[var(--sb-accent-bg)]'
                : 'border-[rgb(var(--line))] bg-[rgb(var(--surface))] text-[rgb(var(--ink-muted))] hover:bg-[rgb(var(--surface-subtle))]'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
