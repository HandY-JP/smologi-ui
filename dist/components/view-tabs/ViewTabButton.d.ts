import { type DragEvent, type RefObject } from 'react';
export interface ViewTabItem {
    id: string;
    label: string;
    title?: string;
    /** 色の点（出荷グループなど）。アプリの完全なクラス名（bg-…）で渡す。 */
    dotClass?: string;
    /** 小さく添える件数（お客様の出荷一覧の内訳など）。無ければ出さない。 */
    count?: number | null;
    onPrefetch?: () => void;
    /** false で「⋯」メニュー・名前変更・並べ替えの対象から外す（おすすめのビューなど）。既定 true。 */
    editable?: boolean;
    /** このタブの前に細い区切り線（おすすめと保存したビューの間など）。 */
    dividerBefore?: boolean;
}
export interface ViewTabDrag {
    draggable: boolean;
    onDragStart: () => void;
    onDragEnd: () => void;
    onDragOver: (event: DragEvent) => void;
    onDrop: (event: DragEvent) => void;
}
export declare function ViewTabButton({ tab, on, dirty, small, isDefault, menu, renaming, nameMaxLength, onSelect, onRenameEnd, drag, }: {
    tab: ViewTabItem;
    on: boolean;
    dirty: boolean;
    small: boolean;
    isDefault: boolean;
    /** 選んでいるタブに「⋯」を出すとき。 */
    menu?: {
        open: boolean;
        onToggle: () => void;
        anchorRef: RefObject<HTMLButtonElement | null>;
    };
    renaming: boolean;
    nameMaxLength: number;
    onSelect: () => void;
    /** 名前変更の終わり（Enter・外へ出た＝name、Esc＝null）。 */
    onRenameEnd: (name: string | null) => void;
    drag?: ViewTabDrag;
}): import("react").JSX.Element;
//# sourceMappingURL=ViewTabButton.d.ts.map