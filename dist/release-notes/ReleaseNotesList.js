"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { ChevronRightIcon } from "../components/Icons.js";
import { useListPageSize } from "../components/ListFooter.js";
import { Pagination, StickyPagerBar } from "../components/Pagination.js";
import { TonePill } from "../components/TonePill.js";
import { TEXT } from "../lib/typography.js";
import {
  RELEASE_NOTE_KIND_LABEL,
  filterReleaseNotes,
  formatReleaseNoteDay,
  formatReleaseNoteMonth,
  groupReleaseNotesByDay,
  groupReleaseNotesByMonth,
  latestReleaseNoteDate,
  releaseNoteKey
} from "./model.js";
import { ReleaseNoteDetailModal } from "./ReleaseNoteDetailModal.js";
import { useReleaseNotesOpenedRows, useReleaseNotesSeen } from "./use-release-notes-seen.js";
const RELEASE_NOTE_KIND_TONE = {
  release: "accent",
  notice: "info",
  incident: "bad",
  maintenance: "warn"
};
function NoteRow({ note, unread, onOpen }) {
  const detailNote = note.detail ? note : null;
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("span", { className: "flex items-baseline gap-1.5 whitespace-nowrap", children: [
      /* @__PURE__ */ jsx(TonePill, { tone: RELEASE_NOTE_KIND_TONE[note.kind], className: unread ? "!bg-white" : "", children: RELEASE_NOTE_KIND_LABEL[note.kind] }),
      note.tag && /* @__PURE__ */ jsx("span", { className: `${TEXT.meta} text-ink-muted`, children: note.tag })
    ] }),
    /* @__PURE__ */ jsx("span", { className: `min-w-0 line-clamp-2 sm:line-clamp-1 ${TEXT.item} text-ink ${unread ? "font-semibold" : ""}`, title: note.title, children: note.title }),
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "hidden self-center text-ink-faint sm:block", children: detailNote ? /* @__PURE__ */ jsx(ChevronRightIcon, { className: "h-4 w-4" }) : null })
  ] });
  const rowClass = `grid w-full grid-cols-1 items-baseline gap-0.5 px-4 py-2 text-left sm:grid-cols-[128px_minmax(0,1fr)_16px] sm:gap-3 ${unread ? "bg-sky-50" : ""}`;
  return /* @__PURE__ */ jsx("li", { children: detailNote ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onOpen(detailNote), className: `${rowClass} transition-colors hover:bg-[var(--sb-field-bg)]`, children: body }) : /* @__PURE__ */ jsx("div", { className: rowClass, children: body }) });
}
function ReleaseNotesList({
  notes,
  store,
  query,
  pageSizeStorageKey,
  LinkComponent
}) {
  const [readUpTo] = useReleaseNotesSeen(store, "read", notes);
  const [, markOpened] = useReleaseNotesSeen(store, "opened", notes);
  const [openedRows, markRow] = useReleaseNotesOpenedRows(store);
  useEffect(() => {
    markOpened();
  }, [markOpened]);
  const [detailNote, setDetailNote] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = useListPageSize(50, { storageKey: pageSizeStorageKey });
  const latest = useMemo(() => latestReleaseNoteDate(notes), [notes]);
  const filtered = useMemo(() => filterReleaseNotes(notes, query), [notes, query]);
  const pageNotes = filtered.slice((page - 1) * pageSize.value, page * pageSize.value);
  const groups = groupReleaseNotesByMonth(pageNotes, filtered);
  const isUnread = (note) => {
    if (readUpTo === void 0 || openedRows.has(releaseNoteKey(note))) return false;
    return readUpTo === null ? note.date === latest : note.date > readUpTo;
  };
  const openDetail = (note) => {
    setDetailNote(note);
    markRow(releaseNoteKey(note));
  };
  if (filtered.length === 0) {
    return /* @__PURE__ */ jsx("p", { className: `px-1.5 py-10 ${TEXT.body} text-ink-faint`, children: query.trim() ? "\u3053\u306E\u8A00\u8449\u306E\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u60C5\u5831\u306F\u3042\u308A\u307E\u305B\u3093\u3002" : "\u307E\u3060\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u60C5\u5831\u306F\u3042\u308A\u307E\u305B\u3093\u3002" });
  }
  return /* @__PURE__ */ jsxs("div", { children: [
    groups.map((group) => /* @__PURE__ */ jsxs("section", { "aria-label": formatReleaseNoteMonth(group.month), children: [
      /* @__PURE__ */ jsxs("h2", { className: `flex items-baseline gap-2 border-b border-line px-4 pb-1.5 pt-4 ${TEXT.item} font-semibold text-ink`, children: [
        formatReleaseNoteMonth(group.month),
        /* @__PURE__ */ jsxs("span", { className: `${TEXT.label} font-normal tabular-nums text-ink-muted`, children: [
          group.total,
          "\u4EF6"
        ] })
      ] }),
      groupReleaseNotesByDay(group.notes).map((day) => /* @__PURE__ */ jsxs("div", { className: "border-b border-line pb-1", children: [
        /* @__PURE__ */ jsx("h3", { className: `px-4 pb-0.5 pt-2.5 ${TEXT.note} font-semibold tabular-nums text-ink-muted`, children: formatReleaseNoteDay(day.date) }),
        /* @__PURE__ */ jsx("ul", { children: day.notes.map((note, i) => /* @__PURE__ */ jsx(NoteRow, { note, unread: isUnread(note), onOpen: openDetail }, `${note.date}-${i}-${note.title}`)) })
      ] }, day.date))
    ] }, group.month)),
    /* @__PURE__ */ jsx(
      ReleaseNoteDetailModal,
      {
        note: detailNote,
        tone: detailNote ? RELEASE_NOTE_KIND_TONE[detailNote.kind] : "mute",
        onClose: () => setDetailNote(null),
        LinkComponent
      }
    ),
    /* @__PURE__ */ jsx(StickyPagerBar, { children: /* @__PURE__ */ jsx(
      Pagination,
      {
        total: filtered.length,
        page,
        pageSize: pageSize.value,
        onPageChange: setPage,
        onPageSizeChange: (size) => {
          pageSize.set(size);
          setPage(1);
        },
        pageSizeOptions: pageSize.options
      }
    ) })
  ] });
}
export {
  RELEASE_NOTE_KIND_TONE,
  ReleaseNotesList
};
//# sourceMappingURL=ReleaseNotesList.js.map