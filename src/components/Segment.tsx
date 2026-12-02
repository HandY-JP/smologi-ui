'use client';
// 丸い切替（2〜5 択。ポップアップ・カード・一覧の見出しの中に置く小さな切替）。v0.27.0。
// 見た目は styles/tabs.css の .sm-segment*（controls.css / styles.css に含む。単独なら tabs.css）。
//
//   tone='soft'  … 薄い地（トラック）の上で、選んだものだけ白い面が浮く（Seller の商品ポップアップ・スマホ・ポータル）
//   tone='solid' … 選んだものをアクセント色で塗る（B2B の分析・スマホの商品シート）
//
// 既定は role="tablist"/"tab"（aria-selected・矢印キーで移動して選ぶ・選んだもの以外は tabIndex=-1）。
// 画面の切替ではなく「絞り込み」なら asGroup（role="group"＋aria-pressed。全部 Tab で辿れる）。
// 四角い枠線つきの連結ボタン（フォームの選択・期間のカードなど）はこの部品の対象外（丸くなってしまう）。
//
// v0.27.1: label に ReactNode（ariaLabel 必須）・shortLabel（640px 未満で見せる短い名前）・
// badge に文字の札（{ text, tone }）と badgeMax・1 つごとの id / panelId / data-*・onReselect・
// dense（詰めた余白）・selectedTone='ink'（solid の塗りを本文の色に）。選択肢は縮めず、入り切らなければトラックが横スクロール。
import { useRef, type KeyboardEvent } from 'react';
import { nextTabIndex, tabKeyMove } from '../lib/tab-keys';
import { TabBadgeView, TabLabel, tabAriaLabel, type TabBadge, type TabLabelFields, type TabPassthrough } from './tab-parts';

export type SegmentOption<T extends string = string> = TabLabelFields & TabPassthrough & {
  value: T;
  /** ツールチップ。disabled のときは「なぜ押せないか」を書く。 */
  title?: string;
  disabled?: boolean;
  /**
   * 小さく添える件数（数）か文字の札（{ text: '…' }・{ text: '新', tone: 'danger' }）。null / undefined で出さない。
   * 赤い件数は { count: 3, tone: 'danger' }（渡した時だけ赤。数だけなら今までどおり灰色）。
   */
  badge?: TabBadge;
};

export interface SegmentProps<T extends string = string> {
  ariaLabel: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  /** sm＝高さ 28・12px / md＝32・14px（既定）/ lg＝44・15px（スマホで指で押す切替）。 */
  size?: 'sm' | 'md' | 'lg';
  /** 横幅いっぱいに等幅で並べる（スマホのシートの切替）。入りきらない時は切らずに横に送れる。 */
  fullWidth?: boolean;
  /** soft（既定）＝選んだものが白く浮く / solid＝選んだものをアクセント色で塗る。 */
  tone?: 'soft' | 'solid';
  /** タブではなく絞り込みの切替として扱う（role="group"＋aria-pressed）。 */
  asGroup?: boolean;
  /** 全部を押せなくする。 */
  disabled?: boolean;
  /** 選んでいるものをもう一度押したとき（絞り込みを外す・メニューを開く）。 */
  onReselect?: (value: T) => void;
  /** 件数の上限（超えたら「999+」）。既定 999。 */
  badgeMax?: number;
  /** 余白と間を詰める（スマホ幅で件数つきの 4 択を収める）。 */
  dense?: boolean;
  /** solid の選んだものの塗り。accent（既定）/ ink（本文の色で塗り、文字は面の色）。 */
  selectedTone?: 'accent' | 'ink';
  /** 外枠（トラック）に足すクラス（余白・幅）。 */
  className?: string;
  id?: string;
}

const SIZE_CLASS = { sm: 'sm-segment-sm', md: 'sm-segment-md', lg: 'sm-segment-lg' } as const;
const TONE_CLASS = { soft: 'sm-segment-soft', solid: 'sm-segment-solid' } as const;

/** 外枠のクラス（テスト・クラスだけで組みたい画面用）。 */
export function segmentClass({
  size = 'md', tone = 'soft', fullWidth = false, dense = false, selectedTone = 'accent', className,
}: Pick<SegmentProps, 'size' | 'tone' | 'fullWidth' | 'dense' | 'selectedTone' | 'className'> = {}): string {
  return [
    'sm-segment', SIZE_CLASS[size], TONE_CLASS[tone], fullWidth ? 'sm-segment-full' : '', dense ? 'sm-segment-dense' : '',
    tone === 'solid' && selectedTone === 'ink' ? 'sm-segment-ink' : '', className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function Segment<T extends string>({
  ariaLabel, value, options, onChange, size = 'md', fullWidth = false, tone = 'soft', asGroup = false, disabled = false, className, id,
  onReselect, badgeMax = 999, dense = false, selectedTone = 'accent',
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
      className={segmentClass({ size, tone, fullWidth, dense, selectedTone, className })}
      // 監査（12/2）: 等幅でも文字は切らない（各列は中身の幅以上）。入りきらない時はトラックごと横に送れる。
      style={fullWidth ? { gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(max-content, 1fr))` } : undefined}
    >
      {options.map((option, index) => {
        const on = option.value === value;
        return (
          <button
            {...option.data}
            key={option.value}
            ref={(el) => { refs.current[index] = el; }}
            id={option.id}
            type="button"
            aria-label={tabAriaLabel(option.ariaLabel, option.badge, badgeMax)}
            aria-controls={option.panelId}
            role={asGroup ? undefined : 'tab'}
            aria-selected={asGroup ? undefined : on}
            aria-pressed={asGroup ? on : undefined}
            tabIndex={asGroup ? undefined : index === entryIndex ? 0 : -1}
            disabled={disabled || option.disabled}
            title={option.title}
            onClick={() => { if (!on) onChange(option.value); else onReselect?.(option.value); }}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`sm-segment-opt${on ? ' is-on' : ''}`}
          >
            <TabLabel label={option.label} shortLabel={option.shortLabel} className="sm-segment-label" />
            <TabBadgeView badge={option.badge} max={badgeMax} className="sm-segment-badge" />
          </button>
        );
      })}
    </div>
  );
}
