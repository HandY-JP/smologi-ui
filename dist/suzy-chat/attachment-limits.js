const SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS = 15e5;
const SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES = 10 * 1024 * 1024;
const SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS = 5;
const SUPPORT_CHAT_CSV_MAX_LINE_CHARS = 1e3;
const SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS = 6e3;
const SUPPORT_CHAT_IMAGE_MARKER = "\uFF08\u753B\u50CF\u3042\u308A\uFF09";
const SUPPORT_CHAT_CSV_MARKER = "\uFF08CSV\u3042\u308A\uFF09";
function withAttachmentMarker(content, kind, maxChars) {
  if (!kind) return content;
  const marker = kind === "image" ? SUPPORT_CHAT_IMAGE_MARKER : SUPPORT_CHAT_CSV_MARKER;
  return `${content.slice(0, Math.max(0, maxChars - marker.length))}${marker}`;
}
export {
  SUPPORT_CHAT_CSV_MAX_LINE_CHARS,
  SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS,
  SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS,
  SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS,
  SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES,
  withAttachmentMarker
};
//# sourceMappingURL=attachment-limits.js.map