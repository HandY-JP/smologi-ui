// Blob をファイルとしてブラウザに保存させる（`<a download>` を押す）手書きの 1 本化。
//
// 各アプリの写しでいちばん多い形と同じ順番:
//   const url = URL.createObjectURL(blob);
//   const a = document.createElement('a'); a.href = url; a.download = filename;
//   a.click();
//   URL.revokeObjectURL(url);
// 2 番目に多い「body に足してから押し、すぐ外す」形は append: true、
// 「少し待ってから URL を捨てる」形は revokeAfterMs で同じ動きになる。
// ブラウザでだけ呼ぶこと（document と URL.createObjectURL を使う）。

export interface SaveBlobOptions {
  /** true なら押す前に document.body へ足し、押したらすぐ外す。既定 false（足さずに押す）。 */
  append?: boolean;
  /** URL を捨てるまで待つ ms。省略すると押した直後に捨てる。 */
  revokeAfterMs?: number;
}

/** blob を filename で保存させる。 */
export function saveBlob(blob: Blob, filename: string, { append = false, revokeAfterMs }: SaveBlobOptions = {}): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  if (append) document.body.appendChild(anchor);
  anchor.click();
  if (append) anchor.remove();
  if (revokeAfterMs === undefined) URL.revokeObjectURL(url);
  else window.setTimeout(() => URL.revokeObjectURL(url), revokeAfterMs);
}

/** 文字列を `new Blob([text], { type: mime })` にして保存させる。BOM が要るときは text の先頭に付けて渡す。 */
export function downloadText(filename: string, text: string, mime: string, options?: SaveBlobOptions): void {
  saveBlob(new Blob([text], { type: mime }), filename, options);
}
