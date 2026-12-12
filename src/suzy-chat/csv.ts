// AIチャットに添付する CSV の読み取り（ブラウザで使う純関数）。
// 文字コードは UTF-8 / Shift_JIS を判定し、「見出し＋最初の5行」と全体の行数・列数だけを取り出す。
import {
  SUPPORT_CHAT_CSV_MAX_LINE_CHARS,
  SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS,
  SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS,
} from './attachment-limits';

/** 読み込める CSV の元ファイルの上限。 */
export const SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES = 10 * 1024 * 1024;

/** UTF-8（BOM 付き含む）か Shift_JIS かを判定して文字列にする。UTF-8 として不正なバイト列なら Shift_JIS。 */
export function decodeCsvBytes(bytes: Uint8Array): { text: string; encoding: 'utf-8' | 'shift_jis' } {
  try {
    // TextDecoder は UTF-8 の BOM を既定で取り除く
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), encoding: 'utf-8' };
  } catch {
    return { text: new TextDecoder('shift_jis').decode(bytes), encoding: 'shift_jis' };
  }
}

/** 区切り文字。見出し行のタブがカンマ以上ならタブ（TSV）。 */
export function detectDelimiter(headerLine: string): ',' | '\t' {
  const tabs = (headerLine.match(/\t/g) ?? []).length;
  const commas = (headerLine.match(/,/g) ?? []).length;
  return tabs > commas ? '\t' : ',';
}

/** 引用符内の改行を考慮して、レコード（行）単位に分ける。空行は除く。 */
function splitRecords(text: string): string[] {
  const records: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      if (cur.length > 0) records.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0) records.push(cur);
  return records;
}

function countColumns(record: string, delimiter: string): number {
  let cols = 1;
  let inQuotes = false;
  for (const ch of record) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === delimiter && !inQuotes) cols++;
  }
  return cols;
}

export interface CsvSampleResult {
  totalRows: number;
  totalCols: number;
  /** 見出し＋最初の5行（各行1,000字・合計6,000字まで）。 */
  sample: string;
}

/** 文字列から見本を作る。中身が空なら null。totalRows は見出しを含む行数。 */
export function sampleCsvText(text: string): CsvSampleResult | null {
  const records = splitRecords(text);
  if (records.length === 0) return null;
  const delimiter = detectDelimiter(records[0]);
  const sample = records
    .slice(0, 1 + SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS)
    .map((r) => r.replace(/\n/g, ' ').slice(0, SUPPORT_CHAT_CSV_MAX_LINE_CHARS))
    .join('\n')
    .slice(0, SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS);
  return { totalRows: records.length, totalCols: countColumns(records[0], delimiter), sample };
}

/** ファイルのバイト列から見本を作る（文字コード判定込み）。 */
export function sampleCsvBytes(bytes: Uint8Array): (CsvSampleResult & { encoding: 'utf-8' | 'shift_jis' }) | null {
  const { text, encoding } = decodeCsvBytes(bytes);
  const sample = sampleCsvText(text);
  return sample ? { ...sample, encoding } : null;
}

/** 添付できる CSV 系のファイルか（拡張子。Excel は別メッセージ用に分けて返す）。 */
export function classifyAttachmentFile(name: string, type: string): 'image' | 'csv' | 'excel' | 'unsupported' {
  const lower = name.toLowerCase();
  if (/\.(xlsx|xls|xlsm)$/.test(lower)) return 'excel';
  if (/\.(csv|tsv|txt)$/.test(lower) || type === 'text/csv' || type === 'text/tab-separated-values' || type === 'text/plain') return 'csv';
  if (type === 'image/png' || type === 'image/jpeg' || type === 'image/webp') return 'image';
  return 'unsupported';
}
