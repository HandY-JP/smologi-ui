// Segment / SubTabs で共通の「ラベル（短い名前つき）」「バッジ」「1 つごとの属性」（v0.27.1）。
// 見た目は styles/tabs.css（.sm-tab-full / .sm-tab-short / .sm-*-badge.is-danger）。
import type { ReactNode } from 'react';
import { tabBadgeText } from '../lib/tab-keys';

/**
 * ラベル。文字なら読み上げもその文字。アイコン・アバター・「新」の印などを入れるときは ReactNode にして、
 * 読み上げの名前を ariaLabel に書く（ReactNode のときは必須）。
 * shortLabel は画面の幅が 640px 未満のときだけ label の代わりに見せる（CSS だけで切り替える。読み上げは label のまま）。
 */
export type TabLabelFields =
  | { label: string; ariaLabel?: string; shortLabel?: ReactNode }
  | { label: Exclude<ReactNode, string>; ariaLabel: string; shortLabel?: ReactNode };

/**
 * 件数（数）、または文字の札（「…」「新」など。tone='danger' で赤）。null / undefined で出さない。
 * 赤い件数は { count, tone: 'danger' }（v0.30.0。数と同じく上限で「999+」、0 なら出さない）。
 */
export type TabBadge =
  | number
  | null
  | { text: ReactNode; tone?: 'default' | 'danger' }
  | { count: number; tone?: 'default' | 'danger' };

/** 1 つごとに DOM へ付ける属性（id・aria-controls・data-*）。 */
export interface TabPassthrough {
  /** ボタン（リンク）の id。 */
  id?: string;
  /** このタブで切り替える本文の id（aria-controls）。部品全体の panelId より優先。 */
  panelId?: string;
  /** data-* 属性（{ 'data-shop-page-tab': 'top' }）。 */
  data?: Record<`data-${string}`, string>;
}

export function TabLabel({ label, shortLabel, className }: { label: ReactNode; shortLabel?: ReactNode; className: string }) {
  if (shortLabel == null) return <span className={className}>{label}</span>;
  return (
    <>
      <span className={`${className} sm-tab-full`}>{label}</span>
      <span className={`${className} sm-tab-short`} aria-hidden="true">{shortLabel}</span>
    </>
  );
}

export function TabBadgeView({ badge, max, className }: { badge: TabBadge | undefined; max: number; className: string }) {
  if (badge == null) return null;
  if (typeof badge === 'number') {
    const text = tabBadgeText(badge, max);
    return text ? <span className={className}>{text}</span> : null;
  }
  const tone = badge.tone === 'danger' ? ' is-danger' : '';
  if ('count' in badge) {
    const text = badge.count > 0 ? tabBadgeText(badge.count, max) : null;
    return text ? <span className={`${className}${tone}`}>{text}</span> : null;
  }
  return <span className={`${className}${tone}`}>{badge.text}</span>;
}

/** 読み上げの名前（ariaLabel を渡したときだけ）。件数があれば後ろに足す（aria-label はボタンの中身を読まなくなるため）。 */
export function tabAriaLabel(ariaLabel: string | undefined, badge: TabBadge | undefined, max: number): string | undefined {
  if (!ariaLabel) return undefined;
  const extra = typeof badge === 'number'
    ? tabBadgeText(badge, max)
    : badge && 'count' in badge ? (badge.count > 0 ? tabBadgeText(badge.count, max) : null)
      : badge && typeof badge.text === 'string' ? badge.text : null;
  return extra ? `${ariaLabel} ${extra}` : ariaLabel;
}
