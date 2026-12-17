// v0.41.0: Seller・スモロジにあった support-chat-followup-fetch.ts を 1 本にした（sell_issue 対応の Seller 版）。
// 声かけ（followups API）の取得と、起動ボタンの「話したいことがある」印の件数計算。
// パネルの取得（開いたとき）と起動ボタンの定期確認で同じ処理を使う。表示済みの印は localStorage（followup-seen.ts）。
import { isFollowupSeen, readSeenFollowups } from './followup-seen';

export interface SupportChatFollowupItem {
  /** 既読キー（マスター確認中は `m_<ログ id>`、解決は `<ログ id>`）。 */
  id: string;
  question: string;
  label: string;
  /** resolved＝調べておいた／master＝調べたが分からず、マスターに確認中 */
  stage: 'resolved' | 'master' | 'sell_issue';
  /** sell_issue のときの開き先（アプリ内パスのみ）。 */
  href?: string;
}

export interface SupportChatFollowupResult {
  items: SupportChatFollowupItem[];
  more: boolean;
}

/** 起動ボタンの印の確認間隔（タブが見えている間だけ数える）。 */
export const FOLLOWUP_BADGE_POLL_MS = 5 * 60_000;
/** 印に出す件数の上限（これを超えたら「3+」）。 */
const FOLLOWUP_BADGE_MAX = 3;

type FetchLike = (input: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

/** API の返事から、形の正しい声かけだけを取り出す（表示済みはここでは除かない）。 */
export function parseFollowups(json: unknown): SupportChatFollowupResult {
  const body = (json && typeof json === 'object' ? json : {}) as { followups?: unknown; more?: unknown };
  const raw = Array.isArray(body.followups) ? body.followups : [];
  const items = raw.flatMap((f: unknown) => {
    const r = (f && typeof f === 'object' ? f : {}) as { id?: unknown; question?: unknown; label?: unknown; stage?: unknown; href?: unknown };
    // stage が無い（古いサーバー）・不明な値は resolved として扱う
    const stage: SupportChatFollowupItem['stage'] = r.stage === 'master' ? 'master' : r.stage === 'sell_issue' ? 'sell_issue' : 'resolved';
    if (typeof r.id !== 'string' || typeof r.question !== 'string' || typeof r.label !== 'string') return [];
    const href = typeof r.href === 'string' && /^\/(?!\/)/.test(r.href) ? r.href : undefined;
    return [{ id: r.id, question: r.question, label: r.label, stage, ...(stage === 'sell_issue' && href ? { href } : {}) } satisfies SupportChatFollowupItem];
  });
  return { items, more: body.more === true };
}

/** 未表示の声かけを取りに行く。通信エラー・失敗は null。 */
export async function fetchFollowups(
  apiBase: string,
  fetcher: FetchLike,
  seen: readonly string[] = readSeenFollowups(),
): Promise<SupportChatFollowupResult | null> {
  try {
    const seenQuery = seen.slice(-50).map(encodeURIComponent).join(',');
    const res = await fetcher(`${apiBase}/followups${seenQuery ? `?seen=${seenQuery}` : ''}`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return parseFollowups(json);
  } catch {
    return null;
  }
}

/** 表示した声かけをサーバーに「表示済み」と伝える（別ブラウザ・端末でも二度と出さないため）。失敗してもブラウザの既読で二重には出さない。 */
export async function reportFollowupsShown(
  apiBase: string,
  fetcher: (input: string, init?: { method: string; headers: Record<string, string>; body: string }) => Promise<unknown>,
  ids: readonly string[],
): Promise<void> {
  if (ids.length === 0) return;
  try {
    await fetcher(`${apiBase}/followups`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: ids.slice(0, 20) }) });
  } catch {
    // 記録できなくても声かけは止めない
  }
}

/** 表示済みを除いた件数。 */
export function countUnseenFollowups(items: readonly { id: string }[], isSeen: (id: string) => boolean = isFollowupSeen): number {
  return items.filter((f) => !isSeen(f.id)).length;
}

/** 印に出す文字。0 件は ''（出さない）、1〜3 はそのまま、それ以上は「3+」。 */
export function followupBadgeText(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return '';
  return count > FOLLOWUP_BADGE_MAX ? `${FOLLOWUP_BADGE_MAX}+` : String(Math.floor(count));
}

/** 印を出すか。パネルが開いている間は出さない。 */
export function showFollowupBadge(count: number, open: boolean): boolean {
  return !open && count > 0;
}

export function followupBadgeAriaLabel(count: number, open: boolean, name = 'スージー'): string {
  if (open) return `${name}（AI）を閉じる`;
  return count > 0 ? `${name}からのお知らせが${count}件` : `${name}（AI）に質問する`;
}
