'use client';
// アップデート情報を「どこまで見たか」を、人ごと・ブラウザごとに localStorage へ覚える（DB は使わない）。
// 鍵は `<namespace>:release-notes:<種類>:<owner>`（Seller は namespace 'seller'。2026-12 の Seller 単体版と同じ鍵）。
// - opened: アップデート情報の画面を開いた日。ホームの帯・メニューの青い点はこれより新しい行があるときだけ出す。
// - read:   「すべて既読にする」を押した日。これより新しい行は未読（薄い青の地と太字）。
// - rows:   詳細を開いた行（releaseNoteKey）。開いた行は read より新しくても既読の見た目。
// 同じタブの別の部品（帯・メニューの点）にもすぐ伝わるよう、書いたら自前のイベントを投げる。
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { hasReleaseNotesAfter, latestReleaseNoteDate, type ReleaseNote } from './model';

export interface ReleaseNotesStore {
  /** 鍵の頭（アプリごと。例 'seller'・'smologi'）。 */
  namespace: string;
  /** 見た人（メールなど）。ログイン前は null（何も覚えない・何も出さない）。 */
  owner: string | null;
}

const CHANGE_EVENT = 'smologi-ui:release-notes-seen';

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function storageKey(store: ReleaseNotesStore, kind: string): string | null {
  return store.owner ? `${store.namespace}:release-notes:${kind}:${store.owner}` : null;
}

/** 見た日（無ければ null）と、いちばん新しい日まで見たことにする関数。ログイン前・SSR では undefined（まだ分からない）。 */
export function useReleaseNotesSeen(store: ReleaseNotesStore, kind: 'opened' | 'read', notes: readonly ReleaseNote[]): [string | null | undefined, () => void] {
  const key = storageKey(store, kind);
  const seen = useSyncExternalStore(subscribe, () => (key ? read(key) : undefined), () => undefined);
  const markLatest = useCallback(() => {
    if (key) write(key, latestReleaseNoteDate(notes));
  }, [key, notes]);
  return [seen, markLatest];
}

/** 画面を開いてから新しい行が出たか（帯・メニューの青い点）。onlyNotify なら帯で知らせる行だけで見る。分からない間は false。 */
export function useReleaseNotesHasNew(store: ReleaseNotesStore, notes: readonly ReleaseNote[], onlyNotify = false): boolean {
  const [opened] = useReleaseNotesSeen(store, 'opened', notes);
  return opened !== undefined && hasReleaseNotesAfter(opened, notes, onlyNotify);
}

/** 詳細を開いた行の鍵の一覧と、1行を開いたことにする関数。 */
export function useReleaseNotesOpenedRows(store: ReleaseNotesStore): [ReadonlySet<string>, (rowKey: string) => void] {
  const key = storageKey(store, 'rows');
  const raw = useSyncExternalStore(subscribe, () => (key ? read(key) : null), () => null);
  const rows = useMemo(() => {
    try {
      return new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set<string>();
    }
  }, [raw]);
  const markRow = useCallback((rowKey: string) => {
    // 古い行の鍵が溜まりすぎないよう、新しい 200 件だけ残す
    if (key && !rows.has(rowKey)) write(key, JSON.stringify([rowKey, ...rows].slice(0, 200)));
  }, [key, rows]);
  return [rows, markRow];
}
