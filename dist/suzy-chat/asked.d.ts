type FetchLike = (input: string) => Promise<{
    ok: boolean;
    json: () => Promise<unknown>;
}>;
/** サーバーに「質問したことがあるか」を聞く。通信エラー・失敗は null（不明）。 */
export declare function fetchHasAsked(apiBase: string, fetcher: FetchLike): Promise<boolean | null>;
export declare function readAskedLocal(): boolean;
export declare function markAskedLocal(): void;
/** serverAsked: true=質問済み／false=まだ／null=不明。ラベルを出すのは「サーバーがまだと答え、このブラウザでも質問していない」ときだけ。 */
export declare function shouldShowSuzyLabel(serverAsked: boolean | null, askedHere: boolean): boolean;
export {};
//# sourceMappingURL=asked.d.ts.map