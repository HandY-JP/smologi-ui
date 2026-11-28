'use client';
// 下線のタブ（ポップアップの中・ページの区画の中のタブ）。v0.27.0。
// 選んだタブ＝アクセント色の文字＋2px のアクセントの下線。見た目は styles/tabs.css の .sm-subtabs*。
//
// - ボタンのタブ（onChange）: role="tablist"/"tab"・aria-selected・矢印キーで移動して選ぶ。panelId で aria-controls。
// - リンクのタブ（href）: <nav> の中の aria-current="page" のリンク。renderLink で next/link を渡す（無ければ <a>）。
//   1 つでも href のタブがあれば nav として描く（ボタンのタブは aria-pressed）。
// - ページ上部の「状態・区分」のタブは ProcessSegment、ビュー（絞り込みの組み合わせ）は ViewTabs を使う。
//
// v0.27.1: label に ReactNode（ariaLabel 必須）・shortLabel・badge の文字の札と badgeMax・1 つごとの id / panelId / data-*・
// dimmed（薄い文字。押せる）・onReselect・weight（選んでいないタブの太さ）・underlineOffset（下線を 4px 浮かせる）。
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { nextTabIndex, tabKeyMove } from '../lib/tab-keys';
import { TabBadgeView, TabLabel, tabAriaLabel, type TabBadge, type TabLabelFields, type TabPassthrough } from './tab-parts';

export type SubTabItem<T extends string = string> = TabLabelFields & TabPassthrough & {
  value: T;
  title?: string;
  /** 件数（数）か文字の札（{ text: '…' }・{ text: '新', tone: 'danger' }）。null / undefined で出さない。 */
  badge?: TabBadge;
  /** 要対応の赤い点（件数は出さない）。 */
  attention?: boolean;
  disabled?: boolean;
  /** 文字を薄くする（まだつないでいない・空など。押せる）。 */
  dimmed?: boolean;
  /** リンクのタブにする（押すと移動）。 */
  href?: string;
};

/** renderLink に渡す属性。そのまま <Link {...props}> に展開する。 */
export interface SubTabLinkProps {
  href: string;
  className: string;
  children: ReactNode;
  'aria-current'?: 'page';
  title?: string;
  id?: string;
  'aria-label'?: string;
  /** タブの data-*（SubTabItem.data）。 */
  [data: `data-${string}`]: string | undefined;
}

export interface SubTabsProps<T extends string = string> {
  ariaLabel: string;
  value: T;
  tabs: readonly SubTabItem<T>[];
  /** href の無いタブを押したとき（矢印キーで移ったときも呼ぶ）。 */
  onChange?: (value: T) => void;
  renderLink?: (props: SubTabLinkProps) => ReactNode;
  /** sm＝高さ 36・13px / md＝40・14px（既定）/ lg＝44・15px。 */
  size?: 'sm' | 'md' | 'lg';
  /** 選んだタブが横スクロールの外にあれば見える位置へ寄せる（直リンクで開いたとき）。 */
  scrollIntoViewOnChange?: boolean;
  /** 行の右端（「＋」・補足の文字など）。 */
  trailing?: ReactNode;
  /** 行の下の細い罫線。既定 true。 */
  bordered?: boolean;
  /** タブで切り替える本文の id（aria-controls）。各タブの id は subTabId(idPrefix ?? panelId, value)。 */
  panelId?: string;
  idPrefix?: string;
  /** 選んだタブの文字色。accent（既定）/ ink（本文の色。下線だけアクセント）。 */
  selectedTone?: 'accent' | 'ink';
  /** 下線の長さ。full（既定）＝タブの幅いっぱい / inset＝左右を詰めた短い線。 */
  underline?: 'full' | 'inset';
  /** 下線の高さ。edge（既定）＝下端 / raised＝下端から 4px 浮かせる（Seller の分析エリア・楽天のタブ。inset なら左右 12px）。 */
  underlineOffset?: 'edge' | 'raised';
  /** 選んでいないタブの太さ。medium（既定）/ semibold。 */
  weight?: 'medium' | 'semibold';
  /** 件数の上限（超えたら「999+」）。既定 999。 */
  badgeMax?: number;
  /** 選んでいるボタンのタブをもう一度押したとき（メニューを開く・絞り込みを外す）。リンクのタブでは呼ばない。 */
  onReselect?: (value: T) => void;
  className?: string;
}

/** 各タブの DOM id（本文の aria-labelledby に使う）。 */
export function subTabId(prefix: string, value: string): string {
  return `${prefix}-tab-${value}`;
}

