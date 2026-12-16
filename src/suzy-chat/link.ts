// v0.41.0: Seller・スモロジにあった support-chat-link.ts を 1 本にした（カンマ区切りの複数プレフィックス対応の Seller 版）。
// 「AIに質問」の回答にある [表示](/customer/...) 記法の判定。アプリ内の許可プレフィックス（お客様版は /customer、
// 倉庫スタッフ版は /admin/logistics）のパスだけをリンクにする（外部 URL・// 始まり・\ を含むものは文字のまま）。
function supportChatLinkPattern(prefix = '/customer'): string {
  // カンマ区切りで複数のプレフィックスを許可できる（Seller は '/amazon,/rakuten'）。
  const esc = prefix
    .split(',')
    .map((p) => p.trim().replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'))
    .filter(Boolean)
    .join('|');
  return `\\[([^\\]\\n]{1,80})\\]\\(((?:${esc})(?:[/?#][^\\s)\\\\]*)?)\\)`;
}
/** 呼ぶたびに新しい RegExp を返す（g フラグの lastIndex 共有を避ける）。 */
export function supportChatLinkRegExp(prefix = '/customer'): RegExp {
  return new RegExp(supportChatLinkPattern(prefix), 'g');
}
