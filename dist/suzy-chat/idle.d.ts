/** ヒント 1 つ。選ぶのに使うのは id だけ（文・リンクなどはアプリの型が持つ）。 */
export interface IdleTip {
    id: string;
}
/** 画面ごとのヒントの表の 1 行。 */
export interface IdleTipGroup<T extends IdleTip = IdleTip> {
    /** 画面のパス。exact でなければ配下（/path/...）も含む。 */
    path: string;
    exact?: boolean;
    tips: readonly T[];
}
/** 無操作がこの時間続くたびに、ヒントを1つ話す。 */
export declare const IDLE_TIP_INTERVAL_MS = 40000;
/** 別の画面へ移ってから、その画面のヒントを話すまでの待ち。 */
export declare const IDLE_TIP_NAV_DELAY_MS = 1500;
/** パネルを1回開いている間に話す最大数。 */
export declare const IDLE_TIP_MAX_PER_OPEN = 3;
/** 表示中のパスに合うヒントの一覧。いちばん長く合う表を使う。合う表がなければ空。 */
export declare function tipsForPath<T extends IdleTip>(pathname: string, table: readonly IdleTipGroup<T>[]): readonly T[];
/** まだ話していない（今回も、これまでも）ヒントからランダムに1つ。残りがなければ null（繰り返さない）。 */
export declare function pickIdleTip<T extends IdleTip>(pathname: string, table: readonly IdleTipGroup<T>[], excludeIds: readonly string[], random?: () => number): T | null;
/** 話してよい状況か。入力中・送信中・応答待ち・会話が始まった・止める設定・最初の吹き出しの途中は話さない。 */
export interface IdleGate {
    /** 「ヒントを止める」を押していない。 */
    enabled: boolean;
    /** このパネルを開いてから、ユーザーが発言を送った。 */
    conversationStarted: boolean;
    /** 入力欄に文字がある。 */
    hasInput: boolean;
    /** 送信中または AI の応答待ち。 */
    sending: boolean;
    /** あいさつ・声かけ・最初のひとことなど、最初の吹き出しが出終わっている。 */
    introSettled: boolean;
}
export declare function canSpeakIdleTip(g: IdleGate): boolean;
export interface IdleState {
    /** 無操作で経過した時間（ms）。非表示のタブでは進めない。 */
    idleMs: number;
    /** 今回パネルを開いてから話した数。 */
    spoken: number;
    /** 画面が変わってから話すまでの残り（ms）。待っていなければ null。 */
    navWaitMs: number | null;
    path: string;
}
export declare function initialIdleState(path: string): IdleState;
export type IdleEvent = {
    type: 'tick';
    ms: number;
    visible: boolean;
} | {
    type: 'activity';
} | {
    type: 'path';
    path: string;
} | {
    type: 'spoke';
};
export type IdleSpeak = 'idle' | 'nav' | null;
/** 1つの出来事で状態を進め、いま話すべきかを返す。話したら呼び出し側が { type: 'spoke' } を渡す。 */
export declare function stepIdle(state: IdleState, event: IdleEvent, gate: IdleGate): {
    state: IdleState;
    speak: IdleSpeak;
};
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
/** 「ヒントを止める」を押しているか。保存できない環境では常に false（話す）。 */
export declare function readIdleTipsOff(storage?: StorageLike | null): boolean;
export declare function writeIdleTipsOff(off: boolean, storage?: StorageLike | null): void;
export declare function readSeenIdleTips(storage?: StorageLike | null): string[];
/** 話したヒントを既出に追加（新しいものを後ろに。200件だけ残す）。 */
export declare function markIdleTipSeen(id: string, storage?: StorageLike | null): void;
export {};
//# sourceMappingURL=idle.d.ts.map