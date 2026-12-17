import { SCREEN_CONTEXT_MAX_ERRORS, cleanScreenText } from "./screen-text.js";
function parseSupportChatScreenContext(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const screenTitle = cleanScreenText(r.screenTitle);
  const activeTab = cleanScreenText(r.activeTab);
  const errors = [];
  if (Array.isArray(r.errors)) {
    for (const e of r.errors) {
      const t = cleanScreenText(e);
      if (t && !errors.includes(t)) errors.push(t);
      if (errors.length >= SCREEN_CONTEXT_MAX_ERRORS) break;
    }
  }
  if (!screenTitle && !activeTab && errors.length === 0) return null;
  return { screenTitle, activeTab, errors };
}
function buildScreenContextLine(ctx) {
  const parts = [];
  if (ctx.screenTitle) parts.push(`\u753B\u9762: ${ctx.screenTitle}`);
  if (ctx.activeTab) parts.push(`\u30BF\u30D6: ${ctx.activeTab}`);
  if (ctx.errors.length > 0) parts.push(`\u8868\u793A\u4E2D\u306E\u30A8\u30E9\u30FC: ${ctx.errors.join(" / ")}`);
  return `\uFF08${parts.join("\uFF0F")}\uFF09`;
}
export {
  buildScreenContextLine,
  parseSupportChatScreenContext
};
//# sourceMappingURL=screen-context.js.map