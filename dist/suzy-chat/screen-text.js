const SCREEN_CONTEXT_MAX_CHARS = 120;
const SCREEN_CONTEXT_MAX_ERRORS = 3;
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\uFF08\uFF09]/g;
function maskPersonalText(text) {
  return text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[\u30E1\u30FC\u30EB]").replace(/\+?\d[\d\-\s()]{8,}\d/g, "[\u756A\u53F7]").replace(/〒?\s*(?<!\d)\d{3}-\d{4}(?!\d)/g, "[\u90F5\u4FBF\u756A\u53F7]").replace(/\d{7,}/g, "[\u756A\u53F7]");
}
function cleanScreenText(raw, max = SCREEN_CONTEXT_MAX_CHARS) {
  if (typeof raw !== "string") return "";
  const s = maskPersonalText(raw.replace(CONTROL_CHARS, " ").replace(/\s+/g, " ").trim());
  return s.length > max ? s.slice(0, max) : s;
}
function pickSecondBubble(state) {
  if (state.followup) return "followup";
  if (state.error) return "error";
  return "tip";
}
function buildErrorAskTalk(error, smoogy) {
  const head = error.length > 40 ? `${error.slice(0, 40)}\u2026` : error;
  return smoogy ? `\u3053\u306E\u753B\u9762\u306B\u300E${head}\u300F\u3063\u3066\u51FA\u3066\u308B\u306D\uFF01\u3053\u306E\u30A8\u30E9\u30FC\u3001\u50D5\u304C\u805E\u3044\u3066\u304A\u3053\u3046\u304B\uFF1F` : `\u3053\u306E\u753B\u9762\u306B\u300E${head}\u300F\u3063\u3066\u51FA\u3066\u307E\u3059\u306D\u3002\u3053\u306E\u30A8\u30E9\u30FC\u3001\u805E\u3044\u3066\u304A\u304D\u307E\u3059\u304B\uFF1F`;
}
function buildErrorAskQuestion(error) {
  return `\u3053\u306E\u753B\u9762\u306B\u51FA\u3066\u3044\u308B\u30A8\u30E9\u30FC\u300E${error}\u300F\u306F\u3069\u3046\u3044\u3046\u610F\u5473\u3067\u3059\u304B\uFF1F\u3069\u3046\u3059\u308C\u3070\u3044\u3044\u3067\u3059\u304B\uFF1F`;
}
export {
  SCREEN_CONTEXT_MAX_ERRORS,
  buildErrorAskQuestion,
  buildErrorAskTalk,
  cleanScreenText,
  maskPersonalText,
  pickSecondBubble
};
//# sourceMappingURL=screen-text.js.map