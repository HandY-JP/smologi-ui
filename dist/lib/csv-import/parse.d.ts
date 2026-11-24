/** ファイルを文字列へ。UTF-8 で読めなければ Shift_JIS（Excel の書き出し）として読み、BOM を落とす。 */
export declare function decodeCsvFile(file: Blob): Promise<string>;
/**
 * CSV 全文を行×セルへ分解する（RFC4180 相当）。
 *
 * 引用符の中の改行はセルの一部として扱う（商品説明などに改行を含む CSV が行ずれしない）。
 * 完全な空行は捨てる。delimiter に '\t' を渡すと Excel からコピーしたタブ区切りも同じ規則で読める。
 */
export declare function parseCsvRows(text: string, delimiter?: string): string[][];
//# sourceMappingURL=parse.d.ts.map