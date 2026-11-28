import { type RefObject } from 'react';
/**
 * 開いているメニューを外側の操作で閉じる（外側の押下・右クリック・スクロール・リサイズ・
 * ウィンドウを離れる・Escape）。メニューの中のスクロールでは閉じない。
 *
 * macOS では contextmenu の発火順の都合で、開いた直後に自分自身のイベントで閉じてしまうことが
 * あるため、登録は rAF 後にする。`openKey` が変わる（別の行で開き直す）たびに付け直す。
 */
export declare function useRowMenuDismiss(open: boolean, menuRef: RefObject<HTMLElement | null>, close: () => void, openKey?: number): void;
//# sourceMappingURL=useRowMenuDismiss.d.ts.map