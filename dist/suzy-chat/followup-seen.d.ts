export declare const SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY = "support-chat-followups-seen";
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
export declare function readSeenFollowups(storage?: StorageLike | null): string[];
export declare function isFollowupSeen(id: string, storage?: StorageLike | null): boolean;
/** 既読に追加（新しいものを後ろに。最大 50 件だけ残す）。 */
export declare function markFollowupSeen(id: string, storage?: StorageLike | null): void;
/** 声かけの候補から、すでに押したものを除いた残り（押したボタンだけ消し、残りは押せるまま残す）。 */
export declare function remainingFollowups<T extends {
    id: string;
}>(items: T[], askedIds: readonly string[]): T[];
export {};
//# sourceMappingURL=followup-seen.d.ts.map