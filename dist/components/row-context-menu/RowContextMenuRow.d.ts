import type { RowMenuItem } from './items';
export declare const ROW_MENU_COLORS: {
    readonly bg: "var(--sb-row-menu-bg, var(--sb-popover-bg, rgb(var(--surface, 255 255 255))))";
    readonly line: "var(--sb-row-menu-line, var(--sb-popover-line, rgb(var(--line, 229 231 235))))";
    readonly ink: "var(--sb-row-menu-ink, var(--sb-popover-ink, rgb(var(--ink, 31 41 55))))";
    readonly muted: "var(--sb-row-menu-muted, var(--sb-popover-muted, rgb(var(--ink-muted, 107 114 128))))";
    readonly faint: "var(--sb-row-menu-faint, rgb(var(--ink-faint, 156 163 175)))";
    readonly hover: "var(--sb-row-menu-hover, var(--sb-popover-hover, rgb(var(--surface-subtle, 243 244 246))))";
    readonly danger: "var(--sb-row-menu-danger, rgb(var(--danger-ink, 185 28 28)))";
    readonly dangerBg: "var(--sb-row-menu-danger-bg, rgb(var(--danger-soft, 254 236 236)))";
    readonly shadow: "var(--sb-row-menu-shadow, 0 22px 50px -14px rgba(15, 23, 42, 0.35), 0 4px 12px -4px rgba(15, 23, 42, 0.12))";
};
export declare function RowContextMenuRow({ item, active, onHover, onActivate, onLinkClick, registerRef, }: {
    item: RowMenuItem;
    active: boolean;
    onHover: () => void;
    onActivate: () => void;
    onLinkClick: () => void;
    registerRef: (element: HTMLElement | null) => void;
}): import("react").JSX.Element;
//# sourceMappingURL=RowContextMenuRow.d.ts.map