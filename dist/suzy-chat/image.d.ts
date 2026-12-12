export interface ResizedImage {
    mediaType: 'image/jpeg';
    /** base64（data: の接頭辞なし）。 */
    data: string;
    /** 取り消し前に見せるサムネイル用。 */
    previewUrl: string;
}
export declare function resizeImageForChat(file: File): Promise<ResizedImage | null>;
//# sourceMappingURL=image.d.ts.map