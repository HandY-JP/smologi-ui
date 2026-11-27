'use client';
// 丸い切替（2〜5 択。ポップアップ・カード・一覧の見出しの中に置く小さな切替）。v0.27.0。
// 見た目は styles/tabs.css の .sm-segment*（controls.css / styles.css に含む。単独なら tabs.css）。
//
//   tone='soft'  … 薄い地（トラック）の上で、選んだものだけ白い面が浮く（Seller の商品ポップアップ・スマホ・ポータル）
//   tone='solid' … 選んだものをアクセント色で塗る（B2B の分析・スマホの商品シート）
//
// 既定は role="tablist"/"tab"（aria-selected・矢印キーで移動して選ぶ・選んだもの以外は tabIndex=-1）。
// 画面の切替ではなく「絞り込み」なら asGroup（role="group"＋aria-pressed。全部 Tab で辿れる）。
import { useRef, type KeyboardEvent } from 'react';
import { nextTabIndex, tabBadgeText, tabKeyMove } from '../lib/tab-keys';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: string;
  /** ツールチップ。disabled のときは「なぜ押せないか」を書く。 */
  title?: string;
  disabled?: boolean;
  /** 小さく添える件数。null / undefined で出さない。 */
  badge?: number | null;
}

export interface SegmentProps<T extends string = string> {
  ariaLabel: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  /** sm＝高さ 28・12px / md＝32・14px（既定）/ lg＝44・15px（スマホで指で押す切替）。 */
  size?: 'sm' | 'md' | 'lg';
  /** 横幅いっぱいに等幅で並べる（スマホのシートの切替）。 */
  fullWidth?: boolean;
  /** soft（既定）＝選んだものが白く浮く / solid＝選んだものをアクセント色で塗る。 */
  tone?: 'soft' | 'solid';
  /** タブではなく絞り込みの切替として扱う（role="group"＋aria-pressed）。 */
  asGroup?: boolean;
  /** 全部を押せなくする。 */
  disabled?: boolean;
  /** 外枠（トラック）に足すクラス（余白・幅）。 */
  className?: string;
  id?: string;
}

const SIZE_CLASS = { sm: 'sm-segment-sm', md: 'sm-segment-md', lg: 'sm-segment-lg' } as const;
const TONE_CLASS = { soft: 'sm-segment-soft', solid: 'sm-segment-solid' } as const;

/** 外枠のクラス（テスト・クラスだけで組みたい画面用）。 */
export function segmentClass({
  size = 'md', tone = 'soft', fullWidth = false, className,
}: Pick<SegmentProps, 'size' | 'tone' | 'fullWidth' | 'className'> = {}): string {
  return ['sm-segment', SIZE_CLASS[size], TONE_CLASS[tone], fullWidth ? 'sm-segment-full' : '', className ?? '']
    .filter(Boolean)
    .join(' ');
}

export function Segment<T extends string>({
  ariaLabel, value, options, onChange, size = 'md', fullWidth = false, tone = 'soft', asGroup = false, disabled = false, className, id,
}: SegmentProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = options.map((o) => ({ disabled: disabled || o.disabled }));
  const selectedIndex = options.findIndex((o) => o.value === value);
  // 選んだものが無い・押せないときは、最初の押せるものを Tab の入口にする。
  const entryIndex = selectedIndex >= 0 && !items[selectedIndex]?.disabled ? selectedIndex : nextTabIndex(items, -1, 'next');

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (asGroup) return;
    const move = tabKeyMove(event.key);
    if (!move) return;
    const next = nextTabIndex(items, index, move);
    if (next < 0) return;
    event.preventDefault();
    refs.current[next]?.focus();
    const option = options[next];
    if (option && option.value !== value) onChange(option.value);
  };

  return (
    <div
      id={id}
      role={asGroup ? 'group' : 'tablist'}
      aria-label={ariaLabel}
      className={segmentClass({ size, tone, fullWidth, className })}
      style={fullWidth ? { gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))` } : undefined}
    >
      {options.map((option, index) => {
        const on = option.value === value;
        const badge = tabBadgeText(option.badge);
        return (
          <button
            key={option.value}
            ref={(el) => { refs.current[index] = el; }}
            type="button"
            role={asGroup ? undefined : 'tab'}
            aria-selected={asGroup ? undefined : on}
            aria-pressed={asGroup ? on : undefined}
            tabIndex={asGroup ? undefined : index === entryIndex ? 0 : -1}
            disabled={disabled || option.disabled}
            title={option.title}
            onClick={() => { if (!on) onChange(option.value); }}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`sm-segment-opt${on ? ' is-on' : ''}`}
          >
            <span className="sm-segment-label">{option.label}</span>
            {badge && <span className="sm-segment-badge">{badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
