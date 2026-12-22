import { type ReactNode } from 'react';
export interface UiChange {
    /** 見た記録のキー。 */
    id: string;
    /** 1 行。「〇〇は、ここに移りました」。 */
    title: string;
    /** 2 行まで。いまの操作のしかた。 */
    body: ReactNode;
    /** 指す対象の CSS セレクタ（例: '[data-change="attachment-tabs"]'）。 */
    target: string;
    /** 本番に出した日時（ISO）。これより前に作られたアカウントにだけ出す。 */
    changedAt: string;
    /** 出しておく日数。既定 30。 */
    days?: number;
}
export interface ChangeCalloutSeenState {
    /** アカウントの作成日時（ISO）。分からなければ null（出さない）。 */
    createdAt: string | null | undefined;
    /** 見た変更の id。 */
    seen: readonly string[];
}
/** 期限内（変更から days 日以内）か。 */
export declare function isRecentUiChange(change: Pick<UiChange, 'changedAt' | 'days'>, now: Date): boolean;
/** 自動で出すか: 期限内・変更前からのアカウント・まだ見ていない、の全部。 */
export declare function shouldShowChangeCallout(change: Pick<UiChange, 'id' | 'changedAt' | 'days'>, state: ChangeCalloutSeenState | null | undefined, now: Date): boolean;
/** 「もう一度見る」。次に対象が画面に出たとき（出ていれば今）、もう一度出す。 */
export declare function requestChangeCallout(id: string): void;
export declare function ChangeCallout({ change, seenState, onSeen, active }: {
    change: UiChange;
    seenState: ChangeCalloutSeenState | null;
    /** 出したときに 1 度だけ呼ばれる（見た記録用）。 */
    onSeen: (id: string) => void;
    active?: boolean;
}): import("react").ReactPortal | null;
//# sourceMappingURL=ChangeCallout.d.ts.map