/** 最後に使った日。今日なら「今日 H:MM」、それ以外は M/D、使っていなければ「—」。 */
export declare function formatApiKeyLastUsed(iso: string | null, now?: Date): string;
/** 3 桁ごとの区切り。 */
export declare function formatApiKeyCount(n: number): string;
/** 表の「店舗」の欄。 */
export declare function apiKeyTargetsLabel(row: {
    allStores: boolean;
    stores: {
        name: string;
    }[];
    hiddenStoreCount: number;
}, allLabel: string): string;
/** 荷主の API の入口（copy.apiBasePath の既定）。 */
export declare const API_KEY_BASE_PATH = "/api/v1";
/** 使い方の curl の見本。basePath を省くと /api/v1、headers は Authorization のあとに足す行。 */
export declare function apiKeyCurlExample(origin: string, tool: string, args: Record<string, unknown>, opts?: {
    basePath?: string;
    headers?: string[];
}): string;
//# sourceMappingURL=format.d.ts.map