export type ReleaseNoteKind = 'release' | 'notice' | 'incident' | 'maintenance';
export declare const RELEASE_NOTE_KIND_LABEL: Record<ReleaseNoteKind, string>;
export interface ReleaseNoteDetail {
    /** 何が変わったか（1〜2文）。 */
    what: string;
    /** どこで・どう使うか（1〜2文）。 */
    how: string;
    /** その画面を開くボタン（無ければ出さない）。 */
    link?: {
        href: string;
        label: string;
    };
    /** 見分け方などの短い箇条書き（例「オレンジの線 … あと7日分を切った」）。 */
    points?: readonly string[];
    /** 画面の写真（新しい機能の見た目。各アプリの public に置いたパス）。 */
    image?: {
        src: string;
        alt: string;
    };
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
export declare function latestReleaseNoteDate(notes: readonly ReleaseNote[]): string;
/** 見た日（seen）より新しい行があるか。seen が無ければ全部が新しい。onlyNotify なら帯で知らせる行だけで見る。 */
export declare function hasReleaseNotesAfter(seen: string | null, notes: readonly ReleaseNote[], onlyNotify?: boolean): boolean;
/** 題名・種類・札で絞る（前後の空白は無視、大文字小文字は区別しない）。 */
export declare function filterReleaseNotes<T extends ReleaseNote>(notes: readonly T[], query: string): T[];
/** 新しい順に並べ、月（YYYY-MM）ごとにまとめる。件数は countFrom（ページで切る前の全部）で数える。 */
export declare function groupReleaseNotesByMonth<T extends ReleaseNote>(notes: readonly T[], countFrom?: readonly ReleaseNote[]): {
    month: string;
    total: number;
    notes: T[];
}[];
/** 並びを保ったまま、同じ日の行をまとめる。 */
export declare function groupReleaseNotesByDay<T extends ReleaseNote>(notes: readonly T[]): {
    date: string;
    notes: T[];
}[];
/** 「2026-12」→「2026年12月」。 */
export declare function formatReleaseNoteMonth(month: string): string;
/** 日の小見出し。'2026-12-22' → '12月22日（火）'。 */
export declare function formatReleaseNoteDay(date: string): string;
/** 詳細を開いた行の鍵（日付＋題名）。 */
export declare function releaseNoteKey(note: Pick<ReleaseNote, 'date' | 'title'>): string;
//# sourceMappingURL=model.d.ts.map