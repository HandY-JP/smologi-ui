/** 読み込める CSV の元ファイルの上限。 */
export declare const SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES: number;
/** UTF-8（BOM 付き含む）か Shift_JIS かを判定して文字列にする。UTF-8 として不正なバイト列なら Shift_JIS。 */
export declare function decodeCsvBytes(bytes: Uint8Array): {
    text: string;
    encoding: 'utf-8' | 'shift_jis';
};
/** 区切り文字。見出し行のタブがカンマ以上ならタブ（TSV）。 */
export declare function detectDelimiter(headerLine: string): ',' | '\t';
export interface CsvSampleResult {
    totalRows: number;
    totalCols: number;
    /** 見出し＋最初の5行（各行1,000字・合計6,000字まで）。 */
    sample: string;
}
/** 文字列から見本を作る。中身が空なら null。totalRows は見出しを含む行数。 */
export declare function sampleCsvText(text: string): CsvSampleResult | null;
/** ファイルのバイト列から見本を作る（文字コード判定込み）。 */
export declare function sampleCsvBytes(bytes: Uint8Array): (CsvSampleResult & {
    encoding: 'utf-8' | 'shift_jis';
}) | null;
/** 添付できる CSV 系のファイルか（拡張子。Excel は別メッセージ用に分けて返す）。 */
export declare function classifyAttachmentFile(name: string, type: string): 'image' | 'csv' | 'excel' | 'unsupported';
//# sourceMappingURL=csv.d.ts.map