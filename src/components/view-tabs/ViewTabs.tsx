'use client';
// ビュー段（タブ＝絞り込みの組み合わせに名前を付けたもの）と右の「＋」。v0.27.0。
// 出自: smologi src/components/layout/ViewTabsRow.tsx（2026-11-26 出荷一覧のモックで承認）。
// Seller の SavedViewTabs・スモロジの SavedProductViewTabs・B2B の OfferViewTabs を置き換えられるよう、
// 選んでいるタブの「⋯」（tabMenu・その場の名前変更）・ドラッグの並べ替え・最初に開く表示の印・
// 「＋」の中身の差し込み／差し替えを足した。状態・保存先・API は呼び出し側のフックが持つ（ここは見た目だけ）。
//
//   variant='row'（既定）… 工程タブの下に置く、小さめのタブの独立した行（ViewTabsRow と同じ）
//   variant='inline'     … ProcessSegment の segmentTrailing に入れる。区切り線＋工程タブと同じ大きさのタブ＋「＋」
//
// 選んでいるタブをもう一度押したときに外すかどうかは呼び出し側（onSelect は id を知らせるだけ）。
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDismiss } from '../Modal';
import { POPOVER_CLASS, POPOVER_HIDDEN_STYLE, useAnchorPosition } from './anchored-popover';
import { ViewTabButton, type ViewTabItem } from './ViewTabButton';
import { ViewTabMenu, type ViewTabMenuItem } from './ViewTabMenu';
import { ViewTabsAddMenu, type ViewTabsRecommended, type ViewTabsSaveHandler, type ViewTabsSavedItem } from './ViewTabsAddMenu';
import { useViewTabsDrag } from './use-view-tabs-drag';

/** smologi の ViewTabsRow と同じ props（import を変えるだけで移れる）。 */
export interface ViewTabsRowProps {
  ariaLabel: string;
  tabs: ViewTabItem[];
  currentId: string | null;
  /** 絞り込みを変えて今のビューとずれている（今のタブに小さな点） */
  dirty?: boolean;
  onSelect: (id: string) => void;
  /** false で右の「＋」（おすすめのビュー・保存）を出さない。既定 true */
  showViewMenu?: boolean;
  recommended?: ViewTabsRecommended[];
  onToggleRecommended?: (id: string) => void;
  saved?: ViewTabsSavedItem[];
  onDeleteSaved?: (id: string) => void;
  onSave?: ViewTabsSaveHandler;
  nameMaxLength?: number;
  /** 右端（今かかっている条件のチップなど）。row のときだけ。 */
  trailing?: ReactNode;
  dataTour?: string;
}

export interface ViewTabsProps extends ViewTabsRowProps {
  variant?: 'row' | 'inline';
  /** inline の先頭の区切り線。既定 true。 */
  divider?: boolean;
  /** 選んでいるタブの「⋯」の項目。editable なタブだけに出る。 */
  tabMenu?: ViewTabMenuItem[];
  /** その場の名前変更。渡すと「⋯」の先頭に「名前を変える」が入る（tabMenu に rename: true があればそこ）。 */
  onRename?: (id: string, name: string) => void | Promise<void>;
  /** ドラッグの並べ替え。editable なタブの id を新しい順で知らせる。 */
  onReorder?: (ids: string[]) => void;
  /** 最初に開く表示（タブに小さな星）。 */
  defaultId?: string | null;
  /** 「＋」の名前の欄の初期値。 */
  defaultName?: string;
  saving?: boolean;
  /** 保存の欄の上の見出し。 */
  saveHeading?: string;
  addMenuHeader?: ReactNode;
  addMenuNote?: ReactNode;
  /** 「＋」の中身をまるごと差し替える。 */
  renderAddMenu?: (ctx: { close: () => void }) => ReactNode;
  /** 「＋」の読み上げ・ツールチップ。既定「ビューを選ぶ・保存する」。 */
  addLabel?: string;
  /** 「＋」のポップの幅。既定 280。 */
  menuWidth?: number;
  /**
   * このタブが横スクロールの外にあれば見える位置へ寄せる（v0.27.1。値が変わるたび）。
   * 何もしなくても「＋」を開いている間と閉じてから 10 秒の間に増えたタブへは寄せる（renderAddMenu の保存も同じ）。
   */
  scrollToId?: string | null;
}

