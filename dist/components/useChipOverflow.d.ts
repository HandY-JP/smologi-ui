export declare function useChipOverflow<T extends {
    id: string;
}>(chips: T[], 
/** チップ 1 個ぶんの実寸に足す隙間（px）。 */
gapPx: number, 
/** 「＋n」がまだ測れていないときの仮の幅（px）。 */
moreFallbackPx: number): {
    containerRef: import("react").RefObject<HTMLDivElement | null>;
    moreMeasureRef: import("react").RefObject<HTMLSpanElement | null>;
    chipMeasureRef: (id: string) => (node: HTMLSpanElement | null) => void;
    visibleChips: T[];
    hiddenCount: number;
};
//# sourceMappingURL=useChipOverflow.d.ts.map