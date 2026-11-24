// CSV 取込のクライアント共通パーサ（v0.25.0 で smologi の csv-parse.ts から移設）。
// 出荷依頼・商品マスタ・B2B 代理発送の CSV で共有する。依存なし（ブラウザ・Node どちらでも動く）。

/** ファイルを文字列へ。UTF-8 で読めなければ Shift_JIS（Excel の書き出し）として読み、BOM を落とす。 */
export async function decodeCsvFile(file: Blob): Promise<string> {
  const buffer = await file.arrayBuffer();
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    text = new TextDecoder('shift-jis').decode(buffer);
  }
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/**
 * CSV 全文を行×セルへ分解する（RFC4180 相当）。
 *
 * 引用符の中の改行はセルの一部として扱う（商品説明などに改行を含む CSV が行ずれしない）。
 * 完全な空行は捨てる。delimiter に '\t' を渡すと Excel からコピーしたタブ区切りも同じ規則で読める。
 */
export function parseCsvRows(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuote = false;

  const endCell = () => { row.push(cur.trim()); cur = ''; };
  const endRow = () => {
    endCell();
    if (row.length > 1 || row[0] !== '') rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuote) {
      if (ch !== '"') { cur += ch; continue; }
      if (text[i + 1] === '"') { cur += '"'; i++; continue; }
      inQuote = false;
      continue;
    }
    if (ch === '"') { inQuote = true; continue; }
    if (ch === delimiter) { endCell(); continue; }
    if (ch === '\n') { endRow(); continue; }
    if (ch === '\r') { if (text[i + 1] === '\n') i++; endRow(); continue; }
    cur += ch;
  }
  if (cur !== '' || row.length > 0) endRow();
  return rows;
}
