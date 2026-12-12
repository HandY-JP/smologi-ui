/** 送信される画像の base64 文字列の上限（約1.5MB）。 */
export declare const SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS = 1500000;
/** 元ファイルの上限（ブラウザ側で検証する）。 */
export declare const SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES: number;
/** CSV 見本の行数（見出し行＋最初の5行）、1行の上限字数、合計の上限字数。 */
export declare const SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS = 5;
export declare const SUPPORT_CHAT_CSV_MAX_LINE_CHARS = 1000;
export declare const SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS = 6000;
/** 過去の発言に残す印（添付そのものは再送しない）。 */
export declare function withAttachmentMarker(content: string, kind: 'image' | 'csv' | undefined, maxChars: number): string;
//# sourceMappingURL=attachment-limits.d.ts.map