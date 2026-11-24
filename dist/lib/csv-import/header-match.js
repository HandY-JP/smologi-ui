function normalizeHeader(s) {
  return (s ?? "").normalize("NFKC").toLowerCase().replace(/[\s　]/g, "").replace(/[()（）[\]【】「」『』・、,，.。\-_/\\:：;；*#＃]/g, "");
}
function suggestMapping(headers, fields) {
  const norm = headers.map((h) => ({ raw: h, n: normalizeHeader(h) })).filter((h) => h.n);
  const used = /* @__PURE__ */ new Set();
  const out = {};
  const aliasMap = fields.map((f) => {
    const excludes = (f.excludeIfIncludes ?? []).map(normalizeHeader).filter(Boolean);
    return {
      f,
      aliases: [f.label, ...f.aliases ?? []].map(normalizeHeader).filter(Boolean),
      allowed: (n) => !excludes.some((x) => n.includes(x))
    };
  });
  for (const { f, aliases, allowed } of aliasMap) {
    if (aliases.length === 0) continue;
    const hit = norm.find((h) => !used.has(h.raw) && allowed(h.n) && aliases.includes(h.n));
    if (hit) {
      out[f.key] = hit.raw;
      used.add(hit.raw);
    }
  }
  for (const { f, aliases, allowed } of aliasMap) {
    if (out[f.key] || aliases.length === 0) continue;
    const hit = norm.find(
      (h) => !used.has(h.raw) && allowed(h.n) && aliases.some((a) => h.n.includes(a) || a.includes(h.n))
    );
    if (hit) {
      out[f.key] = hit.raw;
      used.add(hit.raw);
    }
  }
  return out;
}
export {
  normalizeHeader,
  suggestMapping
};
//# sourceMappingURL=header-match.js.map
