// AIチャットに添付する画像の縮小（ブラウザ専用）。長辺 1280px・JPEG 品質 0.8 から始め、1.5MB 以内に収まるまで下げる。
import { SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS } from './attachment-limits';

const MAX_EDGE = 1280;
const QUALITIES = [0.8, 0.65, 0.5, 0.35];

export interface ResizedImage {
  mediaType: 'image/jpeg';
  /** base64（data: の接頭辞なし）。 */
  data: string;
  /** 取り消し前に見せるサムネイル用。 */
  previewUrl: string;
}

export async function resizeImageForChat(file: File): Promise<ResizedImage | null> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return null;
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  // 透過 PNG を JPEG にしても黒くならないよう白で塗る。
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  for (const q of QUALITIES) {
    const url = canvas.toDataURL('image/jpeg', q);
    const data = url.slice(url.indexOf(',') + 1);
    if (data.length <= SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS) return { mediaType: 'image/jpeg', data, previewUrl: url };
  }
  return null;
}
