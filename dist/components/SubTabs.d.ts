import { type ReactNode } from 'react';
export interface SubTabItem<T extends string = string> {
    value: T;
    label: string;
    title?: string;
    /** 件数バッジ。null / undefined で出さない。 */
    badge?: number | null;
    /** 要対応の赤い点（件数は出さない）。 */
    attention?: boolean;
    disabled?: boolean;
    /** リンクのタブにする（押すと移動）。 */
    href?: string;
}
/** renderLink に渡す属性。そのまま <Link {...props}> に展開する。 */
export interface SubTabLinkProps {
    href: string;
    className: string;
    children: ReactNode;
    'aria-current'?: 'page';
    title?: string;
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
    className?: string;
}
/** 各タブの DOM id（本文の aria-labelledby に使う）。 */
export declare function subTabId(prefix: string, value: string): string;
export declare function SubTabs<T extends string>({ ariaLabel, value, tabs, onChange, renderLink, size, scrollIntoViewOnChange, trailing, bordered, panelId, idPrefix, selectedTone, underline, className, }: SubTabsProps<T>): import("react").JSX.Element;
//# sourceMappingURL=SubTabs.d.ts.map