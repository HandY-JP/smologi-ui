import type { TopToolMenuItem } from './TopToolCapsule';
/**
 * 道具バーのツールチップ（黒い吹き出し）。
 *
 * 2026-09-15 本番崩れ修正: 以前は CSS だけの absolute な吹き出しで、道具バーの祖先
 * （sticky なトップバー・第2行のグループチップ列）の重ね順に負けて裏に隠れていた。
 * ドロップダウン（ToolMenu）と同じく body へ createPortal し、position: fixed ＋ z-index 60
 * （浮遊カプセル 40・sticky 見出し 38 より上）でトリガーの実測位置から自前で配置する。
 * 画面端では左右 8px 以内に収める。
 */
export declare function ToolTooltip({ text, triggerRef }: {
    text: string;
    triggerRef: React.RefObject<HTMLElement | null>;
}): import("react").ReactPortal | null;
export declare function ToolMenu({ items, onClose, triggerRef }: {
    items: TopToolMenuItem[];
    onClose: () => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
}): import("react").ReactPortal | null;
export declare const CheckIcon: import("react").JSX.Element;
export declare const CaretDownIcon: import("react").JSX.Element;
/** 「関連する設定」行の歯車アイコン。道具本体のアイコンと見分けが付くよう、設定行だけこれを使う。 */
export declare const SettingsGearIcon: import("react").JSX.Element;
//# sourceMappingURL=top-tool-menu.d.ts.map