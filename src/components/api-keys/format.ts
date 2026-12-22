// API キーのパネルの表示の小さな決まり（日付は日本時間）。
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

function jstParts(iso: string): { y: number; m: number; d: number; hh: number; mm: number } | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const j = new Date(t + JST_OFFSET_MS);
  return { y: j.getUTCFullYear(), m: j.getUTCMonth() + 1, d: j.getUTCDate(), hh: j.getUTCHours(), mm: j.getUTCMinutes() };
}

/** 最後に使った日。今日なら「今日 H:MM」、それ以外は M/D、使っていなければ「—」。 */
export function formatApiKeyLastUsed(iso: string | null, now: Date = new Date()): string {
  if (!iso) return '—';
  const p = jstParts(iso);
  const n = jstParts(now.toISOString());
  if (!p || !n) return '—';
  if (p.y === n.y && p.m === n.m && p.d === n.d) return `今日 ${p.hh}:${String(p.mm).padStart(2, '0')}`;
  return `${p.m}/${p.d}`;
}

/** 3 桁ごとの区切り。 */
export function formatApiKeyCount(n: number): string {
  return Math.max(0, Math.round(n)).toLocaleString('ja-JP');
}

/** 表の「店舗」の欄。 */
export function apiKeyTargetsLabel(row: { allStores: boolean; stores: { name: string }[]; hiddenStoreCount: number }, allLabel: string): string {
  if (row.allStores) return allLabel;
  const names = row.stores.map((s) => s.name).join('・');
  const hidden = row.hiddenStoreCount > 0 ? `ほか${row.hiddenStoreCount}` : '';
  return [names, hidden].filter(Boolean).join(' ') || '—';
}

/** 荷主の API の入口（copy.apiBasePath の既定）。 */
export const API_KEY_BASE_PATH = '/api/v1';

/** 使い方の curl の見本。basePath を省くと /api/v1、headers は Authorization のあとに足す行。 */
export function apiKeyCurlExample(
  origin: string,
  tool: string,
  args: Record<string, unknown>,
  opts: { basePath?: string; headers?: string[] } = {},
): string {
  return [
    `curl -X POST ${origin}${opts.basePath ?? API_KEY_BASE_PATH}/tools/${tool} \\`,
    '  -H "Authorization: Bearer <API キー>" \\',
    ...(opts.headers ?? []).map((h) => `  -H "${h}" \\`),
    '  -H "Content-Type: application/json" \\',
    `  -d '${JSON.stringify(args)}'`,
  ].join('\n');
}
