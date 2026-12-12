// いま開いている画面から「画面名・開いているタブ・出ているエラー文」だけを集める（クライアント専用）。
// 入力欄の値・表のセルは読まない。メール・電話番号らしい文字列はマスクする。チャットパネル自身の中は対象外。
import { SCREEN_CONTEXT_MAX_ERRORS, cleanScreenText, type SupportChatScreenContext } from './screen-text';

export const SUPPORT_CHAT_PANEL_ATTR = 'data-support-chat-panel';

// 読み上げ用の alert / assertive、トースト（Toast.tsx の data-toast-type="error"）、
// danger 系の通知部品（bg-danger-soft ＋ text-danger-ink、旧実装の red-50 バナー）。
const ERROR_SELECTOR = [
  '[role="alert"]',
  '[aria-live="assertive"]',
  '[data-toast-type="error"]',
  '[class*="bg-danger-soft"][class*="text-danger-ink"]',
  '[class*="bg-red-50"][class*="text-red-"]',
].join(',');

// 入力・表の中、またはパネル自身の中にあるものは読まない
const SKIP_ANCESTOR = `td,th,input,textarea,select,[contenteditable="true"],[${SUPPORT_CHAT_PANEL_ATTR}]`;
// 入力欄・表を抱えた大きなブロック（フォーム全体など）はエラー表示ではない
const SKIP_CONTAINS = 'input,textarea,select,table';

function isVisible(el: Element): boolean {
  if (el.closest('[aria-hidden="true"],[hidden]')) return false;
  return el.getClientRects().length > 0;
}

function outsidePanel(el: Element): boolean {
  return !el.closest(`[${SUPPORT_CHAT_PANEL_ATTR}]`);
}

export function collectScreenContext(doc: Document = document): SupportChatScreenContext {
  const h1 = Array.from(doc.querySelectorAll('h1')).find((el) => outsidePanel(el) && isVisible(el));
  const screenTitle = cleanScreenText(h1?.textContent ?? '') || cleanScreenText(doc.title);

  const tab = Array.from(doc.querySelectorAll('[role="tab"][aria-selected="true"]')).find((el) => outsidePanel(el) && isVisible(el));
  const activeTab = cleanScreenText(tab?.textContent ?? '');

  const errors: string[] = [];
  for (const el of Array.from(doc.querySelectorAll(ERROR_SELECTOR))) {
    if (el.closest(SKIP_ANCESTOR) || el.querySelector(SKIP_CONTAINS) || !isVisible(el)) continue;
    const text = cleanScreenText(el.textContent ?? '');
    if (!text || errors.includes(text)) continue;
    errors.push(text);
    if (errors.length >= SCREEN_CONTEXT_MAX_ERRORS) break;
  }
  return { screenTitle, activeTab, errors };
}
