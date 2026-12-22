import { type ReleaseNote } from './model';
export interface ReleaseNotesStore {
    /** 鍵の頭（アプリごと。例 'seller'・'smologi'）。 */
    namespace: string;
    /** 見た人（メールなど）。ログイン前は null（何も覚えない・何も出さない）。 */
    owner: string | null;
}
/** 見た日（無ければ null）と、いちばん新しい日まで見たことにする関数。ログイン前・SSR では undefined（まだ分からない）。 */
export declare function useReleaseNotesSeen(store: ReleaseNotesStore, kind: 'opened' | 'read', notes: readonly ReleaseNote[]): [string | null | undefined, () => void];
/** 画面を開いてから新しい行が出たか（帯・メニューの青い点）。onlyNotify なら帯で知らせる行だけで見る。分からない間は false。 */
export declare function useReleaseNotesHasNew(store: ReleaseNotesStore, notes: readonly ReleaseNote[], onlyNotify?: boolean): boolean;
/** 詳細を開いた行の鍵の一覧と、1行を開いたことにする関数。 */
export declare function useReleaseNotesOpenedRows(store: ReleaseNotesStore): [ReadonlySet<string>, (rowKey: string) => void];
//# sourceMappingURL=use-release-notes-seen.d.ts.map