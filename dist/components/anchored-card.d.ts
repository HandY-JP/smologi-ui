export interface AnchorRect {
    left: number;
    top: number;
    width: number;
    height: number;
    right: number;
    bottom: number;
}
/**
 * カードを対象の下→上の順で、収まる側に置く。どちらにも収まらない大きな対象では画面の下端に寄せて重ねる
 * （カードが画面の外に切れないことを優先）。
 */
export declare function placeAnchoredCard(rect: AnchorRect, card: {
    width: number;
    height: number;
}, viewport: {
    width: number;
    height: number;
}, gap?: number): {
    left: number;
    top: number;
    side: 'below' | 'above' | 'over';
};
/** セレクタに当たる要素のうち、画面に描かれている（大きさのある）最初のもの。 */
export declare function findVisibleTarget(selector: string): Element | null;
/**
 * 対象の位置を追いかける（スクロール・リサイズ・遅れて出る要素・レイアウトの変化）。
 * 見つかったときに 1 度だけ画面内へ送る（scroll）。対象が無い間は null。
 */
export declare function useAnchorRect(selector: string | undefined, enabled: boolean, scroll: ScrollLogicalPosition): DOMRect | null;
//# sourceMappingURL=anchored-card.d.ts.map