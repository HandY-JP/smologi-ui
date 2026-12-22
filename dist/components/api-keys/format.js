const JST_OFFSET_MS = 9 * 60 * 60 * 1e3;
function jstParts(iso) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const j = new Date(t + JST_OFFSET_MS);
  return { y: j.getUTCFullYear(), m: j.getUTCMonth() + 1, d: j.getUTCDate(), hh: j.getUTCHours(), mm: j.getUTCMinutes() };
}
function formatApiKeyLastUsed(iso, now = /* @__PURE__ */ new Date()) {
  if (!iso) return "\u2014";
  const p = jstParts(iso);
  const n = jstParts(now.toISOString());
  if (!p || !n) return "\u2014";
  if (p.y === n.y && p.m === n.m && p.d === n.d) return `\u4ECA\u65E5 ${p.hh}:${String(p.mm).padStart(2, "0")}`;
  return `${p.m}/${p.d}`;
}
function formatApiKeyCount(n) {
  return Math.max(0, Math.round(n)).toLocaleString("ja-JP");
}
function apiKeyTargetsLabel(row, allLabel) {
  if (row.allStores) return allLabel;
  const names = row.stores.map((s) => s.name).join("\u30FB");
  const hidden = row.hiddenStoreCount > 0 ? `\u307B\u304B${row.hiddenStoreCount}` : "";
  return [names, hidden].filter(Boolean).join(" ") || "\u2014";
}
const API_KEY_BASE_PATH = "/api/v1";
function apiKeyCurlExample(origin, tool, args, opts = {}) {
  return [
    `curl -X POST ${origin}${opts.basePath ?? API_KEY_BASE_PATH}/tools/${tool} \\`,
    '  -H "Authorization: Bearer <API \u30AD\u30FC>" \\',
    ...(opts.headers ?? []).map((h) => `  -H "${h}" \\`),
    '  -H "Content-Type: application/json" \\',
    `  -d '${JSON.stringify(args)}'`
  ].join("\n");
}
export {
  API_KEY_BASE_PATH,
  apiKeyCurlExample,
  apiKeyTargetsLabel,
  formatApiKeyCount,
  formatApiKeyLastUsed
};
//# sourceMappingURL=format.js.map