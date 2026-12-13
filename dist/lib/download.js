function saveBlob(blob, filename, { append = false, revokeAfterMs } = {}) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  if (append) document.body.appendChild(anchor);
  anchor.click();
  if (append) anchor.remove();
  if (revokeAfterMs === void 0) URL.revokeObjectURL(url);
  else window.setTimeout(() => URL.revokeObjectURL(url), revokeAfterMs);
}
function downloadText(filename, text, mime, options) {
  saveBlob(new Blob([text], { type: mime }), filename, options);
}
export {
  downloadText,
  saveBlob
};
//# sourceMappingURL=download.js.map