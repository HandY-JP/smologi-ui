'use client';

/**
 * 一覧の「行の右クリックメニュー」。
 *
 *   const rowMenu = useRowContextMenu<Row>((ctx) => [ ...項目... ], { ariaLabel: '受注の操作' });
 *   <tr {...rowMenu.getRowProps(row)}> ... </tr>
 *   {rowMenu.menu}
 *
 * 方針:
 * - 入力欄・ボタンの上と、文字を選んでいるときはブラウザ標準のメニューを残す（奪わない）。
 *   リンク・画像の上も標準のまま。ただし allowOnLinks なら行のメニューを出す（カード全体がリンクの一覧）
 * - タッチ端末（pointer: fine でない）では何もしない＝長押しの標準動作を妨げない
 * - 行クリック（選択）と共存する。右クリックでは選択を動かさない
 * - Escape / 外側クリック / スクロール / リサイズで閉じ、フォーカスは開いた行へ返す
 * - Menu キー / Shift+F10 で開き、↑↓ Home End で移動、Enter / Space で実行
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useConfirmOnce } from '../ConfirmProvider';
import { hasActiveTextSelection, isNativeContextMenuTarget, supportsFinePointer } from './guards';
import {
  buildRowMenuItems,
  computeRowMenuPlacement,
  edgeRowMenuIndex,
  isRowMenuSelectable,
  nextRowMenuIndex,
  type RowMenuItem,
  type RowMenuItemInput,
  type RowMenuPlacement,
} from './items';
import { ROW_MENU_COLORS, RowContextMenuRow } from './RowContextMenuRow';
import { useRowMenuDismiss } from './useRowMenuDismiss';

export interface RowContextMenuContext<Row> {
  row: Row;
  /** キーボード（Menu キー / Shift+F10 / 「その他」ボタン）で開いたか。 */
  viaKeyboard: boolean;
}

export interface UseRowContextMenuOptions {
  /** true の間は開かない（一括処理中など）。 */
  disabled?: boolean;
  ariaLabel?: string;
  /** リンク・画像の上でも行のメニューを出す（カード全体がリンクの商品一覧など）。既定 false。 */
  allowOnLinks?: boolean;
}

export interface RowMenuTriggerProps {
  onContextMenu: (event: ReactMouseEvent) => void;
  onKeyDown: (event: ReactKeyboardEvent) => void;
}

export interface RowContextMenuHandle<Row> {
  /** <tr> / カードに展開する。既存の onClick とは競合しない（onKeyDown は合成すること）。 */
  getRowProps: (row: Row) => RowMenuTriggerProps;
  /** body へポータルで出すメニュー本体。 */
  menu: ReactNode;
  open: boolean;
  close: () => void;
  /**
   * 「その他」ボタンなど、右クリック以外の入口から開く。ポインタ種別や対象要素のガードは掛けない
   * （ガードは標準の右クリック・長押しを奪わないためのもので、明示的なボタン操作には当てはまらない）。
   * viaKeyboard（既定 true）の間は、キーボードで開いたときと同じく先頭項目へフォーカスが乗る。
   */
  openMenuAt: (row: Row, x: number, y: number, viaKeyboard?: boolean) => void;
}

