const SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY = "support-chat-followups-seen";
const SUPPORT_CHAT_FOLLOWUPS_SEEN_MAX = 50;
function defaultStorage() {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
function readSeenFollowups(storage = defaultStorage()) {
  try {
    const raw = storage?.getItem(SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}
function isFollowupSeen(id, storage = defaultStorage()) {
  return readSeenFollowups(storage).includes(id);
}
function markFollowupSeen(id, storage = defaultStorage()) {
  try {
    const cur = readSeenFollowups(storage).filter((v) => v !== id);
    cur.push(id);
    storage?.setItem(SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY, JSON.stringify(cur.slice(-SUPPORT_CHAT_FOLLOWUPS_SEEN_MAX)));
  } catch {
  }
}
function remainingFollowups(items, askedIds) {
  return items.filter((f) => !askedIds.includes(f.id));
}
export {
  SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY,
  isFollowupSeen,
  markFollowupSeen,
  readSeenFollowups,
  remainingFollowups
};
//# sourceMappingURL=followup-seen.js.map