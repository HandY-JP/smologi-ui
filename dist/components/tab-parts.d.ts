import type { ReactNode } from 'react';
/**
 * ラベル。文字なら読み上げもその文字。アイコン・アバター・「新」の印などを入れるときは ReactNode にして、
 * 読み上げの名前を ariaLabel に書く（ReactNode のときは必須）。
 * shortLabel は画面の幅が 640px 未満のときだけ label の代わりに見せる（CSS だけで切り替える。読み上げは label のまま）。
 */
export type TabLabelFields = {
    label: string;
    ariaLabel?: string;
    shortLabel?: ReactNode;
} | {
    label: Exclude<ReactNode, string>;
    ariaLabel: string;
    shortLabel?: ReactNode;
};
/**
 * 件数（数）、または文字の札（「…」「新」など。tone='danger' で赤）。null / undefined で出さない。
 * 赤い件数は { count, tone: 'danger' }（v0.30.0。数と同じく上限で「999+」、0 なら出さない）。
 */
export type TabBadge = number | null | {
    text: ReactNode;
    tone?: 'default' | 'danger';
} | {
    count: number;
    tone?: 'default' | 'danger';
};
/** 1 つごとに DOM へ付ける属性（id・aria-controls・data-*）。 */
export interface TabPassthrough {
    /** ボタン（リンク）の id。 */
    id?: string;
    /** このタブで切り替える本文の id（aria-controls）。部品全体の panelId より優先。 */
    panelId?: string;
    /** data-* 属性（{ 'data-shop-page-tab': 'top' }）。 */
    data?: Record<`data-${string}`, string>;
}
export declare function TabLabel({ label, shortLabel, className }: {
    label: ReactNode;
    shortLabel?: ReactNode;
    className: string;
}): import("react").JSX.Element;
export declare function TabBadgeView({ badge, max, className }: {
    badge: TabBadge | undefined;
    max: number;
    className: string;
}): import("react").JSX.Element | null;
/** 読み上げの名前（ariaLabel を渡したときだけ）。件数があれば後ろに足す（aria-label はボタンの中身を読まなくなるため）。 */
export declare function tabAriaLabel(ariaLabel: string | undefined, badge: TabBadge | undefined, max: number): string | undefined;
//# sourceMappingURL=tab-parts.d.ts.map