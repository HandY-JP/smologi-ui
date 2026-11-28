/**
 * 「ブラウザ標準の右クリックメニューを奪わない」ための判定（DOM だけ。React に依存しない）。
 */
/**
 * 行全体を覆う透明なボタン（行を押すと開く作りの一覧）に付ける印。
 * この印のある要素の上では、ボタンでも行のメニューを出す。
 *   <button data-row-menu-surface …>
 */
export declare const ROW_MENU_SURFACE_ATTR = "data-row-menu-surface";
/** 標準のメニューを残すべき要素の上か。 */
export declare function isNativeContextMenuTarget(target: EventTarget | null, { allowOnLinks }?: {
    allowOnLinks?: boolean;
}): boolean;
/** 文字を選んでいる最中か（そのときの右クリックはコピー・検索に譲る）。 */
export declare function hasActiveTextSelection(): boolean;
/** マウス操作の環境か。タッチ主体の端末では長押し＝標準動作に任せる。 */
export declare function supportsFinePointer(): boolean;
//# sourceMappingURL=guards.d.ts.map