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
    /** 「API キー」のカードの説明。 */
    keysLead?: string;
    /** 書けるキーの呼び名（既定「読む＋変更」）。一覧の札と発行のポップアップの選択肢。 */
    writeLabel?: string;
    /** 「読むだけ」を選んだときの注意（既定は出さない）。 */
    readNote?: string;
    /** 一覧の下の文（既定は今日の回数と 1 日の上限）。 */
    limitNote?: string;
    /** 「使い方」のカードの説明。 */
    usageLead?: string;
    /** 入口のパス（既定 '/api/v1'。道具は <これ>/tools/<名前>、説明書は <これ>/docs.md・openapi.json）。 */
    apiBasePath?: string;
    /** 使い方の見本に足すヘッダーの行（例 'Idempotency-Key: <呼び出しごとに違う番号>'）。 */
    exampleHeaders?: string[];
    /** 発行のポップアップの下の 1 行（だれの操作として残るか など）。 */
    issueNote?: string;
    /** 発行のポップアップの名前の見本（既定「例: 売上の集計シート」）。 */
    namePlaceholder?: string;
    /** キーを止める確かめの文（既定「…すぐに読めなくなります…」）。 */
    revokeLine?: string;
}
//# sourceMappingURL=types.d.ts.map