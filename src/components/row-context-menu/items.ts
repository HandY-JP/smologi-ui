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

export type RowMenuItem =
  | RowMenuHeaderItem
  | RowMenuSeparatorItem
  | RowMenuActionItem
  | RowMenuLinkItem;

/** false / null / undefined を混ぜて条件付きの項目を書けるようにする。 */
export type RowMenuItemInput = RowMenuItem | false | null | undefined;

export type RowMenuSelectableItem = RowMenuActionItem | RowMenuLinkItem;

export function isRowMenuSelectable(item: RowMenuItem): item is RowMenuSelectableItem {
  return item.kind === 'action' || item.kind === 'link';
}

/** キーボードで止まれる項目か（見出し・区切り・押せない項目は飛ばす）。 */
function isRowMenuFocusable(item: RowMenuItem): boolean {
  return isRowMenuSelectable(item) && !(item.kind === 'action' && item.disabled);
}

/** 空の項目を落とし、前後・連続の区切りを整理する。選べる項目が無ければ空（メニューを開かない）。 */
export function buildRowMenuItems(input: readonly RowMenuItemInput[]): RowMenuItem[] {
  const items = input.filter((item): item is RowMenuItem => Boolean(item));
  const trimmed: RowMenuItem[] = [];
  for (const item of items) {
    if (item.kind === 'separator') {
      const previous = trimmed[trimmed.length - 1];
      if (!previous || previous.kind === 'separator' || previous.kind === 'header') continue;
    }
    trimmed.push(item);
  }
  while (trimmed.length > 0) {
    const last = trimmed[trimmed.length - 1];
    if (last.kind === 'separator' || last.kind === 'header') trimmed.pop();
    else break;
  }
  return trimmed.some(isRowMenuSelectable) ? trimmed : [];
}

/** 次に移動する項目の index（区切り・見出し・押せない項目は飛ばす。端で折り返す）。 */
export function nextRowMenuIndex(items: readonly RowMenuItem[], current: number, step: 1 | -1): number {
  const total = items.length;
  if (total === 0) return -1;
  for (let offset = 1; offset <= total; offset += 1) {
    const index = ((current + step * offset) % total + total) % total;
    if (isRowMenuFocusable(items[index])) return index;
  }
  return current;
}

/** 先頭・末尾の止まれる項目の index。無ければ -1。 */
export function edgeRowMenuIndex(items: readonly RowMenuItem[], edge: 'first' | 'last'): number {
  const order = items.map((_, index) => index);
  if (edge === 'last') order.reverse();
  for (const index of order) {
    if (isRowMenuFocusable(items[index])) return index;
  }
  return -1;
}

export interface RowMenuPlacement {
  left: number;
  top: number;
  maxHeight: number;
}

const VIEWPORT_MARGIN = 8;

/** 画面端で反転・クランプした表示位置（実寸を測ってから呼ぶ）。 */
export function computeRowMenuPlacement({
  anchorX,
  anchorY,
  menuWidth,
  menuHeight,
  viewportWidth,
  viewportHeight,
}: {
  anchorX: number;
  anchorY: number;
  menuWidth: number;
  menuHeight: number;
  viewportWidth: number;
  viewportHeight: number;
}): RowMenuPlacement {
  const maxHeight = Math.max(120, viewportHeight - VIEWPORT_MARGIN * 2);
  const height = Math.min(menuHeight, maxHeight);

  let left = anchorX;
  if (left + menuWidth > viewportWidth - VIEWPORT_MARGIN) left = anchorX - menuWidth;
  left = Math.min(Math.max(left, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, viewportWidth - menuWidth - VIEWPORT_MARGIN));

  let top = anchorY;
  if (top + height > viewportHeight - VIEWPORT_MARGIN) top = anchorY - height;
  top = Math.min(Math.max(top, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, viewportHeight - height - VIEWPORT_MARGIN));

  return { left: Math.round(left), top: Math.round(top), maxHeight };
}
