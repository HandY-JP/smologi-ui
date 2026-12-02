import type { TopToolItem, TopToolSettingsLink } from './TopToolCapsule';
export declare function ToolListPanel({ items, settingsLinks, onClose, triggerRef, }: {
    items: TopToolItem[];
    /** 末尾の「関連する設定」グループ。無ければ何も出さない。 */
    settingsLinks?: TopToolSettingsLink[];
    onClose: () => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
}): import("react").ReactPortal | null;
//# sourceMappingURL=top-tool-list-panel.d.ts.map