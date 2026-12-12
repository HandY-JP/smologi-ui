// チャットの添付（スクショ画像・CSV の見本）の大きさの上限と、過去の発言に残す印。
// ブラウザでの縮小・切り出しとアプリ側の受け取りで同じ値を使う。

/** 送信される画像の base64 文字列の上限（約1.5MB）。 */
export const SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS = 1_500_000;
/** 元ファイルの上限（ブラウザ側で検証する）。 */
export const SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES = 10 * 1024 * 1024;

/** CSV 見本の行数（見出し行＋最初の5行）、1行の上限字数、合計の上限字数。 */
export const SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS = 5;
export const SUPPORT_CHAT_CSV_MAX_LINE_CHARS = 1000;
export const SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS = 6000;

const SUPPORT_CHAT_IMAGE_MARKER = '（画像あり）';
const SUPPORT_CHAT_CSV_MARKER = '（CSVあり）';

/** 過去の発言に残す印（添付そのものは再送しない）。 */
export function withAttachmentMarker(content: string, kind: 'image' | 'csv' | undefined, maxChars: number): string {
  if (!kind) return content;
  const marker = kind === 'image' ? SUPPORT_CHAT_IMAGE_MARKER : SUPPORT_CHAT_CSV_MARKER;
  return `${content.slice(0, Math.max(0, maxChars - marker.length))}${marker}`;
}
