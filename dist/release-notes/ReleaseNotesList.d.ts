import { type TonePillTone } from '../components/TonePill';
import { type ReleaseNote, type ReleaseNoteKind } from './model';
import { type ReleaseNoteLinkComponent } from './ReleaseNoteDetailModal';
import { type ReleaseNotesStore } from './use-release-notes-seen';
export declare const RELEASE_NOTE_KIND_TONE: Record<ReleaseNoteKind, TonePillTone>;
/** 一覧の本文。検索を変えたら 1 ページ目へ戻すため、呼ぶ側は key={query} で渡す。 */
export declare function ReleaseNotesList({ notes, store, query, pageSizeStorageKey, LinkComponent, }: {
    /** 新しい順の一覧（アプリが持つ）。 */
    notes: readonly ReleaseNote[];
    store: ReleaseNotesStore;
    query: string;
    /** 1ページの件数を覚える鍵（省けば覚えない）。 */
    pageSizeStorageKey?: string;
    LinkComponent?: ReleaseNoteLinkComponent;
}): import("react").JSX.Element;
//# sourceMappingURL=ReleaseNotesList.d.ts.map