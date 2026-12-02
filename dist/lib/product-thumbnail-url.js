const THUMBNAIL_SIZES = [96, 240];
const PRIMARY_THUMBNAIL_SIZE = 96;
function derivedThumbnailUrl(primaryUrl, size) {
  const url = String(primaryUrl ?? "").trim();
  if (!url) return null;
  if (size === PRIMARY_THUMBNAIL_SIZE) return url;
  const suffix = `-${PRIMARY_THUMBNAIL_SIZE}.webp`;
  if (!url.endsWith(suffix)) return null;
  return `${url.slice(0, -suffix.length)}-${size}.webp`;
}
export {
  PRIMARY_THUMBNAIL_SIZE,
  THUMBNAIL_SIZES,
  derivedThumbnailUrl
};
//# sourceMappingURL=product-thumbnail-url.js.map