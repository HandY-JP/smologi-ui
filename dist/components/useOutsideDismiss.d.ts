import { type RefObject } from 'react';
export type OutsideDismissEvent = 'mousedown' | 'pointerdown' | 'touchstart';
export interface OutsideDismissOptions {
    /** 外側を押したとみなすイベント（document に bubble で付ける）。既定 ['mousedown']。 */
    events?: readonly OutsideDismissEvent[];
    /** Escape（document の keydown・bubble）で閉じるか。既定 true。 */
    escape?: boolean;
    /**
     * 1 つ目の ref がまだ空（null）のときに外側を押したらどうするか。
     * 'close'（既定）= 閉じる（`!ref.current?.contains(target)` の形）。
     * 'ignore' = 何もしない（`ref.current && !ref.current.contains(target)` の形）。
     */
    whenFirstRefEmpty?: 'close' | 'ignore';
}
type ElementRef = RefObject<HTMLElement | null>;
/**
 * open の間、refs の外側を押すか Escape を押したら close を呼ぶ。
 * refs は「内側」とみなす要素（トリガーのボタン・portal したパネルなど）。呼び出し側の useRef（安定した参照）を渡す。
 */
export declare function useOutsideDismiss(open: boolean, close: () => void, refs: ElementRef | readonly ElementRef[], { events, escape, whenFirstRefEmpty }?: OutsideDismissOptions): void;
export {};
//# sourceMappingURL=useOutsideDismiss.d.ts.map