import { type ReactNode } from 'react';
export * from './filter-fields';
export interface FilterChip {
    key: string;
    /** 条件名（「依頼種別」など） */
    label: string;
    /** 選択値（「FBA」など） */
    valueLabel: string;
    onClear: () => void;
}
/**
 * 適用中の絞り込みをツールバーに常時表示するチップ（×で個別解除）。
 * ポップオーバーを開かないと条件が見えない問題への対処。未適用なら何も描画しない。
 */
export declare function ActiveFilterChips({ chips, onClearAll, }: {
    chips: FilterChip[];
    onClearAll?: () => void;
}): import("react").JSX.Element | null;
export declare function FilterChipsHostProvider({ host, children }: {
    host: HTMLElement | null;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function CollapsedFilterTriggerProvider({ collapsed, children }: {
    collapsed: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
export interface FilterPopoverTabs {
    items: {
        key: string;
        label: string;
    }[];
    active: string;
    onChange: (key: string) => void;
}
/**
 * 「絞り込み」トリガーのピル。FilterPopover が使うほか、パネルを自前で持つ画面
 * （商品ピッカーのインライン詳細パネルなど）からも同じ見た目で使えるように公開する。
 * 畳んだ検索バーの中では、ピルではなく枠なしのじょうごアイコンになる。
 */
export declare function FilterTriggerButton({ label, activeCount, open, onToggle, title, ariaControls, iconBadge, }: {
    label?: string;
    activeCount: number;
    open: boolean;
    onToggle: () => void;
    title?: string;
    ariaControls?: string;
    /**
     * 畳んだ検索バーの中（じょうごアイコンだけ）での適用中の示し方。既定は従来どおり赤いドット。
     * 'count' は件数バッジ（作成モーダルの商品検索など、条件が多く件数を見せたい所だけ）。
     */
    iconBadge?: 'dot' | 'count';
}): import("react").JSX.Element;
export declare function FilterPopover({ activeCount, onClearAll, chips, children, footer, tabs, title, description, triggerLabel, panelWidthClass, columns, align, triggerTitle, panelPortal, triggerBadge, }: {
    /** 適用中の条件数（検索語も含めること） */
    activeCount: number;
    onClearAll?: () => void;
    /** 適用中チップ。SearchFilterBar 配下なら検索バーの下段へ自動で出る */
    chips?: FilterChip[];
    children: ReactNode;
    /** パネル下部の操作（「初期表示に保存」など） */
    footer?: ReactNode;
    /** パネル内タブ（出荷一覧の 絞り込み / 表示設定） */
    tabs?: FilterPopoverTabs;
    title?: string;
    description?: string;
    triggerLabel?: string;
    /** 幅を明示的に指定するとき用（未指定なら columns から決める）。 */
    panelWidthClass?: string;
    /**
     * 本文のレイアウト。既定は 1（従来どおり縦積み・幅 w-80）。
     * 条件が多い画面（出荷一覧の絞り込みタブなど）だけ 2 を指定すると、
     * 幅 w-[44rem] の2列グリッドになる（FilterField の span・FilterDateRange の
     * sm:col-span-2 はこのときだけ意味を持つ）。単一のラッパー子を渡す画面
     * （返品の商品ピッカー・NE商品登録など）で 2 を指定すると中身が半幅に潰れるので使わないこと。
     */
    columns?: 1 | 2;
    align?: 'left' | 'right';
    triggerTitle?: string;
    /**
     * パネルを body へ portal して fixed 配置する。
     * テーブルのヘッダーセルのように overflow（overflow-x-auto など）で切られる場所に
     * トリガーを置くとき用。既定は false ＝従来どおりトリガーの直下に absolute 配置。
     */
    panelPortal?: boolean;
    /** 畳んだ検索バーの中での適用中の示し方（FilterTriggerButton の iconBadge）。 */
    triggerBadge?: 'dot' | 'count';
}): import("react").JSX.Element;
//# sourceMappingURL=FilterPopover.d.ts.map