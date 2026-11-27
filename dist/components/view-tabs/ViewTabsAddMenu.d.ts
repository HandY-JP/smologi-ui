import { type ReactNode } from 'react';
export interface ViewTabsRecommended {
    id: string;
    label: string;
    on: boolean;
}
export interface ViewTabsSavedItem {
    id: string;
    label: string;
}
/** onSave が false（Promise なら false で解決）を返したら、メニューを開いたままにする（保存に失敗したとき）。 */
export type ViewTabsSaveHandler = (name: string) => void | boolean | Promise<void | boolean>;
export interface ViewTabsAddMenuProps {
    recommended?: readonly ViewTabsRecommended[];
    onToggleRecommended?: (id: string) => void;
    saved?: readonly ViewTabsSavedItem[];
    onDeleteSaved?: (id: string) => void;
    /** 渡さなければ保存の欄を出さない。 */
    onSave?: ViewTabsSaveHandler;
    nameMaxLength?: number;
    /** 名前の欄の初期値（開いたときに全選択）。 */
    defaultName?: string;
    /** 保存中（欄とボタンを止め、ボタンを「保存中…」にする）。 */
    saving?: boolean;
    /** 保存の欄の上の見出し（無ければ出さない）。 */
    saveHeading?: string;
    header?: ReactNode;
    note?: ReactNode;
    /** 保存できたあとに呼ぶ（メニューを閉じる）。 */
    onSaved: () => void;
}
export declare function ViewTabsAddMenu({ recommended, onToggleRecommended, saved, onDeleteSaved, onSave, nameMaxLength, defaultName, saving, saveHeading, header, note, onSaved, }: ViewTabsAddMenuProps): import("react").JSX.Element;
//# sourceMappingURL=ViewTabsAddMenu.d.ts.map