'use client';
// ビュー段のタブ 1 つ。ふつうのタブ（ボタン）／選んでいて「⋯」付き／名前を変えている途中、の 3 通り。
// 土台は工程タブと同じ .sb-stage-tab（inline）。row は小さめ（.sm-viewtab-sm）。
import { useEffect, useState, type DragEvent, type RefObject } from 'react';

export interface ViewTabItem {
  id: string;
  label: string;
  title?: string;
  /** 色の点（出荷グループなど）。アプリの完全なクラス名（bg-…）で渡す。 */
  dotClass?: string;
  /** 小さく添える件数（お客様の出荷一覧の内訳など）。無ければ出さない。 */
  count?: number | null;
  onPrefetch?: () => void;
  /** false で「⋯」メニュー・名前変更・並べ替えの対象から外す（おすすめのビューなど）。既定 true。 */
  editable?: boolean;
  /** このタブの前に細い区切り線（おすすめと保存したビューの間など）。 */
  dividerBefore?: boolean;
}

export interface ViewTabDrag {
  draggable: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOver: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
}

const DOTS = (
  <svg className="sm-viewtab-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
  </svg>
);

export function ViewTabButton({
  tab, on, dirty, small, isDefault, menu, renaming, nameMaxLength, onSelect, onRenameEnd, drag,
}: {
  tab: ViewTabItem;
  on: boolean;
  dirty: boolean;
  small: boolean;
  isDefault: boolean;
  /** 選んでいるタブに「⋯」を出すとき。 */
  menu?: { open: boolean; onToggle: () => void; anchorRef: RefObject<HTMLButtonElement | null> };
  renaming: boolean;
  nameMaxLength: number;
  onSelect: () => void;
  /** 名前変更の終わり（Enter・外へ出た＝name、Esc＝null）。 */
  onRenameEnd: (name: string | null) => void;
  drag?: ViewTabDrag;
}) {
  const [text, setText] = useState(tab.label.slice(0, nameMaxLength));
  // 名前変更を始めるたびに今の名前から始める。
  useEffect(() => { if (renaming) setText(tab.label.slice(0, nameMaxLength)); }, [renaming, tab.label, nameMaxLength]);
  const cls = `sb-stage-tab sm-viewtab${small ? ' sm-viewtab-sm' : ''}${on ? ' current' : ''}`;
  const title = isDefault ? `${tab.title ?? tab.label}（最初に開く表示）` : tab.title ?? tab.label;

  if (renaming) {
    return (
      <span className={`${cls} current`}>
        <input
          type="text"
          value={text}
          maxLength={nameMaxLength}
          autoFocus
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => onRenameEnd(text)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.blur();
            } else if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              onRenameEnd(null);
            }
          }}
          aria-label="新しいビュー名"
          className="sm-viewtab-rename"
        />
      </span>
    );
  }

  const inner = (
    <>
      {tab.dotClass && <span aria-hidden className={`sm-viewtab-dot ${tab.dotClass}`} />}
      {tab.label}
      {tab.count != null && <span className="sm-viewtab-count">{tab.count > 999 ? '999+' : tab.count.toLocaleString()}</span>}
      {isDefault && (
        <svg className="sm-viewtab-default" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
        </svg>
      )}
      {on && dirty && (
        <span title="絞り込みを変えています" className="sm-viewtab-dirty">
          <span className="sm-sr-only">（絞り込みを変えています）</span>
        </span>
      )}
    </>
  );

  if (on && menu) {
    return (
      <span className={`${cls} sm-viewtab-hasmenu`} title={title} {...drag}>
        <button type="button" aria-pressed onClick={onSelect} className="sm-viewtab-label">{inner}</button>
        <button
          ref={menu.anchorRef}
          type="button"
          aria-label={`ビュー「${tab.label}」の操作`}
          aria-haspopup="menu"
          aria-expanded={menu.open}
          onClick={menu.onToggle}
          className={`sm-viewtab-more${menu.open ? ' is-open' : ''}`}
        >
          {DOTS}
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      title={title}
      onClick={onSelect}
      onMouseEnter={tab.onPrefetch}
      onFocus={tab.onPrefetch}
      className={cls}
      {...drag}
    >
      {inner}
    </button>
  );
}
