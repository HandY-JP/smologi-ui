import type { PreviewTarget } from './dialog-model';
export type LabelItemOrder = 'plan' | 'shelf';
export declare const LABEL_ITEM_ORDER_OPTIONS: readonly {
    value: LabelItemOrder;
    label: string;
}[];
export declare function normalizeLabelItemOrder(raw: unknown): LabelItemOrder;
/**
 * 品目を棚の歩く順（rank の小さい順）に並べる。rank が無い品目（棚が決まらない）は最後。
 * 同じ rank の中は元の順を保つ（安定）。元の配列は変えない。
 */
export declare function sortItemsByShelfRank<T>(items: readonly T[], rankOf: (item: T, index: number) => number | null | undefined): T[];
/**
 * 画面に出す順に並べた preview。各品目に元の位置（planIndex）を付ける
 * （見本画像は納品プランの順で作るので、faceRef は planIndex で引く）。'plan' はそのまま返す。
 */
export declare function orderPreviewTargets(targets: PreviewTarget[], itemOrder: LabelItemOrder): PreviewTarget[];
//# sourceMappingURL=item-order.d.ts.map