'use client';
// ビューのタブのドラッグ並べ替え（Seller の SavedViewTabs と同じ: 落とした先のタブの前へ入れる）。
// 対象は editable なタブだけ。onReorder が無ければ何もしない（draggable も付けない）。
import { useState, type DragEvent } from 'react';
import type { ViewTabDrag, ViewTabItem } from './ViewTabButton';

/** 並べ替えた後の id の並び（editable なタブだけ）。動かないときは null。 */
export function reorderViewTabIds(ids: readonly string[], dragId: string, targetId: string): string[] | null {
  if (dragId === targetId || !ids.includes(dragId) || !ids.includes(targetId)) return null;
  const rest = ids.filter((id) => id !== dragId);
  rest.splice(rest.indexOf(targetId), 0, dragId);
  return rest;
}

export function useViewTabsDrag(
  tabs: readonly ViewTabItem[],
  onReorder: ((ids: string[]) => void) | undefined,
  renamingId: string | null,
): (id: string) => ViewTabDrag | undefined {
  const [dragId, setDragId] = useState<string | null>(null);
  if (!onReorder) return () => undefined;
  const ids = tabs.filter((t) => t.editable !== false).map((t) => t.id);
  return (id: string) => ({
    draggable: renamingId !== id,
    onDragStart: () => setDragId(id),
    onDragEnd: () => setDragId(null),
    onDragOver: (event: DragEvent) => { if (dragId) event.preventDefault(); },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      const next = dragId ? reorderViewTabIds(ids, dragId, id) : null;
      setDragId(null);
      if (next) onReorder(next);
    },
  });
}
