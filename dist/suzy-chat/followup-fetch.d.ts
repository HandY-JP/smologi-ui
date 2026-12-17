export interface SupportChatFollowupItem {
    /** 既読キー（マスター確認中は `m_<ログ id>`、解決は `<ログ id>`）。 */
    id: string;
    question: string;
    label: string;
    /** resolved＝調べておいた／master＝調べたが分からず、マスターに確認中 */
    stage: 'resolved' | 'master' | 'sell_issue';
    /** sell_issue のときの開き先（アプリ内パスのみ）。 */
    href?: string;
}
export interface SupportChatFollowupResult {
    items: SupportChatFollowupItem[];
    more: boolean;
}
/** 起動ボタンの印の確認間隔（タブが見えている間だけ数える）。 */
export declare const FOLLOWUP_BADGE_POLL_MS: number;
type FetchLike = (input: string) => Promise<{
    ok: boolean;
    json: () => Promise<unknown>;
}>;
/** API の返事から、形の正しい声かけだけを取り出す（表示済みはここでは除かない）。 */
export declare function parseFollowups(json: unknown): SupportChatFollowupResult;
/** 未表示の声かけを取りに行く。通信エラー・失敗は null。 */
export declare function fetchFollowups(apiBase: string, fetcher: FetchLike, seen?: readonly string[]): Promise<SupportChatFollowupResult | null>;
/** 表示した声かけをサーバーに「表示済み」と伝える（別ブラウザ・端末でも二度と出さないため）。失敗してもブラウザの既読で二重には出さない。 */
export declare function reportFollowupsShown(apiBase: string, fetcher: (input: string, init?: {
    method: string;
    headers: Record<string, string>;
    body: string;
}) => Promise<unknown>, ids: readonly string[]): Promise<void>;
/** 表示済みを除いた件数。 */
export declare function countUnseenFollowups(items: readonly {
    id: string;
}[], isSeen?: (id: string) => boolean): number;
/** 印に出す文字。0 件は ''（出さない）、1〜3 はそのまま、それ以上は「3+」。 */
export declare function followupBadgeText(count: number): string;
/** 印を出すか。パネルが開いている間は出さない。 */
export declare function showFollowupBadge(count: number, open: boolean): boolean;
export declare function followupBadgeAriaLabel(count: number, open: boolean, name?: string): string;
export {};
//# sourceMappingURL=followup-fetch.d.ts.map