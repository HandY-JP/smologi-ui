import { type ReactNode } from 'react';
import type { LayoutItem, WidgetDef, WidgetSize } from './types';
import { type WidgetGridClassNames, type WidgetRemoveButtonArgs } from './widget-grid-classes';
export type { WidgetGridClassNames, WidgetRemoveButtonArgs } from './widget-grid-classes';
export interface WidgetGridProps {
    /** 表示するウィジェットだけ、並び順どおり。 */
    items: LayoutItem[];
    getDef: (id: string) => WidgetDef | undefined;
    editing: boolean;
    renderWidget: (id: string, size: WidgetSize) => React.ReactNode;
    onReorder: (activeId: string, overId: string) => void;
    onRemove: (id: string) => void;
    onCycleSize: (id: string) => void;
    /** 末尾の「＋ ウィジェットを追加」タイル。 */
    onAdd: () => void;
    /** 編集中の Esc（ドラッグ中・ダイアログ表示中は呼ばない）。 */
    onEscape?: () => void;
    classNames?: WidgetGridClassNames;
    emptyContent?: React.ReactNode;
    /** 「外す」ボタンを自前で描く（未指定は「−」の文字の丸ボタン）。 */
    renderRemoveButton?: (args: WidgetRemoveButtonArgs) => ReactNode;
}
export declare function WidgetGrid({ items, getDef, editing, renderWidget, onReorder, onRemove, onCycleSize, onAdd, onEscape, classNames, emptyContent, renderRemoveButton, }: WidgetGridProps): import("react").JSX.Element;
//# sourceMappingURL=WidgetGrid.d.ts.map