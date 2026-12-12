export interface SupportChatScreenContext {
    screenTitle: string;
    activeTab: string;
    errors: string[];
}
export declare const SCREEN_CONTEXT_MAX_ERRORS = 3;
/** メール・電話番号・長い数字列・郵便番号らしい文字列を伏せる。 */
export declare function maskPersonalText(text: string): string;
/** 空白を整え、マスクして、上限で切る。空になれば ''。 */
export declare function cleanScreenText(raw: unknown, max?: number): string;
/** 2つ目の吹き出しの優先順位: 対応済み声かけ ＞ エラー ＞ ひとこと。 */
export declare function pickSecondBubble(state: {
    followup: boolean;
    error: boolean;
}): 'followup' | 'error' | 'tip';
/** エラー声かけのセリフ。スモージーの日は男の子口調。 */
export declare function buildErrorAskTalk(error: string, smoogy: boolean): string;
export declare function buildErrorAskQuestion(error: string): string;
//# sourceMappingURL=screen-text.d.ts.map