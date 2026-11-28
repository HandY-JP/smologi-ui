import { type RefObject } from 'react';
/** ポップの面（fixed・角 12・罫線・影）。styles/tabs.css の .sm-popover。 */
export declare const POPOVER_CLASS = "sm-popover";
/** ボタンの下に fixed で置く位置（左端は画面からはみ出さないよう詰める）。閉じているときは null。 */
export declare function useAnchorPosition(anchor: RefObject<HTMLElement | null>, open: boolean, width: number): {
    top: number;
    left: number;
} | null;
/** 位置が決まるまでは画面外に置く（一瞬左上に出ないように）。 */
export declare const POPOVER_HIDDEN_STYLE: {
    readonly top: -9999;
    readonly left: 0;
    readonly opacity: 0;
};
/** role="switch" のボタンの右端に置くつまみ（見た目だけ。状態は親の aria-checked が持つ）。 */
export declare function SwitchKnob({ on }: {
    on: boolean;
}): import("react").JSX.Element;
//# sourceMappingURL=anchored-popover.d.ts.map