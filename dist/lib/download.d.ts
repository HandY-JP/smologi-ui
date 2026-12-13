export interface SaveBlobOptions {
    /** true なら押す前に document.body へ足し、押したらすぐ外す。既定 false（足さずに押す）。 */
    append?: boolean;
    /** URL を捨てるまで待つ ms。省略すると押した直後に捨てる。 */
    revokeAfterMs?: number;
}
/** blob を filename で保存させる。 */
export declare function saveBlob(blob: Blob, filename: string, { append, revokeAfterMs }?: SaveBlobOptions): void;
/** 文字列を `new Blob([text], { type: mime })` にして保存させる。BOM が要るときは text の先頭に付けて渡す。 */
export declare function downloadText(filename: string, text: string, mime: string, options?: SaveBlobOptions): void;
//# sourceMappingURL=download.d.ts.map