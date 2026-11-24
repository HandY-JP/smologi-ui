// CSV 取込ウィザードの純関数まわり（v0.25.0 で smologi の csv-import-wizard.ts から移設）。
//
// 画面側（React）から計算だけを切り出して、テストできる形にしてある。
// - 見出し行の自動検出（1行目が見出しでないCSVを拾う）
// - 「CSVの列 → 取り込み先」の自動当て（既存の別名表 csv-header-match を使う）
// - 見出し集合のハッシュ（同じレイアウトのCSVを次に置いたとき、前回の対応を黙って再利用するキー）
//
// 用語は画面と揃える（「対応」「取り込まない」）。マッピング等の専門用語は出さない。

import { normalizeHeader, suggestMapping, type MatchField } from './header-match';

/** 「取り込まない」を表す当て先。空文字はそのまま「割り当てなし」を意味する。 */
export const NO_IMPORT_FIELD = '';

/** 自動検出で見る先頭行数。ここまでに見出しが無ければ 1 行目を見出しとして扱う。 */
export const HEADER_SCAN_ROWS = 5;

/** 1 リクエストで送る行数。これを超えるCSVは分割して送り、進捗を出す。 */
export const IMPORT_CHUNK_SIZE = 500;

/**
 * 見出し集合のハッシュ。
 *
 * 列の並び順・表記ゆれ（全角/半角・空白・記号）が違っても、同じ集合なら同じ値になる。
 * 「同じ見出しのCSVを次に置いたら前回の対応を再利用する」ための識別子で、
 * 保存先（CustomerCsvMapping.name = `auto:<hash>`）のキーに使う。
 * 暗号用途ではないので FNV-1a で十分（衝突しても「前回の対応が出ない」だけ）。
 */
export function headerSignature(headers: string[]): string {
  const normalized = Array.from(
    new Set(headers.map((h) => normalizeHeader(h)).filter(Boolean)),
  ).sort();
  if (normalized.length === 0) return '';
  const text = normalized.join('');
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    // FNV prime 16777619 を 32bit で掛ける（Math.imul で桁あふれを丸めない）。
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `${normalized.length.toString(36)}-${hash.toString(16).padStart(8, '0')}`;
}

/**
 * 見出し行の自動検出。
 *
 * Excel から出したCSVは先頭に表題行・空行が入ることがあるため、先頭数行のうち
 * 「取り込み先を最も多く自動で当てられた行」を見出しとみなす。同点なら手前を優先する
 * （通常のCSVでは 1 行目が勝つ）。1 件も当たらなければ 0（1行目）を返す。
 */
export function detectHeaderRowIndex(
  rows: string[][],
  fields: MatchField[],
  maxScan = HEADER_SCAN_ROWS,
): number {
  // 判定は「別名と完全一致した列の数」だけで行う（suggestMapping の部分一致は使わない）。
  // 部分一致まで数えると、数字だけのデータ行が別名の一部（gtin-14 の "1" など）に引っかかり、
  // 本物の見出し行より高い点を取ってしまう。
  const exactAliases = new Set<string>();
  for (const f of fields) {
    for (const a of [f.label, ...(f.aliases ?? [])]) {
      const n = normalizeHeader(a);
      if (n) exactAliases.add(n);
    }
  }
  let best = 0;
  let bestScore = 0;
  const limit = Math.min(maxScan, rows.length);
  for (let i = 0; i < limit; i++) {
    const cells = rows[i] ?? [];
    const filled = cells.filter((c) => (c ?? '').trim() !== '').length;
    if (filled < 2) continue; // 表題1セルだけの行は見出しにしない
    const score = new Set(
      cells.map((c) => normalizeHeader(c)).filter((n) => n && exactAliases.has(n)),
    ).size;
    if (score > bestScore) { bestScore = score; best = i; }
  }
  return bestScore === 0 ? 0 : best;
}

