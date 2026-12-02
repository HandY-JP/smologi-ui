import { type ColumnFilterSpec } from '../lib/column-header';
export declare const MENU_ITEM_CLASS = "flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] leading-5 text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent";
export declare const MENU_SECTION_CLASS = "px-3 pb-0.5 pt-1.5 text-[11px] leading-[16px] font-semibold text-gray-400";
export declare const MENU_SEPARATOR_CLASS = "my-1 border-t border-gray-100";
export declare const FIELD_CLASS = "h-8 w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 text-[13px] leading-[20px] text-gray-700 placeholder:text-gray-400 focus:border-[var(--sb-accent-bg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";
export declare const APPLY_BUTTON_CLASS = "inline-flex h-7 items-center rounded-md bg-[var(--sb-accent-bg)] px-2.5 text-[12px] leading-[18px] font-semibold text-[var(--accent-on)] hover:bg-[var(--accent-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-40";
/** チェック位置を揃えるための ✓ 枠（未選択でも幅を取る）。 */
export declare function MenuCheck({ checked }: {
    checked: boolean;
}): import("react").JSX.Element;
export declare function ColumnFilterSection({ filter, heading, onClose }: {
    filter: ColumnFilterSpec;
    heading: string;
    onClose: () => void;
}): import("react").JSX.Element;
//# sourceMappingURL=column-header-menu-parts.d.ts.map