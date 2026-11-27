import { type ReactNode } from 'react';
import { type TabBadge, type TabLabelFields, type TabPassthrough } from './tab-parts';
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
export declare function subTabId(prefix: string, value: string): string;
export declare function SubTabs<T extends string>({ ariaLabel, value, tabs, onChange, renderLink, size, scrollIntoViewOnChange, trailing, bordered, panelId, idPrefix, selectedTone, underline, className, underlineOffset, weight, badgeMax, onReselect, }: SubTabsProps<T>): import("react").JSX.Element;
//# sourceMappingURL=SubTabs.d.ts.map