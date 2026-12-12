// 声かけを表示済みにした id をブラウザ（localStorage）に残す。
// 使えない環境（プライベート窓など）では例外を握りつぶし、「未表示」として扱う。
export const SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY = 'support-chat-followups-seen';
const SUPPORT_CHAT_FOLLOWUPS_SEEN_MAX = 50;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readSeenFollowups(storage: StorageLike | null = defaultStorage()): string[] {
  try {
    const raw = storage?.getItem(SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function isFollowupSeen(id: string, storage: StorageLike | null = defaultStorage()): boolean {
  return readSeenFollowups(storage).includes(id);
}

/** 既読に追加（新しいものを後ろに。最大 50 件だけ残す）。 */
export function markFollowupSeen(id: string, storage: StorageLike | null = defaultStorage()): void {
  try {
    const cur = readSeenFollowups(storage).filter((v) => v !== id);
    cur.push(id);
    storage?.setItem(SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY, JSON.stringify(cur.slice(-SUPPORT_CHAT_FOLLOWUPS_SEEN_MAX)));
  } catch {
    // 保存できなくても声かけは止めない
  }
}

/** 声かけの候補から、すでに押したものを除いた残り（押したボタンだけ消し、残りは押せるまま残す）。 */
export function remainingFollowups<T extends { id: string }>(items: T[], askedIds: readonly string[]): T[] {
  return items.filter((f) => !askedIds.includes(f.id));
}