const SIZE_CLASS = { sm: 'sm-subtabs-sm', md: 'sm-subtabs-md', lg: 'sm-subtabs-lg' } as const;

function defaultRenderLink({ children, ...props }: SubTabLinkProps) {
  return <a {...props}>{children}</a>;
}

export function SubTabs<T extends string>({
  ariaLabel, value, tabs, onChange, renderLink = defaultRenderLink, size = 'md', scrollIntoViewOnChange = false,
  trailing, bordered = true, panelId, idPrefix, selectedTone = 'accent', underline = 'full', className,
  underlineOffset = 'edge', weight = 'medium', badgeMax = 999, onReselect,
}: SubTabsProps<T>) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const isNav = tabs.some((t) => t.href);
  const prefix = idPrefix ?? panelId;
  const selectedIndex = tabs.findIndex((t) => t.value === value);
  const entryIndex = selectedIndex >= 0 && !tabs[selectedIndex]?.disabled ? selectedIndex : nextTabIndex(tabs, -1, 'next');

  useEffect(() => {
    if (!scrollIntoViewOnChange || selectedIndex < 0) return;
    refs.current[selectedIndex]?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }, [scrollIntoViewOnChange, selectedIndex]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (isNav) return;
    const move = tabKeyMove(event.key);
    if (!move) return;
    const next = nextTabIndex(tabs, index, move);
    if (next < 0) return;
    event.preventDefault();
    refs.current[next]?.focus();
    const tab = tabs[next];
    if (tab && tab.value !== value) onChange?.(tab.value);
  };

  const rootClass = [
    'sm-subtabs', SIZE_CLASS[size], bordered ? 'sm-subtabs-bordered' : '',
    selectedTone === 'ink' ? 'sm-subtabs-ink' : '', underline === 'inset' ? 'sm-subtabs-inset' : '',
    underlineOffset === 'raised' ? 'sm-subtabs-raised' : '', weight === 'semibold' ? 'sm-subtabs-semibold' : '', className ?? '',
  ].filter(Boolean).join(' ');

  const items = tabs.map((tab, index) => {
    const on = tab.value === value;
    const content = (
      <>
        <TabLabel label={tab.label} shortLabel={tab.shortLabel} className="sm-subtabs-label" />
        <TabBadgeView badge={tab.badge} max={badgeMax} className="sm-subtabs-badge" />
        {tab.attention && <span className="sm-subtabs-dot" role="img" aria-label="要対応" title="要対応" />}
      </>
    );
    const cls = `sm-subtabs-tab${on ? ' is-on' : ''}${tab.disabled ? ' is-disabled' : ''}${tab.dimmed ? ' is-dimmed' : ''}`;
    const ariaName = tabAriaLabel(tab.ariaLabel, tab.badge, badgeMax);
    if (tab.href && !tab.disabled) {
      const linkProps: SubTabLinkProps = {
        ...tab.data, href: tab.href, className: cls, children: content, 'aria-current': on ? 'page' : undefined, title: tab.title,
      };
      if (tab.id) linkProps.id = tab.id;
      if (ariaName) linkProps['aria-label'] = ariaName;
      return (
        <span key={tab.value} ref={(el) => { refs.current[index] = el; }} className="sm-subtabs-item">
          {renderLink(linkProps)}
        </span>
      );
    }
    return (
      <button
        {...tab.data}
        key={tab.value}
        ref={(el) => { refs.current[index] = el; }}
        id={tab.id ?? (!isNav && prefix ? subTabId(prefix, tab.value) : undefined)}
        type="button"
        aria-label={ariaName}
        role={isNav ? undefined : 'tab'}
        aria-selected={isNav ? undefined : on}
        aria-pressed={isNav ? on : undefined}
        aria-controls={!isNav ? tab.panelId ?? panelId : undefined}
        tabIndex={isNav ? undefined : index === entryIndex ? 0 : -1}
        disabled={tab.disabled}
        title={tab.title}
        onClick={() => { if (!on) onChange?.(tab.value); else onReselect?.(tab.value); }}
        onKeyDown={(event) => onKeyDown(event, index)}
        className={cls}
      >
        {content}
      </button>
    );
  });

  return (
    <div className={rootClass}>
      {isNav ? (
        <nav aria-label={ariaLabel} className="sm-subtabs-list">{items}</nav>
      ) : (
        <div role="tablist" aria-label={ariaLabel} className="sm-subtabs-list">{items}</div>
      )}
      {trailing && <div className="sm-subtabs-trailing">{trailing}</div>}
    </div>
  );
}
