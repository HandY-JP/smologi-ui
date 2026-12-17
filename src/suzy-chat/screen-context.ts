// v0.41.0: Seller・スモロジにあった support-chat-screen-context.ts を 1 本にした。
// スージーに渡す「いま開いている画面」の情報（画面名・開いているタブ・出ているエラー文だけ）のサーバー側の検証と文面づくり。
// 型・マスク・上限・ブラウザでの収集・エラーの声かけは同じ suzy-chat の screen-text.ts（同じ関数で整える）。
import { SCREEN_CONTEXT_MAX_ERRORS, cleanScreenText, type SupportChatScreenContext } from './screen-text';

/** サーバー側の検証。形式が違えば捨てる（エラーにはしない）。何も残らなければ null。 */
export function parseSupportChatScreenContext(raw: unknown): SupportChatScreenContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const screenTitle = cleanScreenText(r.screenTitle);
  const activeTab = cleanScreenText(r.activeTab);
  const errors: string[] = [];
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

/** 最後の user 発言の前に付ける1行。 */
export function buildScreenContextLine(ctx: SupportChatScreenContext): string {
  const parts: string[] = [];
  if (ctx.screenTitle) parts.push(`画面: ${ctx.screenTitle}`);
  if (ctx.activeTab) parts.push(`タブ: ${ctx.activeTab}`);
  if (ctx.errors.length > 0) parts.push(`表示中のエラー: ${ctx.errors.join(' / ')}`);
  return `（${parts.join('／')}）`;
}
