export interface ApiKeyTarget {
    id: string;
    name: string;
}
export interface ApiKeyRow {
    id: string;
    name: string;
    keyPrefix: string;
    scopes: string[];
    write: boolean;
    /** 読める対象（Seller は店舗、スモロジ・B2B は会社）のうち、今見られるもの。 */
    stores: ApiKeyTarget[];
    hiddenStoreCount: number;
    /** 今見られる対象を全部選んでいるか（「全店舗」などと出す）。 */
    allStores: boolean;
    createdByEmail: string;
    createdAt: string;
    expiresAt: string | null;
    lastUsedAt: string | null;
    state: 'active' | 'expired' | 'revoked';
    todayCount: number;
}
export interface ApiKeyData {
    keys: ApiKeyRow[];
    /** 発行のときに選べる対象。 */
    stores: ApiKeyTarget[];
    /** 会社の今日の API の回数（AI接続とは別枠）。 */
    today: number;
    /** 1日の上限（対象 1 つあたり）。 */
    perStorePerDay: number;
    canManage: boolean;
    maxActive: number;
    canWrite: boolean;
    blocked: {
        reason: string;
        message: string;
    } | null;
}
export interface ApiKeyIssueInput {
    name: string;
    write: boolean;
    accountIds: string[];
    expiresInDays: 90 | 365 | null;
}
/** アプリごとの言葉と見本（部品は同じで、言葉だけ変える）。 */
export interface ApiKeyPanelCopy {
    /** 対象の呼び名（「店舗」「会社」）。 */
    target: string;
    /** 全部を選んだときの表示（「全店舗」など）。 */
    allTargets: string;
    /** API の入口のオリジン（https://seller.smologi.com など）。 */
    origin: string;
    /** 使い方の見本の道具と引数。 */
    example: {
        tool: string;
        args: Record<string, unknown>;
    };
    /** 使い方の下の注意（API でも返さないもの・変更の決まり）。 */
    note: string;
    /** 「読む＋変更」を選べないときの理由。 */
    writeDisabledHint: string;
    /** 「読む＋変更」を選んだときの注意。 */
    writeNote: string;
    /** 読むだけのアプリ（B2B）。発行のポップアップに「できること」を出さない（キーはいつも読むだけ）。 */
    readOnly?: boolean;
}
//# sourceMappingURL=types.d.ts.map