// アップデート情報（リリース・お知らせ・障害・メンテナンス）の型と、並べる・絞る・日付の表示の関数。
// 中身の一覧は各アプリが自分のリポに持つ（Seller: amazon-app src/lib/seller-release-notes.ts、
// スモロジ: smologi src/lib/release-notes.ts）。束を出すたびに、そのアプリの変更を新しい順に上へ足す。

export type ReleaseNoteKind = 'release' | 'notice' | 'incident' | 'maintenance';

export const RELEASE_NOTE_KIND_LABEL: Record<ReleaseNoteKind, string> = {
  release: 'リリース',
  notice: 'お知らせ',
  incident: '障害',
  maintenance: 'メンテナンス',
};

export interface ReleaseNoteDetail {
  /** 何が変わったか（1〜2文）。 */
  what: string;
  /** どこで・どう使うか（1〜2文）。 */
  how: string;
  /** その画面を開くボタン（無ければ出さない）。 */
  link?: { href: string; label: string };
  /** 見分け方などの短い箇条書き（例「オレンジの線 … あと7日分を切った」）。 */
  points?: readonly string[];
  /** 画面の写真（新しい機能の見た目。各アプリの public に置いたパス）。 */
  image?: { src: string; alt: string };
}

export interface ReleaseNote {
  /** 本番に出た日（日本時間、YYYY-MM-DD）。 */
  date: string;
  kind: ReleaseNoteKind;
  title: string;
  /** 種類のピルの横に出す小さな札（その店・その相手だけの話のとき。例「Amazon」「楽天」「お客様にも」）。 */
  tag?: string;
  /** ホームの帯で知らせたい大きな変更。 */
  notify?: boolean;
  /** 行を押すと出す詳細。使い方が変わった行だけに書く（直しだけの行には書かない）。 */
  detail?: ReleaseNoteDetail;
}

/** いちばん新しい日付（無ければ空文字）。 */
export function latestReleaseNoteDate(notes: readonly ReleaseNote[]): string {
  return notes.reduce((latest, note) => (note.date > latest ? note.date : latest), '');
}

/** 見た日（seen）より新しい行があるか。seen が無ければ全部が新しい。onlyNotify なら帯で知らせる行だけで見る。 */
export function hasReleaseNotesAfter(seen: string | null, notes: readonly ReleaseNote[], onlyNotify = false): boolean {
  return notes.some((note) => (!onlyNotify || note.notify) && (!seen || note.date > seen));
}

/** 題名・種類・札で絞る（前後の空白は無視、大文字小文字は区別しない）。 */
export function filterReleaseNotes<T extends ReleaseNote>(notes: readonly T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...notes];
  return notes.filter((note) => `${note.title} ${RELEASE_NOTE_KIND_LABEL[note.kind]} ${note.tag ?? ''}`.toLowerCase().includes(q));
}

/** 新しい順に並べ、月（YYYY-MM）ごとにまとめる。件数は countFrom（ページで切る前の全部）で数える。 */
export function groupReleaseNotesByMonth<T extends ReleaseNote>(notes: readonly T[], countFrom: readonly ReleaseNote[] = notes): { month: string; total: number; notes: T[] }[] {
  const groups: { month: string; total: number; notes: T[] }[] = [];
  for (const note of [...notes].sort((a, b) => b.date.localeCompare(a.date))) {
    const month = note.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.notes.push(note);
    else groups.push({ month, total: 0, notes: [note] });
  }
  for (const group of groups) group.total = countFrom.filter((note) => note.date.startsWith(group.month)).length;
  return groups;
}

/** 並びを保ったまま、同じ日の行をまとめる。 */
export function groupReleaseNotesByDay<T extends ReleaseNote>(notes: readonly T[]): { date: string; notes: T[] }[] {
  const days: { date: string; notes: T[] }[] = [];
  for (const note of notes) {
    const last = days[days.length - 1];
    if (last?.date === note.date) last.notes.push(note);
    else days.push({ date: note.date, notes: [note] });
  }
  return days;
}

/** 「2026-12」→「2026年12月」。 */
export function formatReleaseNoteMonth(month: string): string {
  const [y, m] = month.split('-');
  return `${y}年${Number(m)}月`;
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/** 日の小見出し。'2026-12-22' → '12月22日（火）'。 */
export function formatReleaseNoteDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}月${d}日（${weekday}）`;
}

/** 詳細を開いた行の鍵（日付＋題名）。 */
export function releaseNoteKey(note: Pick<ReleaseNote, 'date' | 'title'>): string {
  return `${note.date}:${note.title}`;
}
