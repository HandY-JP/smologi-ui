export type TabKeyMove = 'next' | 'prev' | 'first' | 'last';
/** キー → 動き。対象外のキーは null。 */
export declare function tabKeyMove(key: string): TabKeyMove | null;
/** 動いた先の番号。押せるものが 1 つも無ければ -1。 */
export declare function nextTabIndex(items: readonly {
    disabled?: boolean;
}[], from: number, move: TabKeyMove): number;
/** 件数バッジの表示（max を超えたら「max+」。既定 999）。null / undefined は出さない。 */
export declare function tabBadgeText(badge: number | null | undefined, max?: number): string | null;
//# sourceMappingURL=tab-keys.d.ts.map