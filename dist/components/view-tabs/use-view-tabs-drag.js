"use client";
import { useState } from "react";
function reorderViewTabIds(ids, dragId, targetId) {
  if (dragId === targetId || !ids.includes(dragId) || !ids.includes(targetId)) return null;
  const rest = ids.filter((id) => id !== dragId);
  rest.splice(rest.indexOf(targetId), 0, dragId);
  return rest;
}
function useViewTabsDrag(tabs, onReorder, renamingId) {
  const [dragId, setDragId] = useState(null);
  if (!onReorder) return () => void 0;
  const ids = tabs.filter((t) => t.editable !== false).map((t) => t.id);
  return (id) => ({
    draggable: renamingId !== id,
    onDragStart: () => setDragId(id),
    onDragEnd: () => setDragId(null),
    onDragOver: (event) => {
      if (dragId) event.preventDefault();
    },
    onDrop: (event) => {
      event.preventDefault();
      const next = dragId ? reorderViewTabIds(ids, dragId, id) : null;
      setDragId(null);
      if (next) onReorder(next);
    }
  });
}
export {
  reorderViewTabIds,
  useViewTabsDrag
};
//# sourceMappingURL=use-view-tabs-drag.js.map