type Popup = 'add' | 'menu' | null;
const MENU_WIDTH = 220;
const RENAME_ITEM: ViewTabMenuItem = { key: '__rename', label: '名前を変える', rename: true };
/** 「＋」を閉じてから、増えたタブへ寄せるのを待つ時間。 */
const FOLLOW_NEW_MS = 10_000;

export function ViewTabs({
  ariaLabel, tabs, currentId, dirty = false, onSelect, showViewMenu = true, recommended = [], onToggleRecommended, saved = [],
  onDeleteSaved, onSave, nameMaxLength = 8, trailing, dataTour, variant = 'row', divider = true, tabMenu, onRename, onReorder,
  defaultId, defaultName, saving, saveHeading, addMenuHeader, addMenuNote, renderAddMenu, addLabel = 'ビューを選ぶ・保存する', menuWidth = 280,
  scrollToId,
}: ViewTabsProps) {
  const [popup, setPopup] = useState<Popup>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const addRef = useRef<HTMLButtonElement | null>(null);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // 「＋」を開いている間と閉じてからしばらくは、増えたタブへ寄せる（保存したビュー・オンにしたおすすめ）。
  const popupRef = useRef<Popup>(null);
  popupRef.current = popup;
  const followUntilRef = useRef(0);
  const close = useCallback(() => {
    if (popupRef.current === 'add') followUntilRef.current = Date.now() + FOLLOW_NEW_MS;
    setPopup(null);
  }, []);
  const scrollToTab = useCallback((id: string) => {
    const cells = scrollRef.current?.querySelectorAll<HTMLElement>('[data-view-tab-id]') ?? [];
    const cell = Array.from(cells).find((el) => el.dataset.viewTabId === id);
    cell?.querySelector<HTMLElement>('.sm-viewtab')?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }, []);
  const prevIdsRef = useRef<Set<string> | null>(null);
  const idsKey = tabs.map((t) => t.id).join('\u0000');
  useEffect(() => {
    const ids = tabs.map((t) => t.id);
    const prev = prevIdsRef.current;
    prevIdsRef.current = new Set(ids);
    if (!prev || (popupRef.current !== 'add' && Date.now() > followUntilRef.current)) return;
    const added = ids.filter((id) => !prev.has(id));
    if (added.length === 0) return;
    followUntilRef.current = 0;
    scrollToTab(added[added.length - 1]!);
    // tabs は毎回新しい配列になりやすいので、id の並びが変わったときだけ見る。
  }, [idsKey, scrollToTab]);
  useEffect(() => { if (scrollToId) scrollToTab(scrollToId); }, [scrollToId, scrollToTab]);
  const anchorRef = popup === 'menu' ? moreRef : addRef;
  useDismiss(panelRef, close, { enabled: popup !== null, ignore: anchorRef });
  const pos = useAnchorPosition(anchorRef, popup !== null, popup === 'menu' ? MENU_WIDTH : menuWidth);
  const drag = useViewTabsDrag(tabs, onReorder, renamingId);

  const menuItems = tabMenu || onRename
    ? [...(onRename && !tabMenu?.some((i) => i.rename) ? [RENAME_ITEM] : []), ...(tabMenu ?? [])]
    : [];
  const current = tabs.find((t) => t.id === currentId) ?? null;
  const inline = variant === 'inline';

  const pick = (item: ViewTabMenuItem) => {
    close();
    if (item.rename && current) setRenamingId(current.id);
    else item.onSelect?.();
  };
  const endRename = (tab: ViewTabItem, name: string | null) => {
    setRenamingId(null);
    const next = name?.trim();
    if (next && next !== tab.label) void onRename?.(tab.id, next);
  };
  const afterSave = () => {
    close();
    // 増えたタブ（右端）が見えるように寄せる。
    requestAnimationFrame(() => { const el = scrollRef.current; if (el) el.scrollLeft = el.scrollWidth; });
  };

  const tabEls = tabs.map((t) => {
    const on = t.id === currentId;
    const editable = t.editable !== false;
    return (
      <span key={t.id} className="sm-viewtabs-cell" data-view-tab-id={t.id}>
        {t.dividerBefore && <span className="sm-viewtabs-div" aria-hidden />}
        <ViewTabButton
          tab={t}
          on={on}
          dirty={dirty}
          small={!inline}
          isDefault={defaultId != null && defaultId === t.id}
          menu={on && editable && menuItems.length > 0
            ? { open: popup === 'menu', onToggle: () => setPopup(popup === 'menu' ? null : 'menu'), anchorRef: moreRef }
            : undefined}
          renaming={renamingId === t.id}
          nameMaxLength={nameMaxLength}
          onSelect={() => { close(); onSelect(t.id); }}
          onRenameEnd={(name) => endRename(t, name)}
          drag={editable ? drag(t.id) : undefined}
        />
      </span>
    );
  });

  const addButton = showViewMenu ? (
    <button
      ref={addRef}
      type="button"
      aria-label={addLabel}
      title={addLabel}
      aria-haspopup="dialog"
      aria-expanded={popup === 'add'}
      onClick={() => setPopup(popup === 'add' ? null : 'add')}
      className={inline ? `sb-stage-tab sm-viewtabs-add${popup === 'add' ? ' is-open' : ''}` : `sm-viewtabs-add-sm${popup === 'add' ? ' is-open' : ''}`}
    >
      {inline ? (
        <svg className="sm-viewtab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
          <path strokeLinecap="round" d="M12 5v14M5 12h14" />
        </svg>
      ) : '＋'}
    </button>
  ) : null;

  const style = pos ?? POPOVER_HIDDEN_STYLE;
  const panel = popup === 'add' && showViewMenu ? (
    <div ref={panelRef} role="dialog" aria-label="ビュー" className={`${POPOVER_CLASS} sm-viewmenu`} style={{ ...style, width: menuWidth }}>
      {renderAddMenu ? renderAddMenu({ close }) : (
        <ViewTabsAddMenu
          recommended={recommended} onToggleRecommended={onToggleRecommended} saved={saved} onDeleteSaved={onDeleteSaved}
          onSave={onSave} nameMaxLength={nameMaxLength} defaultName={defaultName} saving={saving} saveHeading={saveHeading}
          header={addMenuHeader} note={addMenuNote} onSaved={afterSave}
        />
      )}
    </div>
  ) : popup === 'menu' && current ? (
    <ViewTabMenu label={`ビュー「${current.label}」の操作`} items={menuItems} onPick={pick} panelRef={panelRef} style={style} width={MENU_WIDTH} />
  ) : null;
  const portal = panel && typeof document !== 'undefined' ? createPortal(panel, document.body) : null;

  const list = (
    <div ref={scrollRef} role="group" aria-label={ariaLabel} data-tour={inline ? dataTour : undefined} className={inline ? 'sm-viewtabs-scroll is-inline' : 'sm-viewtabs-scroll'}>
      {tabEls}
      {!inline && addButton}
    </div>
  );

  if (inline) {
    return (
      <>
        {divider && <span className="sm-viewtabs-div" aria-hidden />}
        {tabs.length > 0 && list}
        {addButton}
        {portal}
      </>
    );
  }
  return (
    <div className="sm-viewtabs-row" data-tour={dataTour}>
      {list}
      {/* 残りの幅を渡す（FilterChipRow は入り切らない分を「＋n」に畳む）。 */}
      {trailing && <div className="sm-viewtabs-trailing">{trailing}</div>}
      {portal}
    </div>
  );
}

/** smologi の ViewTabsRow と同じ名前（variant='row' が既定）。 */
export const ViewTabsRow = ViewTabs;
export type { ViewTabItem, ViewTabMenuItem, ViewTabsRecommended, ViewTabsSavedItem, ViewTabsSaveHandler };
