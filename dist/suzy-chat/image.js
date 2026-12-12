import { SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS } from "./attachment-limits.js";
const MAX_EDGE = 1280;
const QUALITIES = [0.8, 0.65, 0.5, 0.35];
async function resizeImageForChat(file) {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return null;
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  for (const q of QUALITIES) {
    const url = canvas.toDataURL("image/jpeg", q);
    const data = url.slice(url.indexOf(",") + 1);
    if (data.length <= SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS) return { mediaType: "image/jpeg", data, previewUrl: url };
  }
  return null;
}
export {
  resizeImageForChat
};
//# sourceMappingURL=image.js.map