'use client';
// アップデート情報の一覧（Seller・スモロジで共通。12/22 Seller モック）。上の道具バー（「すべて既読にする」と検索）は
// 各アプリのいつもの道具バーに置き、ここは本文だけを持つ。
// 月ごとの見出し＋件数、その中を日の小見出しでまとめ、1件は1行（左に種類のピルと札、右に題名）。スマホは2段。
// 詳細を書いた行は押せて（右に「›」）、詳細のポップアップが開く。開いた行は既読の見た目になる。
// まだ読んでいない行は薄い青の地と太字（ネクストエンジンと同じ。青は帯・メニューの点と同じ「新しい」の印）。
// 初めて開いた人（既読の記録なし）は、いちばん新しい日の分だけを未読にする。ページ送りは共通の StickyPagerBar。
import { useEffect, useMemo, useState } from 'react';
import { ChevronRightIcon } from '../components/Icons';
import { useListPageSize } from '../components/ListFooter';
import { Pagination, StickyPagerBar } from '../components/Pagination';
import { TonePill, type TonePillTone } from '../components/TonePill';
import { TEXT } from '../lib/typography';
import {
  RELEASE_NOTE_KIND_LABEL, filterReleaseNotes, formatReleaseNoteDay, formatReleaseNoteMonth, groupReleaseNotesByDay,
  groupReleaseNotesByMonth, latestReleaseNoteDate, releaseNoteKey, type ReleaseNote, type ReleaseNoteDetail, type ReleaseNoteKind,
} from './model';
import { ReleaseNoteDetailModal, type ReleaseNoteLinkComponent } from './ReleaseNoteDetailModal';
import { useReleaseNotesOpenedRows, useReleaseNotesSeen, type ReleaseNotesStore } from './use-release-notes-seen';

export const RELEASE_NOTE_KIND_TONE: Record<ReleaseNoteKind, TonePillTone> = {
  release: 'accent',
  notice: 'info',
  incident: 'bad',
  maintenance: 'warn',
};

type NoteWithDetail = ReleaseNote & { detail: ReleaseNoteDetail };

function NoteRow({ note, unread, onOpen }: { note: ReleaseNote; unread: boolean; onOpen: (note: NoteWithDetail) => void }) {
  const detailNote = note.detail ? (note as NoteWithDetail) : null;
  const body = (
    <>
      <span className="flex items-baseline gap-1.5 whitespace-nowrap">
        {/* 未読の地に溶けないよう、ピルは白地にする */}
        <TonePill tone={RELEASE_NOTE_KIND_TONE[note.kind]} className={unread ? '!bg-white' : ''}>{RELEASE_NOTE_KIND_LABEL[note.kind]}</TonePill>
        {note.tag && <span className={`${TEXT.meta} text-ink-muted`}>{note.tag}</span>}
      </span>
      <span className={`min-w-0 line-clamp-2 sm:line-clamp-1 ${TEXT.item} text-ink ${unread ? 'font-semibold' : ''}`} title={note.title}>{note.title}</span>
      <span aria-hidden className="hidden self-center text-ink-faint sm:block">{detailNote ? <ChevronRightIcon className="h-4 w-4" /> : null}</span>
    </>
  );
  const rowClass = `grid w-full grid-cols-1 items-baseline gap-0.5 px-4 py-2 text-left sm:grid-cols-[128px_minmax(0,1fr)_16px] sm:gap-3 ${unread ? 'bg-sky-50' : ''}`;
  return (
    <li>
      {detailNote ? (
        <button type="button" onClick={() => onOpen(detailNote)} className={`${rowClass} transition-colors hover:bg-[var(--sb-field-bg)]`}>{body}</button>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}

/** 一覧の本文。検索を変えたら 1 ページ目へ戻すため、呼ぶ側は key={query} で渡す。 */
export function ReleaseNotesList({
  notes, store, query, pageSizeStorageKey, LinkComponent,
}: {
  /** 新しい順の一覧（アプリが持つ）。 */
  notes: readonly ReleaseNote[];
  store: ReleaseNotesStore;
  query: string;
  /** 1ページの件数を覚える鍵（省けば覚えない）。 */
  pageSizeStorageKey?: string;
  LinkComponent?: ReleaseNoteLinkComponent;
}) {
  const [readUpTo] = useReleaseNotesSeen(store, 'read', notes);
  const [, markOpened] = useReleaseNotesSeen(store, 'opened', notes);
  const [openedRows, markRow] = useReleaseNotesOpenedRows(store);
  // 開いたら、ホームの帯とメニューの青い点を消す（行の未読は「すべて既読にする」か、その行を開くまで残す）。
  useEffect(() => { markOpened(); }, [markOpened]);
  const [detailNote, setDetailNote] = useState<NoteWithDetail | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = useListPageSize(50, { storageKey: pageSizeStorageKey });
  const latest = useMemo(() => latestReleaseNoteDate(notes), [notes]);
  const filtered = useMemo(() => filterReleaseNotes(notes, query), [notes, query]);
  const pageNotes = filtered.slice((page - 1) * pageSize.value, page * pageSize.value);
  const groups = groupReleaseNotesByMonth(pageNotes, filtered);

  const isUnread = (note: ReleaseNote) => {
    if (readUpTo === undefined || openedRows.has(releaseNoteKey(note))) return false;
    return readUpTo === null ? note.date === latest : note.date > readUpTo;
  };
  const openDetail = (note: NoteWithDetail) => { setDetailNote(note); markRow(releaseNoteKey(note)); };

  if (filtered.length === 0) {
    return <p className={`px-1.5 py-10 ${TEXT.body} text-ink-faint`}>{query.trim() ? 'この言葉のアップデート情報はありません。' : 'まだアップデート情報はありません。'}</p>;
  }
  return (
    <div>
      {groups.map((group) => (
        <section key={group.month} aria-label={formatReleaseNoteMonth(group.month)}>
          <h2 className={`flex items-baseline gap-2 border-b border-line px-4 pb-1.5 pt-4 ${TEXT.item} font-semibold text-ink`}>
            {formatReleaseNoteMonth(group.month)}
            <span className={`${TEXT.label} font-normal tabular-nums text-ink-muted`}>{group.total}件</span>
          </h2>
          {groupReleaseNotesByDay(group.notes).map((day) => (
            <div key={day.date} className="border-b border-line pb-1">
              <h3 className={`px-4 pb-0.5 pt-2.5 ${TEXT.note} font-semibold tabular-nums text-ink-muted`}>{formatReleaseNoteDay(day.date)}</h3>
              <ul>
                {day.notes.map((note, i) => (
                  <NoteRow key={`${note.date}-${i}-${note.title}`} note={note} unread={isUnread(note)} onOpen={openDetail} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
      <ReleaseNoteDetailModal
        note={detailNote}
        tone={detailNote ? RELEASE_NOTE_KIND_TONE[detailNote.kind] : 'mute'}
        onClose={() => setDetailNote(null)}
        LinkComponent={LinkComponent}
      />
      <StickyPagerBar>
        <Pagination
          total={filtered.length}
          page={page}
          pageSize={pageSize.value}
          onPageChange={setPage}
          onPageSizeChange={(size) => { pageSize.set(size); setPage(1); }}
          pageSizeOptions={pageSize.options}
        />
      </StickyPagerBar>
    </div>
  );
}
