/**
 * 行の右クリックメニュー（useRowContextMenu）の項目の型と、純関数（テスト済み）。
 * React の実体には触れない（ReactNode は型だけ）。
 */
import type { ReactNode } from 'react';
import type { ConfirmOptions } from '../ConfirmProvider';
export interface RowMenuHeaderItem {
    kind: 'header';
    label: string;
}
export interface RowMenuSeparatorItem {
    kind: 'separator';
}
interface RowMenuSelectableBase {
    label: string;
    /** 左に出す 16px の線アイコン（RowMenuIcon など）。無い項目も文字の頭はそろう。 */
    icon?: ReactNode;
    /** その行でいちばんよくやる操作（太字）。ふつうは先頭の 1 つだけ。 */
    emphasis?: boolean;
}
export interface RowMenuActionItem extends RowMenuSelectableBase {
    kind: 'action';
    onSelect: () => void;
    disabled?: boolean;
    /** disabled のときに項目の下へ小さく出す理由。 */
    disabledReason?: string;
    /** 実行前に出す確認（質問形のタイトル＋実行ボタン）。 */
    confirm?: ConfirmOptions;
    /** 取り消し・削除など（赤字）。 */
    danger?: boolean;
}
export interface RowMenuLinkItem extends RowMenuSelectableBase {
    kind: 'link';
    href: string;
    /** 新しいタブで開く（右に ↗ を出す）。 */
    newTab?: boolean;
    /** ファイルとして保存させる（<a download>）。 */
    download?: boolean;
}
export type RowMenuItem = RowMenuHeaderItem | RowMenuSeparatorItem | RowMenuActionItem | RowMenuLinkItem;
/** false / null / undefined を混ぜて条件付きの項目を書けるようにする。 */
export type RowMenuItemInput = RowMenuItem | false | null | undefined;
export type RowMenuSelectableItem = RowMenuActionItem | RowMenuLinkItem;
export declare function isRowMenuSelectable(item: RowMenuItem): item is RowMenuSelectableItem;
/** 空の項目を落とし、前後・連続の区切りを整理する。選べる項目が無ければ空（メニューを開かない）。 */
export declare function buildRowMenuItems(input: readonly RowMenuItemInput[]): RowMenuItem[];
/** 次に移動する項目の index（区切り・見出し・押せない項目は飛ばす。端で折り返す）。 */
export declare function nextRowMenuIndex(items: readonly RowMenuItem[], current: number, step: 1 | -1): number;
/** 先頭・末尾の止まれる項目の index。無ければ -1。 */
export declare function edgeRowMenuIndex(items: readonly RowMenuItem[], edge: 'first' | 'last'): number;
export interface RowMenuPlacement {
    left: number;
    top: number;
    maxHeight: number;
}
/** 画面端で反転・クランプした表示位置（実寸を測ってから呼ぶ）。 */
export declare function computeRowMenuPlacement({ anchorX, anchorY, menuWidth, menuHeight, viewportWidth, viewportHeight, }: {
    anchorX: number;
    anchorY: number;
    menuWidth: number;
    menuHeight: number;
    viewportWidth: number;
    viewportHeight: number;
}): RowMenuPlacement;
export {};
//# sourceMappingURL=items.d.ts.map