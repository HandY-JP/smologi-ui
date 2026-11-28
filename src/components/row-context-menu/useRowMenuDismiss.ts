'use client';

import { useEffect, type RefObject } from 'react';

/**
 * 開いているメニューを外側の操作で閉じる（外側の押下・右クリック・スクロール・リサイズ・
 * ウィンドウを離れる・Escape）。メニューの中のスクロールでは閉じない。
 *
 * macOS では contextmenu の発火順の都合で、開いた直後に自分自身のイベントで閉じてしまうことが
 * あるため、登録は rAF 後にする。`openKey` が変わる（別の行で開き直す）たびに付け直す。
 */
export function useRowMenuDismiss(
  open: boolean,
  menuRef: RefObject<HTMLElement | null>,
  close: () => void,
  openKey?: number,
): void {
  useEffect(() => {
    if (!open) return undefined;
    let disposed = false;

    const closeIfOutside = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && menuRef.current?.contains(target)) return;
      close();
    };
    const onResize = () => close();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };

    const raf = requestAnimationFrame(() => {
      if (disposed) return;
      document.addEventListener('mousedown', closeIfOutside, true);
      // 別の場所での右クリックは、いったん閉じてから行側のハンドラが新しい位置で開き直す。
      document.addEventListener('contextmenu', closeIfOutside, true);
      document.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('scroll', closeIfOutside, true);
      window.addEventListener('resize', onResize);
      window.addEventListener('blur', onResize);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', closeIfOutside, true);
      document.removeEventListener('contextmenu', closeIfOutside, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', closeIfOutside, true);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('blur', onResize);
    };
  }, [open, menuRef, close, openKey]);
}
