export type SelectPanelPosition = {
    left: number;
    width: number;
    maxHeight: number;
    /** 下へ開くときは top、上へ開くときは bottom だけが入る。 */
    top?: number;
    bottom?: number;
};
type TriggerRect = Pick<DOMRect, 'top' | 'bottom' | 'left' | 'width'>;
export declare function selectPanelPosition(rect: TriggerRect, viewport: {
    width: number;
    height: number;
}, inline: boolean): SelectPanelPosition;
export declare function sameSelectPanelPosition(a: SelectPanelPosition | null, b: SelectPanelPosition): boolean;
/** 欄が乗っている面（モーダルなど）より必ず上に出すための z-index。祖先のいちばん大きい値 + 1。 */
export declare function selectPanelZIndex(trigger: HTMLElement | null, base?: number): number;
/** portal した候補パネルの印。外側クリックで閉じるフックは、この中のクリックを「外側」と見なさない。 */
export declare const SELECT_PANEL_ATTR = "data-sm-select-panel";
export declare function isInSelectPanel(target: EventTarget | null): boolean;
export {};
//# sourceMappingURL=select-panel-position.d.ts.map