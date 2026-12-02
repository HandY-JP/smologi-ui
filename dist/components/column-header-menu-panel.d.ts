import { type ColumnFilterSpec, type ColumnHeaderMoveSpec, type ColumnHeaderPreset, type ColumnHeaderSortSpec, type ColumnHeaderVariantSpec } from '../lib/column-header';
/**
 * メニュー本体。列見出しは overflow-hidden の箱（横スクロール同期）の中にあることが多いので、
 * 必ず body へ portal して fixed で置く（そのまま出すと切り取られる）。
 */
export declare function ColumnHeaderMenuPanel({ id, anchorRef, labelText, sort, sortUnavailableReason, presets, variant, filters, move, onHide, onOpenDisplaySettings, onResetWidth, onClose, }: {
    id: string;
    anchorRef: {
        current: HTMLElement | null;
    };
    labelText: string;
    sort?: ColumnHeaderSortSpec;
    sortUnavailableReason?: string;
    presets?: readonly ColumnHeaderPreset[];
    variant?: ColumnHeaderVariantSpec;
    filters?: readonly ColumnFilterSpec[];
    move?: ColumnHeaderMoveSpec;
    onHide?: () => void;
    onOpenDisplaySettings?: () => void;
    onResetWidth?: () => void;
    onClose: () => void;
}): import("react").ReactPortal | null;
//# sourceMappingURL=column-header-menu-panel.d.ts.map