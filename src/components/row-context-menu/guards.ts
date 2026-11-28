/**
 * 「ブラウザ標準の右クリックメニューを奪わない」ための判定（DOM だけ。React に依存しない）。
 */

/**
 * 行全体を覆う透明なボタン（行を押すと開く作りの一覧）に付ける印。
 * この印のある要素の上では、ボタンでも行のメニューを出す。
 *   <button data-row-menu-surface …>
 */
export const ROW_MENU_SURFACE_ATTR = 'data-row-menu-surface';

/** 文字を打つ・選ぶ・押す部品。ここでは常に標準のメニューを残す。 */
const FIELD_SELECTOR = 'input, textarea, select, option, button, [contenteditable=""], [contenteditable="true"]';
/** リンクと画像。allowOnLinks のときだけ行のメニューを出す（カード全体がリンクの商品一覧など）。 */
const LINK_SELECTOR = 'a, img';

/** 標準のメニューを残すべき要素の上か。 */
export function isNativeContextMenuTarget(
  target: EventTarget | null,
  { allowOnLinks = false }: { allowOnLinks?: boolean } = {},
): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return false;
  const selector = allowOnLinks ? FIELD_SELECTOR : `${FIELD_SELECTOR}, ${LINK_SELECTOR}`;
  const hit = target.closest(selector);
  if (!hit) return false;
  return !hit.hasAttribute(ROW_MENU_SURFACE_ATTR);
}

/** 文字を選んでいる最中か（そのときの右クリックはコピー・検索に譲る）。 */
export function hasActiveTextSelection(): boolean {
  if (typeof window === 'undefined' || typeof window.getSelection !== 'function') return false;
  const selection = window.getSelection();
  return Boolean(selection && !selection.isCollapsed && selection.toString().trim().length > 0);
}

/** マウス操作の環境か。タッチ主体の端末では長押し＝標準動作に任せる。 */
export function supportsFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(pointer: fine)').matches;
  } catch {
    return false;
  }
}
