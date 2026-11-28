import type { ViewTabDrag, ViewTabItem } from './ViewTabButton';
/** 並べ替えた後の id の並び（editable なタブだけ）。動かないときは null。 */
export declare function reorderViewTabIds(ids: readonly string[], dragId: string, targetId: string): string[] | null;
export declare function useViewTabsDrag(tabs: readonly ViewTabItem[], onReorder: ((ids: string[]) => void) | undefined, renamingId: string | null): (id: string) => ViewTabDrag | undefined;
//# sourceMappingURL=use-view-tabs-drag.d.ts.map