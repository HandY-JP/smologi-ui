// 「AIに質問」チャットを外から開くためのイベント。ヘルプドロワーの「AIに質問」リンクが投げ、
// 右下のチャット（SupportChatWidget）が受ける。両者は別のツリーにいるので、ここで疎結合に繋ぐ。
export const OPEN_SUPPORT_CHAT_EVENT = 'smologi:open-support-chat';

export function openSupportChat(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(OPEN_SUPPORT_CHAT_EVENT));
}

/** チャットを外から閉じるためのイベント。詳細ペインを開くときに、右ペインのスージーと二重に並ばないよう閉じる。 */
export const CLOSE_SUPPORT_CHAT_EVENT = 'smologi:close-support-chat';

export function closeSupportChat(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(CLOSE_SUPPORT_CHAT_EVENT));
}
