"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { hasReleaseNotesAfter, latestReleaseNoteDate } from "./model.js";
const CHANGE_EVENT = "smologi-ui:release-notes-seen";
function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
function subscribe(onChange) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}
function storageKey(store, kind) {
  return store.owner ? `${store.namespace}:release-notes:${kind}:${store.owner}` : null;
}
function useReleaseNotesSeen(store, kind, notes) {
  const key = storageKey(store, kind);
  const seen = useSyncExternalStore(subscribe, () => key ? read(key) : void 0, () => void 0);
  const markLatest = useCallback(() => {
    if (key) write(key, latestReleaseNoteDate(notes));
  }, [key, notes]);
  return [seen, markLatest];
}
function useReleaseNotesHasNew(store, notes, onlyNotify = false) {
  const [opened] = useReleaseNotesSeen(store, "opened", notes);
  return opened !== void 0 && hasReleaseNotesAfter(opened, notes, onlyNotify);
}
function useReleaseNotesOpenedRows(store) {
  const key = storageKey(store, "rows");
  const raw = useSyncExternalStore(subscribe, () => key ? read(key) : null, () => null);
  const rows = useMemo(() => {
    try {
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return /* @__PURE__ */ new Set();
    }
  }, [raw]);
  const markRow = useCallback((rowKey) => {
    if (key && !rows.has(rowKey)) write(key, JSON.stringify([rowKey, ...rows].slice(0, 200)));
  }, [key, rows]);
  return [rows, markRow];
}
export {
  useReleaseNotesHasNew,
  useReleaseNotesOpenedRows,
  useReleaseNotesSeen
};
//# sourceMappingURL=use-release-notes-seen.js.map