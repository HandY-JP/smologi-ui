import { isFollowupSeen, readSeenFollowups } from "./followup-seen.js";
const FOLLOWUP_BADGE_POLL_MS = 5 * 6e4;
const FOLLOWUP_BADGE_MAX = 3;
function parseFollowups(json) {
  const body = json && typeof json === "object" ? json : {};
  const raw = Array.isArray(body.followups) ? body.followups : [];
  const items = raw.flatMap((f) => {
    const r = f && typeof f === "object" ? f : {};
    const stage = r.stage === "master" ? "master" : r.stage === "sell_issue" ? "sell_issue" : "resolved";
    if (typeof r.id !== "string" || typeof r.question !== "string" || typeof r.label !== "string") return [];
    const href = typeof r.href === "string" && /^\/(?!\/)/.test(r.href) ? r.href : void 0;
    return [{ id: r.id, question: r.question, label: r.label, stage, ...stage === "sell_issue" && href ? { href } : {} }];
  });
  return { items, more: body.more === true };
}
async function fetchFollowups(apiBase, fetcher, seen = readSeenFollowups()) {
  try {
    const seenQuery = seen.slice(-50).map(encodeURIComponent).join(",");
    const res = await fetcher(`${apiBase}/followups${seenQuery ? `?seen=${seenQuery}` : ""}`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return parseFollowups(json);
  } catch {
    return null;
  }
}
async function reportFollowupsShown(apiBase, fetcher, ids) {
  if (ids.length === 0) return;
  try {
    await fetcher(`${apiBase}/followups`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: ids.slice(0, 20) }) });
  } catch {
  }
}
function countUnseenFollowups(items, isSeen = isFollowupSeen) {
  return items.filter((f) => !isSeen(f.id)).length;
}
function followupBadgeText(count) {
  if (!Number.isFinite(count) || count <= 0) return "";
  return count > FOLLOWUP_BADGE_MAX ? `${FOLLOWUP_BADGE_MAX}+` : String(Math.floor(count));
}
function showFollowupBadge(count, open) {
  return !open && count > 0;
}
function followupBadgeAriaLabel(count, open, name = "\u30B9\u30FC\u30B8\u30FC") {
  if (open) return `${name}\uFF08AI\uFF09\u3092\u9589\u3058\u308B`;
  return count > 0 ? `${name}\u304B\u3089\u306E\u304A\u77E5\u3089\u305B\u304C${count}\u4EF6` : `${name}\uFF08AI\uFF09\u306B\u8CEA\u554F\u3059\u308B`;
}
export {
  FOLLOWUP_BADGE_POLL_MS,
  countUnseenFollowups,
  fetchFollowups,
  followupBadgeAriaLabel,
  followupBadgeText,
  parseFollowups,
  reportFollowupsShown,
  showFollowupBadge
};
//# sourceMappingURL=followup-fetch.js.map