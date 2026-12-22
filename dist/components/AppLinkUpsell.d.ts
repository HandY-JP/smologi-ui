import type { ReactNode } from 'react';
/** いま使っているアプリ（図で塗りになる側）。 */
export type AppLinkSelf = 'seller' | 'smologi';
export interface AppLinkFlowProps {
    /** いま使っているアプリ。塗りの箱になり、もう片方は点線の枠になる。 */
    self: AppLinkSelf;
    className?: string;
}
export declare function AppLinkFlow({ self, className }: AppLinkFlowProps): import("react").JSX.Element;
/** 右の下線リンク。移動なら href、その場の操作なら onClick。 */
export type AppLinkSecondary = {
    label: string;
    href: string;
} | {
    label: string;
    onClick: () => void;
};
export interface AppLinkUpsellCardProps {
    /** 相手のアプリの名前（「スモロジ」「Seller」）。 */
    badge: string;
    title: string;
    self: AppLinkSelf;
    /** できること（✓ の行）。3 つを目安に。 */
    points: string[];
    primaryLabel: string;
    onPrimary: () => void;
    /** 省略すると出さない。 */
    secondary?: AppLinkSecondary;
    footnote?: ReactNode;
}
export declare function AppLinkUpsellCard({ badge, title, self, points, primaryLabel, onPrimary, secondary, footnote }: AppLinkUpsellCardProps): import("react").JSX.Element;
export interface AppLinkHintLineProps {
    text: string;
    actionLabel: string;
    onAction: () => void;
    /** 既定「表示しない」。 */
    dismissLabel?: string;
    onDismiss: () => void;
}
export declare function AppLinkHintLine({ text, actionLabel, onAction, dismissLabel, onDismiss }: AppLinkHintLineProps): import("react").JSX.Element;
/**
 * 1 行の案内の「表示しない」を端末に覚える（localStorage の `app-link-hint:<key>`）。
 * サーバーでの描画と hydration の間は true（＝出さない）を返し、記録を読めてから出す（ちらつかせない）。
 */
export declare function useAppLinkHintDismissed(key: string): [dismissed: boolean, dismiss: () => void];
export interface AppLinkStep {
    title: string;
    description: string;
}
export interface AppLinkStartModalProps {
    open: boolean;
    onClose: () => void;
    badge: string;
    title: string;
    /** 見出しの下の 1 行。 */
    lead: string;
    steps: AppLinkStep[];
    primaryLabel: string;
    /** 別のタブで開く。 */
    primaryHref: string;
    /** 契約の手続きができる人か。false のときはボタンの代わりに cannotStartText を出す。既定 true。 */
    canStart?: boolean;
    /** 既定「管理者のアカウントから始められます」。 */
    cannotStartText?: string;
}
export declare function AppLinkStartModal({ open, onClose, badge, title, lead, steps, primaryLabel, primaryHref, canStart, cannotStartText, }: AppLinkStartModalProps): import("react").JSX.Element;
//# sourceMappingURL=AppLinkUpsell.d.ts.map