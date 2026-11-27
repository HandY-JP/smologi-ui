import { type CSSProperties, type RefObject } from 'react';
export interface ViewTabMenuItem {
    key: string;
    label: string;
    onSelect?: () => void;
    /** 押すとタブの上で名前の変更を始める（ViewTabs の onRename が呼ばれる）。 */
    rename?: boolean;
    /** 削除など（赤い文字）。 */
    danger?: boolean;
    disabled?: boolean;
    /** いちばん勧めたい操作（アクセント色・太字。例: 上書き保存）。 */
    emphasized?: boolean;
    /** この項目の前に区切り線。 */
    separatorBefore?: boolean;
}
export declare function ViewTabMenu({ label, items, onPick, panelRef, style, width, }: {
    label: string;
    items: readonly ViewTabMenuItem[];
    onPick: (item: ViewTabMenuItem) => void;
    panelRef: RefObject<HTMLDivElement | null>;
    style: CSSProperties;
    width: number;
}): import("react").JSX.Element;
//# sourceMappingURL=ViewTabMenu.d.ts.map