interface OpenState {
  items: RowMenuItem[];
  anchorX: number;
  anchorY: number;
  viaKeyboard: boolean;
  /** 同じ行で開き直したときも測り直すためのキー。 */
  seq: number;
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useRowContextMenu<Row>(
  build: (ctx: RowContextMenuContext<Row>) => readonly RowMenuItemInput[],
  options: UseRowContextMenuOptions = {},
): RowContextMenuHandle<Row> {
  // build / options は毎レンダー変わる。ハンドラの同一性を保つため ref 経由で最新を読む。
  const buildRef = useRef(build);
  const optionsRef = useRef(options);
  useEffect(() => {
    buildRef.current = build;
    optionsRef.current = options;
  });

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [state, setState] = useState<OpenState | null>(null);
  const [placement, setPlacement] = useState<RowMenuPlacement | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const seqRef = useRef(0);

  const close = useCallback(() => {
    setState(null);
    setPlacement(null);
    setActiveIndex(-1);
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    // フォーカスを開いた場所（行）へ返す。既に外れていたら何もしない。
    if (target?.isConnected) target.focus({ preventScroll: true });
  }, []);

  const openAt = useCallback((row: Row, x: number, y: number, viaKeyboard: boolean): boolean => {
    if (optionsRef.current.disabled) return false;
    const items = buildRowMenuItems(buildRef.current({ row, viaKeyboard }));
    if (items.length === 0) return false;

    const active = typeof document === 'undefined' ? null : document.activeElement;
    // 開き直し（メニュー内にフォーカスがある）ときは最初の戻り先を保つ。
    if (!menuRef.current?.contains(active)) {
      returnFocusRef.current = active instanceof HTMLElement ? active : null;
    }

    seqRef.current += 1;
    itemRefs.current = [];
    setState({ items, anchorX: x, anchorY: y, viaKeyboard, seq: seqRef.current });
    setPlacement(null);
    setActiveIndex(viaKeyboard ? edgeRowMenuIndex(items, 'first') : -1);
    return true;
  }, []);

  const getRowProps = useCallback((row: Row): RowMenuTriggerProps => ({
    onContextMenu: (event: ReactMouseEvent) => {
      const opts = optionsRef.current;
      if (opts.disabled) return;
      if (!supportsFinePointer()) return;
      if (isNativeContextMenuTarget(event.target, { allowOnLinks: opts.allowOnLinks })) return;
      if (hasActiveTextSelection()) return;
      if (openAt(row, event.clientX, event.clientY, false)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    onKeyDown: (event: ReactKeyboardEvent) => {
      const opts = optionsRef.current;
      if (opts.disabled) return;
      const viaMenuKey = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
      if (!viaMenuKey) return;
      if (isNativeContextMenuTarget(event.target, { allowOnLinks: opts.allowOnLinks })) return;
      // キーボードでは行そのものをアンカーにする（マウス位置が無いため）。
      const rect = event.currentTarget.getBoundingClientRect();
      if (openAt(row, Math.round(rect.left) + 24, Math.round(rect.top) + 24, true)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
  }), [openAt]);

  // 実寸を測ってから位置を決める（端で反転・クランプする）。
  useIsomorphicLayoutEffect(() => {
    if (!state) return;
    const element = menuRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    setPlacement(computeRowMenuPlacement({
      anchorX: state.anchorX,
      anchorY: state.anchorY,
      menuWidth: rect.width,
      menuHeight: rect.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    }));
  }, [state]);

  // フォーカス（roving tabindex）。マウスで開いたときはメニュー自身に当てる。
  useEffect(() => {
    if (!state) return;
    if (activeIndex >= 0) itemRefs.current[activeIndex]?.focus({ preventScroll: true });
    else menuRef.current?.focus({ preventScroll: true });
  }, [state, activeIndex]);

  useRowMenuDismiss(state !== null, menuRef, close, state?.seq);

  const confirm = useConfirmOnce();

  const activate = useCallback(async (item: RowMenuItem) => {
    if (item.kind !== 'action' || item.disabled) return;
    if (item.confirm && !(await confirm(item.confirm))) return;
    close();
    item.onSelect();
  }, [close, confirm]);

  const onMenuKeyDown = useCallback((event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = state?.items;
    if (!items) return;
    const stop = () => { event.preventDefault(); event.stopPropagation(); };
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      stop();
      setActiveIndex((prev) => nextRowMenuIndex(items, prev, event.key === 'ArrowDown' ? 1 : -1));
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      stop();
      setActiveIndex(edgeRowMenuIndex(items, event.key === 'Home' ? 'first' : 'last'));
      return;
    }
    if (event.key === 'Tab') {
      stop();
      close();
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const item = activeIndex >= 0 ? items[activeIndex] : undefined;
    if (!item) return;
    if (item.kind === 'link') {
      // Enter はアンカーの既定動作（target を含む）に任せる。Space は既定では効かない。
      if (event.key === 'Enter') {
        close();
        return;
      }
      stop();
      itemRefs.current[activeIndex]?.click();
      return;
    }
    stop();
    void activate(item);
  }, [activate, activeIndex, close, state]);

  const menu = mounted && state
    ? createPortal(
      <div
        key={state.seq}
        ref={menuRef}
        role="menu"
        aria-label={options.ariaLabel ?? '行の操作'}
        tabIndex={-1}
        className="sb-row-menu fixed z-[95] w-max min-w-[16rem] max-w-[22rem] overflow-y-auto overflow-x-hidden rounded-xl border p-1.5 focus:outline-none"
        style={{
          left: placement?.left ?? state.anchorX,
          top: placement?.top ?? state.anchorY,
          maxHeight: placement?.maxHeight,
          backgroundColor: ROW_MENU_COLORS.bg,
          borderColor: ROW_MENU_COLORS.line,
          color: ROW_MENU_COLORS.ink,
          boxShadow: ROW_MENU_COLORS.shadow,
          // 実寸を測るまでは見せない。visibility:hidden だとフォーカスできないので opacity で隠す。
          opacity: placement ? undefined : 0,
          pointerEvents: placement ? undefined : 'none',
        }}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={onMenuKeyDown}
      >
        {state.items.map((item, index) => (
          <RowContextMenuRow
            key={`${item.kind}-${index}`}
            item={item}
            active={index === activeIndex}
            onHover={() => { if (isRowMenuSelectable(item)) setActiveIndex(index); }}
            onActivate={() => { void activate(item); }}
            onLinkClick={close}
            registerRef={(element) => { itemRefs.current[index] = element; }}
          />
        ))}
      </div>,
      document.body,
    )
    : null;

  const openMenuAt = useCallback((row: Row, x: number, y: number, viaKeyboard = true) => {
    openAt(row, x, y, viaKeyboard);
  }, [openAt]);

  return { getRowProps, menu, open: state !== null, close, openMenuAt };
}
