// アップデート情報の型まわりの純関数（並べる・絞る・日付の表示）。
import { describe, expect, it } from 'vitest';
import {
  filterReleaseNotes, formatReleaseNoteDay, formatReleaseNoteMonth, groupReleaseNotesByDay, groupReleaseNotesByMonth,
  hasReleaseNotesAfter, latestReleaseNoteDate, releaseNoteKey, type ReleaseNote,
} from '../src/release-notes/model';

const notes: ReleaseNote[] = [
  { date: '2026-12-19', kind: 'incident', title: '取り込みが止まった' },
  { date: '2026-12-15', kind: 'release', tag: '楽天', title: '楽天への出品', notify: true },
  { date: '2026-12-15', kind: 'notice', title: '通知を止めた' },
  { date: '2026-11-30', kind: 'release', title: '古い変更' },
];

describe('release-notes model', () => {
  it('いちばん新しい日と、見た日より新しい行があるか（notify だけでも見られる）', () => {
    expect(latestReleaseNoteDate(notes)).toBe('2026-12-19');
    expect(latestReleaseNoteDate([])).toBe('');
    expect(hasReleaseNotesAfter(null, notes)).toBe(true);
    expect(hasReleaseNotesAfter('2026-12-19', notes)).toBe(false);
    expect(hasReleaseNotesAfter('2026-12-16', notes)).toBe(true);
    expect(hasReleaseNotesAfter('2026-12-16', notes, true)).toBe(false);
  });

  it('題名・種類・札で絞る', () => {
    expect(filterReleaseNotes(notes, ' 楽天 ').map((n) => n.title)).toEqual(['楽天への出品']);
    expect(filterReleaseNotes(notes, '障害').map((n) => n.title)).toEqual(['取り込みが止まった']);
    expect(filterReleaseNotes(notes, '')).toHaveLength(4);
  });

  it('月ごと・日ごとにまとめる（件数はページで切る前で数える）', () => {
    const months = groupReleaseNotesByMonth(notes.slice(0, 2), notes);
    expect(months.map((g) => [g.month, g.total, g.notes.length])).toEqual([['2026-12', 3, 2]]);
    expect(groupReleaseNotesByDay(notes).map((d) => [d.date, d.notes.length])).toEqual([['2026-12-19', 1], ['2026-12-15', 2], ['2026-11-30', 1]]);
  });

  it('日付の表示と行の鍵', () => {
    expect(formatReleaseNoteMonth('2026-12')).toBe('2026年12月');
    expect(formatReleaseNoteDay('2026-12-22')).toBe('12月22日（火）');
    expect(formatReleaseNoteDay('2026-12-05')).toBe('12月5日（土）');
    expect(releaseNoteKey(notes[1])).toBe('2026-12-15:楽天への出品');
  });
});
