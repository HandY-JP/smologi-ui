// CSVヘッダの自動判定（共通）。
// お客様CSVの列見出しを、弊社テンプレ項目に「それらしく」自動マッピングする。
// 出荷依頼CSV / 商品マスタCSV / B2B 代理発送CSV で使う単一の実装（v0.25.0 で smologi から移設）。

// 比較用にヘッダ文字列を正規化する。
// 全角→半角(NFKC)・小文字化・空白/記号の除去で表記ゆれを吸収する。
export function normalizeHeader(s: string): string {
  return (s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s　]/g, '')                       // 半角/全角スペース
    .replace(/[()（）[\]【】「」『』・、,，.。\-_/\\:：;；*#＃]/g, ''); // 記号
}

export interface MatchField {
  key: string;
  label: string;
  // ラベル以外に拾いたい別名（正規化前の表記でOK。内部で正規化する）。
  aliases?: string[];
  // この語を含む見出しには自動で当てない（例: 標準仕入先に「仕入先の商品コード」を当てない）。
  excludeIfIncludes?: string[];
}

// headers（CSVの見出し配列）を fields に自動マッピングし、
// { fieldKey: 元のヘッダ文字列 } を返す。1つのヘッダは1項目にだけ割り当てる。
//
// 2パス方式: まず全項目を「完全一致」で確定し、残った項目だけ「部分一致」で拾う。
// これにより、別名がゆるい項目（例: 商品コードの 'code'）が、
// 完全一致できる別項目（例: 'jancode'）の列を先取りしてしまう誤マッチを防ぐ。
export function suggestMapping(headers: string[], fields: MatchField[]): Record<string, string> {
  const norm = headers.map((h) => ({ raw: h, n: normalizeHeader(h) })).filter((h) => h.n);
  const used = new Set<string>();
  const out: Record<string, string> = {};

  const aliasMap = fields.map((f) => {
    const excludes = (f.excludeIfIncludes ?? []).map(normalizeHeader).filter(Boolean);
    return {
      f,
      aliases: [f.label, ...(f.aliases ?? [])].map(normalizeHeader).filter(Boolean),
      allowed: (n: string) => !excludes.some((x) => n.includes(x)),
    };
  });

  // パス1: 完全一致
  for (const { f, aliases, allowed } of aliasMap) {
    if (aliases.length === 0) continue;
    const hit = norm.find((h) => !used.has(h.raw) && allowed(h.n) && aliases.includes(h.n));
    if (hit) { out[f.key] = hit.raw; used.add(hit.raw); }
  }
  // パス2: 部分一致（ヘッダが別名を含む / 別名がヘッダを含む）
  for (const { f, aliases, allowed } of aliasMap) {
    if (out[f.key] || aliases.length === 0) continue;
    const hit = norm.find(
      (h) => !used.has(h.raw) && allowed(h.n) && aliases.some((a) => h.n.includes(a) || a.includes(h.n)),
    );
    if (hit) { out[f.key] = hit.raw; used.add(hit.raw); }
  }
  return out;
}
