export interface SupportChatMarkerSpec {
    /** マーカー名（途中切れの末尾片を消すのに使う。例: 'FLAG'）。 */
    word: string;
    /** 照合用の正規表現ソース。省略時は word。 */
    pattern?: string;
    /**
     * payload: [[NAME:本文]]。閉じていないものは行頭の [[NAME から末尾まで消す。
     * bare: [[NAME]] だけ（本文なし）。括弧で囲まれたマーカーだけを消し、同じ行の本文は残す。
     */
    shape: 'payload' | 'bare';
}
/** マーカーを取り出して本文から除去する。payload は完全なマーカーの本文（最後の有効判定は呼び出し側）を順に返す。 */
export declare function extractSupportChatMarker(raw: string, spec: SupportChatMarkerSpec): {
    text: string;
    payloads: string[];
    found: boolean;
};
/** 回答本文から内部用の疑似タグを取り除く。タグだけの行は行ごと消し、行の途中のタグは中身ごと消す。 */
export declare function stripSupportChatPseudoTags(raw: string): string;
//# sourceMappingURL=markers.d.ts.map