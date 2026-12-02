import { type TopBarFit } from './app-chrome';
export interface TopBarFitOptions {
    /**
     * 工程をバーの中（第1行の中央スロット・丸いピル）に置く古い形に戻す（v0.30.0）。既定 false＝工程は
     * いつも第2行（バーの下のタブの行）で、processInRow2 は常に true。
     */
    stagesInBar?: boolean;
    /** 表示中のページが工程を持たない（スモロジ本体の useTopBarFit の第 2 引数と同じ）。工程の幅を 0 とみなす。 */
    noProcess?: boolean;
}
/**
 * 第1行の検索ピルの幅と、工程の置き場所（processInRow2）を決める。
 * 第 2 引数は options か、スモロジ本体の局所版と同じ noProcess の真偽値（import を差し替えるだけで移れるように）。
 */
export declare function useTopBarFit(setTopBarFit: React.Dispatch<React.SetStateAction<TopBarFit>>, options?: TopBarFitOptions | boolean): {
    rowRef: import("react").RefObject<HTMLDivElement | null>;
    toolsSlotRef: import("react").RefObject<HTMLDivElement | null>;
    centerSlotRef: import("react").RefObject<HTMLDivElement | null>;
};
/**
 * 測った幅から TopBarFit を決める（純粋関数。テスト用にも export）。
 * - 工程がバーの下（stagesInBar=false・既定）: processInRow2 は常に true。検索ピルは道具バーの残り幅いっぱい
 *   （ただし、まだ中央スロットに工程を流し込んでいる画面ではその実測幅を差し引く＝重ならない）。
 * - stagesInBar: 今までどおり。工程が第1行にいる間は工程の幅を差し引く。
 */
export declare function resolveTopBarFit(m: {
    rowContentWidth: number;
    toolsLeftExtraOffset: number;
    toolsWidth: number;
    centerWidth: number;
    lastKnownCenterWidth: number;
    stagesInBar: boolean;
    processInRow2: boolean;
    phone: boolean;
}): TopBarFit;
//# sourceMappingURL=useTopBarFit.d.ts.map