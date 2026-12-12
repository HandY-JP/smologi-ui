import { SCREEN_CONTEXT_MAX_ERRORS, cleanScreenText } from "./screen-text.js";
const SUPPORT_CHAT_PANEL_ATTR = "data-support-chat-panel";
const ERROR_SELECTOR = [
  '[role="alert"]',
  '[aria-live="assertive"]',
  '[data-toast-type="error"]',
  '[class*="bg-danger-soft"][class*="text-danger-ink"]',
  '[class*="bg-red-50"][class*="text-red-"]'
].join(",");
const SKIP_ANCESTOR = `td,th,input,textarea,select,[contenteditable="true"],[${SUPPORT_CHAT_PANEL_ATTR}]`;
const SKIP_CONTAINS = "input,textarea,select,table";
function isVisible(el) {
  if (el.closest('[aria-hidden="true"],[hidden]')) return false;
  return el.getClientRects().length > 0;
}
function outsidePanel(el) {
  return !el.closest(`[${SUPPORT_CHAT_PANEL_ATTR}]`);
}
function collectScreenContext(doc = document) {
  const h1 = Array.from(doc.querySelectorAll("h1")).find((el) => outsidePanel(el) && isVisible(el));
  const screenTitle = cleanScreenText(h1?.textContent ?? "") || cleanScreenText(doc.title);
  const tab = Array.from(doc.querySelectorAll('[role="tab"][aria-selected="true"]')).find((el) => outsidePanel(el) && isVisible(el));
  const activeTab = cleanScreenText(tab?.textContent ?? "");
  const errors = [];
  for (const el of Array.from(doc.querySelectorAll(ERROR_SELECTOR))) {
    if (el.closest(SKIP_ANCESTOR) || el.querySelector(SKIP_CONTAINS) || !isVisible(el)) continue;
    const text = cleanScreenText(el.textContent ?? "");
    if (!text || errors.includes(text)) continue;
    errors.push(text);
    if (errors.length >= SCREEN_CONTEXT_MAX_ERRORS) break;
  }
  return { screenTitle, activeTab, errors };
}
export {
  SUPPORT_CHAT_PANEL_ATTR,
  collectScreenContext
};
//# sourceMappingURL=screen-collect.js.map