/** 列 1 つぶんの「CSVの見出し → 取り込み先」。fieldKey が空文字なら取り込まない。 */
export interface CsvColumnPlanEntry {
  /** CSV の何列目か（0 始まり） */
  index: number;
  /** CSV の見出し文字列（そのまま） */
  header: string;
  /** その列の実データ（先頭の空でない値を数件） */
  samples: string[];
  /** 取り込み先の項目キー。'' = 取り込まない */
  fieldKey: string;
  /** 自動判定で当たった列か（手で変えた後も true のまま。表示の並べ分けにだけ使う） */
  auto: boolean;
}

/** 列のサンプル値（先頭の空でないもの）を最大 count 件。 */
export function columnSamples(rows: string[][], index: number, count = 2): string[] {
  const out: string[] = [];
  for (const row of rows) {
    const v = (row[index] ?? '').trim();
    if (!v) continue;
    out.push(v);
    if (out.length >= count) break;
  }
  return out;
}

/**
 * CSV の各列に取り込み先を自動で当てる。
 * 既存の別名表（csv-header-match の suggestMapping）をそのまま使うので、
 * 他の取込（出荷依頼・入荷）と判定の癖が揃う。
 */
export function buildColumnPlan(
  headers: string[],
  rows: string[][],
  fields: MatchField[],
): CsvColumnPlanEntry[] {
  const mapping = suggestMapping(headers, fields); // { fieldKey: header }
  const headerToField = new Map<string, string>();
  for (const [fieldKey, header] of Object.entries(mapping)) {
    if (header && !headerToField.has(header)) headerToField.set(header, fieldKey);
  }
  const taken = new Set<string>();
  return headers.map((header, index) => {
    // 同じ見出し名が2列ある場合、当て先を得るのは最初の1列だけ（2列目は「取り込まない」）。
    const candidate = headerToField.get(header) ?? '';
    const fieldKey = candidate && !taken.has(candidate) ? candidate : '';
    if (fieldKey) taken.add(fieldKey);
    return { index, header, samples: columnSamples(rows, index), fieldKey, auto: fieldKey !== '' };
  });
}

/** 保存済みの対応（{ fieldKey: header }）を、いまのCSVの列へ当て直す。 */
export function applyFieldMapping(
  plan: CsvColumnPlanEntry[],
  mapping: Record<string, string>,
): CsvColumnPlanEntry[] {
  const headerToField = new Map<string, string>();
  for (const [fieldKey, header] of Object.entries(mapping)) {
    if (header && !headerToField.has(header)) headerToField.set(header, fieldKey);
  }
  const taken = new Set<string>();
  return plan.map((entry) => {
    const candidate = headerToField.get(entry.header) ?? '';
    const fieldKey = candidate && !taken.has(candidate) ? candidate : '';
    if (fieldKey) taken.add(fieldKey);
    return { ...entry, fieldKey, auto: fieldKey !== '' };
  });
}

/** 画面の列プランを保存・送信用の { fieldKey: header } へ。 */
export function toFieldMapping(plan: CsvColumnPlanEntry[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of plan) {
    if (entry.fieldKey && !out[entry.fieldKey]) out[entry.fieldKey] = entry.header;
  }
  return out;
}

/** 同じ取り込み先に 2 列以上あたっている項目キー（赤で警告する）。 */
export function duplicateFieldKeys(plan: CsvColumnPlanEntry[]): string[] {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const entry of plan) {
    if (!entry.fieldKey) continue;
    if (seen.has(entry.fieldKey)) dup.add(entry.fieldKey);
    seen.add(entry.fieldKey);
  }
  return Array.from(dup);
}

/** CSV の 1 行を { fieldKey: 値 } へ。取り込まない列は落とす。 */
export function rowToValues(cols: string[], plan: CsvColumnPlanEntry[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of plan) {
    if (!entry.fieldKey) continue;
    if (out[entry.fieldKey] !== undefined) continue; // 重複時は左の列を採用
    out[entry.fieldKey] = (cols[entry.index] ?? '').trim();
  }
  return out;
}

/** 大きなCSVを分割して送るためのチャンク分け。 */
export function chunkRows<T>(rows: T[], size = IMPORT_CHUNK_SIZE): T[][] {
  if (size <= 0) return [rows];
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}
