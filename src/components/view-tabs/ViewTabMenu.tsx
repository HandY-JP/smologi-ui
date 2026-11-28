'use client';
// 選んでいるビューのタブの「⋯」メニュー（上書き保存・変更を戻す・名前を変える・最初に開く表示・削除など）。
// 項目は呼び出し側が並べる（ViewTabs の tabMenu）。rename: true の項目はその場の名前変更を始める。
import { Fragment, type CSSProperties, type RefObject } from 'react';
import { POPOVER_CLASS } from './anchored-popover';

export interface ViewTabMenuItem {
  key: string;
  label: string;
  onSelect?: () => void;
  /** 押すとタブの上で名前の変更を始める（ViewTabs の onRename が呼ばれる）。 */
  rename?: boolean;
  /** 削除など（赤い文字）。 */
  danger?: boolean;
  disabled?: boolean;
  /** いちばん勧めたい操作（アクセント色・太字。例: 上書き保存）。 */
  emphasized?: boolean;
  /** この項目の前に区切り線。 */
  separatorBefore?: boolean;
}

export function ViewTabMenu({
  label, items, onPick, panelRef, style, width,
}: {
  label: string;
  items: readonly ViewTabMenuItem[];
  onPick: (item: ViewTabMenuItem) => void;
  panelRef: RefObject<HTMLDivElement | null>;
  style: CSSProperties;
  width: number;
}) {
  return (
    <div ref={panelRef} role="menu" aria-label={label} className={`${POPOVER_CLASS} sm-viewmenu sm-viewmenu-actions`} style={{ ...style, width }}>
      {items.map((item) => (
        <Fragment key={item.key}>
          {item.separatorBefore && <hr className="sm-viewmenu-rule" />}
          <button
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onClick={() => onPick(item)}
            className={`sm-viewmenu-item${item.emphasized ? ' is-emphasized' : ''}${item.danger ? ' is-danger' : ''}`}
          >
            {item.label}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
