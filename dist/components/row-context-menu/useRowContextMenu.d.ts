/**
 * 一覧の「行の右クリックメニュー」。
 *
 *   const rowMenu = useRowContextMenu<Row>((ctx) => [ ...項目... ], { ariaLabel: '受注の操作' });
 *   <tr {...rowMenu.getRowProps(row)}> ... </tr>
 *   {rowMenu.menu}
 *
 * 方針:
 * - 入力欄・ボタンの上と、文字を選んでいるときはブラウザ標準のメニューを残す（奪わない）。
 *   リンク・画像の上も標準のまま。ただし allowOnLinks なら行のメニューを出す（カード全体がリンクの一覧）
 * - タッチ端末（pointer: fine でない）では何もしない＝長押しの標準動作を妨げない
 * - 行クリック（選択）と共存する。右クリックでは選択を動かさない
 * - Escape / 外側クリック / スクロール / リサイズで閉じ、フォーカスは開いた行へ返す
 * - Menu キー / Shift+F10 で開き、↑↓ Home End で移動、Enter / Space で実行
 */
import { type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { type RowMenuItemInput } from './items';
export interface RowContextMenuContext<Row> {
    row: Row;
    /** キーボード（Menu キー / Shift+F10 / 「その他」ボタン）で開いたか。 */
    viaKeyboard: boolean;
}
export interface UseRowContextMenuOptions {
    /** true の間は開かない（一括処理中など）。 */
    disabled?: boolean;
    ariaLabel?: string;
    /** リンク・画像の上でも行のメニューを出す（カード全体がリンクの商品一覧など）。既定 false。 */
    allowOnLinks?: boolean;
}
export interface RowMenuTriggerProps {
    onContextMenu: (event: ReactMouseEvent) => void;
    onKeyDown: (event: ReactKeyboardEvent) => void;
}
export interface RowContextMenuHandle<Row> {
    /** <tr> / カードに展開する。既存の onClick とは競合しない（onKeyDown は合成すること）。 */
    getRowProps: (row: Row) => RowMenuTriggerProps;
    /** body へポータルで出すメニュー本体。 */
    menu: ReactNode;
    open: boolean;
    close: () => void;
    /**
     * 「その他」ボタンなど、右クリック以外の入口から開く。ポインタ種別や対象要素のガードは掛けない
     * （ガードは標準の右クリック・長押しを奪わないためのもので、明示的なボタン操作には当てはまらない）。
     * viaKeyboard（既定 true）の間は、キーボードで開いたときと同じく先頭項目へフォーカスが乗る。
     */
    openMenuAt: (row: Row, x: number, y: number, viaKeyboard?: boolean) => void;
}
export declare function useRowContextMenu<Row>(build: (ctx: RowContextMenuContext<Row>) => readonly RowMenuItemInput[], options?: UseRowContextMenuOptions): RowContextMenuHandle<Row>;
//# sourceMappingURL=useRowContextMenu.d.ts.map