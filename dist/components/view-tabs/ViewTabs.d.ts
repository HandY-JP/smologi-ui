import { type ReactNode } from 'react';
import { type ViewTabItem } from './ViewTabButton';
import { type ViewTabMenuItem } from './ViewTabMenu';
import { type ViewTabsRecommended, type ViewTabsSaveHandler, type ViewTabsSavedItem } from './ViewTabsAddMenu';
/** smologi の ViewTabsRow と同じ props（import を変えるだけで移れる）。 */
export interface ViewTabsRowProps {
    ariaLabel: string;
    tabs: ViewTabItem[];
    currentId: string | null;
    /** 絞り込みを変えて今のビューとずれている（今のタブに小さな点） */
    dirty?: boolean;
    onSelect: (id: string) => void;
    /** false で右の「＋」（おすすめのビュー・保存）を出さない。既定 true */
    showViewMenu?: boolean;
    recommended?: ViewTabsRecommended[];
    onToggleRecommended?: (id: string) => void;
    saved?: ViewTabsSavedItem[];
    onDeleteSaved?: (id: string) => void;
    onSave?: ViewTabsSaveHandler;
    nameMaxLength?: number;
    /** 右端（今かかっている条件のチップなど）。row のときだけ。 */
    trailing?: ReactNode;
    dataTour?: string;
}
export interface ViewTabsProps extends ViewTabsRowProps {
    variant?: 'row' | 'inline';
    /** inline の先頭の区切り線。既定 true。 */
    divider?: boolean;
    /** 選んでいるタブの「⋯」の項目。editable なタブだけに出る。 */
    tabMenu?: ViewTabMenuItem[];
    /** その場の名前変更。渡すと「⋯」の先頭に「名前を変える」が入る（tabMenu に rename: true があればそこ）。 */
    onRename?: (id: string, name: string) => void | Promise<void>;
    /** ドラッグの並べ替え。editable なタブの id を新しい順で知らせる。 */
    onReorder?: (ids: string[]) => void;
    /** 最初に開く表示（タブに小さな星）。 */
    defaultId?: string | null;
    /** 「＋」の名前の欄の初期値。 */
    defaultName?: string;
    saving?: boolean;
    /** 保存の欄の上の見出し。 */
    saveHeading?: string;
    addMenuHeader?: ReactNode;
    addMenuNote?: ReactNode;
    /** 「＋」の中身をまるごと差し替える。 */
    renderAddMenu?: (ctx: {
        close: () => void;
    }) => ReactNode;
    /** 「＋」の読み上げ・ツールチップ。既定「ビューを選ぶ・保存する」。 */
    addLabel?: string;
    /** 「＋」のポップの幅。既定 280。 */
    menuWidth?: number;
    /**
     * このタブが横スクロールの外にあれば見える位置へ寄せる（v0.27.1。値が変わるたび）。
     * 何もしなくても「＋」を開いている間と閉じてから 10 秒の間に増えたタブへは寄せる（renderAddMenu の保存も同じ）。
     */
    scrollToId?: string | null;
}
export declare function ViewTabs({ ariaLabel, tabs, currentId, dirty, onSelect, showViewMenu, recommended, onToggleRecommended, saved, onDeleteSaved, onSave, nameMaxLength, trailing, dataTour, variant, divider, tabMenu, onRename, onReorder, defaultId, defaultName, saving, saveHeading, addMenuHeader, addMenuNote, renderAddMenu, addLabel, menuWidth, scrollToId, }: ViewTabsProps): import("react").JSX.Element;
/** smologi の ViewTabsRow と同じ名前（variant='row' が既定）。 */
export declare const ViewTabsRow: typeof ViewTabs;
export type { ViewTabItem, ViewTabMenuItem, ViewTabsRecommended, ViewTabsSavedItem, ViewTabsSaveHandler };
//# sourceMappingURL=ViewTabs.d.ts.map