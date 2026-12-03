import { type RefObject } from 'react';
export declare const DOCK_BOTTOM_VAR = "--sb-dock-bottom";
/** 帯が無い時の値（浮いたバーの層の上 12px + 検索ピル 44px）。tabs.css の :root と同じ。 */
export declare const DOCK_BOTTOM_DEFAULT_PX = 56;
/** 列見出しなどを貼り付ける位置（帯の下端 + gap px）。style={{ top: stickyTopBelowDock() }} などに使う。 */
export declare function stickyTopBelowDock(gapPx?: number): string;
/** 帯（el）の下端を測って --sb-dock-bottom に書く。active が false になるか外れたら消す。 */
export declare function useDockBottomVar(ref: RefObject<HTMLElement | null>, active: boolean): void;
//# sourceMappingURL=dock-bottom.d.ts.map